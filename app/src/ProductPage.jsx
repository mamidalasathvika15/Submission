import { useState, useEffect } from "react";

// ─── Embedded data (pre-ingested from all 3 platform JSONs) ───────────────────
const ALL_PRODUCTS = [{"id":1,"brand":"Yogabar","canonical_name":"Yogabar Chocolate Chunk & Nuts Protein Bar (60 g)","category":"Health Foods > Protein Bars","weight_grams":60,"pack_count":1,"image_url":"https://cdn.blinkit.com/yogabar-ccn-60.jpg","listings":[{"listing_id":1,"platform":"blinkit","platform_id":"prd_4528193","platform_name":"Yogabar Chocolate Chunk & Nuts Protein Bar (60 g)","mrp":100,"selling_price":75,"scraped_at":"2026-04-28T08:30:00Z","total_pincodes":8,"live_pincodes":8,"out_of_stock_pincodes":[]},{"listing_id":35,"platform":"instamart","platform_id":"b8c3f4d2-1a23-4b56-89cd-ef0123456701","platform_name":"Yogabar Protein Bar | Chocolate Chunk & Nuts | 60g | Pack of 1","mrp":100,"selling_price":72,"scraped_at":"2024-04-28T08:10:00Z","total_pincodes":8,"live_pincodes":8,"out_of_stock_pincodes":[]},{"listing_id":20,"platform":"zepto","platform_id":"ZP-YGB-CCN-60-S","platform_name":"Yogabar Chocolate Chunk Nuts Protein Bar 60Gm","mrp":100,"selling_price":78,"scraped_at":"2026-04-28T00:00:00Z","total_pincodes":7,"live_pincodes":7,"out_of_stock_pincodes":[]}]},{"id":2,"brand":"Yogabar","canonical_name":"Yogabar Almond Fudge Protein Bar (60 g)","category":"Health Foods > Protein Bars","weight_grams":60,"pack_count":1,"image_url":null,"listings":[{"listing_id":3,"platform":"blinkit","platform_id":"prd_4528214","platform_name":"Yogabar Almond Fudge Protein Bar (60 g)","mrp":100,"selling_price":79,"scraped_at":"2026-04-28T08:30:00Z","total_pincodes":8,"live_pincodes":5,"out_of_stock_pincodes":["560066","560095","560103"]}]},{"id":3,"brand":"Yogabar","canonical_name":"Yogabar Chocolate Chunk & Nuts Protein Bar - Pack of 6 (360g)","category":"Health Foods > Protein Bars","weight_grams":360,"pack_count":6,"image_url":"https://cdn.blinkit.com/yogabar-ccn-60-p6.jpg","listings":[{"listing_id":4,"platform":"blinkit","platform_id":"prd_4528194","platform_name":"Yogabar Chocolate Chunk & Nuts Protein Bar - Pack of 6 (360g)","mrp":600,"selling_price":449,"scraped_at":"2026-04-28T08:30:00Z","total_pincodes":8,"live_pincodes":8,"out_of_stock_pincodes":[]},{"listing_id":36,"platform":"instamart","platform_id":"b8c3f4d2-1a23-4b56-89cd-ef0123456702","platform_name":"Yogabar Protein Bar | Chocolate Chunk & Nuts | 60g | Pack of 6","mrp":600,"selling_price":459,"scraped_at":"2024-04-28T08:10:00Z","total_pincodes":8,"live_pincodes":8,"out_of_stock_pincodes":[]}]},{"id":4,"brand":"Yogabar","canonical_name":"Yogabar Almond Fudge Protein Bar - Pack of 6 (360g)","category":"Health Foods > Protein Bars","weight_grams":360,"pack_count":6,"image_url":"https://cdn.blinkit.com/yogabar-alf-60-p6.jpg","listings":[{"listing_id":6,"platform":"blinkit","platform_id":"prd_4528215","platform_name":"Yogabar Almond Fudge Protein Bar - Pack of 6 (360g)","mrp":600,"selling_price":479,"scraped_at":"2026-04-28T08:30:00Z","total_pincodes":8,"live_pincodes":5,"out_of_stock_pincodes":["560066","560095","560103"]},{"listing_id":38,"platform":"instamart","platform_id":"b8c3f4d2-1a23-4b56-89cd-ef0123456704","platform_name":"Yogabar Protein Bar | Almond Fudge | 60 g | Pack of 6","mrp":600,"selling_price":469,"scraped_at":"2024-04-28T08:10:00Z","total_pincodes":8,"live_pincodes":5,"out_of_stock_pincodes":["560066","560095","560103"]}]},{"id":5,"brand":"Yogabar","canonical_name":"Yogabar Almond Fudge Protein Bar - Pack of 12 (720g)","category":"Health Foods > Protein Bars","weight_grams":720,"pack_count":12,"image_url":"https://cdn.blinkit.com/yogabar-alf-60-p12.jpg","listings":[{"listing_id":7,"platform":"blinkit","platform_id":"prd_4528216","platform_name":"Yogabar Almond Fudge Protein Bar - Pack of 12 (720g)","mrp":1200,"selling_price":899,"scraped_at":"2026-04-28T08:30:00Z","total_pincodes":8,"live_pincodes":2,"out_of_stock_pincodes":["560001","560066","560076","560095","560102","560103"]}]},{"id":6,"brand":"Yogabar","canonical_name":"Yogabar Multi Grain Energy Bar - Cranberry (38g x 6)","category":"Health Foods > Energy Bars","weight_grams":38,"pack_count":6,"image_url":"https://cdn.blinkit.com/yogabar-meb-cran.jpg","listings":[{"listing_id":8,"platform":"blinkit","platform_id":"prd_4528301","platform_name":"Yogabar Multi Grain Energy Bar - Cranberry (38g x 6)","mrp":240,"selling_price":189,"scraped_at":"2026-04-28T08:30:00Z","total_pincodes":8,"live_pincodes":8,"out_of_stock_pincodes":[]}]},{"id":7,"brand":"Yogabar","canonical_name":"Yogabar Dark Chocolate & Cranberry Muesli (400 g)","category":"Breakfast > Cereals & Muesli","weight_grams":400,"pack_count":1,"image_url":"https://cdn.blinkit.com/yogabar-muesli-dccran-400.jpg","listings":[{"listing_id":10,"platform":"blinkit","platform_id":"prd_4528401","platform_name":"Yogabar Dark Chocolate & Cranberry Muesli (400 g)","mrp":399,"selling_price":299,"scraped_at":"2026-04-28T08:30:00Z","total_pincodes":8,"live_pincodes":8,"out_of_stock_pincodes":[]},{"listing_id":40,"platform":"instamart","platform_id":"b8c3f4d2-1a23-4b56-89cd-ef0123456706","platform_name":"Yogabar Muesli | Dark Chocolate & Cranberry | 400g","mrp":399,"selling_price":309,"scraped_at":"2024-04-28T08:10:00Z","total_pincodes":8,"live_pincodes":8,"out_of_stock_pincodes":[]},{"listing_id":27,"platform":"zepto","platform_id":"ZP-YGB-MSL-DCCR-400","platform_name":"Yogabar Dark Choc Cranberry Muesli 400Gm","mrp":399,"selling_price":319,"scraped_at":"2026-04-28T00:00:00Z","total_pincodes":7,"live_pincodes":7,"out_of_stock_pincodes":[]}]},{"id":8,"brand":"Yogabar","canonical_name":"Yogabar Dark Chocolate & Cranberry Muesli (700 g)","category":"Breakfast > Cereals & Muesli","weight_grams":700,"pack_count":1,"image_url":"https://cdn.blinkit.com/yogabar-muesli-dccran-700.jpg","listings":[{"listing_id":11,"platform":"blinkit","platform_id":"prd_4528402","platform_name":"Yogabar Dark Chocolate & Cranberry Muesli (700 g)","mrp":599,"selling_price":449,"scraped_at":"2026-04-28T08:30:00Z","total_pincodes":8,"live_pincodes":5,"out_of_stock_pincodes":["560066","560095","560103"]},{"listing_id":41,"platform":"instamart","platform_id":"b8c3f4d2-1a23-4b56-89cd-ef0123456707","platform_name":"Yogabar Muesli | Dark Chocolate & Cranberry | 700g","mrp":599,"selling_price":469,"scraped_at":"2024-04-28T08:10:00Z","total_pincodes":8,"live_pincodes":5,"out_of_stock_pincodes":["560066","560095","560103"]}]},{"id":9,"brand":"Yogabar","canonical_name":"Yogabar Almond Crunch Muesli (400 g)","category":"Breakfast > Cereals & Muesli","weight_grams":400,"pack_count":1,"image_url":"https://cdn.blinkit.com/yogabar-muesli-almond-400.jpg","listings":[{"listing_id":12,"platform":"blinkit","platform_id":"prd_4528403","platform_name":"Yogabar Almond Crunch Muesli (400 g)","mrp":399,"selling_price":309,"scraped_at":"2026-04-28T08:30:00Z","total_pincodes":8,"live_pincodes":8,"out_of_stock_pincodes":[]},{"listing_id":42,"platform":"instamart","platform_id":"b8c3f4d2-1a23-4b56-89cd-ef0123456708","platform_name":"Yogabar Almond + Cashew Crunch Muesli | 400g","mrp":399,"selling_price":299,"scraped_at":"2024-04-28T08:10:00Z","total_pincodes":8,"live_pincodes":8,"out_of_stock_pincodes":[]},{"listing_id":28,"platform":"zepto","platform_id":"ZP-YGB-MSL-ALM-400","platform_name":"Yogabar Almond Crunch Muesli 400Gm","mrp":399,"selling_price":319,"scraped_at":"2026-04-28T00:00:00Z","total_pincodes":7,"live_pincodes":7,"out_of_stock_pincodes":[]}]},{"id":10,"brand":"Yogabar","canonical_name":"Yogabar Wholegrain Breakfast Cereal - Choco Almond (400 g)","category":"Breakfast > Cereals & Muesli","weight_grams":400,"pack_count":1,"image_url":"https://cdn.blinkit.com/yogabar-cereal-chocalm.jpg","listings":[{"listing_id":13,"platform":"blinkit","platform_id":"prd_4528501","platform_name":"Yogabar Wholegrain Breakfast Cereal - Choco Almond (400 g)","mrp":399,"selling_price":319,"scraped_at":"2026-04-28T08:30:00Z","total_pincodes":8,"live_pincodes":5,"out_of_stock_pincodes":["560066","560095","560103"]},{"listing_id":43,"platform":"instamart","platform_id":"b8c3f4d2-1a23-4b56-89cd-ef0123456709","platform_name":"Yogabar Wholegrain Breakfast Cereal | Choco Almond | 400 g","mrp":399,"selling_price":329,"scraped_at":"2024-04-28T08:10:00Z","total_pincodes":8,"live_pincodes":5,"out_of_stock_pincodes":["560066","560095","560103"]},{"listing_id":29,"platform":"zepto","platform_id":"ZP-YGB-CRL-CA-400","platform_name":"Yogabar Wholegrain Cereal Choco Almond 400Gm","mrp":399,"selling_price":339,"scraped_at":"2026-04-28T00:00:00Z","total_pincodes":7,"live_pincodes":5,"out_of_stock_pincodes":["560095","560103"]}]},{"id":11,"brand":"Yogabar","canonical_name":"Yogabar Peanut Butter - Crunchy (400 g)","category":"Spreads > Peanut Butter","weight_grams":400,"pack_count":1,"image_url":"https://cdn.blinkit.com/yogabar-pb-crunchy.jpg","listings":[{"listing_id":14,"platform":"blinkit","platform_id":"prd_4528601","platform_name":"Yogabar Peanut Butter - Crunchy (400 g)","mrp":399,"selling_price":289,"scraped_at":"2026-04-28T08:30:00Z","total_pincodes":8,"live_pincodes":8,"out_of_stock_pincodes":[]},{"listing_id":44,"platform":"instamart","platform_id":"b8c3f4d2-1a23-4b56-89cd-ef012345670a","platform_name":"Yogabar Natural Peanut Butter | Crunchy | 400g","mrp":399,"selling_price":289,"scraped_at":"2024-04-28T08:10:00Z","total_pincodes":8,"live_pincodes":8,"out_of_stock_pincodes":[]},{"listing_id":30,"platform":"zepto","platform_id":"ZP-YGB-PB-CR-400","platform_name":"Yogabar Peanut Butter Crunchy 400Gm","mrp":399,"selling_price":299,"scraped_at":"2026-04-28T00:00:00Z","total_pincodes":7,"live_pincodes":7,"out_of_stock_pincodes":[]}]},{"id":12,"brand":"Yogabar","canonical_name":"Yogabar Wholegrain Rolled Oats (1 kg)","category":"Breakfast > Cereals & Muesli","weight_grams":1000,"pack_count":1,"image_url":"https://cdn.blinkit.com/yogabar-oats-1kg.jpg","listings":[{"listing_id":17,"platform":"blinkit","platform_id":"prd_4528701","platform_name":"Yogabar Wholegrain Rolled Oats (1 kg)","mrp":299,"selling_price":229,"scraped_at":"2026-04-28T08:30:00Z","total_pincodes":8,"live_pincodes":8,"out_of_stock_pincodes":[]},{"listing_id":46,"platform":"instamart","platform_id":"b8c3f4d2-1a23-4b56-89cd-ef012345670c","platform_name":"Yogabar Wholegrain Rolled Oats | 1000g","mrp":299,"selling_price":239,"scraped_at":"2024-04-28T08:10:00Z","total_pincodes":8,"live_pincodes":8,"out_of_stock_pincodes":[]}]},{"id":13,"brand":"Yogabar","canonical_name":"Yogabar 21g Protein Bar - Double Cocoa (Pack of 6)","category":"Health Foods > Protein Bars","weight_grams":21,"pack_count":6,"image_url":"https://cdn.blinkit.com/yogabar-21g-dcoc-p6.jpg","listings":[{"listing_id":18,"platform":"blinkit","platform_id":"prd_4528801","platform_name":"Yogabar 21g Protein Bar - Double Cocoa (Pack of 6)","mrp":720,"selling_price":599,"scraped_at":"2026-04-28T08:30:00Z","total_pincodes":8,"live_pincodes":3,"out_of_stock_pincodes":["560001","560066","560095","560102","560103"]}]},{"id":14,"brand":"Yogabar","canonical_name":"Yogabar Protein Bar Variety Pack - Chocolate Chunk & Peanut Butter (6 x 60g)","category":"Health Foods > Protein Bars","weight_grams":60,"pack_count":6,"image_url":"https://cdn.blinkit.com/yogabar-variety-p6.jpg","listings":[{"listing_id":19,"platform":"blinkit","platform_id":"prd_4528901","platform_name":"Yogabar Protein Bar Variety Pack - Chocolate Chunk & Peanut Butter (6 x 60g)","mrp":600,"selling_price":459,"scraped_at":"2026-04-28T08:30:00Z","total_pincodes":8,"live_pincodes":3,"out_of_stock_pincodes":["560001","560066","560095","560102","560103"]}]},{"id":20,"brand":"Yogabar","canonical_name":"Yogabar Peanut Butter Smooth 400Gm","category":"Snacks","weight_grams":400,"pack_count":1,"image_url":"https://cdn.zeptonow.com/p/ygb-pb-smooth.png","listings":[{"listing_id":45,"platform":"instamart","platform_id":"b8c3f4d2-1a23-4b56-89cd-ef012345670b","platform_name":"Yogabar Natural Peanut Butter | Smooth | 400g","mrp":399,"selling_price":289,"scraped_at":"2024-04-28T08:10:00Z","total_pincodes":8,"live_pincodes":7,"out_of_stock_pincodes":["560066"]},{"listing_id":31,"platform":"zepto","platform_id":"ZP-YGB-PB-SM-400","platform_name":"Yogabar Peanut Butter Smooth 400Gm","mrp":399,"selling_price":299,"scraped_at":"2026-04-28T00:00:00Z","total_pincodes":7,"live_pincodes":7,"out_of_stock_pincodes":[]}]}];

