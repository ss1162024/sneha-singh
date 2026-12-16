import crypto from 'node:crypto';
import { Router } from 'express';
import { and, desc, eq, inArray, sql } from 'drizzle-orm';
import { db } from '../db/index.ts';
import {
  addresses,
  cartItems,
  carts,
  coupons,
  orderItems,
  orders,
  payments,
  productInventory,
  productVariants,
  products,
  returns,
  users,
  wishlistItems,
  wishlists,
} from '../db/schema.ts';
import { type AuthRequest, optionalAuth, requireAuth } from '../middleware/auth.ts';

export const accountRouter = Router();

async function getOrCreateCart(userId: number) {
  const existing = await db.select().from(carts).where(eq(carts.userId, userId)).limit(1);
  if (existing[0]) return existing[0];
  const [created] = await db.insert(carts).values({ userId }).returning();
  return created;
}

async function getOrCreateWishlist(userId: number) {
  const existing = await db.select().from(wishlists).where(eq(wishlists.userId, userId)).limit(1);
  if (existing[0]) return existing[0];
  const [created] = await db.insert(wishlists).values({ userId }).returning();
  return created;
}

// Profile
accountRouter.get('/profile', requireAuth, async (req: AuthRequest, res) => {
  try {
    if (req.authUser!.id === 0) {
      res.json({ profile: req.authUser });
      return;
    }
    const rows = await db
      .select({
        id: users.id,
        email: users.email,
        fullName: users.fullName,
        phone: users.phone,
        role: users.role,
        authProvider: users.authProvider,
        createdAt: users.createdAt,
      })
      .from(users)
      .where(eq(users.id, req.authUser!.id))
      .limit(1);
    res.json({ profile: rows[0] });
  } catch (err) {
    console.error('GET /api/account/profile error:', err);
    res.status(500).json({ error: 'Unable to load profile.' });
  }
});

accountRouter.put('/profile', requireAuth, async (req: AuthRequest, res) => {
  try {
    if (req.authUser!.id === 0) {
      res.status(400).json({ error: 'System passcode admin profile cannot be edited here.' });
      return;
    }
    const { fullName, phone } = req.body ?? {};
    if (typeof fullName !== 'string' || fullName.trim().length < 2) {
      res.status(400).json({ error: 'Full name must be at least 2 characters.' });
      return;
    }
    const [updated] = await db
      .update(users)
      .set({
        fullName: fullName.trim(),
        phone: typeof phone === 'string' ? phone.trim() : '',
        updatedAt: new Date(),
      })
      .where(eq(users.id, req.authUser!.id))
      .returning({
        id: users.id,
        email: users.email,
        fullName: users.fullName,
        phone: users.phone,
        role: users.role,
      });
    res.json({ profile: updated });
  } catch (err) {
    console.error('PUT /api/account/profile error:', err);
    res.status(500).json({ error: 'Unable to update profile.' });
  }
});

// Addresses
accountRouter.get('/addresses', requireAuth, async (req: AuthRequest, res) => {
  try {
    if (req.authUser!.id === 0) {
      res.json({ addresses: [] });
      return;
    }
    const rows = await db
      .select()
      .from(addresses)
      .where(eq(addresses.userId, req.authUser!.id))
      .orderBy(desc(addresses.isDefault), desc(addresses.id));
    res.json({ addresses: rows });
  } catch (err) {
    console.error('GET /api/account/addresses error:', err);
    res.status(500).json({ error: 'Unable to fetch saved addresses.' });
  }
});

