import { Router } from 'express';
import { desc, eq, lte } from 'drizzle-orm';
import { db } from '../db/index.ts';
import {
  categories,
  contactEnquiries,
  coupons,
  newsletterSubscribers,
  orderItems,
  orders,
  payments,
  productInventory,
  productVariants,
  products,
  returns,
  siteContent,
  users,
} from '../db/schema.ts';
import { requireAdmin } from '../middleware/auth.ts';

export const adminRouter = Router();

adminRouter.use(requireAdmin);

adminRouter.get('/overview', async (_req, res) => {
  try {
    const [allOrders, allUsers, allProducts, allInventory, allVariants, allCats, allItems] =
      await Promise.all([
        db.select().from(orders).orderBy(desc(orders.createdAt)),
        db.select().from(users),
        db.select().from(products),
        db
          .select()
          .from(productInventory)
          .where(lte(productInventory.stockQuantity, productInventory.lowStockThreshold)),
        db.select().from(productVariants),
        db.select().from(categories),
        db.select().from(orderItems),
      ]);

    const nonCancelledOrders = allOrders.filter((o) => o.orderStatus !== 'cancelled');
    const totalRevenueInr = nonCancelledOrders.reduce((acc, o) => acc + o.totalInr, 0);
    const pendingOrders = allOrders.filter((o) =>
      ['pending', 'confirmed', 'processing', 'shipped'].includes(o.orderStatus),
    ).length;
    const completedOrders = allOrders.filter((o) => o.orderStatus === 'delivered').length;
    const cancelledOrders = allOrders.filter((o) => o.orderStatus === 'cancelled').length;

    const variantMap = new Map(allVariants.map((v) => [v.id, v]));
    const prodMap = new Map(allProducts.map((p) => [p.id, p]));
    const catMap = new Map(allCats.map((c) => [c.id, c]));

    const lowStockProducts = allInventory.map((inv) => {
      const variant = variantMap.get(inv.variantId);
      const prod = variant ? prodMap.get(variant.productId) : undefined;
      return {
        variantId: inv.variantId,
        variantSku: variant?.variantSku ?? 'N/A',
        productName: prod?.name ?? 'Unknown Product',
        size: variant?.size ?? '',
        color: variant?.color ?? '',
        stockQuantity: inv.stockQuantity,
        lowStockThreshold: inv.lowStockThreshold,
      };
    });

    // Category revenue breakdown
    const revenueByCategory: Record<string, { category: string; revenueInr: number; units: number }> =
      {};
    for (const item of allItems) {
      const prod = item.productId ? prodMap.get(item.productId) : undefined;
      const cat = prod ? catMap.get(prod.categoryId) : undefined;
      const catName = cat?.name ?? 'Ethnic Wear';
      if (!revenueByCategory[catName]) {
        revenueByCategory[catName] = { category: catName, revenueInr: 0, units: 0 };
      }
      revenueByCategory[catName].revenueInr += item.lineTotalInr;
      revenueByCategory[catName].units += item.quantity;
    }

    res.json({
      kpis: {
        totalRevenueInr,
        totalOrders: allOrders.length,
        totalCustomers: allUsers.length,
        totalProducts: allProducts.length,
        pendingOrders,
        completedOrders,
        cancelledOrders,
        lowStockCount: lowStockProducts.length,
      },
      lowStockProducts,
      categoryBreakdown: Object.values(revenueByCategory),
      recentOrders: allOrders.slice(0, 8),
    });
  } catch (err) {
    console.error('GET /api/admin/overview error:', err);
    res.status(500).json({ error: 'Unable to load admin dashboard metrics.' });
  }
});

