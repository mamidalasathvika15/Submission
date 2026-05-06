# RevQ Take-Home Submission




Part 1 - Schema design :

1. How do you model a product across 3 platforms with 3 different IDs and names? What does it break on?


Two tables. products has one row per real-world SKU — this is your canonical record. It stores your normalised name, weight in grams, and pack count. It does NOT store any platform ID, because it represents the product itself, not any platform's version of it.
platform_listings has one row per product × platform combination. This is where Blinkit's ID, Zepto's ID, Instamart's ID each live  along with their raw name string and a foreign key back to products.
At ingest time, matching is heuristic — there's no shared ID to join on across platforms. 
The logic I used is  to strip the brand name and punctuation from the product name, convert weight to grams, parse pack count from strings like "6X60GM" or "Pack of 6". A match requires same brand + at least 60% overlapping name tokens + same weight in grams + same pack count. If exactly one existing product matches, link to it. Otherwise create a new canonical product.
What breaks it: Instamart's "Almond + Cashew Crunch Muesli" vs Blinkit's "Almond Crunch Muesli" — the extra "+Cashew" token drops overlap below the threshold, so they become two separate canonical products instead of one. Zepto's "20G Protein Bar" vs Blinkit's "21G Protein Bar" — different marketing copy for likely the same product; weight extraction catches it only if parsing is robust. Variety packs where "60g" is per-bar not total weight — pack weight extraction goes wrong. Products only on one platform become orphan records that can never be matched.

2. One denormalization or one index you'd add for scale, and why


idx_price_listing_time ON price_snapshots (listing_id, scraped_at DESC)
The most frequent query RevQ runs is latest price of product X on all 3 platforms. 
like:
SELECT ps.*
FROM platform_listings pl
JOIN price_snapshots ps ON ps.listing_id = pl.id
WHERE pl.product_id = ?
  AND ps.scraped_at = (
    SELECT MAX(scraped_at) FROM price_snapshots WHERE listing_id = pl.id
  )

  Without the index, every call does a full scan of price_snapshots. With the composite index on (listing_id, scraped_at DESC), the database seeks directly to the right listing and the first row it finds is already the most recent — no sort, no scan.

availability_snapshots grows fastest at scale (one row per pincode per scrape, not just one per product). A partial index on in_stock = 0 would speed up the "out of stock pincodes" query specifically, but the composite index above is the most important one to add first.

3. What would you change if scrape volume went 100×?

availability_snapshots hits the wall first — it's one row per pincode per scrape, so it grows much faster than the price table.
Partition by date. Move to Postgres, partition both snapshot tables by month. SQLite can't handle this volume at all — moving to Postgres is the right call early.
Store diffs, not full snapshots. Only write a row when status changes, not every scrape. Cuts write volume dramatically. Tradeoff: point-in-time reads get slightly more complex — you walk backwards to find the last change.
Separate OLTP from analytics. Product detail screen needs fast reads. 30-day trend queries can run on a read replica or columnar store (ClickHouse/BigQuery) that the scraper writes to async.
Move matching offline. Inline heuristic matching is too slow and too risky at scale. A nightly reconciliation job with human review for ambiguous cases is safer.


 Part 2 — Ingest
```bash
cd ingest
python ingest.py data/blinkit_sample.json
python ingest.py data/zepto_sample.json
python ingest.py data/instamart_sample.json
```
Creates `revq.db` in the same folder. Safe to run multiple times (upserts, no duplicates).

Part 3 — React App
The app is pre-built as a self-contained JSX component (`app/src/ProductPage.jsx`) with the ingested data embedded. No server needed.

To run as a standalone app:
```bash
cd app
npx create-react-app . --template cra-template
# then replace src/App.js with the contents of src/ProductPage.jsx
npm start
```

---

 1. Cross-platform product identity — how I solved it, what breaks it

Each platform gives a product its own ID and its own name string. I didn't try to join on IDs (there's nothing to join on), so matching is purely heuristic:

1. Normalise both names to a bag of lowercase content tokens — strip the brand name, strip units, strip pack words.
2. Normalise weight to grams (converts "0.36 kg" and "360g" to the same integer).
3. Normalise pack count (parse "Pack of 6", "6X60GM", "6 x 60g" all to `6`).
4. A match requires: same brand + ≥ 60% token overlap + same weight_grams + same pack_count.

*where i found issue:

