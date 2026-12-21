import {
  DEFAULT_COUPONS,
  DEFAULT_SITE_CONTENT,
  DEMO_CATEGORIES,
  DEMO_PRODUCTS,
} from '../data/catalogData.ts';
import type { Category, Product, ProductVariant, StoreCoupon, StorefrontSummary } from '../types.ts';

export interface StorefrontSnapshotData {
  content: Record<string, string>;
  categories: Category[];
  products: Product[];
  featured: Product[];
  newArrivals: Product[];
  trending: Product[];
  bestSellers: Product[];
  activeCoupons: StoreCoupon[];
  summary: StorefrontSummary;
}

let cachedSnapshot: StorefrontSnapshotData | null = null;

export function createBundledStorefrontSnapshot(): StorefrontSnapshotData {
  if (cachedSnapshot) return cachedSnapshot;

  const content: Record<string, string> = {};
  for (const row of DEFAULT_SITE_CONTENT) {
    content[row.key] = row.value;
  }

  const categoryIdBySlug = new Map<string, number>();
  const categoryNameBySlug = new Map<string, string>();
  const baseCategories: Category[] = DEMO_CATEGORIES.map((cat, idx) => {
    const id = idx + 1;
    categoryIdBySlug.set(cat.slug, id);
    categoryNameBySlug.set(cat.slug, cat.name);
    return {
      id,
      name: cat.name,
      slug: cat.slug,
      groupName: cat.groupName,
      description: cat.description,
      displayOrder: cat.displayOrder,
      isActive: true,
    };
  });

  let variantIdSeq = 1;
  const products: Product[] = DEMO_PRODUCTS.map((p, idx) => {
    const productId = idx + 1;
    const categoryId = categoryIdBySlug.get(p.categorySlug) ?? 1;
    const categoryName = categoryNameBySlug.get(p.categorySlug) ?? 'Ethnic Wear';

    let colorSizeIdx = 0;
    const variants: ProductVariant[] = [];
    for (const color of p.colors) {
      for (const size of p.sizes) {
        colorSizeIdx++;
        const stockQuantity =
          colorSizeIdx === 1 ? p.baseStock : Math.max(2, p.baseStock - (colorSizeIdx % 4));
        const variantSku = `${p.sku}-${color.name.replace(/\s+/g, '').slice(0, 3).toUpperCase()}-${size}`;
        variants.push({
          id: variantIdSeq++,
          productId,
          size,
          color: color.name,
          colorHex: color.hex,
          variantSku,
          additionalPriceInr: 0,
          isActive: true,
          stockQuantity,
          lowStockThreshold: 5,
        });
      }
    }

    const totalStock = variants.reduce((acc, v) => acc + v.stockQuantity, 0);
    return {
      id: productId,
      sku: p.sku,
      name: p.name,
      slug: p.slug,
      categoryId,
      categoryName,
      categorySlug: p.categorySlug,
      collectionTag: p.collectionTag,
      priceInr: p.priceInr,
      discountPriceInr: p.discountPriceInr,
      effectivePriceInr: p.discountPriceInr ?? p.priceInr,
      description: p.description,
      fabric: p.fabric,
      embroidery: p.embroidery,
      occasion: p.occasion,
      careInstructions: p.careInstructions,
      deliveryInfo:
        'Dispatched within 48 hours from our Jaipur & Surat ateliers. Express 2–4 day Pan-India delivery available.',
      returnPolicy:
        '10-day effortless exchange or full refund on unworn garments with original atelier tags intact.',
      isFeatured: p.isFeatured,
      isNewArrival: p.isNewArrival,
      isBestSeller: p.isBestSeller,
      isTrending: p.isTrending,
      isDemo: true,
      isActive: true,
      totalStock,
      inStock: totalStock > 0,
      sizes: p.sizes,
      colors: p.colors,
      variants,
    };
  });

  const categories: Category[] = baseCategories.map((cat) => {
    const catProducts = products.filter((p) => p.categoryId === cat.id);
    const prices = catProducts.map((p) => p.effectivePriceInr);
    return {
      ...cat,
      productCount: catProducts.length,
      inStockCount: catProducts.filter((p) => p.inStock).length,
      minPriceInr: prices.length > 0 ? Math.min(...prices) : null,
      maxPriceInr: prices.length > 0 ? Math.max(...prices) : null,
    };
  });

  const allPrices = products.map((p) => p.effectivePriceInr);
  const summary: StorefrontSummary = {
    totalCategories: categories.length,
    totalProducts: products.length,
    totalVariants: products.reduce((acc, p) => acc + p.variants.length, 0),
    totalInStockUnits: products.reduce((acc, p) => acc + p.totalStock, 0),
    lowStockProducts: products.filter((p) =>
      p.variants.some((v) => v.stockQuantity <= v.lowStockThreshold),
    ).length,
    minPriceInr: allPrices.length > 0 ? Math.min(...allPrices) : null,
    maxPriceInr: allPrices.length > 0 ? Math.max(...allPrices) : null,
    activeCouponCount: DEFAULT_COUPONS.length,
    fabrics: Array.from(new Set(products.map((p) => p.fabric))).sort(),
    occasions: Array.from(new Set(products.map((p) => p.occasion))).sort(),
  };

  cachedSnapshot = {
    content,
    categories,
    products,
    featured: products.filter((p) => p.isFeatured).slice(0, 6),
    newArrivals: products.filter((p) => p.isNewArrival).slice(0, 6),
    trending: products.filter((p) => p.isTrending).slice(0, 6),
    bestSellers: products.filter((p) => p.isBestSeller).slice(0, 6),
    activeCoupons: DEFAULT_COUPONS.map((c) => ({
      code: c.code,
      description: c.description,
      discountType: c.discountType,
      discountValue: c.discountValue,
      minPurchaseInr: c.minPurchaseInr,
      maxDiscountInr: c.maxDiscountInr,
    })),
    summary,
  };

  return cachedSnapshot;
}