// Products Management
adminRouter.get('/products', async (_req, res) => {
  try {
    const [allProds, allCats, allVars, allInvs] = await Promise.all([
      db.select().from(products).orderBy(desc(products.id)),
      db.select().from(categories),
      db.select().from(productVariants),
      db.select().from(productInventory),
    ]);
    const catMap = new Map(allCats.map((c) => [c.id, c.name]));
    const invMap = new Map(allInvs.map((i) => [i.variantId, i]));

    const enriched = allProds.map((p) => {
      const vars = allVars
        .filter((v) => v.productId === p.id)
        .map((v) => ({
          ...v,
          stockQuantity: invMap.get(v.id)?.stockQuantity ?? 0,
          lowStockThreshold: invMap.get(v.id)?.lowStockThreshold ?? 5,
        }));
      return {
        ...p,
        categoryName: catMap.get(p.categoryId) ?? 'Uncategorized',
        totalStock: vars.reduce((s, v) => s + v.stockQuantity, 0),
        variants: vars,
      };
    });
    res.json({ products: enriched });
  } catch (err) {
    console.error('GET /api/admin/products error:', err);
    res.status(500).json({ error: 'Unable to fetch products.' });
  }
});

adminRouter.post('/products', async (req, res) => {
  try {
    const {
      sku,
      name,
      categoryId,
      collectionTag,
      priceInr,
      discountPriceInr,
      description,
      fabric,
      embroidery,
      occasion,
      careInstructions,
      sizes,
      colorName,
      colorHex,
      initialStock,
      isFeatured,
      isNewArrival,
      isBestSeller,
      isTrending,
    } = req.body ?? {};

    if (!sku || !name || !categoryId || !priceInr || !description || !fabric || !occasion) {
      res.status(400).json({ error: 'Missing required product fields.' });
      return;
    }

    const slug = `${name
      .toString()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')}-${Date.now().toString().slice(-4)}`;

    const created = await db.transaction(async (tx) => {
      const [prod] = await tx
        .insert(products)
        .values({
          sku: String(sku).trim().toUpperCase(),
          name: String(name).trim(),
          slug,
          categoryId: Number(categoryId),
          collectionTag: String(collectionTag || 'Seasonal Edit').trim(),
          priceInr: Number(priceInr),
          discountPriceInr: discountPriceInr ? Number(discountPriceInr) : null,
          description: String(description).trim(),
          fabric: String(fabric).trim(),
          embroidery: String(embroidery || 'Zari').trim(),
          occasion: String(occasion).trim(),
          careInstructions: String(careInstructions || 'Dry clean only.').trim(),
          deliveryInfo: 'Dispatched within 48 hours.',
          returnPolicy: '10-day effortless exchange or refund.',
          isFeatured: Boolean(isFeatured),
          isNewArrival: Boolean(isNewArrival),
          isBestSeller: Boolean(isBestSeller),
          isTrending: Boolean(isTrending),
          isDemo: false,
          isActive: true,
        })
        .returning();

      const sizeList: string[] = Array.isArray(sizes) && sizes.length ? sizes : ['S', 'M', 'L', 'XL'];
      const cName = String(colorName || 'Royal Maroon').trim();
      const cHex = String(colorHex || '#800020').trim();
      const stock = Math.max(0, Number(initialStock) || 10);

      for (const sz of sizeList) {
        const variantSku = `${prod.sku}-${cName.slice(0, 3).toUpperCase()}-${sz}`;
        const [variant] = await tx
          .insert(productVariants)
          .values({
            productId: prod.id,
            size: sz,
            color: cName,
            colorHex: cHex,
            variantSku,
          })
          .returning();

        await tx.insert(productInventory).values({
          variantId: variant.id,
          stockQuantity: stock,
          lowStockThreshold: 5,
        });
      }

      return prod;
    });

    res.status(201).json({ product: created });
  } catch (err) {
    console.error('POST /api/admin/products error:', err);
    res.status(500).json({ error: 'Unable to create product.' });
  }
});