// ─── Constants ────────────────────────────────────────────────────────────────
const PLATFORM_META = {
  blinkit:   { label: "Blinkit",   color: "#F8C200", bg: "#FFFBEA", emoji: "🟡" },
  zepto:     { label: "Zepto",     color: "#8B2FC9", bg: "#F5EEFF", emoji: "🟣" },
  instamart: { label: "Instamart", color: "#FC5A03", bg: "#FFF3EE", emoji: "🟠" },
};

// ─── Utilities ────────────────────────────────────────────────────────────────
function formatTime(isoStr) {
  if (!isoStr) return "—";
  const d = new Date(isoStr);
  return d.toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" });
}

function discountPct(mrp, sp) {
  if (!mrp || mrp === sp) return 0;
  return Math.round(((mrp - sp) / mrp) * 100);
}

// ─── Sub-components ───────────────────────────────────────────────────────────

function ProductImage({ url, name }) {
  const [err, setErr] = useState(false);
  if (!url || err) {
    return (
      <div style={styles.imgPlaceholder}>
        <span style={{ fontSize: 48 }}>🧃</span>
        <span style={styles.imgPlaceholderText}>No image</span>
      </div>
    );
  }
  return (
    <img
      src={url}
      alt={name}
      style={styles.productImg}
      onError={() => setErr(true)}
    />
  );
}