accountRouter.post('/addresses', requireAuth, async (req: AuthRequest, res) => {
  try {
    if (req.authUser!.id === 0) {
      res.status(400).json({ error: 'Please sign in with a customer account to save addresses.' });
      return;
    }
    const { label, recipientName, phone, line1, line2, city, state, postalCode, isDefault } =
      req.body ?? {};
    if (
      typeof recipientName !== 'string' ||
      !recipientName.trim() ||
      typeof phone !== 'string' ||
      !phone.trim() ||
      typeof line1 !== 'string' ||
      !line1.trim() ||
      typeof city !== 'string' ||
      !city.trim() ||
      typeof state !== 'string' ||
      !state.trim() ||
      typeof postalCode !== 'string' ||
      !postalCode.trim()
    ) {
      res.status(400).json({ error: 'All required address fields must be provided.' });
      return;
    }

    if (isDefault) {
      await db
        .update(addresses)
        .set({ isDefault: false })
        .where(eq(addresses.userId, req.authUser!.id));
    }

    const [created] = await db
      .insert(addresses)
      .values({
        userId: req.authUser!.id,
        label: typeof label === 'string' && label.trim() ? label.trim() : 'Home',
        recipientName: recipientName.trim(),
        phone: phone.trim(),
        line1: line1.trim(),
        line2: typeof line2 === 'string' ? line2.trim() : '',
        city: city.trim(),
        state: state.trim(),
        postalCode: postalCode.trim(),
        isDefault: Boolean(isDefault),
      })
      .returning();

    res.status(201).json({ address: created });
  } catch (err) {
    console.error('POST /api/account/addresses error:', err);
    res.status(500).json({ error: 'Unable to save address.' });
  }
});

accountRouter.delete('/addresses/:id', requireAuth, async (req: AuthRequest, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) {
      res.status(400).json({ error: 'Invalid address ID.' });
      return;
    }
    await db
      .delete(addresses)
      .where(and(eq(addresses.id, id), eq(addresses.userId, req.authUser!.id)));
    res.json({ success: true });
  } catch (err) {
    console.error('DELETE /api/account/addresses/:id error:', err);
    res.status(500).json({ error: 'Unable to delete address.' });
  }
});

// Wishlist
accountRouter.get('/wishlist', requireAuth, async (req: AuthRequest, res) => {
  try {
    if (req.authUser!.id === 0) {
      res.json({ productIds: [] });
      return;
    }
    const wl = await getOrCreateWishlist(req.authUser!.id);
    const items = await db
      .select({ productId: wishlistItems.productId })
      .from(wishlistItems)
      .where(eq(wishlistItems.wishlistId, wl.id));
    res.json({ productIds: items.map((i) => i.productId) });
  } catch (err) {
    console.error('GET /api/account/wishlist error:', err);
    res.status(500).json({ error: 'Unable to load wishlist.' });
  }
});

accountRouter.post('/wishlist/toggle', requireAuth, async (req: AuthRequest, res) => {
  try {
    if (req.authUser!.id === 0) {
      res.status(400).json({ error: 'Customer account required for wishlist.' });
      return;
    }
    const productId = Number(req.body?.productId);
    if (!Number.isInteger(productId)) {
      res.status(400).json({ error: 'Valid productId is required.' });
      return;
    }

    const wl = await getOrCreateWishlist(req.authUser!.id);
    const existing = await db
      .select()
      .from(wishlistItems)
      .where(and(eq(wishlistItems.wishlistId, wl.id), eq(wishlistItems.productId, productId)))
      .limit(1);

    let saved = false;
    if (existing[0]) {
      await db.delete(wishlistItems).where(eq(wishlistItems.id, existing[0].id));
      saved = false;
    } else {
      await db.insert(wishlistItems).values({ wishlistId: wl.id, productId });
      saved = true;
    }

    const all = await db
      .select({ productId: wishlistItems.productId })
      .from(wishlistItems)
      .where(eq(wishlistItems.wishlistId, wl.id));

    res.json({ saved, productIds: all.map((i) => i.productId) });
  } catch (err) {
    console.error('POST /api/account/wishlist/toggle error:', err);
    res.status(500).json({ error: 'Unable to update wishlist.' });
  }
});

