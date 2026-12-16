import { Printer } from 'lucide-react';

const SECTIONS = [
  { id: 'exec-summary', title: '01. Executive Summary' },
  { id: 'brand-overview', title: '02. Brand Overview' },
  { id: 'market-research', title: '03. Market Research' },
  { id: 'competitor-analysis', title: '04. Competitor Analysis' },
  { id: 'target-audience', title: '05. Target Audience Analysis' },
  { id: 'product-research', title: '06. Product Research' },
  { id: 'product-strategy', title: '07. Product Development Strategy' },
  { id: 'website-requirements', title: '08. Website Requirements Analysis' },
  { id: 'ui-ux-research', title: '09. UI/UX Research' },
  { id: 'technical-architecture', title: '10. Technical Architecture & API Docs' },
  { id: 'database-design', title: '11. Database Design (20 Tables)' },
  { id: 'marketing-strategy', title: '12. Marketing Strategy' },
  { id: 'business-model', title: '13. Business Model' },
  { id: 'risk-analysis', title: '14. Risk Analysis' },
  { id: 'future-scope', title: '15. Future Scope' },
  { id: 'conclusion', title: '16. Conclusion & Verified References' },
];

export function RdReportPage() {
  return (
    <div className="mx-auto max-w-7xl px-6 py-12">
      <div className="border-b border-[#E8DCC8] pb-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium tracking-[0.16em] uppercase text-[#800020]">
            Product Research & Development Dossier
          </p>
          <h1 className="mt-2 font-serif-display text-4xl font-semibold text-[#292323]">
            YOUNIQUE VASTRA — Product R&D Report
          </h1>
          <p className="mt-2 text-sm text-[#292323]/75 max-w-3xl">
            Strategic, market, architectural, and merchandising blueprint separating verified
            industry data from proposed business strategies and operational assumptions.
          </p>
        </div>

        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex items-center gap-2 border border-[#800020] bg-[#FFFDF9] px-4 py-2.5 text-xs font-medium text-[#800020] hover:bg-[#800020] hover:text-[#FFF8ED] transition-colors self-start"
        >
          <Printer className="h-4 w-4" /> Print / Export PDF
        </button>
      </div>

      <div className="mt-10 grid gap-10 lg:grid-cols-12 items-start">
        {/* Sticky TOC */}
        <aside className="lg:col-span-3 lg:sticky lg:top-24 border border-[#E8DCC8] bg-[#FFFDF9] p-5 space-y-2">
          <p className="text-xs font-semibold text-[#5C1020] border-b border-[#E8DCC8] pb-2">
            Report Contents
          </p>
          <nav className="space-y-1.5 text-xs">
            {SECTIONS.map((s) => (
              <a
                key={s.id}
                href={`#${s.id}`}
                className="block py-1 text-[#292323]/75 hover:text-[#800020] transition-colors"
              >
                {s.title}
              </a>
            ))}
          </nav>
        </aside>

        {/* Main Report Content */}
        <article className="lg:col-span-9 space-y-10 text-sm leading-relaxed text-[#292323]/85">
          <section id="exec-summary" className="border border-[#E8DCC8] bg-[#FFFDF9] p-8 space-y-3">
            <h2 className="font-serif-display text-2xl font-semibold text-[#5C1020]">
              01. Executive Summary
            </h2>
            <p>
              <strong>YOUNIQUE VASTRA</strong> is a direct-to-consumer (D2C) traditional Indian
              ethnic wear platform designed to bridge heritage Indian textiles—Banarasi, Chanderi,
              Maheshwari, and Mulmul—with modern digital retail operations. The web application
              combines a full-featured customer storefront, a transactional PostgreSQL inventory and
              order engine, role-based administration, and structured garment specification discovery.
            </p>
            <p>
              <em>Data Distinction Note:</em> Industry sizing figures cited in Section 03 are
              attributed to published public filings and platform press releases; internal pricing
              tiers, conversion targets, and unit economics represent proposed strategic assumptions
              for YOUNIQUE VASTRA.
            </p>
          </section>

          <section id="brand-overview" className="border border-[#E8DCC8] bg-[#FFFDF9] p-8 space-y-3">
            <h2 className="font-serif-display text-2xl font-semibold text-[#5C1020]">
              02. Brand Overview
            </h2>
            <p>
              <strong>Positioning:</strong> Accessible Luxury & Contemporary Indian Heritage Wear
              spanning daily office kurtas (₹2,990–₹4,500) to bridal couture suits (₹12,000–₹25,000).
            </p>
            <p>
              <strong>Vision & Mission:</strong> Deliver culturally rooted silhouettes with reliable
              XS–XXL grading, transparent fabric and embroidery provenance, and frictionless
              Pan-India fulfillment with both online checkout and Cash on Delivery (COD).
            </p>
          </section>

          <section id="market-research" className="border border-[#E8DCC8] bg-[#FFFDF9] p-8 space-y-4">
            <h2 className="font-serif-display text-2xl font-semibold text-[#5C1020]">
              03. Market Research
            </h2>
            <div className="border border-[#C5A253]/50 bg-[#F4EBDD] p-4 space-y-2 text-xs">
              <p className="font-semibold text-[#5C1020]">Verified External Market Data</p>
              <ul className="list-disc pl-5 space-y-1">
                <li>
                  According to public DRHP market research disclosures filed with NSE India (2025/2026),
                  India’s women’s ethnic wear market was estimated at{' '}
                  <strong>₹1,657 billion in FY2025</strong>.
                </li>
                <li>
                  According to Flipkart Fashions’ May 2025 ethnic wear category press release, the
                  platform recorded <strong>over 6 million ethnic wear shoppers within 1 year</strong>{' '}
                  and observed <strong>90% repeat buyers</strong> in the category, underscoring high
                  repeat replenishment across festive and everyday segments.
                </li>
              </ul>
            </div>
            <p>
              <strong>Proposed Strategic Opportunity:</strong> While mass-market marketplaces serve
              entry-level price points, shoppers in Tier-1 and Tier-2 Indian cities increasingly seek
              transparent fabric composition, accurate garment measurements, and cohesive occasion
              curation (Haldi, Mehendi, Sangeet, Office Ethnic) without multi-lakh designer markups.
            </p>
          </section>

          <section
            id="competitor-analysis"
            className="border border-[#E8DCC8] bg-[#FFFDF9] p-8 space-y-4"
          >
            <h2 className="font-serif-display text-2xl font-semibold text-[#5C1020]">
              04. Competitor Analysis
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border border-[#E8DCC8]">
                <thead className="bg-[#F4EBDD] text-[#5C1020] font-semibold">
                  <tr>
                    <th className="p-3 border-b border-[#E8DCC8]">Brand</th>
                    <th className="p-3 border-b border-[#E8DCC8]">Positioning</th>
                    <th className="p-3 border-b border-[#E8DCC8]">Core Categories</th>
                    <th className="p-3 border-b border-[#E8DCC8]">Differentiator / Gap</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E8DCC8]/70">
                  <tr>
                    <td className="p-3 font-semibold">Biba</td>
                    <td className="p-3">Mass-Premium Ethnic</td>
                    <td className="p-3">Salwar suits, mix-and-match kurtas, girls’ ethnic</td>
                    <td className="p-3">Strong omnichannel retail; less boutique bridal curation</td>
                  </tr>
                  <tr>
                    <td className="p-3 font-semibold">Libas</td>
                    <td className="p-3">Contemporary Everyday & Festive</td>
                    <td className="p-3">Kurta sets, palazzo suits, fusion wear</td>
                    <td className="p-3">High digital agility; lower focus on heirloom handlooms</td>
                  </tr>
                  <tr>
                    <td className="p-3 font-semibold">Aurelia</td>
                    <td className="p-3">Accessible Everyday Ethnic</td>
                    <td className="p-3">Daily kurtis, office sets</td>
                    <td className="p-3">Broad value pricing; limited heavy bridal/zardozi range</td>
                  </tr>
                  <tr>
                    <td className="p-3 font-semibold">W for Woman</td>
                    <td className="p-3">Modern Fusion Workwear</td>
                    <td className="p-3">Contemporary kurtas, wishful festive line</td>
                    <td className="p-3">Innovative sizing; fusion-heavy vs traditional Patiala/Anarkali</td>
                  </tr>
                  <tr>
                    <td className="p-3 font-semibold">Soch</td>
                    <td className="p-3">Traditional Occasion & Sarees</td>
                    <td className="p-3">Sarees, salwar suits, dress materials</td>
                    <td className="p-3">Strong South/West mall footprint; traditional aesthetic</td>
                  </tr>
                  <tr>
                    <td className="p-3 font-semibold">Manyavar (Mohey)</td>
                    <td className="p-3">Celebration & Wedding Specialist</td>
                    <td className="p-3">Bridal lehengas, wedding suits, menswear</td>
                    <td className="p-3">Dominant wedding recall; minimal daily/office ethnic catalog</td>
                  </tr>
                  <tr>
                    <td className="p-3 font-semibold">Aza Fashions</td>
                    <td className="p-3">Multi-Designer Luxury Marketplace</td>
                    <td className="p-3">Couture gowns, bridal Anarkalis</td>
                    <td className="p-3">Ultra-luxury designer prices; long bespoke lead times</td>
                  </tr>
                  <tr className="bg-[#FFF8ED]">
                    <td className="p-3 font-semibold text-[#800020]">YOUNIQUE VASTRA</td>
                    <td className="p-3">Heritage-to-Modern D2C House</td>
                    <td className="p-3">Suits, Kameez, Anarkalis, Gowns, Bridal</td>
                    <td className="p-3">Unified daily-to-bridal depth with fabric & craft transparency</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>

          <section id="target-audience" className="border border-[#E8DCC8] bg-[#FFFDF9] p-8 space-y-3">
            <h2 className="font-serif-display text-2xl font-semibold text-[#5C1020]">
              05. Target Audience Analysis
            </h2>
            <ul className="list-disc pl-5 space-y-1.5">
              <li>
                <strong>Traditional Ethnic Loyalists (Ages 28–55):</strong> Seek authentic Chanderi,
                Banarasi, and Patiala silhouettes with dependable tailoring.
              </li>
              <li>
                <strong>Young Contemporary Shoppers (Ages 20–30):</strong> Prefer Indo-western
                gowns, palazzo suit sets, and minimal chikankari ensembles.
              </li>
              <li>
                <strong>Wedding & Festive Buyers:</strong> Brides, bridesmaids, and wedding guests
                purchasing ceremony-specific outfits (Haldi, Mehendi, Sangeet, Reception).
              </li>
              <li>
                <strong>Working Professionals:</strong> Require breathable handloom cotton-linen
                office ethnic wear with easy wash care.
              </li>
            </ul>
          </section>

          <section id="product-research" className="border border-[#E8DCC8] bg-[#FFFDF9] p-8 space-y-3">
            <h2 className="font-serif-display text-2xl font-semibold text-[#5C1020]">
              06. Product Research
            </h2>
            <p>
              Catalog research balances high-velocity repeat categories (Salwar Suit Sets and
              Office Kurtas) with high-margin occasion pieces (24-Kali Anarkalis, Indo-Western
              Designer Gowns, and Silk Velvet Bridal Suits). Key purchasing drivers identified for
              D2C apparel include transparent weave disclosures, inclusive XS–XXL grading with
              seam allowance, and clear dry-clean vs gentle-wash care guidance.
            </p>
          </section>

          <section id="product-strategy" className="border border-[#E8DCC8] bg-[#FFFDF9] p-8 space-y-3">
            <h2 className="font-serif-display text-2xl font-semibold text-[#5C1020]">
              07. Product Development Strategy
            </h2>
            <p>
              <strong>Proposed Merchandising Model:</strong> Cluster-sourced fabrics (Surat silk
              weaves, Jaipur gota patti, Lucknowi-style chikankari) paired with centralized pattern
              grading in Jaipur. Each SKU undergoes multi-point inspection (stitch density, zari
              fastness, lining breathability) before entering variant-level inventory tracking.
            </p>
          </section>

          <section
            id="website-requirements"
            className="border border-[#E8DCC8] bg-[#FFFDF9] p-8 space-y-3"
          >
            <h2 className="font-serif-display text-2xl font-semibold text-[#5C1020]">
              08. Website Requirements Analysis
            </h2>
            <p>
              <strong>Functional Requirements:</strong> Multi-attribute catalog filtering (category,
              fabric, occasion, embroidery, size, price), real-time variant stock checks,
              persistent cart & wishlist, coupon validation, COD + online payment verification,
              customer account management, order tracking, returns/exchanges, and full Admin CRUD.
            </p>
            <p>
              <strong>Non-Functional Requirements:</strong> Sub-second catalog queries via indexed
              PostgreSQL tables, cryptographic password hashing (`scrypt`), server-verified order
              pricing, responsive 320px–1440px layouts, and WCAG AA text contrast.
            </p>
          </section>

          <section id="ui-ux-research" className="border border-[#E8DCC8] bg-[#FFFDF9] p-8 space-y-3">
            <h2 className="font-serif-display text-2xl font-semibold text-[#5C1020]">
              09. UI/UX Research
            </h2>
            <p>
              Built as a text-first editorial interface in Royal Maroon (`#800020`), Deep Burgundy
              (`#5C1020`), Antique Gold (`#C5A253`), Ivory (`#FFF8ED`), and Charcoal (`#292323`).
              Typography pairs `Cormorant Garamond` headings with `Plus Jakarta Sans` body prose and
              `IBM Plex Mono` tabular numerals for SKUs, prices, and invoices. Empty dashed atelier
              frames preserve visual structure for future photography without breaking layout rhythm.
            </p>
          </section>

          <section
            id="technical-architecture"
            className="border border-[#E8DCC8] bg-[#FFFDF9] p-8 space-y-3"
          >
            <h2 className="font-serif-display text-2xl font-semibold text-[#5C1020]">
              10. Technical Architecture & API Documentation
            </h2>
            <p>
              <strong>Stack:</strong> React 19 + TypeScript + Tailwind CSS v4 frontend served by an
              Express.js Node server (`server.ts`) backed by Cloud SQL PostgreSQL via Drizzle ORM
              and Firebase Authentication + `scrypt` session authentication.
            </p>
            <div className="bg-[#F4EBDD] border border-[#E8DCC8] p-4 font-mono-tabular text-xs space-y-1">
              <p>GET /api/store/bootstrap — Storefront CMS, categories & curated edits</p>
              <p>GET /api/store/products — Filtered catalog (category, fabric, occasion, size, price)</p>
              <p>GET /api/store/products/:slug — Product detail, variants & reviews</p>
              <p>POST /api/account/checkout/place-order — Transactional order + stock deduction</p>
              <p>POST /api/account/checkout/verify-payment — Razorpay HMAC / Test Mode verification</p>
              <p>GET /api/store/track/:orderNumber — Public order tracking timeline</p>
              <p>GET/POST/PUT/PATCH/DELETE /api/admin/* — Protected RBAC admin suite</p>
            </div>
          </section>

          <section id="database-design" className="border border-[#E8DCC8] bg-[#FFFDF9] p-8 space-y-3">
            <h2 className="font-serif-display text-2xl font-semibold text-[#5C1020]">
              11. Database Design (PostgreSQL Relational Schema)
            </h2>
            <p>
              The schema implements 20 normalized PostgreSQL tables with foreign key integrity and
              query indexes: `users`, `admins`, `categories`, `products`, `product_variants`,
              `product_inventory`, `carts`, `cart_items`, `wishlists`, `wishlist_items`,
              `addresses`, `coupons`, `orders`, `order_items`, `payments`, `returns`, `reviews`,
              `contact_enquiries`, `newsletter_subscribers`, and `site_content`.
            </p>
          </section>

          <section
            id="marketing-strategy"
            className="border border-[#E8DCC8] bg-[#FFFDF9] p-8 space-y-3"
          >
            <h2 className="font-serif-display text-2xl font-semibold text-[#5C1020]">
              12. Marketing Strategy
            </h2>
            <p>
              <strong>Proposed Growth Channels:</strong> Festival-synchronized capsule drops
              (Rakhi, Navratri, Diwali, Wedding Season), Instagram lookbook reels highlighting fabric
              drape and artisan stories, regional wedding stylist collaborations, SEO around
              long-tail ethnic search terms (e.g., “Chanderi straight suit set”), and automated
              email retention campaigns.
            </p>
          </section>

          <section id="business-model" className="border border-[#E8DCC8] bg-[#FFFDF9] p-8 space-y-3">
            <h2 className="font-serif-display text-2xl font-semibold text-[#5C1020]">
              13. Business Model
            </h2>
            <p>
              Pure D2C e-commerce model eliminating multi-tier wholesale distributor commissions.
              Revenue blends higher-frequency daily/office sets (driving customer acquisition and
              repeat orders) with higher-ticket Anarkali, gown, and bridal ensembles (expanding
              average order value and gross margin).
            </p>
          </section>

          <section id="risk-analysis" className="border border-[#E8DCC8] bg-[#FFFDF9] p-8 space-y-3">
            <h2 className="font-serif-display text-2xl font-semibold text-[#5C1020]">
              14. Risk Analysis
            </h2>
            <ul className="list-disc pl-5 space-y-1.5">
              <li>
                <strong>Size-Related Returns:</strong> Mitigated via detailed body measurement guides,
                seam allowances, and transparent fabric stretch disclosures.
              </li>
              <li>
                <strong>COD Return-to-Origin (RTO):</strong> Mitigated via pre-dispatch phone/order
                confirmation and prepaid incentive coupons (`VASTRA10`).
              </li>
              <li>
                <strong>Stockouts During Peak Festive Windows:</strong> Mitigated via automated
                low-stock threshold alerts inside the Admin Inventory dashboard.
              </li>
            </ul>
          </section>

          <section id="future-scope" className="border border-[#E8DCC8] bg-[#FFFDF9] p-8 space-y-3">
            <h2 className="font-serif-display text-2xl font-semibold text-[#5C1020]">
              15. Future Scope
            </h2>
            <p>
              Planned Phase 2 enhancements include studio lookbook photography integration into the
              existing placeholder frames, custom blouse/kurta tailoring measurements at checkout,
              AI-assisted occasion styling recommendations, loyalty tier points, regional language
              support (Hindi, Marathi, Tamil, Gujarati), and native iOS/Android shopping apps.
            </p>
          </section>

          <section id="conclusion" className="border border-[#E8DCC8] bg-[#FFFDF9] p-8 space-y-4">
            <h2 className="font-serif-display text-2xl font-semibold text-[#5C1020]">
              16. Conclusion & Verified References
            </h2>
            <p>
              YOUNIQUE VASTRA establishes a scalable technical and commercial foundation in India’s
              expanding ethnic fashion market—uniting cultural storytelling, database-backed retail
              execution, and disciplined merchandising controls.
            </p>
            <div className="border-t border-[#E8DCC8] pt-4 text-xs space-y-1.5">
              <p className="font-semibold text-[#5C1020]">Market Research References</p>
              <p>
                1. NSE India Corporate Filing / Industry Report (Women’s Ethnic Wear Market in
                India, FY2025 estimate ₹1,657 billion):{' '}
                <a
                  href="https://nsearchives.nseindia.com/corporate/Registration_01022026201012_MARRIDRHP.pdf#page=162"
                  target="_blank"
                  rel="noreferrer"
                  className="text-[#800020] underline"
                >
                  NSE India DRHP Industry Section (p. 162)
                </a>
              </p>
              <p>
                2. Flipkart Fashions Ethnic Wear Consumer Press Release (May 2025 — 6M+ shoppers &
                90% repeat buyers):{' '}
                <a
                  href="https://storiesflistgv2.blob.core.windows.net/stories/2025/05/FINAL_-Press-Release-Flipkart-Fashions-Ethnic-Wear-Category-Crosses-6-Million-Shoppers-In-1-Year_-Sees-90-Repeat-Buyers.pdf#page=1"
                  target="_blank"
                  rel="noreferrer"
                  className="text-[#800020] underline"
                >
                  Flipkart Fashions 2025 Ethnic Wear Release
                </a>
              </p>
            </div>
          </section>
        </article>
      </div>
    </div>
  );
}