adminRouter.put('/products/:id', async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) {
      res.status(400).json({ error: 'Invalid product ID.' });
      return;
    }
    const {
      name,
      priceInr,
      discountPriceInr,
      isActive,
      isFeatured,
      isNewArrival,
      isBestSeller,
      isTrending,
      description,
    } = req.body ?? {};

    const [updated] = await db
      .update(products)
      .set({
        ...(typeof name === 'string' ? { name: name.trim() } : {}),
        ...(priceInr !== undefined ? { priceInr: Number(priceInr) } : {}),
        ...(discountPriceInr !== undefined
          ? { discountPriceInr: discountPriceInr ? Number(discountPriceInr) : null }
          : {}),
        ...(typeof isActive === 'boolean' ? { isActive } : {}),
        ...(typeof isFeatured === 'boolean' ? { isFeatured } : {}),
        ...(typeof isNewArrival === 'boolean' ? { isNewArrival } : {}),
        ...(typeof isBestSeller === 'boolean' ? { isBestSeller } : {}),
        ...(typeof isTrending === 'boolean' ? { isTrending } : {}),
        ...(typeof description === 'string' ? { description: description.trim() } : {}),
        updatedAt: new Date(),
      })
      .where(eq(products.id, id))
      .returning();

    res.json({ product: updated });
  } catch (err) {
    console.error('PUT /api/admin/products/:id error:', err);
    res.status(500).json({ error: 'Unable to update product.' });
  }
});

adminRouter.delete('/products/:id', async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) {
      res.status(400).json({ error: 'Invalid product ID.' });
      return;
    }
    await db.delete(products).where(eq(products.id, id));
    res.json({ success: true });
  } catch (err) {
    console.error('DELETE /api/admin/products/:id error:', err);
    res.status(500).json({ error: 'Unable to delete product.' });
  }
});

// Categories
adminRouter.get('/categories', async (_req, res) => {
  try {
    const rows = await db.select().from(categories).orderBy(categories.displayOrder);
    res.json({ categories: rows });
  } catch (err) {
    console.error('GET /api/admin/categories error:', err);
    res.status(500).json({ error: 'Unable to fetch categories.' });
  }
});

adminRouter.post('/categories', async (req, res) => {
  try {
    const { name, groupName, description } = req.body ?? {};
    if (!name || !description) {
      res.status(400).json({ error: 'Category name and description are required.' });
      return;
    }
    const slug = String(name)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
    const [created] = await db
      .insert(categories)
      .values({
        name: String(name).trim(),
        slug,
        groupName: String(groupName || name).trim(),
        description: String(description).trim(),
      })
      .returning();
    res.status(201).json({ category: created });
  } catch (err) {
    console.error('POST /api/admin/categories error:', err);
    res.status(500).json({ error: 'Unable to create category.' });
  }
});

// Inventory
adminRouter.patch('/inventory/:variantId', async (req, res) => {
  try {
    const variantId = Number(req.params.variantId);
    const { stockQuantity, lowStockThreshold } = req.body ?? {};
    if (!Number.isInteger(variantId)) {
      res.status(400).json({ error: 'Invalid variantId.' });
      return;
    }

    const [updated] = await db
      .update(productInventory)
      .set({
        ...(stockQuantity !== undefined ? { stockQuantity: Math.max(0, Number(stockQuantity)) } : {}),
        ...(lowStockThreshold !== undefined
          ? { lowStockThreshold: Math.max(1, Number(lowStockThreshold)) }
          : {}),
        updatedAt: new Date(),
      })
      .where(eq(productInventory.variantId, variantId))
      .returning();

    res.json({ inventory: updated });
  } catch (err) {
    console.error('PATCH /api/admin/inventory/:variantId error:', err);
    res.status(500).json({ error: 'Unable to update inventory.' });
  }
});

// Orders & Returns
adminRouter.get('/orders', async (_req, res) => {
  try {
    const [allOrders, allItems, allReturns] = await Promise.all([
      db.select().from(orders).orderBy(desc(orders.createdAt)),
      db.select().from(orderItems),
      db.select().from(returns).orderBy(desc(returns.createdAt)),
    ]);

    const enriched = allOrders.map((o) => ({
      ...o,
      items: allItems.filter((i) => i.orderId === o.id),
      returns: allReturns.filter((r) => r.orderId === o.id),
    }));

    res.json({ orders: enriched, returns: allReturns });
  } catch (err) {
    console.error('GET /api/admin/orders error:', err);
    res.status(500).json({ error: 'Unable to load orders.' });
  }
});