// Cart (for signed-in users)
accountRouter.get('/cart', requireAuth, async (req: AuthRequest, res) => {
  try {
    if (req.authUser!.id === 0) {
      res.json({ items: [] });
      return;
    }
    const cart = await getOrCreateCart(req.authUser!.id);
    const rows = await db
      .select({
        id: cartItems.id,
        quantity: cartItems.quantity,
        productId: products.id,
        productName: products.name,
        slug: products.slug,
        sku: products.sku,
        priceInr: products.priceInr,
        discountPriceInr: products.discountPriceInr,
        variantId: productVariants.id,
        size: productVariants.size,
        color: productVariants.color,
        colorHex: productVariants.colorHex,
        stockQuantity: productInventory.stockQuantity,
      })
      .from(cartItems)
      .innerJoin(products, eq(cartItems.productId, products.id))
      .innerJoin(productVariants, eq(cartItems.variantId, productVariants.id))
      .leftJoin(productInventory, eq(productInventory.variantId, productVariants.id))
      .where(eq(cartItems.cartId, cart.id));

    res.json({ items: rows });
  } catch (err) {
    console.error('GET /api/account/cart error:', err);
    res.status(500).json({ error: 'Unable to load shopping cart.' });
  }
});

accountRouter.post('/cart', requireAuth, async (req: AuthRequest, res) => {
  try {
    if (req.authUser!.id === 0) {
      res.status(400).json({ error: 'Please sign in as a customer to persist server cart.' });
      return;
    }
    const productId = Number(req.body?.productId);
    const variantId = Number(req.body?.variantId);
    const quantity = Math.max(1, Number(req.body?.quantity) || 1);

    if (!Number.isInteger(productId) || !Number.isInteger(variantId)) {
      res.status(400).json({ error: 'Valid productId and variantId are required.' });
      return;
    }

    const invRows = await db
      .select()
      .from(productInventory)
      .where(eq(productInventory.variantId, variantId))
      .limit(1);
    const stock = invRows[0]?.stockQuantity ?? 0;
    if (stock < quantity) {
      res.status(400).json({ error: `Only ${stock} unit(s) available for this variant.` });
      return;
    }

    const cart = await getOrCreateCart(req.authUser!.id);
    const existing = await db
      .select()
      .from(cartItems)
      .where(and(eq(cartItems.cartId, cart.id), eq(cartItems.variantId, variantId)))
      .limit(1);

    if (existing[0]) {
      const nextQty = Math.min(stock, existing[0].quantity + quantity);
      await db
        .update(cartItems)
        .set({ quantity: nextQty })
        .where(eq(cartItems.id, existing[0].id));
    } else {
      await db.insert(cartItems).values({
        cartId: cart.id,
        productId,
        variantId,
        quantity,
      });
    }

    res.json({ success: true });
  } catch (err) {
    console.error('POST /api/account/cart error:', err);
    res.status(500).json({ error: 'Unable to add item to cart.' });
  }
});

accountRouter.put('/cart/:itemId', requireAuth, async (req: AuthRequest, res) => {
  try {
    const itemId = Number(req.params.itemId);
    const quantity = Number(req.body?.quantity);
    if (!Number.isInteger(itemId) || !Number.isInteger(quantity) || quantity < 1) {
      res.status(400).json({ error: 'Valid itemId and quantity >= 1 required.' });
      return;
    }
    const cart = await getOrCreateCart(req.authUser!.id);
    await db
      .update(cartItems)
      .set({ quantity })
      .where(and(eq(cartItems.id, itemId), eq(cartItems.cartId, cart.id)));
    res.json({ success: true });
  } catch (err) {
    console.error('PUT /api/account/cart/:itemId error:', err);
    res.status(500).json({ error: 'Unable to update cart quantity.' });
  }
});

accountRouter.delete('/cart/:itemId', requireAuth, async (req: AuthRequest, res) => {
  try {
    const itemId = Number(req.params.itemId);
    if (!Number.isInteger(itemId)) {
      res.status(400).json({ error: 'Invalid cart item ID.' });
      return;
    }
    const cart = await getOrCreateCart(req.authUser!.id);
    await db
      .delete(cartItems)
      .where(and(eq(cartItems.id, itemId), eq(cartItems.cartId, cart.id)));
    res.json({ success: true });
  } catch (err) {
    console.error('DELETE /api/account/cart/:itemId error:', err);
    res.status(500).json({ error: 'Unable to remove item from cart.' });
  }
});

