import { Router } from 'express';
import { and, desc, eq, gte, lte, sql } from 'drizzle-orm';
import { db } from '../db/index.ts';
import {
  categories,
  contactEnquiries,
  coupons,
  newsletterSubscribers,
  orderItems,
  orders,
  productInventory,
  productVariants,
  products,
  reviews,
  siteContent,
} from '../db/schema.ts';
import { ensureDatabaseSeeded } from '../db/seed.ts';
import { type AuthRequest, requireAuth } from '../middleware/auth.ts';

export const storeRouter = Router();

async function hydrateProducts(
  productRows: Array<typeof products.$inferSelect>,
  prefetchedCats?: Array<typeof categories.$inferSelect>,
) {
  if (productRows.length === 0) return [];
  const allCats = prefetchedCats ?? (await db.select().from(categories));
  const catMap = new Map(allCats.map((c) => [c.id, c]));

  const [allVariants, allInv] = await Promise.all([
    db.select().from(productVariants),
    db.select().from(productInventory),
  ]);
  const invMap = new Map(allInv.map((i) => [i.variantId, i]));

  const variantsByProduct = new Map<
    number,
    Array<typeof productVariants.$inferSelect & { stockQuantity: number; lowStockThreshold: number }>
  >();

  for (const v of allVariants) {
    const inv = invMap.get(v.id);
    const list = variantsByProduct.get(v.productId) ?? [];
    list.push({
      ...v,
      stockQuantity: inv?.stockQuantity ?? 0,
      lowStockThreshold: inv?.lowStockThreshold ?? 5,
    });
    variantsByProduct.set(v.productId, list);
  }

  return productRows.map((p) => {
    const variants = variantsByProduct.get(p.id) ?? [];
    const totalStock = variants.reduce((acc, v) => acc + v.stockQuantity, 0);
    const cat = catMap.get(p.categoryId);
    const sizes = Array.from(new Set(variants.map((v) => v.size)));
    const colors = Array.from(
      new Map(variants.map((v) => [v.color, { name: v.color, hex: v.colorHex }])).values(),
    );

    return {
      ...p,
      categoryName: cat?.name ?? 'Ethnic Wear',
      categorySlug: cat?.slug ?? '',
      effectivePriceInr: p.discountPriceInr ?? p.priceInr,
      totalStock,
      inStock: totalStock > 0,
      sizes,
      colors,
      variants,
    };
  });
}

storeRouter.get('/bootstrap', async (_req, res) => {
  try {
    await ensureDatabaseSeeded();
    const [cats, contentRows, activeProducts, activeCoupons] = await Promise.all([
      db.select().from(categories).where(eq(categories.isActive, true)).orderBy(categories.displayOrder),
      db.select().from(siteContent),
      db.select().from(products).where(eq(products.isActive, true)).orderBy(desc(products.id)),
      db.select().from(coupons).where(eq(coupons.isActive, true)),
    ]);

    const content: Record<string, string> = {};
    for (const row of contentRows) {
      if (row.key !== 'claimed_admin_password_hash') {
        content[row.key] = row.value;
      }
    }

    const hydrated = await hydrateProducts(activeProducts, cats);

    const enrichedCategories = cats.map((cat) => {
      const catProducts = hydrated.filter((p) => p.categoryId === cat.id);
      const prices = catProducts.map((p) => p.effectivePriceInr);
      return {
        ...cat,
        productCount: catProducts.length,
        inStockCount: catProducts.filter((p) => p.inStock).length,
        minPriceInr: prices.length > 0 ? Math.min(...prices) : null,
        maxPriceInr: prices.length > 0 ? Math.max(...prices) : null,
      };
    });

    const allPrices = hydrated.map((p) => p.effectivePriceInr);
    const totalVariants = hydrated.reduce((acc, p) => acc + p.variants.length, 0);
    const totalInStockUnits = hydrated.reduce((acc, p) => acc + p.totalStock, 0);
    const lowStockProducts = hydrated.filter((p) =>
      p.variants.some((v) => v.stockQuantity <= v.lowStockThreshold),
    ).length;
    const fabrics = Array.from(new Set(hydrated.map((p) => p.fabric))).sort();
    const occasions = Array.from(new Set(hydrated.map((p) => p.occasion))).sort();

    res.json({
      content,
      categories: enrichedCategories,
      products: hydrated,
      featured: hydrated.filter((p) => p.isFeatured).slice(0, 6),
      newArrivals: hydrated.filter((p) => p.isNewArrival).slice(0, 6),
      trending: hydrated.filter((p) => p.isTrending).slice(0, 6),
      bestSellers: hydrated.filter((p) => p.isBestSeller).slice(0, 6),
      activeCoupons: activeCoupons.map((c) => ({
        code: c.code,
        description: c.description,
        discountType: c.discountType,
        discountValue: c.discountValue,
        minPurchaseInr: c.minPurchaseInr,
        maxDiscountInr: c.maxDiscountInr,
      })),
      summary: {
        totalCategories: enrichedCategories.length,
        totalProducts: hydrated.length,
        totalVariants,
        totalInStockUnits,
        lowStockProducts,
        minPriceInr: allPrices.length > 0 ? Math.min(...allPrices) : null,
        maxPriceInr: allPrices.length > 0 ? Math.max(...allPrices) : null,
        activeCouponCount: activeCoupons.length,
        fabrics,
        occasions,
      },
    });
  } catch (err) {
    console.error('GET /api/store/bootstrap error:', err);
    res.status(500).json({ error: 'Unable to load storefront data.' });
  }
});