adminRouter.patch('/orders/:id', async (req, res) => {
  try {
    const id = Number(req.params.id);
    const { orderStatus, paymentStatus } = req.body ?? {};
    if (!Number.isInteger(id)) {
      res.status(400).json({ error: 'Invalid order ID.' });
      return;
    }

    const [updated] = await db
      .update(orders)
      .set({
        ...(typeof orderStatus === 'string' ? { orderStatus } : {}),
        ...(typeof paymentStatus === 'string' ? { paymentStatus } : {}),
        updatedAt: new Date(),
      })
      .where(eq(orders.id, id))
      .returning();

    res.json({ order: updated });
  } catch (err) {
    console.error('PATCH /api/admin/orders/:id error:', err);
    res.status(500).json({ error: 'Unable to update order status.' });
  }
});

adminRouter.patch('/returns/:id', async (req, res) => {
  try {
    const id = Number(req.params.id);
    const { status, adminNotes } = req.body ?? {};
    if (!Number.isInteger(id) || typeof status !== 'string') {
      res.status(400).json({ error: 'Valid return ID and status required.' });
      return;
    }
    const [updated] = await db
      .update(returns)
      .set({
        status,
        ...(typeof adminNotes === 'string' ? { adminNotes } : {}),
        updatedAt: new Date(),
      })
      .where(eq(returns.id, id))
      .returning();
    res.json({ returnRequest: updated });
  } catch (err) {
    console.error('PATCH /api/admin/returns/:id error:', err);
    res.status(500).json({ error: 'Unable to update return request.' });
  }
});

// Customers
adminRouter.get('/customers', async (_req, res) => {
  try {
    const [allUsers, allOrders] = await Promise.all([
      db
        .select({
          id: users.id,
          fullName: users.fullName,
          email: users.email,
          phone: users.phone,
          role: users.role,
          authProvider: users.authProvider,
          createdAt: users.createdAt,
        })
        .from(users)
        .orderBy(desc(users.createdAt)),
      db.select().from(orders),
    ]);

    const enriched = allUsers.map((u) => {
      const custOrders = allOrders.filter(
        (o) => o.userId === u.id || o.customerEmail.toLowerCase() === u.email.toLowerCase(),
      );
      return {
        ...u,
        orderCount: custOrders.length,
        totalSpendInr: custOrders
          .filter((o) => o.orderStatus !== 'cancelled')
          .reduce((acc, o) => acc + o.totalInr, 0),
      };
    });

    res.json({ customers: enriched });
  } catch (err) {
    console.error('GET /api/admin/customers error:', err);
    res.status(500).json({ error: 'Unable to fetch customers.' });
  }
});

// Payments
adminRouter.get('/payments', async (_req, res) => {
  try {
    const [allPayments, allOrders] = await Promise.all([
      db.select().from(payments).orderBy(desc(payments.createdAt)),
      db.select({ id: orders.id, orderNumber: orders.orderNumber, customerName: orders.customerName }).from(orders),
    ]);
    const orderMap = new Map(allOrders.map((o) => [o.id, o]));
    res.json({
      payments: allPayments.map((p) => ({
        ...p,
        orderNumber: orderMap.get(p.orderId)?.orderNumber ?? `#${p.orderId}`,
        customerName: orderMap.get(p.orderId)?.customerName ?? 'Guest',
      })),
    });
  } catch (err) {
    console.error('GET /api/admin/payments error:', err);
    res.status(500).json({ error: 'Unable to fetch payment records.' });
  }
});

adminRouter.patch('/payments/:id/refund', async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) {
      res.status(400).json({ error: 'Invalid payment ID.' });
      return;
    }
    const [updated] = await db
      .update(payments)
      .set({ refundStatus: 'refunded', status: 'refunded' })
      .where(eq(payments.id, id))
      .returning();
    res.json({ payment: updated });
  } catch (err) {
    console.error('PATCH /api/admin/payments/:id/refund error:', err);
    res.status(500).json({ error: 'Unable to update refund status.' });
  }
});

// Coupons
adminRouter.get('/coupons', async (_req, res) => {
  try {
    const rows = await db.select().from(coupons).orderBy(desc(coupons.id));
    res.json({ coupons: rows });
  } catch (err) {
    console.error('GET /api/admin/coupons error:', err);
    res.status(500).json({ error: 'Unable to fetch coupons.' });
  }
});