// Orders & Invoices
accountRouter.get('/orders', requireAuth, async (req: AuthRequest, res) => {
  try {
    if (req.authUser!.id === 0) {
      res.json({ orders: [] });
      return;
    }
    const userOrders = await db
      .select()
      .from(orders)
      .where(eq(orders.userId, req.authUser!.id))
      .orderBy(desc(orders.createdAt));

    const orderIds = userOrders.map((o) => o.id);
    const allItems =
      orderIds.length > 0
        ? await db.select().from(orderItems).where(inArray(orderItems.orderId, orderIds))
        : [];
    const allReturns =
      orderIds.length > 0
        ? await db.select().from(returns).where(inArray(returns.orderId, orderIds))
        : [];

    const hydrated = userOrders.map((o) => ({
      ...o,
      items: allItems.filter((i) => i.orderId === o.id),
      returns: allReturns.filter((r) => r.orderId === o.id),
    }));

    res.json({ orders: hydrated });
  } catch (err) {
    console.error('GET /api/account/orders error:', err);
    res.status(500).json({ error: 'Unable to fetch order history.' });
  }
});

accountRouter.post('/orders/:id/cancel', requireAuth, async (req: AuthRequest, res) => {
  try {
    const orderId = Number(req.params.id);
    if (!Number.isInteger(orderId)) {
      res.status(400).json({ error: 'Invalid order ID.' });
      return;
    }

    const orderRows = await db
      .select()
      .from(orders)
      .where(and(eq(orders.id, orderId), eq(orders.userId, req.authUser!.id)))
      .limit(1);

    const order = orderRows[0];
    if (!order) {
      res.status(404).json({ error: 'Order not found.' });
      return;
    }
    if (!['pending', 'confirmed'].includes(order.orderStatus)) {
      res.status(400).json({ error: 'Only pending or confirmed orders can be cancelled.' });
      return;
    }

    await db.transaction(async (tx) => {
      await tx
        .update(orders)
        .set({ orderStatus: 'cancelled', updatedAt: new Date() })
        .where(eq(orders.id, order.id));

      const items = await tx.select().from(orderItems).where(eq(orderItems.orderId, order.id));
      for (const item of items) {
        if (item.variantId) {
          await tx
            .update(productInventory)
            .set({
              stockQuantity: sql`${productInventory.stockQuantity} + ${item.quantity}`,
              updatedAt: new Date(),
            })
            .where(eq(productInventory.variantId, item.variantId));
        }
      }
    });

    res.json({ success: true });
  } catch (err) {
    console.error('POST /api/account/orders/:id/cancel error:', err);
    res.status(500).json({ error: 'Unable to cancel order.' });
  }
});

accountRouter.post('/orders/:id/return', requireAuth, async (req: AuthRequest, res) => {
  try {
    const orderId = Number(req.params.id);
    const { reason, resolutionType } = req.body ?? {};
    if (!Number.isInteger(orderId) || typeof reason !== 'string' || reason.trim().length < 5) {
      res.status(400).json({ error: 'Valid order ID and return reason (min 5 chars) required.' });
      return;
    }

    const orderRows = await db
      .select()
      .from(orders)
      .where(and(eq(orders.id, orderId), eq(orders.userId, req.authUser!.id)))
      .limit(1);

    if (!orderRows[0]) {
      res.status(404).json({ error: 'Order not found.' });
      return;
    }

    const [created] = await db
      .insert(returns)
      .values({
        orderId,
        userId: req.authUser!.id,
        reason: reason.trim(),
        resolutionType: resolutionType === 'exchange' ? 'exchange' : 'refund',
        status: 'requested',
        refundAmountInr: orderRows[0].totalInr,
      })
      .returning();

    res.status(201).json({ returnRequest: created });
  } catch (err) {
    console.error('POST /api/account/orders/:id/return error:', err);
    res.status(500).json({ error: 'Unable to submit return request.' });
  }
});

