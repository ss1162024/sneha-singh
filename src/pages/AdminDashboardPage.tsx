import { AlertTriangle, Plus, RefreshCw, ShieldCheck, Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { apiRequest, formatInr } from '../lib/api.ts';
import { signInWithGoogle } from '../lib/firebase.ts';
import type { AuthUser, Category } from '../types.ts';

interface AdminDashboardPageProps {
  user: AuthUser | null;
  needsAdminClaim: boolean;
  onAuthChanged: (user: AuthUser) => void;
  onContentUpdated: () => void;
}

type AdminTab =
  | 'overview'
  | 'products'
  | 'inventory'
  | 'orders'
  | 'customers'
  | 'payments'
  | 'cms';

interface AdminOverviewData {
  kpis: {
    totalRevenueInr: number;
    totalOrders: number;
    totalCustomers: number;
    totalProducts: number;
    pendingOrders: number;
    completedOrders: number;
    cancelledOrders: number;
    lowStockCount: number;
  };
  lowStockProducts: Array<{
    variantId: number;
    variantSku: string;
    productName: string;
    size: string;
    color: string;
    stockQuantity: number;
    lowStockThreshold: number;
  }>;
  categoryBreakdown: Array<{ category: string; revenueInr: number; units: number }>;
  recentOrders: Array<{
    id: number;
    orderNumber: string;
    customerName: string;
    totalInr: number;
    orderStatus: string;
    paymentStatus: string;
    createdAt: string;
  }>;
}

export function AdminDashboardPage({
  user,
  needsAdminClaim,
  onAuthChanged,
  onContentUpdated,
}: AdminDashboardPageProps) {
  const [passcode, setPasscode] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [authBusy, setAuthBusy] = useState(false);

  const [tab, setTab] = useState<AdminTab>('overview');
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const [overview, setOverview] = useState<AdminOverviewData | null>(null);
  const [products, setProducts] = useState<
    Array<{
      id: number;
      sku: string;
      name: string;
      categoryName: string;
      priceInr: number;
      discountPriceInr: number | null;
      totalStock: number;
      isActive: boolean;
      variants: Array<{
        id: number;
        variantSku: string;
        size: string;
        color: string;
        stockQuantity: number;
        lowStockThreshold: number;
      }>;
    }>
  >([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [orders, setOrders] = useState<
    Array<{
      id: number;
      orderNumber: string;
      customerName: string;
      customerEmail: string;
      totalInr: number;
      paymentMethod: string;
      paymentStatus: string;
      orderStatus: string;
      createdAt: string;
    }>
  >([]);
  const [returnsList, setReturnsList] = useState<
    Array<{
      id: number;
      orderId: number;
      reason: string;
      resolutionType: string;
      status: string;
      refundAmountInr: number;
    }>
  >([]);
  const [customers, setCustomers] = useState<
    Array<{
      id: number;
      fullName: string;
      email: string;
      phone: string;
      orderCount: number;
      totalSpendInr: number;
    }>
  >([]);
  const [enquiries, setEnquiries] = useState<
    Array<{
      id: number;
      name: string;
      email: string;
      subject: string;
      message: string;
      status: string;
    }>
  >([]);
  const [subscribers, setSubscribers] = useState<Array<{ id: number; email: string }>>([]);
  const [paymentsList, setPaymentsList] = useState<
    Array<{
      id: number;
      orderNumber: string;
      customerName: string;
      gateway: string;
      amountInr: number;
      status: string;
      refundStatus: string;
    }>
  >([]);
  const [couponsList, setCouponsList] = useState<
    Array<{
      id: number;
      code: string;
      description: string;
      discountType: string;
      discountValue: number;
      minPurchaseInr: number;
      usedCount: number;
      isActive: boolean;
    }>
  >([]);
  const [cmsItems, setCmsItems] = useState<Array<{ key: string; value: string }>>([]);

  // New Product Form
  const [newSku, setNewSku] = useState('');
  const [newName, setNewName] = useState('');
  const [newCatId, setNewCatId] = useState('');
  const [newPrice, setNewPrice] = useState('');
  const [newFabric, setNewFabric] = useState('Chanderi Silk');
  const [newOccasion, setNewOccasion] = useState('Festive');
  const [newDesc, setNewDesc] = useState('');
  const [newStock, setNewStock] = useState('10');

  // New Category Form
  const [catName, setCatName] = useState('');
  const [catDesc, setCatDesc] = useState('');

  // New Coupon Form
  const [cCode, setCCode] = useState('');
  const [cDesc, setCDesc] = useState('');
  const [cType, setCType] = useState<'percentage' | 'fixed'>('percentage');
  const [cVal, setCVal] = useState('10');
  const [cMin, setCMin] = useState('2000');

  async function loadAllAdminData() {
    setLoading(true);
    try {
      const [ov, pr, ca, or, cu, en, py, cp, cm] = await Promise.all([
        apiRequest<AdminOverviewData>('/api/admin/overview'),
        apiRequest<{ products: typeof products }>('/api/admin/products'),
        apiRequest<{ categories: Category[] }>('/api/admin/categories'),
        apiRequest<{ orders: typeof orders; returns: typeof returnsList }>('/api/admin/orders'),
        apiRequest<{ customers: typeof customers }>('/api/admin/customers'),
        apiRequest<{ enquiries: typeof enquiries; subscribers: typeof subscribers }>(
          '/api/admin/enquiries',
        ),
        apiRequest<{ payments: typeof paymentsList }>('/api/admin/payments'),
        apiRequest<{ coupons: typeof couponsList }>('/api/admin/coupons'),
        apiRequest<{ content: typeof cmsItems }>('/api/admin/content'),
      ]);
      setOverview(ov);
      setProducts(pr.products);
      setCategories(ca.categories);
      if (ca.categories[0] && !newCatId) setNewCatId(String(ca.categories[0].id));
      setOrders(or.orders);
      setReturnsList(or.returns);
      setCustomers(cu.customers);
      setEnquiries(en.enquiries);
      setSubscribers(en.subscribers);
      setPaymentsList(py.payments);
      setCouponsList(cp.coupons);
      setCmsItems(cm.content);
    } catch (err) {
      setFeedback(err instanceof Error ? err.message : 'Unable to load admin data.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (user?.isAdmin) {
      loadAllAdminData();
    }
  }, [user?.isAdmin]);

  async function handleAdminGoogleSignIn() {
    setAuthBusy(true);
    setAuthError(null);
    try {
      await signInWithGoogle();
      const res = await apiRequest<{ user: AuthUser }>('/api/auth/sync-firebase', {
        method: 'POST',
      });
      if (!res.user.isAdmin) {
        setAuthError(
          `Signed in as ${res.user.email}, which does not have Administrator privileges.`,
        );
        return;
      }
      onAuthChanged(res.user);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Google Sign-In failed.');
    } finally {
      setAuthBusy(false);
    }
  }

  async function handleAdminPasscodeSubmit(e: React.FormEvent) {
    e.preventDefault();
    setAuthBusy(true);
    setAuthError(null);
    try {
      const res = await apiRequest<{ user: AuthUser }>('/api/auth/admin-claim', {
        method: 'POST',
        body: JSON.stringify({ passcode }),
      });
      onAuthChanged(res.user);
      setPasscode('');
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Administrator verification failed.');
    } finally {
      setAuthBusy(false);
    }
  }

  if (!user?.isAdmin) {
    return (
      <div className="mx-auto max-w-lg px-6 py-16">
        <div className="border border-[#C5A253] bg-[#FFFDF9] p-8 space-y-6">
          <div className="flex items-center gap-2 text-[#800020]">
            <ShieldCheck className="h-5 w-5" />
            <span className="text-xs font-semibold uppercase tracking-widest">
              Restricted Administrator Suite
            </span>
          </div>
          <div>
            <h1 className="font-serif-display text-3xl font-semibold text-[#292323]">
              {needsAdminClaim
                ? 'Claim Initial Administrator Access'
                : 'YOUNIQUE VASTRA Admin Sign-In'}
            </h1>
            <p className="mt-2 text-xs text-[#292323]/75 leading-relaxed">
              {needsAdminClaim
                ? 'No admin passcode is configured yet. Set a one-time administrator password below or sign in with the authorized owner Google account.'
                : 'Authenticate via the authorized owner Google account or your administrator passcode.'}
            </p>
          </div>

          <button
            type="button"
            disabled={authBusy}
            onClick={handleAdminGoogleSignIn}
            className="w-full border border-[#800020] bg-[#FFF8ED] py-3 text-xs font-medium text-[#800020] hover:bg-[#800020] hover:text-[#FFF8ED] transition-colors"
          >
            Sign In with Authorized Google Account
          </button>

          <div className="flex items-center gap-3 text-xs text-[#292323]/50">
            <span className="h-px flex-1 bg-[#E8DCC8]" />
            <span>or passcode</span>
            <span className="h-px flex-1 bg-[#E8DCC8]" />
          </div>

          <form onSubmit={handleAdminPasscodeSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-[#292323]/80">
                {needsAdminClaim
                  ? 'Create Administrator Password (min 6 chars)'
                  : 'Administrator Passcode'}
              </label>
              <input
                type="password"
                required
                minLength={6}
                value={passcode}
                onChange={(e) => setPasscode(e.target.value)}
                className="mt-1 w-full border border-[#E8DCC8] bg-[#FFF8ED] px-3 py-2.5 text-sm"
              />
            </div>
            <button
              type="submit"
              disabled={authBusy}
              className="w-full bg-[#800020] py-3 text-xs font-medium text-[#FFF8ED] hover:bg-[#5C1020]"
            >
              {needsAdminClaim ? 'Claim & Enter Admin Suite' : 'Unlock Admin Dashboard'}
            </button>
          </form>

          {authError && <p className="text-xs text-[#800020]">{authError}</p>}
        </div>
      </div>
    );
  }

  async function handleCreateProduct(e: React.FormEvent) {
    e.preventDefault();
    setFeedback(null);
    try {
      await apiRequest('/api/admin/products', {
        method: 'POST',
        body: JSON.stringify({
          sku: newSku,
          name: newName,
          categoryId: Number(newCatId),
          priceInr: Number(newPrice),
          fabric: newFabric,
          occasion: newOccasion,
          description: newDesc,
          initialStock: Number(newStock),
          sizes: ['S', 'M', 'L', 'XL'],
        }),
      });
      setNewSku('');
      setNewName('');
      setNewPrice('');
      setNewDesc('');
      setFeedback('Product created with variants and initial inventory.');
      loadAllAdminData();
    } catch (err) {
      setFeedback(err instanceof Error ? err.message : 'Unable to create product.');
    }
  }

  async function handleCreateCategory(e: React.FormEvent) {
    e.preventDefault();
    setFeedback(null);
    try {
      await apiRequest('/api/admin/categories', {
        method: 'POST',
        body: JSON.stringify({ name: catName, description: catDesc }),
      });
      setCatName('');
      setCatDesc('');
      setFeedback('Category added.');
      loadAllAdminData();
    } catch (err) {
      setFeedback(err instanceof Error ? err.message : 'Unable to create category.');
    }
  }

  async function handleToggleProductActive(id: number, current: boolean) {
    await apiRequest(`/api/admin/products/${id}`, {
      method: 'PUT',
      body: JSON.stringify({ isActive: !current }),
    });
    loadAllAdminData();
  }

  async function handleDeleteProduct(id: number) {
    await apiRequest(`/api/admin/products/${id}`, { method: 'DELETE' });
    loadAllAdminData();
  }

  async function handleUpdateStock(variantId: number, stockQuantity: number) {
    await apiRequest(`/api/admin/inventory/${variantId}`, {
      method: 'PATCH',
      body: JSON.stringify({ stockQuantity }),
    });
    setFeedback('Inventory quantity updated.');
    loadAllAdminData();
  }

  async function handleUpdateOrderStatus(orderId: number, orderStatus: string) {
    await apiRequest(`/api/admin/orders/${orderId}`, {
      method: 'PATCH',
      body: JSON.stringify({ orderStatus }),
    });
    setFeedback(`Order status updated to ${orderStatus}.`);
    loadAllAdminData();
  }

  async function handleUpdateReturnStatus(returnId: number, status: string) {
    await apiRequest(`/api/admin/returns/${returnId}`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
    loadAllAdminData();
  }

  async function handleCreateCoupon(e: React.FormEvent) {
    e.preventDefault();
    await apiRequest('/api/admin/coupons', {
      method: 'POST',
      body: JSON.stringify({
        code: cCode,
        description: cDesc,
        discountType: cType,
        discountValue: Number(cVal),
        minPurchaseInr: Number(cMin),
      }),
    });
    setCCode('');
    setCDesc('');
    setFeedback('Coupon created.');
    loadAllAdminData();
  }

  async function handleSaveCms(key: string, value: string) {
    await apiRequest('/api/admin/content', {
      method: 'PUT',
      body: JSON.stringify({ key, value }),
    });
    setFeedback(`Updated website content block: ${key}`);
    onContentUpdated();
  }

  return (
    <div className="mx-auto max-w-7xl px-6 py-12 space-y-8">
      <div className="border-b border-[#E8DCC8] pb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium tracking-[0.16em] uppercase text-[#800020]">
            Operations & Analytics Control
          </p>
          <h1 className="mt-1 font-serif-display text-4xl font-semibold text-[#292323]">
            YOUNIQUE VASTRA Admin Dashboard
          </h1>
        </div>
        <button
          type="button"
          onClick={loadAllAdminData}
          className="inline-flex items-center gap-2 border border-[#E8DCC8] bg-[#FFFDF9] px-4 py-2 text-xs font-medium hover:border-[#800020]"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
          Refresh Data
        </button>
      </div>

      {/* Admin Navigation Tabs */}
      <div className="flex flex-wrap gap-1 border-b border-[#E8DCC8]">
        {(
          [
            { id: 'overview', label: 'Overview & Sales' },
            { id: 'products', label: 'Products & Categories' },
            { id: 'inventory', label: 'Inventory Control' },
            { id: 'orders', label: 'Orders & Returns' },
            { id: 'customers', label: 'Customers & Enquiries' },
            { id: 'payments', label: 'Payments & Coupons' },
            { id: 'cms', label: 'Website Content' },
          ] as const
        ).map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`px-4 py-2.5 text-xs font-medium whitespace-nowrap ${
              tab === t.id
                ? 'bg-[#800020] text-[#FFF8ED]'
                : 'text-[#292323]/75 hover:text-[#292323]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {feedback && (
        <div className="border border-[#C5A253] bg-[#F4EBDD] px-4 py-2.5 text-xs text-[#5C1020]">
          {feedback}
        </div>
      )}

      {/* TAB: OVERVIEW */}
      {tab === 'overview' && overview && (
        <div className="space-y-8">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 tabular-nums">
            {[
              { label: 'Total Revenue', val: formatInr(overview.kpis.totalRevenueInr) },
              { label: 'Total Orders', val: overview.kpis.totalOrders },
              { label: 'Registered Customers', val: overview.kpis.totalCustomers },
              { label: 'Active Products', val: overview.kpis.totalProducts },
              { label: 'Pending / Active Orders', val: overview.kpis.pendingOrders },
              { label: 'Completed Orders', val: overview.kpis.completedOrders },
              { label: 'Cancelled Orders', val: overview.kpis.cancelledOrders },
              { label: 'Low-Stock Variants', val: overview.kpis.lowStockCount },
            ].map((kpi) => (
              <div key={kpi.label} className="border border-[#E8DCC8] bg-[#FFFDF9] p-5">
                <p className="text-xs text-[#292323]/65">{kpi.label}</p>
                <p className="mt-2 font-serif-display text-3xl font-semibold text-[#292323]">
                  {kpi.val}
                </p>
              </div>
            ))}
          </div>

          <div className="grid gap-8 lg:grid-cols-12">
            {/* Low Stock Alerts */}
            <div className="lg:col-span-6 border border-[#E8DCC8] bg-[#FFFDF9] p-6 space-y-4">
              <div className="flex items-center gap-2 text-[#800020]">
                <AlertTriangle className="h-4 w-4" />
                <h2 className="font-serif-display text-xl font-semibold">
                  Low-Stock Variant Alerts
                </h2>
              </div>
              {overview.lowStockProducts.length === 0 ? (
                <p className="text-xs text-[#292323]/70">All SKU variants are adequately stocked.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs tabular-nums">
                    <thead className="border-b border-[#E8DCC8] text-[#292323]/65">
                      <tr>
                        <th className="py-2">Variant SKU</th>
                        <th className="py-2">Product</th>
                        <th className="py-2 text-right">Stock</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E8DCC8]/60">
                      {overview.lowStockProducts.map((ls) => (
                        <tr key={ls.variantId}>
                          <td className="py-2 font-mono-tabular">{ls.variantSku}</td>
                          <td className="py-2">
                            {ls.productName} ({ls.size})
                          </td>
                          <td className="py-2 text-right font-semibold text-[#800020]">
                            {ls.stockQuantity}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* Category Revenue Breakdown */}
            <div className="lg:col-span-6 border border-[#E8DCC8] bg-[#FFFDF9] p-6 space-y-4">
              <h2 className="font-serif-display text-xl font-semibold text-[#292323]">
                Sales by Category
              </h2>
              {overview.categoryBreakdown.length === 0 ? (
                <p className="text-xs text-[#292323]/70">
                  Category sales analytics populate automatically as orders are placed.
                </p>
              ) : (
                <table className="w-full text-left text-xs tabular-nums">
                  <thead className="border-b border-[#E8DCC8] text-[#292323]/65">
                    <tr>
                      <th className="py-2">Category</th>
                      <th className="py-2 text-right">Units</th>
                      <th className="py-2 text-right">Revenue</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E8DCC8]/60">
                    {overview.categoryBreakdown.map((c) => (
                      <tr key={c.category}>
                        <td className="py-2 font-medium">{c.category}</td>
                        <td className="py-2 text-right">{c.units}</td>
                        <td className="py-2 text-right font-semibold">{formatInr(c.revenueInr)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB: PRODUCTS & CATEGORIES */}
      {tab === 'products' && (
        <div className="space-y-10">
          <div className="grid gap-8 lg:grid-cols-12">
            <form
              onSubmit={handleCreateProduct}
              className="lg:col-span-8 border border-[#E8DCC8] bg-[#FFFDF9] p-6 space-y-4"
            >
              <h2 className="font-serif-display text-2xl font-semibold text-[#292323]">
                Add New Garment
              </h2>
              <div className="grid gap-3 sm:grid-cols-3">
                <input
                  type="text"
                  required
                  placeholder="SKU (e.g. YV-SK-901)"
                  value={newSku}
                  onChange={(e) => setNewSku(e.target.value)}
                  className="border border-[#E8DCC8] bg-[#FFF8ED] px-3 py-2 text-sm font-mono-tabular"
                />
                <input
                  type="text"
                  required
                  placeholder="Product Name"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  className="sm:col-span-2 border border-[#E8DCC8] bg-[#FFF8ED] px-3 py-2 text-sm"
                />
                <select
                  value={newCatId}
                  onChange={(e) => setNewCatId(e.target.value)}
                  className="border border-[#E8DCC8] bg-[#FFF8ED] px-3 py-2 text-sm"
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
                <input
                  type="number"
                  required
                  placeholder="Price (INR)"
                  value={newPrice}
                  onChange={(e) => setNewPrice(e.target.value)}
                  className="border border-[#E8DCC8] bg-[#FFF8ED] px-3 py-2 text-sm"
                />
                <input
                  type="number"
                  required
                  placeholder="Initial Stock / Size"
                  value={newStock}
                  onChange={(e) => setNewStock(e.target.value)}
                  className="border border-[#E8DCC8] bg-[#FFF8ED] px-3 py-2 text-sm"
                />
                <input
                  type="text"
                  required
                  placeholder="Fabric"
                  value={newFabric}
                  onChange={(e) => setNewFabric(e.target.value)}
                  className="border border-[#E8DCC8] bg-[#FFF8ED] px-3 py-2 text-sm"
                />
                <input
                  type="text"
                  required
                  placeholder="Occasion"
                  value={newOccasion}
                  onChange={(e) => setNewOccasion(e.target.value)}
                  className="border border-[#E8DCC8] bg-[#FFF8ED] px-3 py-2 text-sm"
                />
              </div>
              <textarea
                rows={2}
                required
                placeholder="Garment description & embroidery details"
                value={newDesc}
                onChange={(e) => setNewDesc(e.target.value)}
                className="w-full border border-[#E8DCC8] bg-[#FFF8ED] px-3 py-2 text-sm"
              />
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 bg-[#800020] px-5 py-2.5 text-xs font-medium text-[#FFF8ED]"
              >
                <Plus className="h-3.5 w-3.5" /> Create Product
              </button>
            </form>

            <form
              onSubmit={handleCreateCategory}
              className="lg:col-span-4 border border-[#E8DCC8] bg-[#FFFDF9] p-6 space-y-4"
            >
              <h2 className="font-serif-display text-2xl font-semibold text-[#292323]">
                Add Category
              </h2>
              <input
                type="text"
                required
                placeholder="Category Name"
                value={catName}
                onChange={(e) => setCatName(e.target.value)}
                className="w-full border border-[#E8DCC8] bg-[#FFF8ED] px-3 py-2 text-sm"
              />
              <textarea
                rows={3}
                required
                placeholder="Category Description"
                value={catDesc}
                onChange={(e) => setCatDesc(e.target.value)}
                className="w-full border border-[#E8DCC8] bg-[#FFF8ED] px-3 py-2 text-sm"
              />
              <button
                type="submit"
                className="bg-[#800020] px-5 py-2.5 text-xs font-medium text-[#FFF8ED]"
              >
                Save Category
              </button>
            </form>
          </div>

          <div className="overflow-x-auto border border-[#E8DCC8] bg-[#FFFDF9]">
            <table className="w-full text-left text-xs tabular-nums">
              <thead className="border-b border-[#E8DCC8] bg-[#F4EBDD] font-semibold text-[#5C1020]">
                <tr>
                  <th className="px-4 py-3">SKU</th>
                  <th className="px-4 py-3">Product Name</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3 text-right">Price</th>
                  <th className="px-4 py-3 text-right">Stock</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E8DCC8]/70">
                {products.map((p) => (
                  <tr key={p.id}>
                    <td className="px-4 py-3 font-mono-tabular">{p.sku}</td>
                    <td className="px-4 py-3 font-medium">{p.name}</td>
                    <td className="px-4 py-3">{p.categoryName}</td>
                    <td className="px-4 py-3 text-right">
                      {formatInr(p.discountPriceInr ?? p.priceInr)}
                    </td>
                    <td className="px-4 py-3 text-right">{p.totalStock}</td>
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        onClick={() => handleToggleProductActive(p.id, p.isActive)}
                        className="underline text-[#800020]"
                      >
                        {p.isActive ? 'Enabled' : 'Disabled'}
                      </button>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => handleDeleteProduct(p.id)}
                        className="text-[#800020] hover:opacity-75"
                      >
                        <Trash2 className="h-4 w-4 inline" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB: INVENTORY */}
      {tab === 'inventory' && (
        <div className="overflow-x-auto border border-[#E8DCC8] bg-[#FFFDF9]">
          <table className="w-full text-left text-xs tabular-nums">
            <thead className="border-b border-[#E8DCC8] bg-[#F4EBDD] font-semibold text-[#5C1020]">
              <tr>
                <th className="px-4 py-3">Variant SKU</th>
                <th className="px-4 py-3">Garment</th>
                <th className="px-4 py-3">Size / Color</th>
                <th className="px-4 py-3">Current Stock</th>
                <th className="px-4 py-3">Update Stock</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E8DCC8]/70">
              {products.flatMap((p) =>
                p.variants.map((v) => (
                  <tr key={v.id}>
                    <td className="px-4 py-2.5 font-mono-tabular">{v.variantSku}</td>
                    <td className="px-4 py-2.5">{p.name}</td>
                    <td className="px-4 py-2.5">
                      {v.size} · {v.color}
                    </td>
                    <td
                      className={`px-4 py-2.5 font-semibold ${
                        v.stockQuantity <= v.lowStockThreshold ? 'text-[#800020]' : ''
                      }`}
                    >
                      {v.stockQuantity}
                    </td>
                    <td className="px-4 py-2.5 flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleUpdateStock(v.id, v.stockQuantity + 5)}
                        className="border border-[#E8DCC8] px-2.5 py-1 hover:border-[#800020]"
                      >
                        +5 Units
                      </button>
                      <button
                        type="button"
                        onClick={() => handleUpdateStock(v.id, Math.max(0, v.stockQuantity - 1))}
                        className="border border-[#E8DCC8] px-2.5 py-1 hover:border-[#800020]"
                      >
                        -1 Unit
                      </button>
                    </td>
                  </tr>
                )),
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* TAB: ORDERS & RETURNS */}
      {tab === 'orders' && (
        <div className="space-y-8">
          <div className="overflow-x-auto border border-[#E8DCC8] bg-[#FFFDF9]">
            <table className="w-full text-left text-xs tabular-nums">
              <thead className="border-b border-[#E8DCC8] bg-[#F4EBDD] font-semibold text-[#5C1020]">
                <tr>
                  <th className="px-4 py-3">Order #</th>
                  <th className="px-4 py-3">Customer</th>
                  <th className="px-4 py-3 text-right">Total</th>
                  <th className="px-4 py-3">Payment</th>
                  <th className="px-4 py-3">Order Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E8DCC8]/70">
                {orders.map((o) => (
                  <tr key={o.id}>
                    <td className="px-4 py-3 font-mono-tabular font-semibold">{o.orderNumber}</td>
                    <td className="px-4 py-3">
                      {o.customerName}
                      <div className="text-[#292323]/60">{o.customerEmail}</div>
                    </td>
                    <td className="px-4 py-3 text-right font-semibold">{formatInr(o.totalInr)}</td>
                    <td className="px-4 py-3 uppercase">
                      {o.paymentMethod} ({o.paymentStatus})
                    </td>
                    <td className="px-4 py-3">
                      <select
                        value={o.orderStatus}
                        onChange={(e) => handleUpdateOrderStatus(o.id, e.target.value)}
                        className="border border-[#E8DCC8] bg-[#FFF8ED] px-2 py-1 text-xs"
                      >
                        {['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'].map(
                          (st) => (
                            <option key={st} value={st}>
                              {st}
                            </option>
                          ),
                        )}
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="border border-[#E8DCC8] bg-[#FFFDF9] p-6 space-y-4">
            <h2 className="font-serif-display text-2xl font-semibold text-[#292323]">
              Return & Exchange Requests ({returnsList.length})
            </h2>
            {returnsList.length === 0 ? (
              <p className="text-xs text-[#292323]/70">No return requests submitted yet.</p>
            ) : (
              <div className="space-y-3">
                {returnsList.map((r) => (
                  <div
                    key={r.id}
                    className="flex flex-wrap items-center justify-between gap-4 border border-[#E8DCC8] p-4 text-xs"
                  >
                    <div>
                      <p className="font-semibold">
                        Order ID #{r.orderId} · {r.resolutionType.toUpperCase()}
                      </p>
                      <p className="text-[#292323]/75">{r.reason}</p>
                    </div>
                    <select
                      value={r.status}
                      onChange={(e) => handleUpdateReturnStatus(r.id, e.target.value)}
                      className="border border-[#E8DCC8] bg-[#FFF8ED] px-2 py-1 text-xs"
                    >
                      {['requested', 'approved', 'picked_up', 'refunded', 'rejected'].map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB: CUSTOMERS & ENQUIRIES */}
      {tab === 'customers' && (
        <div className="space-y-8">
          <div className="overflow-x-auto border border-[#E8DCC8] bg-[#FFFDF9]">
            <table className="w-full text-left text-xs tabular-nums">
              <thead className="border-b border-[#E8DCC8] bg-[#F4EBDD] font-semibold text-[#5C1020]">
                <tr>
                  <th className="px-4 py-3">Customer</th>
                  <th className="px-4 py-3">Email</th>
                  <th className="px-4 py-3 text-right">Orders</th>
                  <th className="px-4 py-3 text-right">Total Spend</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E8DCC8]/70">
                {customers.map((c) => (
                  <tr key={c.id}>
                    <td className="px-4 py-3 font-medium">{c.fullName}</td>
                    <td className="px-4 py-3">{c.email}</td>
                    <td className="px-4 py-3 text-right">{c.orderCount}</td>
                    <td className="px-4 py-3 text-right font-semibold">
                      {formatInr(c.totalSpendInr)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="grid gap-8 lg:grid-cols-12">
            <div className="lg:col-span-8 border border-[#E8DCC8] bg-[#FFFDF9] p-6 space-y-4">
              <h2 className="font-serif-display text-2xl font-semibold text-[#292323]">
                Customer Enquiries ({enquiries.length})
              </h2>
              {enquiries.map((enq) => (
                <div key={enq.id} className="border border-[#E8DCC8] p-4 text-xs space-y-1">
                  <div className="flex justify-between font-semibold">
                    <span>
                      {enq.name} ({enq.email})
                    </span>
                    <span className="uppercase text-[#800020]">{enq.status}</span>
                  </div>
                  <p className="font-medium text-[#5C1020]">{enq.subject}</p>
                  <p className="text-[#292323]/80">{enq.message}</p>
                </div>
              ))}
            </div>

            <div className="lg:col-span-4 border border-[#E8DCC8] bg-[#FFFDF9] p-6 space-y-3">
              <h2 className="font-serif-display text-2xl font-semibold text-[#292323]">
                Newsletter ({subscribers.length})
              </h2>
              <ul className="space-y-1.5 text-xs text-[#292323]/80">
                {subscribers.map((s) => (
                  <li key={s.id} className="border-b border-[#E8DCC8]/50 pb-1">
                    {s.email}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* TAB: PAYMENTS & COUPONS */}
      {tab === 'payments' && (
        <div className="space-y-8">
          <div className="overflow-x-auto border border-[#E8DCC8] bg-[#FFFDF9]">
            <table className="w-full text-left text-xs tabular-nums">
              <thead className="border-b border-[#E8DCC8] bg-[#F4EBDD] font-semibold text-[#5C1020]">
                <tr>
                  <th className="px-4 py-3">Order #</th>
                  <th className="px-4 py-3">Customer</th>
                  <th className="px-4 py-3">Gateway</th>
                  <th className="px-4 py-3 text-right">Amount</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E8DCC8]/70">
                {paymentsList.map((p) => (
                  <tr key={p.id}>
                    <td className="px-4 py-3 font-mono-tabular">{p.orderNumber}</td>
                    <td className="px-4 py-3">{p.customerName}</td>
                    <td className="px-4 py-3 uppercase">{p.gateway}</td>
                    <td className="px-4 py-3 text-right font-semibold">{formatInr(p.amountInr)}</td>
                    <td className="px-4 py-3 capitalize">{p.status}</td>
                    <td className="px-4 py-3 text-right">
                      {p.refundStatus !== 'refunded' && (
                        <button
                          type="button"
                          onClick={async () => {
                            await apiRequest(`/api/admin/payments/${p.id}/refund`, {
                              method: 'PATCH',
                            });
                            loadAllAdminData();
                          }}
                          className="text-[#800020] underline"
                        >
                          Mark Refunded
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="grid gap-8 lg:grid-cols-12">
            <form
              onSubmit={handleCreateCoupon}
              className="lg:col-span-5 border border-[#E8DCC8] bg-[#FFFDF9] p-6 space-y-4"
            >
              <h2 className="font-serif-display text-2xl font-semibold text-[#292323]">
                Create Discount Coupon
              </h2>
              <input
                type="text"
                required
                placeholder="Code (e.g. DIWALI20)"
                value={cCode}
                onChange={(e) => setCCode(e.target.value)}
                className="w-full border border-[#E8DCC8] bg-[#FFF8ED] px-3 py-2 text-sm uppercase font-mono-tabular"
              />
              <input
                type="text"
                required
                placeholder="Description"
                value={cDesc}
                onChange={(e) => setCDesc(e.target.value)}
                className="w-full border border-[#E8DCC8] bg-[#FFF8ED] px-3 py-2 text-sm"
              />
              <div className="grid grid-cols-3 gap-2">
                <select
                  value={cType}
                  onChange={(e) => setCType(e.target.value as 'percentage' | 'fixed')}
                  className="border border-[#E8DCC8] bg-[#FFF8ED] px-2 py-2 text-sm"
                >
                  <option value="percentage">% Off</option>
                  <option value="fixed">₹ Off</option>
                </select>
                <input
                  type="number"
                  required
                  placeholder="Value"
                  value={cVal}
                  onChange={(e) => setCVal(e.target.value)}
                  className="border border-[#E8DCC8] bg-[#FFF8ED] px-3 py-2 text-sm"
                />
                <input
                  type="number"
                  required
                  placeholder="Min ₹"
                  value={cMin}
                  onChange={(e) => setCMin(e.target.value)}
                  className="border border-[#E8DCC8] bg-[#FFF8ED] px-3 py-2 text-sm"
                />
              </div>
              <button
                type="submit"
                className="bg-[#800020] px-5 py-2.5 text-xs font-medium text-[#FFF8ED]"
              >
                Create Coupon
              </button>
            </form>

            <div className="lg:col-span-7 border border-[#E8DCC8] bg-[#FFFDF9] p-6 space-y-3">
              <h2 className="font-serif-display text-2xl font-semibold text-[#292323]">
                Active & Past Coupons
              </h2>
              {couponsList.map((c) => (
                <div
                  key={c.id}
                  className="flex items-center justify-between border border-[#E8DCC8] p-3 text-xs"
                >
                  <div>
                    <p className="font-mono-tabular font-semibold text-[#800020]">{c.code}</p>
                    <p className="text-[#292323]/75">{c.description}</p>
                  </div>
                  <button
                    type="button"
                    onClick={async () => {
                      await apiRequest(`/api/admin/coupons/${c.id}`, {
                        method: 'PATCH',
                        body: JSON.stringify({ isActive: !c.isActive }),
                      });
                      loadAllAdminData();
                    }}
                    className="underline text-[#5C1020]"
                  >
                    {c.isActive ? 'Active (Disable)' : 'Inactive (Enable)'}
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB: WEBSITE CONTENT CMS */}
      {tab === 'cms' && (
        <div className="border border-[#E8DCC8] bg-[#FFFDF9] p-6 space-y-6">
          <div>
            <h2 className="font-serif-display text-2xl font-semibold text-[#292323]">
              Storefront Editorial Copy Management
            </h2>
            <p className="text-xs text-[#292323]/70 mt-1">
              Changes saved here persist in Cloud SQL and immediately update the live storefront.
            </p>
          </div>
          <div className="space-y-4">
            {cmsItems.map((item) => (
              <CmsEditorRow key={item.key} item={item} onSave={handleSaveCms} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function CmsEditorRow({
  item,
  onSave,
}: {
  item: { key: string; value: string };
  onSave: (key: string, value: string) => void;
}) {
  const [val, setVal] = useState(item.value);
  return (
    <div className="border border-[#E8DCC8] p-4 space-y-2">
      <label className="block text-xs font-mono-tabular font-semibold text-[#5C1020]">
        {item.key}
      </label>
      <div className="flex flex-col sm:flex-row gap-3">
        <input
          type="text"
          value={val}
          onChange={(e) => setVal(e.target.value)}
          className="flex-1 border border-[#E8DCC8] bg-[#FFF8ED] px-3 py-2 text-sm"
        />
        <button
          type="button"
          onClick={() => onSave(item.key, val)}
          className="bg-[#800020] px-4 py-2 text-xs font-medium text-[#FFF8ED] shrink-0"
        >
          Save Copy
        </button>
      </div>
    </div>
  );
}