export interface CatalogFilterParams {
  category?: string;
  occasion?: string;
  fabric?: string;
  embroidery?: string;
  size?: string;
  collection?: string;
  search?: string;
  maxPrice?: number;
  sort?: string;
  inStockOnly?: boolean;
}

export function filterBundledProducts(filters: CatalogFilterParams): Product[] {
  const { products } = createBundledStorefrontSnapshot();
  let list = [...products];

  if (filters.category && filters.category !== 'all') {
    list = list.filter((p) => p.categorySlug === filters.category || p.categoryName === filters.category);
  }
  if (filters.occasion && filters.occasion !== 'all') {
    list = list.filter((p) => p.occasion === filters.occasion);
  }
  if (filters.fabric && filters.fabric !== 'all') {
    list = list.filter((p) => p.fabric === filters.fabric);
  }
  if (filters.embroidery && filters.embroidery !== 'all') {
    list = list.filter((p) => p.embroidery === filters.embroidery);
  }
  if (filters.collection && filters.collection !== 'all') {
    list = list.filter((p) => p.collectionTag === filters.collection);
  }
  if (filters.size && filters.size !== 'all') {
    list = list.filter((p) => p.sizes.includes(filters.size!));
  }
  if (typeof filters.maxPrice === 'number' && !Number.isNaN(filters.maxPrice)) {
    list = list.filter((p) => p.effectivePriceInr <= filters.maxPrice!);
  }
  if (filters.search && filters.search.trim()) {
    const q = filters.search.trim().toLowerCase();
    list = list.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.fabric.toLowerCase().includes(q) ||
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

export function findBundledProductBySlug(slug: string): Product | null {
  return createBundledStorefrontSnapshot().products.find((p) => p.slug === slug) ?? null;
}