// Checkout & Order Creation (Supports both signed-in and guest checkout)
accountRouter.post('/checkout/place-order', optionalAuth, async (req: AuthRequest, res) => {
  try {
    const {
      customerName,
      customerEmail,
      customerPhone,
      shippingAddress,
      billingAddress,
      deliveryOption,
      paymentMethod,
      couponCode,
      notes,
      items,
    } = req.body ?? {};

    if (
      typeof customerName !== 'string' ||
      customerName.trim().length < 2 ||
      typeof customerEmail !== 'string' ||
      !customerEmail.includes('@') ||
      typeof customerPhone !== 'string' ||
      customerPhone.trim().length < 7 ||
      !shippingAddress ||
      !Array.isArray(items) ||
      items.length === 0
    ) {
      res.status(400).json({ error: 'Complete customer details, shipping address, and cart items.' });
      return;
    }

    const normalizedMethod = paymentMethod === 'cod' ? 'cod' : 'razorpay';
    const normalizedDelivery = deliveryOption === 'express' ? 'express' : 'standard';

    const result = await db.transaction(async (tx) => {
      let subtotalInr = 0;
      const verifiedItems: Array<{
        productId: number;
        variantId: number;
        productName: string;
        sku: string;
        size: string;
        color: string;
        unitPriceInr: number;
        quantity: number;
        lineTotalInr: number;
      }> = [];

      for (const reqItem of items) {
        const variantId = Number(reqItem.variantId);
        const qty = Number(reqItem.quantity);
        if (!Number.isInteger(variantId) || !Number.isInteger(qty) || qty < 1) {
          throw new Error('INVALID_ITEM');
        }

        const variantRows = await tx
          .select({
            variantId: productVariants.id,
            size: productVariants.size,
            color: productVariants.color,
            additionalPriceInr: productVariants.additionalPriceInr,
            productId: products.id,
            productName: products.name,
            sku: products.sku,
            priceInr: products.priceInr,
            discountPriceInr: products.discountPriceInr,
            stockQuantity: productInventory.stockQuantity,
          })
          .from(productVariants)
          .innerJoin(products, eq(productVariants.productId, products.id))
          .innerJoin(productInventory, eq(productInventory.variantId, productVariants.id))
          .where(eq(productVariants.id, variantId))
          .limit(1);

        const v = variantRows[0];
        if (!v) throw new Error('VARIANT_NOT_FOUND');
        if (v.stockQuantity < qty) {
          throw new Error(`INSUFFICIENT_STOCK:${v.productName} (${v.size})`);
        }

        const unitPrice = (v.discountPriceInr ?? v.priceInr) + v.additionalPriceInr;
        const lineTotal = unitPrice * qty;
        subtotalInr += lineTotal;

        verifiedItems.push({
          productId: v.productId,
          variantId: v.variantId,
          productName: v.productName,
          sku: v.sku,
          size: v.size,
          color: v.color,
          unitPriceInr: unitPrice,
          quantity: qty,
          lineTotalInr: lineTotal,
        });

        await tx
          .update(productInventory)
          .set({
            stockQuantity: sql`${productInventory.stockQuantity} - ${qty}`,
            updatedAt: new Date(),
          })
          .where(eq(productInventory.variantId, v.variantId));
      }

      // Coupon validation server-side
      let discountInr = 0;
      let appliedCoupon: string | null = null;
      if (typeof couponCode === 'string' && couponCode.trim()) {
        const codeUpper = couponCode.trim().toUpperCase();
        const couponRows = await tx
          .select()
          .from(coupons)
          .where(and(eq(coupons.code, codeUpper), eq(coupons.isActive, true)))
          .limit(1);
        const c = couponRows[0];
        if (c && subtotalInr >= c.minPurchaseInr) {
          discountInr =
            c.discountType === 'percentage'
              ? Math.round((subtotalInr * c.discountValue) / 100)
              : c.discountValue;
          if (c.maxDiscountInr && discountInr > c.maxDiscountInr) {
            discountInr = c.maxDiscountInr;
          }
          discountInr = Math.min(discountInr, subtotalInr);
          appliedCoupon = c.code;
          await tx
            .update(coupons)
            .set({ usedCount: sql`${coupons.usedCount} + 1` })
            .where(eq(coupons.id, c.id));
        }
      }

      const netAfterDiscount = Math.max(0, subtotalInr - discountInr);
      const shippingInr =
        normalizedDelivery === 'express' ? 249 : netAfterDiscount >= 2999 ? 0 : 149;
      const totalInr = netAfterDiscount + shippingInr;

      const orderNumber = `YV-${Date.now().toString().slice(-6)}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`;
      const trackingCode = `TRK-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;

      const [createdOrder] = await tx
        .insert(orders)
        .values({
          orderNumber,
          userId: req.authUser && req.authUser.id > 0 ? req.authUser.id : null,
          customerName: customerName.trim(),
          customerEmail: customerEmail.trim().toLowerCase(),
          customerPhone: customerPhone.trim(),
          shippingAddress,
          billingAddress: billingAddress || shippingAddress,
          deliveryOption: normalizedDelivery,
          subtotalInr,
          discountInr,
          shippingInr,
          totalInr,
          couponCode: appliedCoupon,
          paymentMethod: normalizedMethod,
          paymentStatus: normalizedMethod === 'cod' ? 'cod_pending' : 'awaiting_verification',
          orderStatus: normalizedMethod === 'cod' ? 'confirmed' : 'pending',
          trackingCode,
          notes: typeof notes === 'string' ? notes.trim() : '',
        })
        .returning();

      for (const item of verifiedItems) {
        await tx.insert(orderItems).values({
          orderId: createdOrder.id,
          ...item,
        });
      }

      // Clear authenticated user's server cart
      if (req.authUser && req.authUser.id > 0) {
        const userCart = await tx
          .select()
          .from(carts)
          .where(eq(carts.userId, req.authUser.id))
          .limit(1);
        if (userCart[0]) {
          await tx.delete(cartItems).where(eq(cartItems.cartId, userCart[0].id));
        }
      }

      // Razorpay Order creation if live keys configured, else clearly labeled Test Simulation Mode
      const razorpayKeyId = (process.env['RAZORPAY_KEY_ID'] || '').trim();
      const razorpayKeySecret = (process.env['RAZORPAY_KEY_SECRET'] || '').trim();
      let paymentSession: {
        mode: 'cod' | 'live_razorpay' | 'razorpay_test_mode';
        gatewayOrderId: string;
        keyId?: string;
        amountInr: number;
      };

      if (normalizedMethod === 'cod') {
        await tx.insert(payments).values({
          orderId: createdOrder.id,
          userId: createdOrder.userId,
          gateway: 'cod',
          gatewayOrderId: orderNumber,
          amountInr: totalInr,
          currency: 'INR',
          status: 'cod_pending',
        });
        paymentSession = {
          mode: 'cod',
          gatewayOrderId: orderNumber,
          amountInr: totalInr,
        };
      } else if (razorpayKeyId && razorpayKeySecret) {
        const authBasic = Buffer.from(`${razorpayKeyId}:${razorpayKeySecret}`).toString('base64');
        const rzpRes = await fetch('https://api.razorpay.com/v1/orders', {
          method: 'POST',
          headers: {
            Authorization: `Basic ${authBasic}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            amount: totalInr * 100,
            currency: 'INR',
            receipt: orderNumber,
          }),
        });
        if (!rzpRes.ok) {
          throw new Error('RAZORPAY_ORDER_FAILED');
        }
        const rzpData = (await rzpRes.json()) as { id: string };
        await tx.insert(payments).values({
          orderId: createdOrder.id,
          userId: createdOrder.userId,
          gateway: 'razorpay',
          gatewayOrderId: rzpData.id,
          amountInr: totalInr,
          currency: 'INR',
          status: 'pending',
        });
        paymentSession = {
          mode: 'live_razorpay',
          gatewayOrderId: rzpData.id,
          keyId: razorpayKeyId,
          amountInr: totalInr,
        };
      } else {
        const simOrderId = `order_test_${crypto.randomBytes(6).toString('hex')}`;
        await tx.insert(payments).values({
          orderId: createdOrder.id,
          userId: createdOrder.userId,
          gateway: 'razorpay_test_mode',
          gatewayOrderId: simOrderId,
          amountInr: totalInr,
          currency: 'INR',
          status: 'pending',
        });
        paymentSession = {
          mode: 'razorpay_test_mode',
          gatewayOrderId: simOrderId,
          amountInr: totalInr,
        };
      }

      return { order: createdOrder, items: verifiedItems, paymentSession };
    });

    res.status(201).json(result);
  } catch (err) {
    const msg = err instanceof Error ? err.message : '';
    if (msg.startsWith('INSUFFICIENT_STOCK:')) {
      res.status(400).json({ error: `Insufficient inventory for ${msg.split(':')[1]}` });
      return;
    }
    if (msg === 'INVALID_ITEM' || msg === 'VARIANT_NOT_FOUND') {
      res.status(400).json({ error: 'One or more cart items are no longer available.' });
      return;
    }
    console.error('POST /api/account/checkout/place-order error:', err);
    res.status(500).json({ error: 'Unable to place order. Please try again.' });
  }
});

