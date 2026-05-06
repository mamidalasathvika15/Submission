#!/usr/bin/env python3
"""
RevQ ingest script.

Usage:
    python ingest.py data/blinkit_sample.json
    python ingest.py data/zepto_sample.json
    python ingest.py data/instamart_sample.json

Creates revq.db (SQLite) if it doesn't exist.
Safe to run multiple times — it upserts, doesn't duplicate.
"""

import json
import re
import sqlite3
import sys
from datetime import datetime, timezone
from pathlib import Path

DB_PATH = Path(__file__).parent / "revq.db"
SCHEMA_PATH = Path(__file__).parent.parent / "schema.sql"


# ---------------------------------------------------------------------------
# DB bootstrap
# ---------------------------------------------------------------------------

def get_db() -> sqlite3.Connection:
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA journal_mode=WAL")
    conn.execute("PRAGMA foreign_keys=ON")
    if not _schema_exists(conn):
        _apply_schema(conn)
    return conn


def _schema_exists(conn: sqlite3.Connection) -> bool:
    cur = conn.execute(
        "SELECT name FROM sqlite_master WHERE type='table' AND name='products'"
    )
    return cur.fetchone() is not None


def _apply_schema(conn: sqlite3.Connection) -> None:
    schema = SCHEMA_PATH.read_text()
    conn.executescript(schema)
    print("[db] Schema applied.")


# ---------------------------------------------------------------------------
# Normalisation helpers
# ---------------------------------------------------------------------------

WEIGHT_RE = re.compile(
    r"(\d+(?:\.\d+)?)\s*(kg|g|gm|gram|grams)", re.IGNORECASE
)
PACK_RE = re.compile(
    r"(?:pack\s+of|x)\s*(\d+)|(\d+)\s*x", re.IGNORECASE
)
STOP_WORDS = {"yogabar", "bar", "pack", "of", "&", "and", "-", "|", "x"}


def normalise_weight_grams(name: str, explicit_weight: float = None,
                           explicit_unit: str = None) -> int | None:
    """Return weight in grams, or None if unparseable."""
    if explicit_weight is not None and explicit_unit:
        unit = explicit_unit.lower().strip()
        if unit in ("kg",):
            return int(explicit_weight * 1000)
        return int(explicit_weight)

    m = WEIGHT_RE.search(name)
    if not m:
        return None
    val = float(m.group(1))
    unit = m.group(2).lower()
    if unit == "kg":
        return int(val * 1000)
    return int(val)


def normalise_pack_count(name: str) -> int:
    """Return pack size, defaulting to 1."""
    m = PACK_RE.search(name)
    if m:
        return int(m.group(1) or m.group(2))
    return 1


def flavour_tokens(name: str) -> frozenset:
    """Return a frozenset of lowercase content words for fuzzy matching."""
    tokens = re.sub(r"[^\w\s]", " ", name.lower()).split()
    return frozenset(t for t in tokens if t not in STOP_WORDS and not t.isdigit())


def normalise_canonical_name(name: str) -> str:
    """Strip platform noise and return a clean display name."""
    name = re.sub(r"\s*\|\s*", " | ", name)          # tidy pipes
    name = re.sub(r"\s{2,}", " ", name).strip()
    # Drop trailing weight if it duplicates info already in name
    return name


# ---------------------------------------------------------------------------
# Canonical product matching
# ---------------------------------------------------------------------------

def find_or_create_product(conn: sqlite3.Connection, brand: str, name: str,
                            category: str, image_url: str,
                            weight_grams: int, pack_count: int) -> int:
    """Return the id of an existing canonical product, or insert a new one."""
    target_tokens = flavour_tokens(name)

    rows = conn.execute(
        "SELECT id, canonical_name, weight_grams, pack_count FROM products WHERE brand = ?",
        (brand,)
    ).fetchall()

    for row in rows:
        if row["weight_grams"] != weight_grams:
            continue
        if row["pack_count"] != pack_count:
            continue
        existing_tokens = flavour_tokens(row["canonical_name"])
        overlap = target_tokens & existing_tokens
        # Require at least 60 % token overlap to call it a match
        if len(overlap) / max(len(target_tokens), len(existing_tokens), 1) >= 0.6:
            return row["id"]

    # No match — create a new canonical product
    cur = conn.execute(
        """
        INSERT INTO products (brand, canonical_name, category, weight_grams, pack_count, image_url)
        VALUES (?, ?, ?, ?, ?, ?)
        """,
        (brand, normalise_canonical_name(name), category, weight_grams, pack_count, image_url),
    )
    return cur.lastrowid


def find_or_create_listing(conn: sqlite3.Connection, product_id: int,
                            platform: str, platform_id: str,
                            platform_name: str) -> int:
    row = conn.execute(
        "SELECT id FROM platform_listings WHERE platform = ? AND platform_id = ?",
        (platform, platform_id),
    ).fetchone()
    if row:
        return row["id"]

    cur = conn.execute(
        """
        INSERT INTO platform_listings (product_id, platform, platform_id, platform_name)
        VALUES (?, ?, ?, ?)
        """,
        (product_id, platform, platform_id, platform_name),
    )
    return cur.lastrowid


# ---------------------------------------------------------------------------
# Platform-specific parsers
# ---------------------------------------------------------------------------