function PlatformBadge({ platform }) {
  const meta = PLATFORM_META[platform] || { label: platform, color: "#888", bg: "#f5f5f5" };
  return (
    <span style={{ ...styles.badge, background: meta.bg, color: meta.color, borderColor: meta.color + "44" }}>
      {meta.label}
    </span>
  );
}

function AvailabilityBar({ live, total }) {
  if (!total) return <span style={styles.dimText}>No data</span>;
  const pct = Math.round((live / total) * 100);
  const color = pct === 100 ? "#16a34a" : pct >= 60 ? "#ca8a04" : "#dc2626";
  return (
    <div>
      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
        <div style={{ ...styles.progressOuter }}>
          <div style={{ ...styles.progressInner, width: `${pct}%`, background: color }} />
        </div>
        <span style={{ fontSize: 12, fontWeight: 600, color }}>{live}/{total}</span>
      </div>
      <span style={{ fontSize: 11, color: "#888" }}>pincodes live</span>
    </div>
  );
}

function OutOfStockPins({ pins }) {
  if (!pins || pins.length === 0) return <span style={{ color: "#16a34a", fontSize: 12 }}>✓ All pincodes live</span>;
  return (
    <div style={styles.pinList}>
      {pins.map(p => (
        <span key={p} style={styles.pinTag}>{p}</span>
      ))}
    </div>
  );
}