storeRouter.get('/products', async (req, res) => {
  try {
    await ensureDatabaseSeeded();
    const {
      category,
      search,
      minPrice,
      maxPrice,
      size,
      color,
      fabric,
      occasion,
      embroidery,
      collection,
      sort = 'newest',
    } = req.query;

    const conditions = [eq(products.isActive, true)];
    if (typeof fabric === 'string' && fabric && fabric !== 'all') {
      conditions.push(eq(products.fabric, fabric));
    }
    if (typeof occasion === 'string' && occasion && occasion !== 'all') {
      conditions.push(eq(products.occasion, occasion));
    }
    if (typeof embroidery === 'string' && embroidery && embroidery !== 'all') {
      conditions.push(eq(products.embroidery, embroidery));
    }
    if (typeof collection === 'string' && collection && collection !== 'all') {
      conditions.push(eq(products.collectionTag, collection));
    }

    if (typeof minPrice === 'string' && minPrice !== '' && !Number.isNaN(Number(minPrice))) {
      conditions.push(gte(sql`COALESCE(${products.discountPriceInr}, ${products.priceInr})`, Number(minPrice)));
    }
    if (typeof maxPrice === 'string' && maxPrice !== '' && !Number.isNaN(Number(maxPrice))) {
      conditions.push(lte(sql`COALESCE(${products.discountPriceInr}, ${products.priceInr})`, Number(maxPrice)));
    }

    const rows = await db.select().from(products).where(and(...conditions)).orderBy(desc(products.id));
    let hydrated = await hydrateProducts(rows);

    if (typeof category === 'string' && category && category !== 'all') {
      hydrated = hydrated.filter((p) => p.categorySlug === category || p.categoryName === category);
    }

    if (typeof search === 'string' && search.trim()) {
      const q = search.trim().toLowerCase();
      hydrated = hydrated.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.sku.toLowerCase().includes(q) ||
          p.fabric.toLowerCase().includes(q) ||
          p.collectionTag.toLowerCase().includes(q) ||
          p.occasion.toLowerCase().includes(q),
      );
    }

    if (typeof size === 'string' && size && size !== 'all') {
      hydrated = hydrated.filter((p) => p.sizes.includes(size));
    }

    if (typeof color === 'string' && color && color !== 'all') {
      hydrated = hydrated.filter((p) => p.colors.some((c) => c.name === color));
    }

    if (sort === 'price_asc') {
      hydrated.sort((a, b) => a.effectivePriceInr - b.effectivePriceInr);
    } else if (sort === 'price_desc') {
      hydrated.sort((a, b) => b.effectivePriceInr - a.effectivePriceInr);
    } else if (sort === 'bestsellers') {
      hydrated.sort((a, b) => Number(b.isBestSeller) - Number(a.isBestSeller));
    } else if (sort === 'popular') {
      hydrated.sort((a, b) => Number(b.isTrending) - Number(a.isTrending));
    }

    res.json({ products: hydrated });
  } catch (err) {
    console.error('GET /api/store/products error:', err);
    res.status(500).json({ error: 'Unable to query product catalog.' });
  }
});

