import { LayoutGrid, List, Search, ShoppingBag, SlidersHorizontal, X } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { ProductCard } from '../components/ProductCard.tsx';
import { apiRequest, formatInr } from '../lib/api.ts';
import { filterBundledProducts } from '../lib/storefrontSnapshot.ts';
import type { Category, Product } from '../types.ts';

interface ShopPageProps {
  categories: Category[];
  catalogProducts?: Product[];
  dataSource?: 'preview' | 'live';
  initialCategory?: string;
  initialOccasion?: string;
  initialCollection?: string;
  wishlistIds: number[];
  mode?: 'shop' | 'collections';
  onOpenProduct: (slug: string) => void;
  onToggleWishlist: (productId: number) => void;
  onQuickAdd: (product: Product) => void;
}

const FABRICS = [
  'Chanderi Silk',
  'Banarasi Silk',
  'Silk Velvet',
  'Mulmul Cotton',
  'Cotton Silk',
  'Georgette',
  'Organza',
  'Raw Silk',
  'Silk Crepe',
  'Maheshwari Silk',
  'Handloom Cotton',
];

const OCCASIONS = ['Festive', 'Party & Evening', 'Daily & Office'];
const EMBROIDERIES = [
  'Zari',
  'Zardozi',
  'Gota Patti',
  'Chikankari',
  'Threadwork',
  'Mirror Work',
  'Minimal Piping',
];
const SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL'];

function applyLocalFilters(
  source: Product[],
  filters: {
    category: string;
    occasion: string;
    fabric: string;
    embroidery: string;
    size: string;
    collection: string;
    search: string;
    maxPrice: string;
    sort: string;
    inStockOnly: boolean;
  },
): Product[] {
  let list = [...source];

  if (filters.category !== 'all') {
    list = list.filter(
      (p) => p.categorySlug === filters.category || p.categoryName === filters.category,
    );
  }
  if (filters.occasion !== 'all') {
    list = list.filter((p) => p.occasion === filters.occasion);
  }
  if (filters.fabric !== 'all') {
    list = list.filter((p) => p.fabric === filters.fabric);
  }
  if (filters.embroidery !== 'all') {
    list = list.filter((p) => p.embroidery === filters.embroidery);
  }
  if (filters.collection !== 'all') {
    list = list.filter((p) => p.collectionTag === filters.collection);
  }
  if (filters.size !== 'all') {
    list = list.filter((p) => p.sizes.includes(filters.size));
  }
  if (filters.maxPrice && filters.maxPrice !== '5000' && !Number.isNaN(Number(filters.maxPrice))) {
    const max = Number(filters.maxPrice);
    list = list.filter((p) => p.effectivePriceInr <= max);
  }
  if (filters.search.trim()) {
    const q = filters.search.trim().toLowerCase();
    list = list.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.fabric.toLowerCase().includes(q) ||
        p.embroidery.toLowerCase().includes(q) ||
        p.collectionTag.toLowerCase().includes(q) ||
        p.occasion.toLowerCase().includes(q),
    );
  }
  if (filters.inStockOnly) {
    list = list.filter((p) => p.inStock);
  }

  if (filters.sort === 'price_asc') {
    list.sort((a, b) => a.effectivePriceInr - b.effectivePriceInr);
  } else if (filters.sort === 'price_desc') {
    list.sort((a, b) => b.effectivePriceInr - a.effectivePriceInr);
  } else if (filters.sort === 'bestsellers') {
    list.sort((a, b) => Number(b.isBestSeller) - Number(a.isBestSeller));
  } else if (filters.sort === 'popular') {
    list.sort((a, b) => Number(b.isTrending) - Number(a.isTrending));
  } else {
    list.sort((a, b) => b.id - a.id);
  }

  return list;
}