function PriceTable({ listings }) {
  if (!listings || listings.length === 0) {
    return <div style={styles.emptyBox}>No platform listings found for this product.</div>;
  }

  // dedupe by platform (show cheapest if multiple listings on same platform)
  const byPlatform = {};
  for (const l of listings) {
    const key = l.platform;
    if (!byPlatform[key] || l.selling_price < byPlatform[key].selling_price) {
      byPlatform[key] = l;
    }
  }
  const rows = Object.values(byPlatform).sort((a, b) => a.selling_price - b.selling_price);
  const cheapest = rows[0]?.selling_price;

  return (
    <div style={styles.tableWrap}>
      <table style={styles.table}>
        <thead>
          <tr style={styles.thead}>
            <th style={styles.th}>Platform</th>
            <th style={{ ...styles.th, textAlign: "right" }}>MRP</th>
            <th style={{ ...styles.th, textAlign: "right" }}>Price</th>
            <th style={{ ...styles.th, textAlign: "right" }}>Discount</th>
            <th style={{ ...styles.th, textAlign: "left" }}>Availability</th>
            <th style={{ ...styles.th, textAlign: "left" }}>Last scraped</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(l => {
            const disc = discountPct(l.mrp, l.selling_price);
            const isCheapest = l.selling_price === cheapest && rows.length > 1;
            return (
              <tr key={l.listing_id} style={isCheapest ? styles.trHighlight : styles.tr}>
                <td style={styles.td}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <PlatformBadge platform={l.platform} />
                    {isCheapest && <span style={styles.bestTag}>best price</span>}
                  </div>
                </td>
                <td style={{ ...styles.td, textAlign: "right", color: "#aaa", textDecoration: "line-through", fontSize: 13 }}>
                  ₹{l.mrp}
                </td>
                <td style={{ ...styles.td, textAlign: "right", fontWeight: 700, fontSize: 16, color: "#111" }}>
                  ₹{l.selling_price}
                </td>
                <td style={{ ...styles.td, textAlign: "right" }}>
                  {disc > 0
                    ? <span style={{ color: "#16a34a", fontWeight: 600, fontSize: 13 }}>−{disc}%</span>
                    : <span style={{ color: "#aaa", fontSize: 13 }}>—</span>
                  }
                </td>
                <td style={styles.td}>
                  <AvailabilityBar live={l.live_pincodes} total={l.total_pincodes} />
                </td>
                <td style={{ ...styles.td, color: "#888", fontSize: 12 }}>
                  {formatTime(l.scraped_at)}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

function OOSSection({ listings }) {
  const hasOOS = listings.some(l => l.out_of_stock_pincodes?.length > 0);
  if (!hasOOS) return null;

  const byPlatform = {};
  for (const l of listings) {
    const key = l.platform;
    if (!byPlatform[key]) byPlatform[key] = { ...l, merged_oos: new Set() };
    (l.out_of_stock_pincodes || []).forEach(p => byPlatform[key].merged_oos.add(p));
  }

  return (
    <section style={styles.section}>
      <h2 style={styles.sectionHeading}>Out-of-stock pincodes</h2>
      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        {Object.values(byPlatform).map(l => (
          <div key={l.platform} style={styles.oosRow}>
            <PlatformBadge platform={l.platform} />
            <div style={{ marginTop: 6 }}>
              <OutOfStockPins pins={[...l.merged_oos]} />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

function ProductDetail({ product }) {
  if (!product) {
    return (
      <div style={styles.errorBox}>
        <span style={{ fontSize: 32 }}>🔍</span>
        <p style={{ marginTop: 8, color: "#555" }}>Product not found. Try a different ID.</p>
      </div>
    );
  }

  const platforms = [...new Set(product.listings.map(l => l.platform))];

  return (
    <div style={styles.productCard}>
      {/* Header */}
      <div style={styles.productHeader}>
        <ProductImage url={product.image_url} name={product.canonical_name} />
        <div style={styles.productMeta}>
          <span style={styles.brandTag}>{product.brand}</span>
          <h1 style={styles.productTitle}>{product.canonical_name}</h1>
          {product.category && <p style={styles.categoryText}>{product.category}</p>}
          <div style={styles.platformChips}>
            {platforms.map(p => <PlatformBadge key={p} platform={p} />)}
          </div>
          <p style={styles.dimText}>
            {product.weight_grams}g
            {product.pack_count > 1 ? ` · Pack of ${product.pack_count}` : ""}
            {" · "}Product #{product.id}
          </p>
        </div>
      </div>

      {/* Price comparison */}
      <section style={styles.section}>
        <h2 style={styles.sectionHeading}>Price comparison</h2>
        <PriceTable listings={product.listings} />
      </section>

      {/* OOS */}
      <OOSSection listings={product.listings} />
    </div>
  );
}

function Sidebar({ products, selectedId, onSelect }) {
  const [query, setQuery] = useState("");
  const filtered = products.filter(p =>
    p.canonical_name.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <aside style={styles.sidebar}>
      <div style={styles.sidebarHeader}>
        <span style={styles.logo}>revQ</span>
        <span style={styles.logoSub}>brand intelligence</span>
      </div>
      <input
        style={styles.searchBox}
        placeholder="Search products…"
        value={query}
        onChange={e => setQuery(e.target.value)}
      />
      <div style={styles.productList}>
        {filtered.length === 0 && (
          <p style={{ ...styles.dimText, padding: "12px 16px" }}>No products match.</p>
        )}
        {filtered.map(p => {
          const platformCount = new Set(p.listings.map(l => l.platform)).size;
          return (
            <button
              key={p.id}
              style={selectedId === p.id ? styles.productItemActive : styles.productItem}
              onClick={() => onSelect(p.id)}
            >
              <span style={styles.productItemName}>{p.canonical_name}</span>
              <span style={styles.productItemMeta}>{platformCount} platform{platformCount !== 1 ? "s" : ""}</span>
            </button>
          );
        })}
      </div>
    </aside>
  );
}

// ─── Root App ─────────────────────────────────────────────────────────────────
export default function App() {
  const [selectedId, setSelectedId] = useState(ALL_PRODUCTS[0]?.id ?? null);
  const [loading, setLoading] = useState(false);

  // Simulate a loading flash when switching products (shows loading state exists)
  const handleSelect = (id) => {
    setLoading(true);
    setTimeout(() => {
      setSelectedId(id);
      setLoading(false);
    }, 120);
  };

  const product = ALL_PRODUCTS.find(p => p.id === selectedId) ?? null;

  return (
    <div style={styles.root}>
      <Sidebar
        products={ALL_PRODUCTS}
        selectedId={selectedId}
        onSelect={handleSelect}
      />
      <main style={styles.main}>
        {loading ? (
          <div style={styles.loadingBox}>
            <div style={styles.spinner} />
            <p style={{ color: "#888", marginTop: 12 }}>Loading product…</p>
          </div>
        ) : (
          <ProductDetail product={product} />
        )}
      </main>
    </div>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────
const styles = {
  root: {
    display: "flex",
    height: "100vh",
    fontFamily: "'DM Sans', 'Segoe UI', sans-serif",
    background: "#F7F7F5",
    color: "#111",
    overflow: "hidden",
  },
  sidebar: {
    width: 280,
    minWidth: 240,
    background: "#1A1A1A",
    color: "#fff",
    display: "flex",
    flexDirection: "column",
    borderRight: "1px solid #2a2a2a",
    overflow: "hidden",
  },
  sidebarHeader: {
    padding: "20px 16px 12px",
    borderBottom: "1px solid #2a2a2a",
  },
  logo: {
    fontSize: 22,
    fontWeight: 800,
    color: "#F8C200",
    letterSpacing: "-0.5px",
    display: "block",
  },
  logoSub: {
    fontSize: 10,
    color: "#666",
    textTransform: "uppercase",
    letterSpacing: 1.5,
  },
  searchBox: {
    margin: "10px 12px",
    padding: "8px 12px",
    background: "#2a2a2a",
    border: "1px solid #333",
    borderRadius: 8,
    color: "#fff",
    fontSize: 13,
    outline: "none",
  },
  productList: {
    flex: 1,
    overflowY: "auto",
    paddingBottom: 16,
  },
  productItem: {
    display: "flex",
    flexDirection: "column",
    alignItems: "flex-start",
    width: "100%",
    padding: "10px 16px",
    background: "none",
    border: "none",
    borderBottom: "1px solid #222",
    cursor: "pointer",
    textAlign: "left",
    color: "#ccc",
    transition: "background 0.1s",
  },
  productItemActive: {
    display: "flex",
    flexDirection: "column",
    alignItems: "flex-start",
    width: "100%",
    padding: "10px 16px",
    background: "#2a2a2a",
    border: "none",
    borderBottom: "1px solid #333",
    borderLeft: "3px solid #F8C200",
    cursor: "pointer",
    textAlign: "left",
    color: "#fff",
  },
  productItemName: {
    fontSize: 12,
    lineHeight: 1.4,
    marginBottom: 3,
  },
  productItemMeta: {
    fontSize: 10,
    color: "#666",
  },
  main: {
    flex: 1,
    overflowY: "auto",
    padding: "28px 32px",
  },
  productCard: {
    maxWidth: 900,
    margin: "0 auto",
  },
  productHeader: {
    display: "flex",
    gap: 24,
    background: "#fff",
    borderRadius: 14,
    padding: 24,
    marginBottom: 20,
    border: "1px solid #E8E8E8",
    alignItems: "flex-start",
  },
  productImg: {
    width: 120,
    height: 120,
    objectFit: "contain",
    borderRadius: 10,
    background: "#F7F7F5",
    flexShrink: 0,
  },
  imgPlaceholder: {
    width: 120,
    height: 120,
    borderRadius: 10,
    background: "#F0F0ED",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  imgPlaceholderText: {
    fontSize: 10,
    color: "#aaa",
    marginTop: 4,
  },
  productMeta: {
    flex: 1,
    minWidth: 0,
  },
  brandTag: {
    fontSize: 10,
    fontWeight: 700,
    textTransform: "uppercase",
    letterSpacing: 1.5,
    color: "#888",
    display: "block",
    marginBottom: 4,
  },
  productTitle: {
    fontSize: 20,
    fontWeight: 700,
    lineHeight: 1.3,
    margin: "0 0 6px",
    color: "#111",
  },
  categoryText: {
    fontSize: 12,
    color: "#888",
    margin: "0 0 10px",
  },
  platformChips: {
    display: "flex",
    gap: 6,
    flexWrap: "wrap",
    marginBottom: 8,
  },
  dimText: {
    fontSize: 12,
    color: "#aaa",
    margin: 0,
  },
  badge: {
    display: "inline-block",
    padding: "3px 8px",
    borderRadius: 6,
    fontSize: 11,
    fontWeight: 700,
    border: "1px solid",
  },
  bestTag: {
    fontSize: 10,
    fontWeight: 700,
    color: "#16a34a",
    background: "#DCFCE7",
    padding: "2px 6px",
    borderRadius: 4,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  section: {
    background: "#fff",
    borderRadius: 14,
    padding: 24,
    marginBottom: 20,
    border: "1px solid #E8E8E8",
  },
  sectionHeading: {
    fontSize: 14,
    fontWeight: 700,
    textTransform: "uppercase",
    letterSpacing: 1,
    color: "#888",
    margin: "0 0 16px",
  },
  tableWrap: {
    overflowX: "auto",
  },
  table: {
    width: "100%",
    borderCollapse: "collapse",
    fontSize: 14,
  },
  thead: {
    background: "#F7F7F5",
  },
  th: {
    padding: "10px 12px",
    fontWeight: 600,
    fontSize: 11,
    textTransform: "uppercase",
    letterSpacing: 0.8,
    color: "#888",
    textAlign: "left",
    borderBottom: "1px solid #E8E8E8",
  },
  tr: {
    borderBottom: "1px solid #F0F0ED",
  },
  trHighlight: {
    borderBottom: "1px solid #F0F0ED",
    background: "#FEFFF5",
  },
  td: {
    padding: "12px 12px",
    verticalAlign: "middle",
  },
  progressOuter: {
    width: 60,
    height: 6,
    background: "#E8E8E8",
    borderRadius: 99,
    overflow: "hidden",
  },
  progressInner: {
    height: "100%",
    borderRadius: 99,
    transition: "width 0.3s",
  },
  oosRow: {
    padding: "12px 16px",
    background: "#FFF8F5",
    borderRadius: 10,
    border: "1px solid #FFE8DC",
  },
  pinList: {
    display: "flex",
    flexWrap: "wrap",
    gap: 4,
    marginTop: 4,
  },
  pinTag: {
    fontSize: 11,
    padding: "2px 7px",
    background: "#FFE8DC",
    borderRadius: 4,
    color: "#B34500",
    fontWeight: 600,
  },
  emptyBox: {
    padding: 24,
    textAlign: "center",
    color: "#aaa",
    fontSize: 14,
    border: "1px dashed #ddd",
    borderRadius: 10,
  },
  errorBox: {
    padding: 48,
    textAlign: "center",
    color: "#888",
  },
  loadingBox: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    height: "60vh",
  },
  spinner: {
    width: 32,
    height: 32,
    border: "3px solid #E8E8E8",
    borderTop: "3px solid #F8C200",
    borderRadius: "50%",
    animation: "spin 0.7s linear infinite",
  },
};
