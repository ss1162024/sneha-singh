import { Search, SlidersHorizontal, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { ProductCard } from '../components/ProductCard.tsx';
import { apiRequest } from '../lib/api.ts';
import { filterBundledProducts } from '../lib/storefrontSnapshot.ts';
import type { Category, Product } from '../types.ts';

interface ShopPageProps {
  categories: Category[];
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

const OCCASIONS = ['Festive', 'Wedding', 'Party & Evening', 'Daily & Office'];
const EMBROIDERIES = ['Zari', 'Zardozi', 'Gota Patti', 'Chikankari', 'Threadwork', 'Mirror Work', 'Minimal Piping'];
const SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL'];

export function ShopPage({
  categories,
  initialCategory = 'all',
  initialOccasion = 'all',
  initialCollection = 'all',
  wishlistIds,
  mode = 'shop',
  onOpenProduct,
  onToggleWishlist,
  onQuickAdd,
}: ShopPageProps) {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [search, setSearch] = useState('');
  const [category, setCategory] = useState(initialCategory);
  const [occasion, setOccasion] = useState(initialOccasion);
  const [fabric, setFabric] = useState('all');
  const [embroidery, setEmbroidery] = useState('all');
  const [size, setSize] = useState('all');
  const [collection, setCollection] = useState(initialCollection);
  const [maxPrice, setMaxPrice] = useState('30000');
  const [sort, setSort] = useState('newest');
  const [inStockOnly, setInStockOnly] = useState(false);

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
    async function loadCatalog() {
      setLoading(true);
      setError(null);
      try {
        const params = new URLSearchParams();
        if (category !== 'all') params.set('category', category);
        if (occasion !== 'all') params.set('occasion', occasion);
        if (fabric !== 'all') params.set('fabric', fabric);
        if (embroidery !== 'all') params.set('embroidery', embroidery);
        if (size !== 'all') params.set('size', size);
        if (collection !== 'all') params.set('collection', collection);
        if (search.trim()) params.set('search', search.trim());
        if (maxPrice && maxPrice !== '30000') params.set('maxPrice', maxPrice);
        params.set('sort', sort);

        const data = await apiRequest<{ products: Product[] }>(
          `/api/store/products?${params.toString()}`,
          { skipAuth: true },
        );
        if (active) {
          const list = inStockOnly ? data.products.filter((p) => p.inStock) : data.products;
          setProducts(list);
        }
      } catch {
        if (active) {
          setProducts(
            filterBundledProducts({
              category,
              occasion,
              fabric,
              embroidery,
              size,
              collection,
              search,
              maxPrice: maxPrice && maxPrice !== '30000' ? Number(maxPrice) : undefined,
              sort,
              inStockOnly,
            }),
          );
          setError(null);
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    loadCatalog();
    return () => {
      active = false;
    };
  }, [category, occasion, fabric, embroidery, size, collection, search, maxPrice, sort, inStockOnly]);

  function resetFilters() {
    setSearch('');
    setCategory('all');
    setOccasion('all');
    setFabric('all');
    setEmbroidery('all');
    setSize('all');
    setCollection('all');
    setMaxPrice('30000');
    setSort('newest');
    setInStockOnly(false);
  }

  return (
    <div className="mx-auto max-w-7xl px-6 py-12">
      <div className="border-b border-[#E8DCC8] pb-6 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium tracking-[0.16em] uppercase text-[#800020]">
            {mode === 'collections' ? 'Curated Indian Ethnic Edits' : 'Complete Garment Catalog'}
          </p>
          <h1 className="mt-1 font-serif-display text-4xl font-semibold text-[#292323]">
            {mode === 'collections' ? 'Seasonal & Bridal Collections' : 'Shop YOUNIQUE VASTRA'}
          </h1>
          <p className="mt-2 text-sm text-[#292323]/70">
            Filter by silhouette, weave, hand embroidery, occasion, size, and budget. All sample pieces are labeled as demo catalog items.
          </p>
        </div>

        <div className="flex items-center gap-3">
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

      {mode === 'collections' && (
        <div className="mt-6 flex flex-wrap gap-2">
          {[
            { label: 'All Collections', occ: 'all', cat: 'all' },
            { label: 'Wedding & Bridal', occ: 'Wedding', cat: 'wedding-bridal-collection' },
            { label: 'Festive Couture', occ: 'Festive', cat: 'all' },
            { label: 'Party & Reception', occ: 'Party & Evening', cat: 'all' },
            { label: 'Office & Daily Ethnic', occ: 'Daily & Office', cat: 'all' },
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
              <option value="all">All Categories</option>
              {categories.map((c) => (
                <option key={c.id} value={c.slug}>
                  {c.name}
                </option>
              ))}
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
              Embroidery & Craft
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
              min={2500}
              max={30000}
              step={500}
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

        {/* Product Grid */}
        <div className="lg:col-span-9">
          {loading ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <div
                  key={n}
                  className="h-96 border border-[#E8DCC8] bg-[#F4EBDD]/50 animate-pulse"
                />
              ))}
            </div>
          ) : error ? (
            <div className="border border-[#800020]/40 bg-[#FFFDF9] p-8 text-center">
              <p className="text-sm text-[#800020]">{error}</p>
            </div>
          ) : products.length === 0 ? (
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
          ) : (
            <>
              <p className="mb-4 text-xs text-[#292323]/65 tabular-nums">
                Showing {products.length} {products.length === 1 ? 'garment' : 'garments'}
              </p>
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
            </>
          )}
        </div>
      </div>
    </div>
  );
}