storeRouter.get('/products/:slug', async (req, res) => {
  try {
    await ensureDatabaseSeeded();
    const { slug } = req.params;
    const rows = await db
      .select()
      .from(products)
      .where(and(eq(products.slug, slug), eq(products.isActive, true)))
      .limit(1);

    if (!rows[0]) {
      res.status(404).json({ error: 'Product not found.' });
      return;
    }

    const hydrated = await hydrateProducts(rows);
    const productReviews = await db
      .select()
      .from(reviews)
      .where(eq(reviews.productId, rows[0].id))
      .orderBy(desc(reviews.createdAt));

    res.json({
      product: hydrated[0],
      reviews: productReviews,
    });
  } catch (err) {
    console.error('GET /api/store/products/:slug error:', err);
    res.status(500).json({ error: 'Unable to load product details.' });
  }
});

storeRouter.post('/products/:slug/reviews', requireAuth, async (req: AuthRequest, res) => {
  try {
    const { slug } = req.params;
    const { rating, title, comment } = req.body ?? {};
    const numRating = Number(rating);

    if (
      !Number.isInteger(numRating) ||
      numRating < 1 ||
      numRating > 5 ||
      typeof title !== 'string' ||
      title.trim().length < 2 ||
      typeof comment !== 'string' ||
      comment.trim().length < 5
    ) {
      res.status(400).json({ error: 'Rating (1-5), title, and review comment are required.' });
      return;
    }

    const prodRows = await db.select().from(products).where(eq(products.slug, slug)).limit(1);
    if (!prodRows[0]) {
      res.status(404).json({ error: 'Product not found.' });
      return;
    }

    const [created] = await db
      .insert(reviews)
      .values({
        productId: prodRows[0].id,
        userId: req.authUser!.id > 0 ? req.authUser!.id : null,
        reviewerName: req.authUser!.fullName,
        rating: numRating,
        title: title.trim(),
        comment: comment.trim(),
        isVerifiedPurchase: true,
      })
      .returning();

    res.status(201).json({ review: created });
  } catch (err) {
    console.error('POST /api/store/products/:slug/reviews error:', err);
    res.status(500).json({ error: 'Unable to submit review.' });
  }
});

storeRouter.post('/coupons/validate', async (req, res) => {
  try {
    await ensureDatabaseSeeded();
    const { code, subtotalInr } = req.body ?? {};
    if (typeof code !== 'string' || !code.trim()) {
      res.status(400).json({ error: 'Coupon code is required.' });
      return;
    }
    const subtotal = Number(subtotalInr) || 0;
    const rows = await db
      .select()
      .from(coupons)
      .where(and(eq(coupons.code, code.trim().toUpperCase()), eq(coupons.isActive, true)))
      .limit(1);

    const coupon = rows[0];
    if (!coupon) {
      res.status(404).json({ error: 'Coupon code is invalid or inactive.' });
      return;
    }
    if (coupon.expiresAt && coupon.expiresAt < new Date()) {
      res.status(400).json({ error: 'This coupon has expired.' });
      return;
    }
    if (coupon.usageLimit && coupon.usedCount >= coupon.usageLimit) {
      res.status(400).json({ error: 'This coupon has reached its redemption limit.' });
      return;
    }
    if (subtotal < coupon.minPurchaseInr) {
      res.status(400).json({
        error: `Minimum order value of ₹${coupon.minPurchaseInr.toLocaleString('en-IN')} required for ${coupon.code}.`,
      });
      return;
    }

    let discountInr =
      coupon.discountType === 'percentage'
        ? Math.round((subtotal * coupon.discountValue) / 100)
        : coupon.discountValue;

    if (coupon.maxDiscountInr && discountInr > coupon.maxDiscountInr) {
      discountInr = coupon.maxDiscountInr;
    }
    discountInr = Math.min(discountInr, subtotal);

    res.json({
      coupon: {
        code: coupon.code,
        description: coupon.description,
        discountInr,
      },
    });
  } catch (err) {
    console.error('POST /api/store/coupons/validate error:', err);
    res.status(500).json({ error: 'Failed to validate coupon.' });
  }
});