adminRouter.post('/coupons', async (req, res) => {
  try {
    const { code, description, discountType, discountValue, minPurchaseInr, maxDiscountInr } =
      req.body ?? {};
    if (!code || !description || !discountValue) {
      res.status(400).json({ error: 'Code, description, and discount value required.' });
      return;
    }
    const [created] = await db
      .insert(coupons)
      .values({
        code: String(code).trim().toUpperCase(),
        description: String(description).trim(),
        discountType: discountType === 'fixed' ? 'fixed' : 'percentage',
        discountValue: Number(discountValue),
        minPurchaseInr: Number(minPurchaseInr) || 0,
        maxDiscountInr: maxDiscountInr ? Number(maxDiscountInr) : null,
      })
      .returning();
    res.status(201).json({ coupon: created });
  } catch (err) {
    console.error('POST /api/admin/coupons error:', err);
    res.status(500).json({ error: 'Unable to create coupon.' });
  }
});

adminRouter.patch('/coupons/:id', async (req, res) => {
  try {
    const id = Number(req.params.id);
    const { isActive } = req.body ?? {};
    if (!Number.isInteger(id) || typeof isActive !== 'boolean') {
      res.status(400).json({ error: 'Valid coupon ID and isActive boolean required.' });
      return;
    }
    const [updated] = await db
      .update(coupons)
      .set({ isActive })
      .where(eq(coupons.id, id))
      .returning();
    res.json({ coupon: updated });
  } catch (err) {
    console.error('PATCH /api/admin/coupons/:id error:', err);
    res.status(500).json({ error: 'Unable to update coupon.' });
  }
});

// Enquiries & Newsletter
adminRouter.get('/enquiries', async (_req, res) => {
  try {
    const [enquiries, subscribers] = await Promise.all([
      db.select().from(contactEnquiries).orderBy(desc(contactEnquiries.createdAt)),
      db.select().from(newsletterSubscribers).orderBy(desc(newsletterSubscribers.subscribedAt)),
    ]);
    res.json({ enquiries, subscribers });
  } catch (err) {
    console.error('GET /api/admin/enquiries error:', err);
    res.status(500).json({ error: 'Unable to fetch enquiries.' });
  }
});

adminRouter.patch('/enquiries/:id', async (req, res) => {
  try {
    const id = Number(req.params.id);
    const { status, adminReply } = req.body ?? {};
    if (!Number.isInteger(id)) {
      res.status(400).json({ error: 'Invalid enquiry ID.' });
      return;
    }
    const [updated] = await db
      .update(contactEnquiries)
      .set({
        ...(typeof status === 'string' ? { status } : {}),
        ...(typeof adminReply === 'string' ? { adminReply } : {}),
      })
      .where(eq(contactEnquiries.id, id))
      .returning();
    res.json({ enquiry: updated });
  } catch (err) {
    console.error('PATCH /api/admin/enquiries/:id error:', err);
    res.status(500).json({ error: 'Unable to update enquiry.' });
  }
});

// Website Content CMS
adminRouter.get('/content', async (_req, res) => {
  try {
    const rows = await db.select().from(siteContent);
    res.json({
      content: rows.filter((r) => r.key !== 'claimed_admin_password_hash'),
    });
  } catch (err) {
    console.error('GET /api/admin/content error:', err);
    res.status(500).json({ error: 'Unable to fetch website content.' });
  }
});

adminRouter.put('/content', async (req, res) => {
  try {
    const { key, value } = req.body ?? {};
    if (
      typeof key !== 'string' ||
      !key.trim() ||
      key === 'claimed_admin_password_hash' ||
      typeof value !== 'string'
    ) {
      res.status(400).json({ error: 'Valid content key and value required.' });
      return;
    }
    const [updated] = await db
      .insert(siteContent)
      .values({ key: key.trim(), value: value.trim(), updatedAt: new Date() })
      .onConflictDoUpdate({
        target: siteContent.key,
        set: { value: value.trim(), updatedAt: new Date() },
      })
      .returning();
    res.json({ content: updated });
  } catch (err) {
    console.error('PUT /api/admin/content error:', err);
    res.status(500).json({ error: 'Unable to save website content.' });
  }
});
