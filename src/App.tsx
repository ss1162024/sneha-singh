import { Menu, ShoppingBag, Trash2, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { apiRequest, formatInr } from './lib/api.ts';
import { subscribeAuthState } from './lib/firebase.ts';
import {
  createBundledStorefrontSnapshot,
  type StorefrontSnapshotData,
} from './lib/storefrontSnapshot.ts';
import { AccountPage } from './pages/AccountPage.tsx';
import { AdminDashboardPage } from './pages/AdminDashboardPage.tsx';
import { CartPage, CheckoutPage } from './pages/CartCheckoutPages.tsx';
import { HomePage } from './pages/HomePage.tsx';
import {
  AboutPage,
  ContactPage,
  FaqPage,
  PoliciesPage,
  SizeGuidePage,
  TrackOrderPage,
} from './pages/InfoPages.tsx';
import { ProductDetailPage } from './pages/ProductDetailPage.tsx';
import { RdReportPage } from './pages/RdReportPage.tsx';
import { ShopPage } from './pages/ShopPage.tsx';
import { WishlistPage } from './pages/WishlistPage.tsx';
import type {
  AuthUser,
  CartEntry,
  Category,
  OrderRecord,
  PageRoute,
  Product,
  StoreCoupon,
  StorefrontSummary,
} from './types.ts';

interface BootstrapResponse {
  content: Record<string, string>;
  categories: Category[];
  products?: Product[];
  featured: Product[];
  newArrivals: Product[];
  trending: Product[];
  bestSellers: Product[];
  activeCoupons?: StoreCoupon[];
  summary?: StorefrontSummary;
}

export default function App() {
  const [route, setRoute] = useState<PageRoute>('home');
  const [selectedSlug, setSelectedSlug] = useState<string>('');
  const [shopPreset, setShopPreset] = useState<{
    category?: string;
    occasion?: string;
    collection?: string;
  }>({});
  const [trackPreset, setTrackPreset] = useState<string>('');

  const [bannerDismissed, setBannerDismissed] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [bagDrawerOpen, setBagDrawerOpen] = useState(false);

  const [user, setUser] = useState<AuthUser | null>(null);
  const [needsAdminClaim, setNeedsAdminClaim] = useState(false);

  const [initialSnapshot] = useState<StorefrontSnapshotData>(() =>
    createBundledStorefrontSnapshot(),
  );
  const [bootstrap, setBootstrap] = useState<BootstrapResponse>(initialSnapshot);
  const [allProducts, setAllProducts] = useState<Product[]>(initialSnapshot.products);
  const [dataSource, setDataSource] = useState<'preview' | 'live'>('preview');
  const [loadError, setLoadError] = useState<string | null>(null);

  const [cart, setCart] = useState<CartEntry[]>([]);
  const [wishlistIds, setWishlistIds] = useState<number[]>([]);
  const [appliedCoupon, setAppliedCoupon] = useState<{
    code: string;
    discountInr: number;
    description: string;
  } | null>(null);

  const [loadingStorefront, setLoadingStorefront] = useState(false);
  const retryTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const mountedRef = useRef(true);

  async function loadStorefront(retriesLeft = 1) {
    if (retryTimerRef.current) {
      clearTimeout(retryTimerRef.current);
      retryTimerRef.current = null;
    }

    let scheduledRetry = false;
    try {
      setLoadingStorefront(true);
      setLoadError(null);

      const boot = await apiRequest<BootstrapResponse>('/api/store/bootstrap', { skipAuth: true });
      if (!mountedRef.current) return;

      const liveCategories = Array.isArray(boot?.categories) ? boot.categories : [];
      const liveProducts = Array.isArray(boot?.products) ? boot.products : [];

      if (liveCategories.length > 0 && liveProducts.length > 0) {
        const normalizedBoot: BootstrapResponse = {
          content: boot && typeof boot.content === 'object' && boot.content ? boot.content : initialSnapshot.content,
          categories: liveCategories,
          products: liveProducts,
          featured: Array.isArray(boot?.featured) ? boot.featured : liveProducts.filter((p) => p.isFeatured).slice(0, 6),
          newArrivals: Array.isArray(boot?.newArrivals) ? boot.newArrivals : liveProducts.filter((p) => p.isNewArrival).slice(0, 6),
          trending: Array.isArray(boot?.trending) ? boot.trending : liveProducts.filter((p) => p.isTrending).slice(0, 6),
          bestSellers: Array.isArray(boot?.bestSellers) ? boot.bestSellers : liveProducts.filter((p) => p.isBestSeller).slice(0, 6),
          activeCoupons:
            Array.isArray(boot?.activeCoupons) && boot.activeCoupons.length > 0
              ? boot.activeCoupons
              : initialSnapshot.activeCoupons,
          summary: boot?.summary ?? initialSnapshot.summary,
        };
        setBootstrap(normalizedBoot);
        setAllProducts(liveProducts);
        setDataSource('live');
      } else if (liveCategories.length > 0) {
        setBootstrap((prev) => ({
          ...prev,
          content: boot && typeof boot.content === 'object' && boot.content ? boot.content : prev.content,
          categories: liveCategories,
        }));
      }
    } catch (err) {
      if (!mountedRef.current) return;
      if (retriesLeft > 0) {
        scheduledRetry = true;
        retryTimerRef.current = setTimeout(() => {
          if (mountedRef.current) {
            loadStorefront(retriesLeft - 1);
          }
        }, 1200);
        return;
      }
      setLoadError(err instanceof Error ? err.message : 'Unable to load storefront.');
    } finally {
      if (mountedRef.current && !scheduledRetry) {
        setLoadingStorefront(false);
      }
    }
  }

  async function syncAuthSession() {
    try {
      const me = await apiRequest<{ user: AuthUser | null; needsAdminClaim: boolean }>(
        '/api/auth/me',
      );
      setUser(me.user);
      setNeedsAdminClaim(me.needsAdminClaim);
      if (me.user && me.user.id > 0) {
        const [wl, serverCart] = await Promise.all([
          apiRequest<{ productIds: number[] }>('/api/account/wishlist').catch(() => ({
            productIds: [],
          })),
          apiRequest<{
            items: Array<{
              id: number;
              quantity: number;
              productId: number;
              productName: string;
              slug: string;
              sku: string;
              priceInr: number;
              discountPriceInr: number | null;
              variantId: number;
              size: string;
              color: string;
              colorHex: string;
              stockQuantity: number | null;
            }>;
          }>('/api/account/cart').catch(() => ({ items: [] })),
        ]);
        setWishlistIds(wl.productIds);
        if (serverCart.items.length > 0) {
          setCart(
            serverCart.items.map((i) => ({
              key: `${i.productId}-${i.variantId}`,
              dbItemId: i.id,
              productId: i.productId,
              variantId: i.variantId,
              productName: i.productName,
              slug: i.slug,
              sku: i.sku,
              size: i.size,
              color: i.color,
              colorHex: i.colorHex,
              unitPriceInr: i.discountPriceInr ?? i.priceInr,
              quantity: i.quantity,
              maxStock: i.stockQuantity ?? 10,
            })),
          );
        }
      }
    } catch {
      // Ignore silent session check error
    }
  }

  useEffect(() => {
    mountedRef.current = true;
    loadStorefront();
    const unsub = subscribeAuthState(() => {
      syncAuthSession();
    });
    return () => {
      mountedRef.current = false;
      if (retryTimerRef.current) {
        clearTimeout(retryTimerRef.current);
      }
      unsub();
    };
  }, []);

  function navigateTo(next: PageRoute) {
    setRoute(next);
    setMobileNavOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function navigateShop(opts?: { category?: string; occasion?: string; collection?: string }) {
    setShopPreset(opts ?? {});
    navigateTo('shop');
  }

  function openProduct(slug: string) {
    setSelectedSlug(slug);
    navigateTo('product');
  }

  async function handleToggleWishlist(productId: number) {
    if (user && user.id > 0) {
      try {
        const res = await apiRequest<{ productIds: number[] }>('/api/account/wishlist/toggle', {
          method: 'POST',
          body: JSON.stringify({ productId }),
        });
        setWishlistIds(res.productIds);
        return;
      } catch {
        // Fallback local toggle
      }
    }
    setWishlistIds((prev) =>
      prev.includes(productId) ? prev.filter((id) => id !== productId) : [...prev, productId],
    );
  }

  async function handleAddToCart(product: Product, variantId: number, quantity = 1) {
    const variant = product.variants.find((v) => v.id === variantId) ?? product.variants[0];
    if (!variant || variant.stockQuantity < 1) return;

    const key = `${product.id}-${variant.id}`;
    const unitPrice = (product.discountPriceInr ?? product.priceInr) + variant.additionalPriceInr;

    setCart((prev) => {
      const existing = prev.find((item) => item.key === key);
      if (existing) {
        return prev.map((item) =>
          item.key === key
            ? { ...item, quantity: Math.min(variant.stockQuantity, item.quantity + quantity) }
            : item,
        );
      }
      return [
        ...prev,
        {
          key,
          productId: product.id,
          variantId: variant.id,
          productName: product.name,
          slug: product.slug,
          sku: product.sku,
          size: variant.size,
          color: variant.color,
          colorHex: variant.colorHex,
          unitPriceInr: unitPrice,
          quantity,
          maxStock: variant.stockQuantity,
        },
      ];
    });
    setBagDrawerOpen(true);

    if (user && user.id > 0) {
      apiRequest('/api/account/cart', {
        method: 'POST',
        body: JSON.stringify({ productId: product.id, variantId: variant.id, quantity }),
      }).catch(() => {});
    }
  }

  function handleQuickAdd(product: Product) {
    const firstInStock =
      product.variants.find((v) => v.stockQuantity > 0) ?? product.variants[0];
    if (firstInStock) {
      handleAddToCart(product, firstInStock.id, 1);
    }
  }

  function handleUpdateCartQty(key: string, quantity: number) {
    const entry = cart.find((c) => c.key === key);
    setCart((prev) => prev.map((i) => (i.key === key ? { ...i, quantity } : i)));
    if (user && user.id > 0 && entry?.dbItemId) {
      apiRequest(`/api/account/cart/${entry.dbItemId}`, {
        method: 'PUT',
        body: JSON.stringify({ quantity }),
      }).catch(() => {});
    }
  }

  function handleRemoveCartItem(key: string) {
    const entry = cart.find((c) => c.key === key);
    setCart((prev) => prev.filter((i) => i.key !== key));
    if (user && user.id > 0 && entry?.dbItemId) {
      apiRequest(`/api/account/cart/${entry.dbItemId}`, {
        method: 'DELETE',
      }).catch(() => {});
    }
  }

  function handleOrderCompleted(_order: OrderRecord) {
    setCart([]);
    setAppliedCoupon(null);
    loadStorefront(); // Refresh stock levels from DB
  }

  const totalBagCount = cart.reduce((acc, i) => acc + i.quantity, 0);
  const bagSubtotal = cart.reduce((acc, i) => acc + i.unitPriceInr * i.quantity, 0);

  return (
    <div className="min-h-screen flex flex-col bg-[#FFF8ED] text-[#292323]">
      {/* Slim Dismissible Announcement Bar (<= 38px) */}
      {!bannerDismissed && (
        <div className="bg-[#5C1020] text-[#FFF8ED] text-xs px-4 py-2">
          <div className="mx-auto max-w-7xl flex items-center justify-between gap-4">
            <p className="truncate">
              {bootstrap?.content['announcement_bar'] ||
                'Complimentary Pan-India Shipping on Orders Above ₹2,999 · Traditional Indian Ethnic Wear'}
            </p>
            <div className="hidden md:flex items-center gap-4 shrink-0 text-[11px] text-[#E8DCC8]">
              <button
                type="button"
                onClick={() => navigateTo('wishlist')}
                className="hover:text-[#FFF8ED] whitespace-nowrap"
              >
                Wishlist ({wishlistIds.length})
              </button>
              <button
                type="button"
                onClick={() => navigateTo('track')}
                className="hover:text-[#FFF8ED] whitespace-nowrap"
              >
                Track Order
              </button>
              <button
                type="button"
                onClick={() => navigateTo('contact')}
                className="hover:text-[#FFF8ED] whitespace-nowrap"
              >
                Contact
              </button>
              <button
                type="button"
                onClick={() => navigateTo('admin')}
                className="hover:text-[#FFF8ED] whitespace-nowrap"
              >
                Admin
              </button>
            </div>
            <button
              type="button"
              onClick={() => setBannerDismissed(true)}
              aria-label="Dismiss announcement"
              className="text-[#E8DCC8] hover:text-[#FFF8ED] shrink-0"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Three-Zone Top Bar Header */}
      <header className="sticky top-0 z-40 border-b border-[#E8DCC8] bg-[#FFF8ED]/95 backdrop-blur-sm">
        <div className="mx-auto max-w-7xl px-6 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single-Element Wordmark */}
          <button
            type="button"
            onClick={() => navigateTo('home')}
            className="font-serif-display text-2xl font-bold tracking-[0.06em] text-[#800020] whitespace-nowrap shrink-0"
          >
            YOUNIQUE VASTRA
          </button>

          {/* Zone 2: 5 Concise Single-Line Navigation Links */}
          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-[#292323]/80">
            <button
              type="button"
              onClick={() => navigateShop()}
              className={`whitespace-nowrap shrink-0 hover:text-[#800020] transition-colors ${
                route === 'shop' ? 'text-[#800020] underline underline-offset-8' : ''
              }`}
            >
              Shop
            </button>
            <button
              type="button"
              onClick={() => {
                setShopPreset({});
                navigateTo('collections');
              }}
              className={`whitespace-nowrap shrink-0 hover:text-[#800020] transition-colors ${
                route === 'collections' ? 'text-[#800020] underline underline-offset-8' : ''
              }`}
            >
              Collections
            </button>
            <button
              type="button"
              onClick={() => navigateTo('rd-report')}
              className={`whitespace-nowrap shrink-0 hover:text-[#800020] transition-colors ${
                route === 'rd-report' ? 'text-[#800020] underline underline-offset-8' : ''
              }`}
            >
              R&amp;D Report
            </button>
            <button
              type="button"
              onClick={() => navigateTo('about')}
              className={`whitespace-nowrap shrink-0 hover:text-[#800020] transition-colors ${
                route === 'about' ? 'text-[#800020] underline underline-offset-8' : ''
              }`}
            >
              About
            </button>
            <button
              type="button"
              onClick={() => navigateTo('account')}
              className={`whitespace-nowrap shrink-0 hover:text-[#800020] transition-colors ${
                route === 'account' ? 'text-[#800020] underline underline-offset-8' : ''
              }`}
            >
              {user ? user.fullName.split(' ')[0] : 'Account'}
            </button>
          </nav>

          {/* Zone 3: 1 Primary Action + Mobile Menu Trigger */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setBagDrawerOpen(true)}
              className="inline-flex items-center gap-2 bg-[#800020] px-4 py-2 text-xs font-medium text-[#FFF8ED] hover:bg-[#5C1020] transition-colors whitespace-nowrap shrink-0 tabular-nums"
            >
              <ShoppingBag className="h-3.5 w-3.5" />
              <span>Bag ({totalBagCount})</span>
            </button>

            <button
              type="button"
              onClick={() => setMobileNavOpen((o) => !o)}
              aria-label="Toggle Menu"
              className="md:hidden p-2 border border-[#E8DCC8] text-[#292323]"
            >
              <Menu className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileNavOpen && (
          <div className="md:hidden border-t border-[#E8DCC8] bg-[#FFFDF9] px-6 py-4 grid grid-cols-2 gap-3 text-xs font-medium">
            <button type="button" onClick={() => navigateTo('home')} className="text-left py-1.5">
              Home
            </button>
            <button type="button" onClick={() => navigateShop()} className="text-left py-1.5">
              Shop
            </button>
            <button
              type="button"
              onClick={() => navigateTo('collections')}
              className="text-left py-1.5"
            >
              Collections
            </button>
            <button
              type="button"
              onClick={() => navigateTo('wishlist')}
              className="text-left py-1.5"
            >
              Wishlist ({wishlistIds.length})
            </button>
            <button
              type="button"
              onClick={() => navigateTo('account')}
              className="text-left py-1.5"
            >
              My Account
            </button>
            <button
              type="button"
              onClick={() => navigateTo('track')}
              className="text-left py-1.5"
            >
              Track Order
            </button>
            <button
              type="button"
              onClick={() => navigateTo('rd-report')}
              className="text-left py-1.5"
            >
              R&amp;D Report
            </button>
            <button
              type="button"
              onClick={() => navigateTo('admin')}
              className="text-left py-1.5 text-[#800020]"
            >
              Admin Dashboard
            </button>
          </div>
        )}
      </header>

      {loadError && (
        <div className="bg-[#F4EBDD] border-b border-[#C5A253]/60 text-[#5C1020] text-xs px-4 py-2">
          <div className="mx-auto max-w-7xl flex flex-wrap items-center justify-center gap-3">
            <span>
              Displaying bundled traditional wear catalog preview. Live database sync unavailable.
            </span>
            <button
              type="button"
              onClick={() => loadStorefront(1)}
              className="border border-[#800020] px-2.5 py-0.5 text-[11px] font-medium text-[#800020] hover:bg-[#800020] hover:text-[#FFF8ED] transition-colors"
            >
              Retry Live Sync
            </button>
          </div>
        </div>
      )}

      {/* Main Content View */}
      <main className="flex-1">
        {route === 'home' && (
          <HomePage
            content={bootstrap.content}
            categories={bootstrap.categories}
            products={allProducts}
            featured={bootstrap.featured}
            newArrivals={bootstrap.newArrivals}
            trending={bootstrap.trending}
            bestSellers={bootstrap.bestSellers}
            activeCoupons={bootstrap.activeCoupons ?? []}
            summary={bootstrap.summary}
            dataSource={dataSource}
            wishlistIds={wishlistIds}
            loading={loadingStorefront && allProducts.length === 0}
            loadError={loadError}
            onRetry={() => loadStorefront(1)}
            onNavigateShop={navigateShop}
            onOpenProduct={openProduct}
            onToggleWishlist={handleToggleWishlist}
            onQuickAdd={handleQuickAdd}
            onOpenReport={() => navigateTo('rd-report')}
          />
        )}

        {(route === 'shop' || route === 'collections') && (
          <ShopPage
            categories={bootstrap.categories}
            catalogProducts={allProducts}
            dataSource={dataSource}
            initialCategory={shopPreset.category || 'all'}
            initialOccasion={shopPreset.occasion || 'all'}
            initialCollection={shopPreset.collection || 'all'}
            wishlistIds={wishlistIds}
            mode={route === 'collections' ? 'collections' : 'shop'}
            onOpenProduct={openProduct}
            onToggleWishlist={handleToggleWishlist}
            onQuickAdd={handleQuickAdd}
          />
        )}

        {route === 'product' && selectedSlug && (
          <ProductDetailPage
            slug={selectedSlug}
            user={user}
            wishlistIds={wishlistIds}
            onBackToShop={() => navigateTo('shop')}
            onAddToCart={handleAddToCart}
            onToggleWishlist={handleToggleWishlist}
            onOpenSizeGuide={() => navigateTo('size-guide')}
          />
        )}

        {route === 'wishlist' && (
          <WishlistPage
            products={allProducts}
            wishlistIds={wishlistIds}
            onOpenProduct={openProduct}
            onToggleWishlist={handleToggleWishlist}
            onQuickAdd={handleQuickAdd}
            onBrowseShop={() => navigateTo('shop')}
          />
        )}

        {route === 'cart' && (
          <CartPage
            items={cart}
            appliedCoupon={appliedCoupon}
            onUpdateQty={handleUpdateCartQty}
            onRemoveItem={handleRemoveCartItem}
            onApplyCoupon={setAppliedCoupon}
            onProceedCheckout={() => navigateTo('checkout')}
            onContinueShop={() => navigateTo('shop')}
          />
        )}

        {route === 'checkout' && (
          <CheckoutPage
            items={cart}
            user={user}
            appliedCoupon={appliedCoupon}
            onOrderCompleted={handleOrderCompleted}
            onBackToCart={() => navigateTo('cart')}
            onTrackOrder={(orderNo) => {
              setTrackPreset(orderNo);
              navigateTo('track');
            }}
          />
        )}

        {route === 'account' && (
          <AccountPage
            user={user}
            onAuthChanged={(u) => {
              setUser(u);
              if (u) syncAuthSession();
              else setWishlistIds([]);
            }}
            onOpenWishlist={() => navigateTo('wishlist')}
            onOpenAdmin={() => navigateTo('admin')}
          />
        )}

        {route === 'admin' && (
          <AdminDashboardPage
            user={user}
            needsAdminClaim={needsAdminClaim}
            onAuthChanged={(u) => {
              setUser(u);
              syncAuthSession();
            }}
            onContentUpdated={loadStorefront}
          />
        )}

        {route === 'rd-report' && <RdReportPage />}
        {route === 'about' && <AboutPage />}
        {route === 'contact' && <ContactPage />}
        {route === 'track' && <TrackOrderPage initialOrderNumber={trackPreset} />}
        {route === 'size-guide' && <SizeGuidePage />}
        {route === 'faq' && <FaqPage />}
        {route === 'policies' && <PoliciesPage />}
      </main>

      {/* Slide-Over Shopping Bag Drawer */}
      {bagDrawerOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/45">
          <div className="w-full max-w-md bg-[#FFF8ED] border-l border-[#C5A253] h-full flex flex-col justify-between p-6">
            <div>
              <div className="flex items-center justify-between border-b border-[#E8DCC8] pb-4">
                <h2 className="font-serif-display text-2xl font-semibold text-[#292323]">
                  Shopping Bag ({totalBagCount})
                </h2>
                <button
                  type="button"
                  onClick={() => setBagDrawerOpen(false)}
                  aria-label="Close bag"
                  className="p-1 text-[#292323]/70 hover:text-[#800020]"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {cart.length === 0 ? (
                <p className="mt-10 text-sm text-[#292323]/70 text-center">
                  Your shopping bag is currently empty.
                </p>
              ) : (
                <div className="mt-5 space-y-4 max-h-[60vh] overflow-y-auto pr-1">
                  {cart.map((item) => (
                    <div
                      key={item.key}
                      className="border border-[#E8DCC8] bg-[#FFFDF9] p-4 flex justify-between gap-3"
                    >
                      <div className="space-y-1">
                        <p className="text-sm font-serif-display font-semibold text-[#292323]">
                          {item.productName}
                        </p>
                        <p className="text-xs text-[#292323]/70">
                          {item.size} · {item.color} · Qty: {item.quantity}
                        </p>
                        <p className="text-xs font-semibold tabular-nums text-[#800020]">
                          {formatInr(item.unitPriceInr * item.quantity)}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleRemoveCartItem(item.key)}
                        className="text-[#292323]/45 hover:text-[#800020] self-start"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="border-t border-[#E8DCC8] pt-4 space-y-3">
              <div className="flex justify-between text-sm font-semibold tabular-nums">
                <span>Subtotal</span>
                <span>{formatInr(bagSubtotal)}</span>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setBagDrawerOpen(false);
                    navigateTo('cart');
                  }}
                  className="border border-[#800020] py-2.5 text-xs font-medium text-[#800020]"
                >
                  View Full Bag
                </button>
                <button
                  type="button"
                  disabled={cart.length === 0}
                  onClick={() => {
                    setBagDrawerOpen(false);
                    navigateTo('checkout');
                  }}
                  className="bg-[#800020] py-2.5 text-xs font-medium text-[#FFF8ED] disabled:opacity-40"
                >
                  Checkout
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Editorial Footer */}
      <footer className="border-t border-[#C5A253]/50 bg-[#292323] text-[#FFF8ED] mt-16">
        <div className="mx-auto max-w-7xl px-6 py-14 grid gap-10 sm:grid-cols-2 lg:grid-cols-4 text-xs">
          <div className="space-y-3">
            <p className="font-serif-display text-2xl font-semibold tracking-wider text-[#C5A253]">
              YOUNIQUE VASTRA
            </p>
            <p className="leading-relaxed text-[#E8DCC8]/80">
              Traditional Indian ethnic wear combining regional weaves, heirloom embroidery, and
              contemporary tailoring.
            </p>
          </div>

          <div className="space-y-2.5">
            <p className="font-semibold text-[#C5A253] uppercase tracking-wider">Collections</p>
            <ul className="space-y-2 text-[#E8DCC8]/85">
              <li>
                <button
                  type="button"
                  onClick={() => navigateShop({ category: 'salwar-suit-sets' })}
                  className="hover:text-[#FFF8ED]"
                >
                  Salwar Suit Sets
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigateShop({ category: 'salwar-kameez' })}
                  className="hover:text-[#FFF8ED]"
                >
                  Salwar Kameez
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigateShop({ category: 'anarkali-suits' })}
                  className="hover:text-[#FFF8ED]"
                >
                  Anarkali Suits
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigateShop({ category: 'designer-gowns' })}
                  className="hover:text-[#FFF8ED]"
                >
                  Designer Gowns
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigateShop({ category: 'wedding-bridal-collection' })}
                  className="hover:text-[#FFF8ED]"
                >
                  Wedding &amp; Bridal
                </button>
              </li>
            </ul>
          </div>

          <div className="space-y-2.5">
            <p className="font-semibold text-[#C5A253] uppercase tracking-wider">Client Care</p>
            <ul className="space-y-2 text-[#E8DCC8]/85">
              <li>
                <button type="button" onClick={() => navigateTo('track')} className="hover:text-[#FFF8ED]">
                  Track Order
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigateTo('size-guide')}
                  className="hover:text-[#FFF8ED]"
                >
                  Size Guide
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigateTo('faq')} className="hover:text-[#FFF8ED]">
                  FAQ
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigateTo('contact')}
                  className="hover:text-[#FFF8ED]"
                >
                  Contact Us
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigateTo('policies')}
                  className="hover:text-[#FFF8ED]"
                >
                  Shipping, Returns &amp; Legal
                </button>
              </li>
            </ul>
          </div>

          <div className="space-y-2.5">
            <p className="font-semibold text-[#C5A253] uppercase tracking-wider">House &amp; Operations</p>
            <ul className="space-y-2 text-[#E8DCC8]/85">
              <li>
                <button type="button" onClick={() => navigateTo('about')} className="hover:text-[#FFF8ED]">
                  About Us
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigateTo('rd-report')}
                  className="hover:text-[#FFF8ED]"
                >
                  Product R&amp;D Report
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigateTo('account')}
                  className="hover:text-[#FFF8ED]"
                >
                  Customer Account
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigateTo('admin')} className="hover:text-[#FFF8ED]">
                  Admin Dashboard
                </button>
              </li>
            </ul>
          </div>
        </div>
        <div className="border-t border-[#E8DCC8]/15 py-4 px-6 text-center text-[11px] text-[#E8DCC8]/65">
          © {new Date().getFullYear()} YOUNIQUE VASTRA · Traditional Indian Ethnic Wear E-Commerce
          Application (Demo Catalog &amp; Research Showcase)
        </div>
      </footer>
    </div>
  );
}