def parse_blinkit(raw: dict) -> dict:
    scraped_at = raw["scraped_at"]
    brand = raw["brand"]
    items = []
    for p in raw["products"]:
        avail = [
            {"pincode": a["pincode"], "in_stock": 1 if a["in_stock"] else 0}
            for a in p["availability"]
        ]
        items.append({
            "platform": "blinkit",
            "platform_id": p["blinkit_id"],
            "name": p["name"],
            "category": p.get("category"),
            "mrp": p["mrp"],
            "selling_price": p["selling_price"],
            "image_url": p.get("image_url"),
            "brand": brand,
            "scraped_at": scraped_at,
            "availability": avail,
            "weight_grams": normalise_weight_grams(p["name"]),
            "pack_count": normalise_pack_count(p["name"]),
        })
    return items


def parse_zepto(raw: dict) -> list:
    scraped_at = raw["fetched_on"] + "T00:00:00Z"
    items = []
    for p in raw["items"]:
        avail = [
            {"pincode": pin, "in_stock": 1 if status == "available" else 0}
            for pin, status in p["stock_by_pincode"].items()
        ]
        items.append({
            "platform": "zepto",
            "platform_id": p["sku_code"],
            "name": p["title"].title(),      # ALLCAPS → Title Case
            "category": " > ".join(p.get("category_path", [])),
            "mrp": p["price"]["mrp"],
            "selling_price": p["price"]["final"],
            "image_url": p.get("image"),
            "brand": "Yogabar",
            "scraped_at": scraped_at,
            "availability": avail,
            "weight_grams": normalise_weight_grams(p["title"]),
            "pack_count": normalise_pack_count(p["title"]),
        })
    return items


def parse_instamart(raw: dict) -> list:
    # snapshot_time is a Unix timestamp (string)
    ts = int(raw["snapshot_time"])
    scraped_at = datetime.fromtimestamp(ts, tz=timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
    items = []
    for p in raw["results"]:
        wt = float(p["weight"])
        unit = p["weight_unit"]
        weight_grams = normalise_weight_grams("", explicit_weight=wt, explicit_unit=unit)

        avail = [
            {"pincode": a["pin"],
             "in_stock": 1 if (a.get("available_qty") or 0) > 0 else 0}
            for a in p["store_availability"]
        ]
        items.append({
            "platform": "instamart",
            "platform_id": p["product_id"],
            "name": p["display_name"],
            "category": None,
            "mrp": p["store_mrp"],
            "selling_price": p["store_selling_price"],
            "image_url": p.get("image"),
            "brand": "Yogabar",
            "scraped_at": scraped_at,
            "availability": avail,
            "weight_grams": weight_grams,
            "pack_count": normalise_pack_count(p["display_name"]),
        })
    return items


PARSERS = {
    "blinkit": parse_blinkit,
    "zepto": parse_zepto,
    "instamart": parse_instamart,
}


def detect_platform(raw: dict) -> str:
    if "blinkit_id" in str(raw)[:200] or raw.get("platform") == "blinkit":
        return "blinkit"
    if "sku_code" in str(raw)[:200] or raw.get("source", "").startswith("zepto"):
        return "zepto"
    return "instamart"


# ---------------------------------------------------------------------------
# Ingest
# ---------------------------------------------------------------------------

def ingest_file(path: str) -> None:
    raw = json.loads(Path(path).read_text())
    platform = detect_platform(raw)
    items = PARSERS[platform](raw)
    print(f"[ingest] Platform detected: {platform} — {len(items)} items")

    conn = get_db()
    with conn:
        for item in items:
            product_id = find_or_create_product(
                conn,
                brand=item["brand"],
                name=item["name"],
                category=item["category"],
                image_url=item["image_url"],
                weight_grams=item["weight_grams"],
                pack_count=item["pack_count"],
            )
            listing_id = find_or_create_listing(
                conn,
                product_id=product_id,
                platform=item["platform"],
                platform_id=item["platform_id"],
                platform_name=item["name"],
            )
            # Insert price snapshot
            conn.execute(
                """
                INSERT INTO price_snapshots (listing_id, scraped_at, mrp, selling_price)
                VALUES (?, ?, ?, ?)
                """,
                (listing_id, item["scraped_at"], item["mrp"], item["selling_price"]),
            )
            # Insert availability snapshots
            for av in item["availability"]:
                conn.execute(
                    """
                    INSERT INTO availability_snapshots (listing_id, scraped_at, pincode, in_stock)
                    VALUES (?, ?, ?, ?)
                    """,
                    (listing_id, item["scraped_at"], av["pincode"], av["in_stock"]),
                )

    print(f"[ingest] Done. DB at: {DB_PATH}")
    _print_summary(conn)
    conn.close()


def _print_summary(conn: sqlite3.Connection) -> None:
    rows = conn.execute(
        """
        SELECT pl.platform, COUNT(*) AS listings
        FROM platform_listings pl
        GROUP BY pl.platform
        """
    ).fetchall()
    products = conn.execute("SELECT COUNT(*) FROM products").fetchone()[0]
    print(f"[summary] {products} canonical products")
    for r in rows:
        print(f"          {r['platform']}: {r['listings']} listings")


if __name__ == "__main__":
    if len(sys.argv) != 2:
        print("Usage: python ingest.py <path_to_json>")
        sys.exit(1)
    ingest_file(sys.argv[1])