storeRouter.get('/track/:orderNumber', async (req, res) => {
  try {
    const orderNumber = req.params.orderNumber.trim().toUpperCase();
    const rows = await db
      .select({
        orderNumber: orders.orderNumber,
        orderStatus: orders.orderStatus,
        paymentStatus: orders.paymentStatus,
        paymentMethod: orders.paymentMethod,
        deliveryOption: orders.deliveryOption,
        trackingCode: orders.trackingCode,
        totalInr: orders.totalInr,
        createdAt: orders.createdAt,
        updatedAt: orders.updatedAt,
        id: orders.id,
      })
      .from(orders)
      .where(eq(orders.orderNumber, orderNumber))
      .limit(1);

    if (!rows[0]) {
      res.status(404).json({ error: 'No order found with that order number.' });
      return;
    }

    const items = await db
      .select({
        productName: orderItems.productName,
        sku: orderItems.sku,
        size: orderItems.size,
        color: orderItems.color,
        quantity: orderItems.quantity,
        lineTotalInr: orderItems.lineTotalInr,
      })
      .from(orderItems)
      .where(eq(orderItems.orderId, rows[0].id));

    res.json({ order: { ...rows[0], items } });
  } catch (err) {
    console.error('GET /api/store/track/:orderNumber error:', err);
    res.status(500).json({ error: 'Unable to track order.' });
  }
});

storeRouter.post('/contact', async (req, res) => {
  try {
    const { name, email, phone, subject, message } = req.body ?? {};
    if (
      typeof name !== 'string' ||
      name.trim().length < 2 ||
      typeof email !== 'string' ||
      !email.includes('@') ||
      typeof phone !== 'string' ||
      phone.trim().length < 7 ||
      typeof subject !== 'string' ||
      subject.trim().length < 2 ||
      typeof message !== 'string' ||
      message.trim().length < 5
    ) {
      res.status(400).json({ error: 'Please complete all required contact fields.' });
      return;
    }

    const [created] = await db
      .insert(contactEnquiries)
      .values({
        name: name.trim(),
        email: email.trim().toLowerCase(),
        phone: phone.trim(),
        subject: subject.trim(),
        message: message.trim(),
      })
      .returning();

    res.status(201).json({ enquiry: created });
  } catch (err) {
    console.error('POST /api/store/contact error:', err);
    res.status(500).json({ error: 'Unable to submit enquiry.' });
  }
});

storeRouter.post('/newsletter', async (req, res) => {
  try {
    const { email } = req.body ?? {};
    if (typeof email !== 'string' || !email.includes('@')) {
      res.status(400).json({ error: 'Please enter a valid email address.' });
      return;
    }
    const normalized = email.trim().toLowerCase();
    await db
      .insert(newsletterSubscribers)
      .values({ email: normalized, status: 'active' })
      .onConflictDoUpdate({
        target: newsletterSubscribers.email,
        set: { status: 'active' },
      });

    res.status(201).json({ message: 'Subscribed to YOUNIQUE VASTRA dispatches.' });
  } catch (err) {
    console.error('POST /api/store/newsletter error:', err);
    res.status(500).json({ error: 'Unable to subscribe right now.' });
  }
});
