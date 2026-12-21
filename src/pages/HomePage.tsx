import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { useState } from 'react';
import { ProductCard } from '../components/ProductCard.tsx';
import { apiRequest } from '../lib/api.ts';
import type { Category, Product } from '../types.ts';

interface HomePageProps {
  content: Record<string, string>;
  categories: Category[];
  featured: Product[];
  newArrivals: Product[];
  trending: Product[];
  bestSellers: Product[];
  wishlistIds: number[];
  loading?: boolean;
  loadError?: string | null;
  onRetry?: () => void;
  onNavigateShop: (opts?: { category?: string; occasion?: string; collection?: string }) => void;
  onOpenProduct: (slug: string) => void;
  onToggleWishlist: (productId: number) => void;
  onQuickAdd: (product: Product) => void;
  onOpenReport: () => void;
}

export function HomePage({
  content,
  categories,
  featured,
  newArrivals,
  trending,
  bestSellers,
  wishlistIds,
  loading = false,
  loadError = null,
  onRetry,
  onNavigateShop,
  onOpenProduct,
  onToggleWishlist,
  onQuickAdd,
  onOpenReport,
}: HomePageProps) {
  const [showcaseTab, setShowcaseTab] = useState<'featured' | 'new' | 'trending' | 'bestsellers'>(
    'featured',
  );
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterStatus, setNewsletterStatus] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);
  const [submittingNewsletter, setSubmittingNewsletter] = useState(false);

  const activeProducts =
    showcaseTab === 'featured'
      ? featured
      : showcaseTab === 'new'
        ? newArrivals
        : showcaseTab === 'trending'
          ? trending
          : bestSellers;

  async function handleNewsletterSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!newsletterEmail.trim()) return;
    setSubmittingNewsletter(true);
    setNewsletterStatus(null);
    try {
      const res = await apiRequest<{ message: string }>('/api/store/newsletter', {
        method: 'POST',
        body: JSON.stringify({ email: newsletterEmail }),
        skipAuth: true,
      });
      setNewsletterStatus({ type: 'success', text: res.message });
      setNewsletterEmail('');
    } catch (err) {
      setNewsletterStatus({
        type: 'error',
        text: err instanceof Error ? err.message : 'Unable to subscribe.',
      });
    } finally {
      setSubmittingNewsletter(false);
    }
  }

  return (
    <div className="space-y-20 pb-20">
      {/* Typographic Storefront Hero */}
      <section className="border-b border-[#E8DCC8] bg-[#FFFDF9]">
        <div className="mx-auto max-w-7xl px-6 py-16 lg:py-24">
          <div className="grid gap-12 lg:grid-cols-12 items-stretch">
            <div className="lg:col-span-7 flex flex-col justify-center">
              <p className="text-xs font-medium tracking-[0.18em] uppercase text-[#800020]">
                {content['hero_kicker'] || 'Heritage Craftsmanship · Contemporary Tailoring'}
              </p>
              <h1
                className="mt-4 font-serif-display font-semibold tracking-tight text-[#292323] leading-[1.08]"
                style={{ fontSize: 'clamp(2.35rem, 4.2vw, 4rem)', textWrap: 'balance' }}
              >
                {content['hero_title'] ||
                  'Timeless Indian Silhouettes Woven for the Modern Wardrobe'}
              </h1>
              <p className="mt-6 max-w-2xl text-base leading-relaxed text-[#292323]/80">
                {content['hero_subtitle'] ||
                  'From hand-embroidered Banarasi salwar suits and 24-kali Anarkalis to bespoke bridal ensembles, every YOUNIQUE VASTRA garment honors India’s regional textile mastery.'}
              </p>

              <div className="mt-9 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={() => onNavigateShop()}
                  className="inline-flex items-center gap-2 bg-[#800020] px-7 py-3.5 text-sm font-medium text-[#FFF8ED] hover:bg-[#5C1020] transition-colors whitespace-nowrap"
                >
                  <span>Explore Catalog</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigateShop({ category: 'wedding-bridal-collection' })}
                  className="inline-flex items-center gap-2 border border-[#800020] px-7 py-3.5 text-sm font-medium text-[#800020] hover:bg-[#800020]/5 transition-colors whitespace-nowrap"
                >
                  <span>Wedding & Bridal Edit</span>
                </button>
              </div>
            </div>

            {/* Pure Text Atelier Frame (No Images) */}
            <div className="lg:col-span-5 flex flex-col justify-between border border-[#C5A253]/60 bg-[#F4EBDD] p-8">
              <div className="flex items-center justify-between text-xs text-[#5C1020]/80 border-b border-[#C5A253]/40 pb-3">
                <span>YOUNIQUE VASTRA Atelier</span>
                <span className="font-mono-tabular">Text-First Edition</span>
              </div>

              <div className="my-8 space-y-5">
                <p className="font-serif-display text-2xl font-semibold text-[#5C1020]">
                  Six Core Heritage Silhouettes
                </p>
                <p className="text-sm leading-relaxed text-[#292323]/80">
                  Crafted across pure Chanderi silk, Banarasi brocade, Lucknowi-inspired mulmul
                  cotton, raw silk, and organza with documented care and sizing standards.
                </p>
                <div className="grid grid-cols-2 gap-4 pt-2 text-xs text-[#292323]/80 border-t border-[#C5A253]/40">
                  <div>
                    <p className="font-semibold text-[#5C1020]">Pan-India Dispatch</p>
                    <p className="mt-0.5">48-hour dispatch · Free shipping above ₹2,999</p>
                  </div>
                  <div>
                    <p className="font-semibold text-[#5C1020]">Verified Checkout</p>
                    <p className="mt-0.5">Online Payment & Cash on Delivery enabled</p>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between border-t border-[#C5A253]/40 pt-4 text-xs">
                <span className="text-[#292323]/70">Market & Product R&D Dossier</span>
                <button
                  type="button"
                  onClick={onOpenReport}
                  className="font-medium text-[#800020] underline underline-offset-4 hover:text-[#5C1020]"
                >
                  Read R&D Report
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Shop by Category */}
      <section className="mx-auto max-w-7xl px-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#E8DCC8] pb-5">
          <div>
            <p className="text-xs font-medium tracking-[0.16em] uppercase text-[#800020]">
              Curated Wardrobe Architecture
            </p>
            <h2 className="mt-1 font-serif-display text-3xl font-semibold text-[#292323]">
              Shop by Category
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigateShop()}
            className="text-sm font-medium text-[#800020] hover:text-[#5C1020] underline underline-offset-4 whitespace-nowrap self-start sm:self-auto"
          >
            View All Garments
          </button>
        </div>

        {categories.length === 0 ? (
          loading ? (
            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3" aria-busy="true">
              {[1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="border border-[#E8DCC8] bg-[#FFFDF9] p-6 space-y-3 animate-pulse"
                >
                  <div className="h-3 w-20 bg-[#E8DCC8]" />
                  <div className="h-6 w-2/3 bg-[#E8DCC8]" />
                  <div className="h-4 w-full bg-[#F4EBDD]" />
                  <div className="h-4 w-5/6 bg-[#F4EBDD]" />
                </div>
              ))}
            </div>
          ) : (
            <div className="mt-8 border border-[#E8DCC8] bg-[#FFFDF9] p-8 text-center text-sm text-[#292323]/75 space-y-3">
              <p>
                {loadError ||
                  'Categories are currently unavailable. Please retry once the server connects to the database.'}
              </p>
              {onRetry && (
                <button
                  type="button"
                  onClick={onRetry}
                  className="border border-[#800020] px-5 py-2 text-xs font-medium text-[#800020] hover:bg-[#800020] hover:text-[#FFF8ED] transition-colors"
                >
                  Retry Loading Catalog
                </button>
              )}
            </div>
          )
        ) : (
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map((cat, idx) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => onNavigateShop({ category: cat.slug })}
                className="group flex flex-col justify-between border border-[#E8DCC8] bg-[#FFFDF9] p-6 text-left transition-all duration-200 hover:-translate-y-0.5 hover:border-[#800020]"
              >
                <div>
                  <div className="flex items-center justify-between text-xs text-[#800020]">
                    <span className="font-mono-tabular">0{idx + 1}.</span>
                    <span>Explore Category</span>
                  </div>
                  <h3 className="mt-3 font-serif-display text-2xl font-semibold text-[#292323] group-hover:text-[#800020] transition-colors">
                    {cat.name}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#292323]/75">
                    {cat.description}
                  </p>
                </div>
                <span className="mt-6 inline-flex items-center gap-1.5 text-xs font-semibold text-[#800020]">
                  Browse {cat.name} <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </button>
            ))}
          </div>
        )}
      </section>

      {/* Featured / New Arrivals / Trending / Best Sellers */}
      <section className="mx-auto max-w-7xl px-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-[#E8DCC8] pb-5">
          <div>
            <p className="text-xs font-medium tracking-[0.16em] uppercase text-[#800020]">
              Seasonal Atelier Selection
            </p>
            <h2 className="mt-1 font-serif-display text-3xl font-semibold text-[#292323]">
              Signature Collections
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-1 bg-[#F4EBDD] p-1 border border-[#E8DCC8]">
            {(
              [
                { id: 'featured', label: 'Featured' },
                { id: 'new', label: 'New Arrivals' },
                { id: 'trending', label: 'Trending' },
                { id: 'bestsellers', label: 'Best Sellers' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setShowcaseTab(tab.id)}
                className={`px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap ${
                  showcaseTab === tab.id
                    ? 'bg-[#800020] text-[#FFF8ED]'
                    : 'text-[#292323]/75 hover:text-[#292323]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {activeProducts.length === 0 ? (
          loading ? (
            <div className="mt-8 grid gap-7 sm:grid-cols-2 lg:grid-cols-3" aria-busy="true">
              {[1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="border border-[#E8DCC8] bg-[#FFFDF9] animate-pulse"
                >
                  <div className="aspect-[4/3] bg-[#F4EBDD] border-b border-[#E8DCC8]" />
                  <div className="p-5 space-y-3">
                    <div className="h-3 w-1/2 bg-[#E8DCC8]" />
                    <div className="h-5 w-4/5 bg-[#E8DCC8]" />
                    <div className="h-4 w-1/3 bg-[#F4EBDD]" />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="mt-8 border border-[#E8DCC8] bg-[#FFFDF9] p-8 text-center text-sm text-[#292323]/75 space-y-3">
              <p>
                {loadError ||
                  'No products loaded yet. Confirm the full-stack server and database are running, then retry.'}
              </p>
              {onRetry && (
                <button
                  type="button"
                  onClick={onRetry}
                  className="border border-[#800020] px-5 py-2 text-xs font-medium text-[#800020] hover:bg-[#800020] hover:text-[#FFF8ED] transition-colors"
                >
                  Retry Loading Products
                </button>
              )}
            </div>
          )
        ) : (
          <div className="mt-8 grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
            {activeProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                isWishlisted={wishlistIds.includes(product.id)}
                onOpenProduct={onOpenProduct}
                onToggleWishlist={onToggleWishlist}
                onQuickAdd={onQuickAdd}
              />
            ))}
          </div>
        )}
      </section>

      {/* Wedding & Brand Philosophy + Testimonials */}
      <section className="border-y border-[#E8DCC8] bg-[#F4EBDD]/70">
        <div className="mx-auto max-w-7xl px-6 py-16 grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-6 space-y-5">
            <p className="text-xs font-medium tracking-[0.16em] uppercase text-[#800020]">
              Why Choose YOUNIQUE VASTRA
            </p>
            <h2 className="font-serif-display text-3xl font-semibold text-[#292323]">
              {content['brand_story_title'] ||
                'Rooted in Indian Textile Heritage, Tailored for Today'}
            </h2>
            <p className="text-sm leading-relaxed text-[#292323]/80">
              Every garment at YOUNIQUE VASTRA balances ceremonial grandeur with breathable day-long
              wearability. We pair authentic weaves—Chanderi, Banarasi, Maheshwari, and Mulmul—with
              transparent fabric disclosures, XS–XXL inclusive sizing, and artisanal finishing.
            </p>
            <ul className="space-y-3 pt-2 text-sm text-[#292323]/85">
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="h-4 w-4 text-[#800020] shrink-0 mt-0.5" />
                <span>Curated edits for Haldi, Mehendi, Sangeet, Wedding, Office & Daily wear</span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="h-4 w-4 text-[#800020] shrink-0 mt-0.5" />
                <span>10-day effortless returns and verified Pan-India Cash on Delivery support</span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="h-4 w-4 text-[#800020] shrink-0 mt-0.5" />
                <span>Live variant inventory tracking with transparent SKU & care specifications</span>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-6 grid gap-5 sm:grid-cols-2">
            <blockquote className="border border-[#E8DCC8] bg-[#FFFDF9] p-6 flex flex-col justify-between">
              <p className="text-sm leading-relaxed text-[#292323]/85">
                “I used to struggle finding pure Chanderi suits with accurate sizing online. The
                Noor-e-Banaras set arrived with crisp zari finishing and fitted right out of the
                atelier box for my sister’s engagement.”
              </p>
              <footer className="mt-5 pt-4 border-t border-[#E8DCC8] text-xs">
                <p className="font-semibold text-[#292323]">Roshni Kulkarni</p>
                <p className="text-[#292323]/65">Architect · Pune (Demo Testimonial)</p>
              </footer>
            </blockquote>

            <blockquote className="border border-[#E8DCC8] bg-[#FFFDF9] p-6 flex flex-col justify-between">
              <p className="text-sm leading-relaxed text-[#292323]/85">
                “Ordered three office kurta sets and a Mehendi sharara. The fabric disclosures and
                care instructions made choosing breathable mulmul vs raw silk effortless.”
              </p>
              <footer className="mt-5 pt-4 border-t border-[#E8DCC8] text-xs">
                <p className="font-semibold text-[#292323]">Divya Subramanian</p>
                <p className="text-[#292323]/65">Product Lead · Bengaluru (Demo Testimonial)</p>
              </footer>
            </blockquote>
          </div>
        </div>
      </section>

      {/* Newsletter Dispatch */}
      <section className="mx-auto max-w-4xl px-6 text-center">
        <p className="text-xs font-medium tracking-[0.16em] uppercase text-[#800020]">
          Private Atelier Dispatches
        </p>
        <h2 className="mt-2 font-serif-display text-3xl font-semibold text-[#292323]">
          Receive Seasonal & Bridal Lookbook Releases
        </h2>
        <p className="mt-2 text-sm text-[#292323]/75">
          Early access to festive capsules, handloom restocks, and subscriber-only privileges.
        </p>
        <form
          onSubmit={handleNewsletterSubmit}
          className="mt-6 mx-auto flex max-w-md flex-col sm:flex-row gap-3"
        >
          <input
            type="email"
            required
            value={newsletterEmail}
            onChange={(e) => setNewsletterEmail(e.target.value)}
            placeholder="Enter your email address"
            className="flex-1 border border-[#C5A253]/70 bg-[#FFFDF9] px-4 py-3 text-sm text-[#292323] placeholder:text-[#292323]/45 focus:outline-2 focus:outline-[#800020]"
          />
          <button
            type="submit"
            disabled={submittingNewsletter}
            className="bg-[#800020] px-6 py-3 text-sm font-medium text-[#FFF8ED] hover:bg-[#5C1020] disabled:opacity-50 transition-colors whitespace-nowrap"
          >
            {submittingNewsletter ? 'Joining...' : 'Subscribe'}
          </button>
        </form>
        {newsletterStatus && (
          <p
            className={`mt-3 text-xs ${
              newsletterStatus.type === 'success' ? 'text-[#1F4E3D]' : 'text-[#800020]'
            }`}
          >
            {newsletterStatus.text}
          </p>
        )}
      </section>
    </div>
  );
}