export function ShopPage({
  categories,
  catalogProducts,
  dataSource = 'live',
  initialCategory = 'all',
  initialOccasion = 'all',
  initialCollection = 'all',
  wishlistIds,
  mode = 'shop',
  onOpenProduct,
  onToggleWishlist,
  onQuickAdd,
}: ShopPageProps) {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState(initialCategory);
  const [occasion, setOccasion] = useState(initialOccasion);
  const [fabric, setFabric] = useState('all');
  const [embroidery, setEmbroidery] = useState('all');
  const [size, setSize] = useState('all');
  const [collection, setCollection] = useState(initialCollection);
  const [maxPrice, setMaxPrice] = useState('5000');
  const [sort, setSort] = useState('newest');
  const [inStockOnly, setInStockOnly] = useState(false);
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid');

  const localBaseProducts = useMemo(
    () =>
      catalogProducts && catalogProducts.length > 0
        ? catalogProducts
        : filterBundledProducts({}),
    [catalogProducts],
  );

  const [products, setProducts] = useState<Product[]>(() =>
    applyLocalFilters(localBaseProducts, {
      category: initialCategory,
      occasion: initialOccasion,
      fabric: 'all',
      embroidery: 'all',
      size: 'all',
      collection: initialCollection,
      search: '',
      maxPrice: '5000',
      sort: 'newest',
      inStockOnly: false,
    }),
  );
  const [syncing, setSyncing] = useState(false);
  const [activeSource, setActiveSource] = useState<'live' | 'preview'>(dataSource);

  useEffect(() => {
    setActiveSource(dataSource);
  }, [dataSource]);

  useEffect(() => {
    setCategory(initialCategory);
  }, [initialCategory]);

  useEffect(() => {
    setOccasion(initialOccasion);
  }, [initialOccasion]);

  useEffect(() => {
    setCollection(initialCollection);
  }, [initialCollection]);

  useEffect(() => {
    let active = true;
    const currentFilters = {
      category,
      occasion,
      fabric,
      embroidery,
      size,
      collection,
      search,
      maxPrice,
      sort,
      inStockOnly,
    };

    // Update immediately from available local/synced catalog so zero blank frames appear
    setProducts(applyLocalFilters(localBaseProducts, currentFilters));

    async function syncFromServer() {
      setSyncing(true);
      try {
        const params = new URLSearchParams();
        if (category !== 'all') params.set('category', category);
        if (occasion !== 'all') params.set('occasion', occasion);
        if (fabric !== 'all') params.set('fabric', fabric);
        if (embroidery !== 'all') params.set('embroidery', embroidery);
        if (size !== 'all') params.set('size', size);
        if (collection !== 'all') params.set('collection', collection);
        if (search.trim()) params.set('search', search.trim());
        if (maxPrice && maxPrice !== '5000') params.set('maxPrice', maxPrice);
        params.set('sort', sort);

        const data = await apiRequest<{ products: Product[] }>(
          `/api/store/products?${params.toString()}`,
          { skipAuth: true },
        );
        if (active && Array.isArray(data?.products)) {
          const list = inStockOnly ? data.products.filter((p) => p.inStock) : data.products;
          setProducts(list);
          setActiveSource('live');
        }
      } catch {
        // Keep local canonical catalog data visible when API is unreachable
        if (active) {
          setActiveSource('preview');
        }
      } finally {
        if (active) setSyncing(false);
      }
    }

    syncFromServer();
    return () => {
      active = false;
    };
  }, [
    category,
    occasion,
    fabric,
    embroidery,
    size,
    collection,
    search,
    maxPrice,
    sort,
    inStockOnly,
    localBaseProducts,
  ]);

  const catalogMetrics = useMemo(() => {
    const totalUnits = products.reduce((acc, p) => acc + p.totalStock, 0);
    const totalVariants = products.reduce((acc, p) => acc + p.variants.length, 0);
    const prices = products.map((p) => p.effectivePriceInr);
    const minPrice = prices.length > 0 ? Math.min(...prices) : null;
    const maxPriceVal = prices.length > 0 ? Math.max(...prices) : null;
    const uniqueFabrics = new Set(products.map((p) => p.fabric)).size;
    return { totalUnits, totalVariants, minPrice, maxPriceVal, uniqueFabrics };
  }, [products]);

  const collectionBreakdown = useMemo(() => {
    return categories.map((cat) => {
      const catItems = localBaseProducts.filter((p) => p.categorySlug === cat.slug);
      const prices = catItems.map((p) => p.effectivePriceInr);
      const stockUnits = catItems.reduce((acc, p) => acc + p.totalStock, 0);
      const fabrics = Array.from(new Set(catItems.map((p) => p.fabric))).slice(0, 3);
      return {
        ...cat,
        count: catItems.length,
        stockUnits,
        minPrice: prices.length > 0 ? Math.min(...prices) : null,
        maxPrice: prices.length > 0 ? Math.max(...prices) : null,
        fabrics,
      };
    });
  }, [categories, localBaseProducts]);

  function resetFilters() {
    setSearch('');
    setCategory('all');
    setOccasion('all');
    setFabric('all');
    setEmbroidery('all');
    setSize('all');
    setCollection('all');
    setMaxPrice('5000');
    setSort('newest');
    setInStockOnly(false);
  }

  return (
    <div className="mx-auto max-w-7xl px-6 py-12">
      <div className="border-b border-[#E8DCC8] pb-6 flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium tracking-[0.16em] uppercase text-[#800020]">
            {mode === 'collections' ? 'Curated Indian Ethnic Edits' : 'Complete Garment Catalog'}
          </p>
          <h1 className="mt-1 font-serif-display text-4xl font-semibold text-[#292323]">
            {mode === 'collections' ? 'Traditional Suit Collections' : 'Shop YOUNIQUE VASTRA'}
          </h1>
          <p className="mt-2 text-sm text-[#292323]/70">
            Browse straight-cut salwar suits, Punjabi Patiala sets, palazzo suits, salwar kameez,
            and Anarkali suits priced from ₹1,500 to ₹5,000.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <Search className="h-4 w-4 text-[#292323]/45 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search SKU, fabric, name..."
              className="pl-9 pr-4 py-2 text-sm border border-[#E8DCC8] bg-[#FFFDF9] focus:outline-2 focus:outline-[#800020] w-60"
            />
          </div>
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            aria-label="Sort products"
            className="border border-[#E8DCC8] bg-[#FFFDF9] px-3 py-2 text-sm text-[#292323] focus:outline-2 focus:outline-[#800020]"
          >
            <option value="newest">Sort: Newest</option>
            <option value="bestsellers">Sort: Best Sellers</option>
            <option value="popular">Sort: Most Popular</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
          </select>
        </div>
      </div>

      {/* Live Catalog Metrics Strip */}
      <div className="mt-6 grid gap-4 grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 border border-[#E8DCC8] bg-[#FFFDF9] p-4 text-xs">
        <div>
          <p className="uppercase tracking-wider text-[#292323]/60">Matching Styles</p>
          <p className="mt-0.5 text-base font-semibold text-[#292323] tabular-nums">
            {products.length}
          </p>
        </div>
        <div>
          <p className="uppercase tracking-wider text-[#292323]/60">SKU Variants</p>
          <p className="mt-0.5 text-base font-semibold text-[#292323] tabular-nums">
            {catalogMetrics.totalVariants}
          </p>
        </div>
        <div>
          <p className="uppercase tracking-wider text-[#292323]/60">In-Stock Units</p>
          <p className="mt-0.5 text-base font-semibold text-[#800020] tabular-nums">
            {catalogMetrics.totalUnits.toLocaleString('en-IN')} pcs
          </p>
        </div>
        <div>
          <p className="uppercase tracking-wider text-[#292323]/60">Price Range</p>
          <p className="mt-0.5 text-base font-semibold text-[#292323] tabular-nums">
            {catalogMetrics.minPrice !== null && catalogMetrics.maxPriceVal !== null
              ? `${formatInr(catalogMetrics.minPrice)} – ${formatInr(catalogMetrics.maxPriceVal)}`
              : '—'}
          </p>
        </div>
        <div className="col-span-2 sm:col-span-1">
          <p className="uppercase tracking-wider text-[#292323]/60">Fabrics · Source</p>
          <p className="mt-0.5 text-sm font-semibold text-[#5C1020] tabular-nums">
            {catalogMetrics.uniqueFabrics} Fabrics ·{' '}
            {syncing ? 'Syncing' : activeSource === 'live' ? 'Live Catalog' : 'Catalog Preview'}
          </p>
        </div>
      </div>

      {/* Collections Overview Cards (Collections Mode) */}
      {mode === 'collections' && (
        <div className="mt-8 space-y-6">
          <div className="flex flex-wrap gap-2">
            {[
              { label: 'All Suit Collections', occ: 'all', cat: 'all' },
              { label: 'Salwar Suit Sets', occ: 'all', cat: 'salwar-suit-sets' },
              { label: 'Salwar Kameez', occ: 'all', cat: 'salwar-kameez' },
              { label: 'Anarkali Suits', occ: 'all', cat: 'anarkali-suits' },
              { label: 'Festive Suits', occ: 'Festive', cat: 'all' },
              { label: 'Party & Evening', occ: 'Party & Evening', cat: 'all' },
              { label: 'Office & Daily Wear', occ: 'Daily & Office', cat: 'all' },
            ].map((preset) => (
              <button
                key={preset.label}
                type="button"
                onClick={() => {
                  setOccasion(preset.occ);
                  setCategory(preset.cat);
                }}
                className={`px-4 py-2 text-xs font-medium border transition-colors ${
                  occasion === preset.occ && category === preset.cat
                    ? 'bg-[#800020] text-[#FFF8ED] border-[#800020]'
                    : 'bg-[#FFFDF9] text-[#292323] border-[#E8DCC8] hover:border-[#800020]'
                }`}
              >
                {preset.label}
              </button>
            ))}
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {collectionBreakdown.map((col, idx) => (
              <button
                key={col.id}
                type="button"
                onClick={() => {
                  setCategory(col.slug);
                  setOccasion('all');
                }}
                className={`text-left border p-5 transition-colors flex flex-col justify-between gap-3 ${
                  category === col.slug
                    ? 'border-[#800020] bg-[#F4EBDD]'
                    : 'border-[#E8DCC8] bg-[#FFFDF9] hover:border-[#800020]'
                }`}
              >
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-[11px] text-[#800020]">
                    <span className="font-mono-tabular">0{idx + 1}.</span>
                    <span className="tabular-nums text-[#292323]/70">
                      {col.count} {col.count === 1 ? 'Style' : 'Styles'} ·{' '}
                      {col.stockUnits.toLocaleString('en-IN')} pcs
                    </span>
                  </div>
                  <h2 className="font-serif-display text-2xl font-semibold text-[#292323]">
                    {col.name}
                  </h2>
                  <p className="text-xs text-[#292323]/75 leading-relaxed">{col.description}</p>
                </div>

                <div className="pt-2.5 border-t border-[#E8DCC8]/80 flex items-center justify-between text-xs gap-2">
                  <span className="text-[#5C1020] truncate">
                    {col.fabrics.join(', ') || 'Heritage weaves'}
                  </span>
                  <span className="font-semibold text-[#292323] tabular-nums whitespace-nowrap">
                    {col.minPrice !== null ? `From ${formatInr(col.minPrice)}` : '—'}
                  </span>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="mt-8 grid gap-10 lg:grid-cols-12">
        {/* Filter Sidebar */}
        <aside className="lg:col-span-3 space-y-6 border border-[#E8DCC8] bg-[#FFFDF9] p-6 self-start">
          <div className="flex items-center justify-between border-b border-[#E8DCC8] pb-3">
            <span className="inline-flex items-center gap-2 text-sm font-semibold text-[#292323]">
              <SlidersHorizontal className="h-4 w-4 text-[#800020]" />
              Refine Catalog
            </span>
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1 text-xs text-[#800020] hover:underline"
            >
              <X className="h-3 w-3" /> Reset
            </button>
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-semibold text-[#292323]/80">Category</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full border border-[#E8DCC8] bg-[#FFF8ED] px-3 py-2 text-sm"
            >
              <option value="all">All Categories ({localBaseProducts.length})</option>
              {categories.map((c) => {
                const count = localBaseProducts.filter((p) => p.categorySlug === c.slug).length;
                return (
                  <option key={c.id} value={c.slug}>
                    {c.name} ({count})
                  </option>
                );
              })}
            </select>
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-semibold text-[#292323]/80">Occasion</label>
            <select
              value={occasion}
              onChange={(e) => setOccasion(e.target.value)}
              className="w-full border border-[#E8DCC8] bg-[#FFF8ED] px-3 py-2 text-sm"
            >
              <option value="all">All Occasions</option>
              {OCCASIONS.map((occ) => (
                <option key={occ} value={occ}>
                  {occ}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-semibold text-[#292323]/80">Fabric</label>
            <select
              value={fabric}
              onChange={(e) => setFabric(e.target.value)}
              className="w-full border border-[#E8DCC8] bg-[#FFF8ED] px-3 py-2 text-sm"
            >
              <option value="all">All Fabrics</option>
              {FABRICS.map((f) => (
                <option key={f} value={f}>
                  {f}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-semibold text-[#292323]/80">
              Embroidery &amp; Craft
            </label>
            <select
              value={embroidery}
              onChange={(e) => setEmbroidery(e.target.value)}
              className="w-full border border-[#E8DCC8] bg-[#FFF8ED] px-3 py-2 text-sm"
            >
              <option value="all">All Crafts</option>
              {EMBROIDERIES.map((em) => (
                <option key={em} value={em}>
                  {em}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-semibold text-[#292323]/80">Size</label>
            <div className="grid grid-cols-3 gap-1.5">
              <button
                type="button"
                onClick={() => setSize('all')}
                className={`py-1.5 text-xs border ${
                  size === 'all'
                    ? 'bg-[#800020] text-[#FFF8ED] border-[#800020]'
                    : 'bg-[#FFF8ED] border-[#E8DCC8]'
                }`}
              >
                All
              </button>
              {SIZES.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setSize(s)}
                  className={`py-1.5 text-xs border ${
                    size === s
                      ? 'bg-[#800020] text-[#FFF8ED] border-[#800020]'
                      : 'bg-[#FFF8ED] border-[#E8DCC8]'
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex justify-between text-xs font-semibold text-[#292323]/80">
              <span>Max Price</span>
              <span className="font-mono-tabular">₹{Number(maxPrice).toLocaleString('en-IN')}</span>
            </div>
            <input
              type="range"
              min={1500}
              max={5000}
              step={100}
              value={maxPrice}
              onChange={(e) => setMaxPrice(e.target.value)}
              className="w-full accent-[#800020]"
            />
          </div>

          <label className="flex items-center gap-2 text-xs text-[#292323]/80 pt-2 border-t border-[#E8DCC8]">
            <input
              type="checkbox"
              checked={inStockOnly}
              onChange={(e) => setInStockOnly(e.target.checked)}
              className="accent-[#800020]"
            />
            <span>Show In-Stock Garments Only</span>
          </label>
        </aside>

        {/* Product Grid / Catalog Data Table */}
        <div className="lg:col-span-9">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-[#292323]/70 tabular-nums">
              Showing <strong className="text-[#292323]">{products.length}</strong>{' '}
              {products.length === 1 ? 'garment' : 'garments'}
              {collection !== 'all' ? ` in ${collection}` : ''}
            </p>

            <div className="inline-flex border border-[#E8DCC8] bg-[#FFFDF9] p-0.5 text-xs">
              <button
                type="button"
                onClick={() => setViewMode('grid')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 font-medium transition-colors ${
                  viewMode === 'grid'
                    ? 'bg-[#800020] text-[#FFF8ED]'
                    : 'text-[#292323]/75 hover:text-[#292323]'
                }`}
              >
                <LayoutGrid className="h-3.5 w-3.5" />
                <span>Cards</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode('table')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 font-medium transition-colors ${
                  viewMode === 'table'
                    ? 'bg-[#800020] text-[#FFF8ED]'
                    : 'text-[#292323]/75 hover:text-[#292323]'
                }`}
              >
                <List className="h-3.5 w-3.5" />
                <span>Catalog Table</span>
              </button>
            </div>
          </div>

          {products.length === 0 ? (
            <div className="border border-[#E8DCC8] bg-[#FFFDF9] p-12 text-center">
              <p className="font-serif-display text-2xl text-[#292323]">
                No garments match those filter criteria
              </p>
              <p className="mt-2 text-sm text-[#292323]/70">
                Try clearing a fabric or price filter to explore the wider YOUNIQUE VASTRA catalog.
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="mt-5 bg-[#800020] px-5 py-2.5 text-xs font-medium text-[#FFF8ED]"
              >
                Reset All Filters
              </button>
            </div>
          ) : viewMode === 'grid' ? (
            <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {products.map((product) => (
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
          ) : (
            <div className="overflow-x-auto border border-[#E8DCC8] bg-[#FFFDF9]">
              <table className="w-full min-w-[760px] text-left text-xs">
                <thead className="bg-[#F4EBDD] border-b border-[#E8DCC8] text-[11px] uppercase tracking-wider text-[#5C1020]">
                  <tr>
                    <th className="py-3 px-4 font-semibold">SKU</th>
                    <th className="py-3 px-4 font-semibold">Garment</th>
                    <th className="py-3 px-4 font-semibold">Category</th>
                    <th className="py-3 px-4 font-semibold">Fabric &amp; Craft</th>
                    <th className="py-3 px-4 font-semibold">Occasion</th>
                    <th className="py-3 px-4 font-semibold text-right">Stock</th>
                    <th className="py-3 px-4 font-semibold text-right">Price</th>
                    <th className="py-3 px-4 font-semibold text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E8DCC8]/70">
                  {products.map((p) => {
                    const hasDiscount =
                      p.discountPriceInr !== null && p.discountPriceInr < p.priceInr;
                    return (
                      <tr key={p.id} className="hover:bg-[#FFF8ED]/70 transition-colors">
                        <td className="py-3 px-4 font-mono-tabular text-[#5C1020] whitespace-nowrap">
                          {p.sku}
                        </td>
                        <td className="py-3 px-4">
                          <button
                            type="button"
                            onClick={() => onOpenProduct(p.slug)}
                            className="font-serif-display text-base font-semibold text-[#292323] hover:text-[#800020] text-left"
                          >
                            {p.name}
                          </button>
                          <p className="text-[11px] text-[#292323]/60">
                            Sizes: {p.sizes.join(', ')}
                          </p>
                        </td>
                        <td className="py-3 px-4 text-[#292323]/80 whitespace-nowrap">
                          {p.categoryName}
                        </td>
                        <td className="py-3 px-4 text-[#292323]/80 whitespace-nowrap">
                          {p.fabric} · {p.embroidery}
                        </td>
                        <td className="py-3 px-4 text-[#292323]/75 whitespace-nowrap">
                          {p.occasion}
                        </td>
                        <td
                          className={`py-3 px-4 text-right tabular-nums whitespace-nowrap font-medium ${
                            p.totalStock <= 25 ? 'text-[#800020]' : 'text-[#1F4E3D]'
                          }`}
                        >
                          {p.totalStock} pcs
                        </td>
                        <td className="py-3 px-4 text-right tabular-nums whitespace-nowrap">
                          <span className="font-semibold text-[#292323]">
                            {formatInr(p.effectivePriceInr)}
                          </span>
                          {hasDiscount && (
                            <span className="block text-[10px] line-through text-[#292323]/45">
                              {formatInr(p.priceInr)}
                            </span>
                          )}
                        </td>
                        <td className="py-3 px-4 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => onOpenProduct(p.slug)}
                              className="border border-[#C5A253] px-2 py-1 text-[11px] font-medium hover:border-[#800020] hover:text-[#800020]"
                            >
                              View
                            </button>
                            <button
                              type="button"
                              disabled={!p.inStock}
                              onClick={() => onQuickAdd(p)}
                              className="inline-flex items-center gap-1 bg-[#800020] px-2 py-1 text-[11px] font-medium text-[#FFF8ED] hover:bg-[#5C1020] disabled:opacity-40"
                            >
                              <ShoppingBag className="h-3 w-3" />
                              <span>Add</span>
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