accountRouter.post('/checkout/verify-payment', async (req, res) => {
  try {
    const { orderNumber, gatewayOrderId, gatewayPaymentId, gatewaySignature, simulateSuccess } =
      req.body ?? {};

    if (typeof orderNumber !== 'string' || typeof gatewayOrderId !== 'string') {
      res.status(400).json({ error: 'Order number and gateway order ID are required.' });
      return;
    }

    const orderRows = await db
      .select()
      .from(orders)
      .where(eq(orders.orderNumber, orderNumber))
      .limit(1);
    const order = orderRows[0];
    if (!order) {
      res.status(404).json({ error: 'Order not found.' });
      return;
    }

    const payRows = await db
      .select()
      .from(payments)
      .where(and(eq(payments.orderId, order.id), eq(payments.gatewayOrderId, gatewayOrderId)))
      .limit(1);
    const payment = payRows[0];
    if (!payment) {
      res.status(404).json({ error: 'Payment session not found.' });
      return;
    }

    if (payment.gateway === 'razorpay') {
      const secret = (process.env['RAZORPAY_KEY_SECRET'] || '').trim();
      if (!secret || typeof gatewayPaymentId !== 'string' || typeof gatewaySignature !== 'string') {
        res.status(400).json({ error: 'Missing Razorpay verification signature.' });
        return;
      }
      const expectedSig = crypto
        .createHmac('sha256', secret)
        .update(`${gatewayOrderId}|${gatewayPaymentId}`)
        .digest('hex');
      if (expectedSig !== gatewaySignature) {
        res.status(400).json({ error: 'Payment signature verification failed.' });
        return;
      }
      await db
        .update(payments)
        .set({
          gatewayPaymentId,
          gatewaySignature,
          status: 'verified',
        })
        .where(eq(payments.id, payment.id));
    } else {
      // Test simulation mode
      if (!simulateSuccess) {
        await db
          .update(payments)
          .set({ status: 'failed' })
          .where(eq(payments.id, payment.id));
        res.status(400).json({ error: 'Simulated test payment declined.' });
        return;
      }
      await db
        .update(payments)
        .set({
          gatewayPaymentId: `pay_test_${crypto.randomBytes(6).toString('hex')}`,
          gatewaySignature: 'test_mode_verified',
          status: 'verified',
        })
        .where(eq(payments.id, payment.id));
    }

    const [updatedOrder] = await db
      .update(orders)
      .set({
        paymentStatus: 'paid',
        orderStatus: 'confirmed',
        updatedAt: new Date(),
      })
      .where(eq(orders.id, order.id))
      .returning();

    res.json({ order: updatedOrder });
  } catch (err) {
    console.error('POST /api/account/checkout/verify-payment error:', err);
    res.status(500).json({ error: 'Unable to verify payment.' });
  }
});
