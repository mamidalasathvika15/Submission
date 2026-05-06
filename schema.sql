-- ============================================================
-- RevQ Schema
-- Supports: cross-platform product identity, time-series
-- prices, pincode-level availability
-- ============================================================

-- The "canonical" product that exists in our system.
-- One row per real-world SKU (e.g. "Yogabar Choc Chunk Bar 60g").
-- This is the source of truth that ties together all platform listings.
CREATE TABLE products (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    brand       TEXT    NOT NULL,
    canonical_name TEXT NOT NULL,       -- our normalised name
    category    TEXT,
    weight_grams INTEGER,               -- normalised weight in grams
    pack_count  INTEGER DEFAULT 1,      -- e.g. 6 for "Pack of 6"
    image_url   TEXT,
    created_at  TEXT    NOT NULL DEFAULT (datetime('now'))
);

-- One row per (product, platform) pair.
-- A product might be on all 3 platforms, or just 1.
-- This table stores the platform-specific ID and name.
CREATE TABLE platform_listings (
    id              INTEGER PRIMARY KEY AUTOINCREMENT,
    product_id      INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    platform        TEXT    NOT NULL CHECK (platform IN ('blinkit', 'zepto', 'instamart')),
    platform_id     TEXT    NOT NULL,   -- blinkit_id / sku_code / product_id
    platform_name   TEXT    NOT NULL,   -- raw name string from that platform
    UNIQUE (platform, platform_id)      -- one listing per platform per product
);

-- Price snapshot per listing per scrape.
-- This is the time-series table.  Every scrape appends a row.
CREATE TABLE price_snapshots (
    id              INTEGER PRIMARY KEY AUTOINCREMENT,
    listing_id      INTEGER NOT NULL REFERENCES platform_listings(id) ON DELETE CASCADE,
    scraped_at      TEXT    NOT NULL,
    mrp             INTEGER NOT NULL,
    selling_price   INTEGER NOT NULL,
    discount_pct    REAL    GENERATED ALWAYS AS
                        (ROUND((mrp - selling_price) * 100.0 / mrp, 2)) VIRTUAL
);

-- Availability snapshot per listing, per pincode, per scrape.
-- "in_stock" is a boolean (0/1).
CREATE TABLE availability_snapshots (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    listing_id  INTEGER NOT NULL REFERENCES platform_listings(id) ON DELETE CASCADE,
    scraped_at  TEXT    NOT NULL,
    pincode     TEXT    NOT NULL,
    in_stock    INTEGER NOT NULL CHECK (in_stock IN (0, 1))
);

-- ============================================================
-- Indexes
-- ============================================================

-- Most common query: "latest price of product X on all platforms"
-- hits price_snapshots filtered by listing_id + scraped_at DESC
CREATE INDEX idx_price_listing_time   ON price_snapshots (listing_id, scraped_at DESC);

-- "30-day history on Blinkit" — same index covers this too (listing_id already
-- encodes the platform, so no extra index needed for platform filter)

-- Availability queries always filter by pincode and listing
CREATE INDEX idx_avail_listing_time   ON availability_snapshots (listing_id, scraped_at DESC);
CREATE INDEX idx_avail_pincode        ON availability_snapshots (pincode, in_stock);

-- Fast lookup when ingesting: "does this platform_id already exist?"
CREATE INDEX idx_listing_platform_pid ON platform_listings (platform, platform_id);

-- Look up all listings for a canonical product
CREATE INDEX idx_listing_product      ON platform_listings (product_id);