- Instamart's "Almond + Cashew Crunch Muesli" vs Blinkit's "Almond Crunch Muesli": the "+Cashew" token pushes overlap below threshold. They land as separate canonical products. It might actually be a different recipe variant — I can't tell from the data alone. Flagged in the DB as separate records; a human review step would resolve this.
- 21g vs 20g protein bar (Blinkit vs Zepto): Blinkit writes "21g Protein Bar", Zepto writes "20G Protein Bar" — the marketing copy differs and so does the extracted weight. These stay separate. Could be the same bar with different label compliance, or genuinely different formulations. Needs human confirmation.
- Variety packs: Blinkit has a "Chocolate Chunk & Peanut Butter" variety pack (weight_grams=60, pack=6 — incorrect because 60g is per bar, not total). The pack weight extraction here is imprecise for variety packs.
- Zepto's ALLCAPS names: converted to Title Case before matching, which works well enough but could introduce edge case mismatches around abbreviations.

The big issue: token matching is fuzzy by design, which means false positives are possible too (two different 400g muesli products from the same brand could incorrectly merge). The 60% overlap threshold is a dial — too low → false merges, too high → missed matches.

--------------------

 2. Component tree

```
App
├── Sidebar
│   └── [product buttons]
└── main
    └── ProductDetail
        ├── ProductImage
        ├── [PlatformBadge × N]
        ├── PriceTable
        │   └── [rows with PlatformBadge + AvailabilityBar]
        └── OOSSection
            └── [rows with PlatformBadge + OutOfStockPins]
```

Why split this way:"PriceTable" and "OOSSection" are separate because they answer different questions — one is about money, the other is about geography. Keeping them in separate components makes it easy to hide or rearrange each independently. "AvailabilityBar" and "OutOfStockPins" are tiny leaf components because they render the same concept (pincode availability) in two different visual forms — inlining them would mean writing the same conditional logic twice. "Sidebar" owns its own search state because nothing outside the sidebar needs to know what the user typed.

--------------

 3. Where state lives

 selectedId and loading live in App (shared by Sidebar + main). query (search) lives in Sidebar (nothing else needs it). imgError lives in ProductImage (purely internal fallback). No Redux or context — prop drilling is cheap here.

| State | Owned by | Why |
|---|---|---|
| `selectedId` | `App` | Both Sidebar (to highlight) and main (to render) need it. It's the one true piece of shared state. |
| `loading` | `App` | Controls the loading overlay in main. Sidebar triggers it, main renders it. |
| `query` (search) | `Sidebar` | Nothing outside Sidebar uses it. Local state keeps the component self-contained. |
| `imgError` | `ProductImage` | Purely internal render fallback. No other component cares. |

 "state lives at the lowest component that shares it with another." selectedId goes to App because two siblings (Sidebar + main) both need it. query stays in Sidebar because it never crosses that boundary

No Redux, no context — the tree is shallow enough that prop drilling is cheap and explicit.

--------

4. What's fragile or unfinished

- Matching false positives: The 60% token threshold is a guess. I didn't run it against a labelled dataset — I don't have one.
- The "Almond + Cashew" muesli: I left it as a separate canonical product. It might be a genuine variant; I can't confirm from this data.
- Instamart's "snapshot_time" is Unix epoch: the value "1714291800" converts to April 2024, not April 2026. That's either a test data artefact or a bug in the scraper. I used it as-is.
- Multiple listings per platform per product: A few canonical products ended up with two Blinkit listings (e.g. Crunchy PB matched both "Crunchy" and "Smooth" into the same canonical product due to token overlap). The UI dedupes by showing the cheapest per platform, but the root cause is a matching false positive that should be caught at ingest.
- No price history UI: Schema supports 30-day history but the UI only shows the latest snapshot. A sparkline chart per row would be the next obvious addition.
- No routing: The app uses in-memory state, not URL params. `/product/:id` routing would require a real React Router setup.
- Image CDNs are fake: All image URLs are from the sample data (blinkit CDN, zepto CDN, etc). They will 404 in a browser. The component handles this with a graceful fallback.

--------

 5. Next 4 hours — what I'd build and why

30-day price history sparklines in the price table — this is the highest signal-to-noise addition. The current table shows point-in-time prices; a sparkline per row would immediately surface price volatility, promotional dips, and platform repricing patterns. This is the core value RevQ promises brand managers ("is Zepto undercutting me?"). Everything else is secondary to answering that question visually and fast.

After that: cross-platform price diff alerts (highlight when one platform is >X% cheaper than another), then the `/product/:id` URL routing so the page is shareable.

-------------------------------------