# Schema Design Notes

## 1. Cross-platform product identity — how it works and where it breaks

The model has two layers:

- **`products`** — one row per real-world SKU. This is a "canonical" record that we own. It stores our normalised name, weight in grams, and pack count. It doesn't store any platform ID.
- **`platform_listings`** — one row per (product × platform) pair. Each row stores the platform's own ID and raw name string, plus a FK back to the canonical product.

Matching logic at ingest time is heuristic:

1. Normalise the product name (lowercase, strip punctuation, strip "Yogabar" prefix).
2. Parse weight from the name or from a separate weight field, converting to grams.
3. Parse pack count from "Pack of N" or "N x".
4. A candidate match requires: same brand + same normalised flavour tokens + same weight_grams + same pack_count.
5. If exactly one candidate matches, link to it. Otherwise, create a new canonical product.

**What breaks this:**

- Instamart lists "Almond + Cashew Crunch Muesli" while Blinkit and Zepto call it "Almond Crunch Muesli". Token matching misses the "+Cashew" variant — it will be created as a separate canonical product unless you hand-tune the matching.
- Zepto's Double Cocoa bar says "20G protein" in the title; Blinkit says "21g". Same physical product, different marketing copy. Weight-based matching would catch it (both 60g/bar × 6), but only if weight extraction is robust.
- Pack sizes expressed differently: "6X60GM", "Pack of 6 (360g)", "6 x 60g" all mean the same thing but require normalisation.
- Truly ambiguous cases — a product only listed on one platform — can't be matched at all and just become orphan canonical records with one listing.

---

## 2. One denormalization or index added for scale

**Index added:** `idx_price_listing_time ON price_snapshots (listing_id, scraped_at DESC)`

The single most common query RevQ will run is "get the latest price of product X across all platforms." That translates to:

```sql
SELECT ps.*
FROM platform_listings pl
JOIN price_snapshots ps ON ps.listing_id = pl.id
WHERE pl.product_id = ?
  AND ps.scraped_at = (
    SELECT MAX(scraped_at) FROM price_snapshots WHERE listing_id = pl.id
  )
```

Without the index, this does a full scan of `price_snapshots`. With the composite index on `(listing_id, scraped_at DESC)`, SQLite can seek directly to the latest row for each listing — no sort, no full scan.

At scale (multiple scrapes/day × thousands of products × 3 platforms × 50+ pincodes), `availability_snapshots` grows fastest. A partial index filtering `in_stock = 0` would help "out of stock pincodes" queries specifically, but a full `(listing_id, scraped_at DESC)` index is good enough to start.

---

## 3. What changes if scrape volume goes 100×

At 100× volume, `availability_snapshots` becomes the bottleneck first — it's the largest table (one row per pincode per scrape). A few changes:

- **Partition by date.** Move to Postgres and partition `price_snapshots` and `availability_snapshots` by month. Old partitions can be archived to cold storage; hot queries only touch the current partition.
- **Store diffs, not full snapshots.** Instead of writing every pincode's status every scrape, only write a row when the status *changes*. This cuts write volume dramatically and makes point-in-time queries slightly more complex (you walk backwards to find the last change) but that's a fine trade.
- **Separate OLTP from analytics.** The product detail screen needs low-latency reads. Analytics (30-day trends, share-of-voice) can run on a read replica or a columnar store (ClickHouse, BigQuery) that the scraper also writes to async. SQLite won't survive this load at all; Postgres is the right move early.
- **Canonical matching moves offline.** At 100× volume, running heuristic matching inline at ingest is too slow. A nightly reconciliation job that flags ambiguous matches for human review works better.
