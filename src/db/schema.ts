import { relations } from 'drizzle-orm';
import {
  boolean,
  index,
  integer,
  jsonb,
  pgTable,
  serial,
  text,
  timestamp,
  uniqueIndex,
} from 'drizzle-orm/pg-core';

// 1. Users
export const users = pgTable(
  'users',
  {
    id: serial('id').primaryKey(),
    uid: text('uid').unique(),
    fullName: text('full_name').notNull(),
    email: text('email').notNull().unique(),
    phone: text('phone').default(''),
    passwordHash: text('password_hash'),
    authProvider: text('auth_provider').notNull().default('email'),
    role: text('role').notNull().default('customer'),
    resetToken: text('reset_token'),
    resetExpiresAt: timestamp('reset_expires_at'),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (table) => [index('users_email_idx').on(table.email)],
);

// 2. Admins
export const admins = pgTable('admins', {
  id: serial('id').primaryKey(),
  userId: integer('user_id').references(() => users.id, { onDelete: 'set null' }),
  email: text('email').notNull().unique(),
  displayName: text('display_name').notNull(),
  adminLevel: text('admin_level').notNull().default('super_admin'),
  isActive: boolean('is_active').notNull().default(true),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// 3. Categories
export const categories = pgTable(
  'categories',
  {
    id: serial('id').primaryKey(),
    name: text('name').notNull(),
    slug: text('slug').notNull().unique(),
    groupName: text('group_name').notNull(),
    description: text('description').notNull(),
    displayOrder: integer('display_order').notNull().default(0),
    isActive: boolean('is_active').notNull().default(true),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [index('categories_slug_idx').on(table.slug)],
);

// 4. Products
export const products = pgTable(
  'products',
  {
    id: serial('id').primaryKey(),
    sku: text('sku').notNull().unique(),
    name: text('name').notNull(),
    slug: text('slug').notNull().unique(),
    categoryId: integer('category_id')
      .references(() => categories.id, { onDelete: 'restrict' })
      .notNull(),
    collectionTag: text('collection_tag').notNull(),
    priceInr: integer('price_inr').notNull(),
    discountPriceInr: integer('discount_price_inr'),
    description: text('description').notNull(),
    fabric: text('fabric').notNull(),
    embroidery: text('embroidery').notNull(),
    occasion: text('occasion').notNull(),
    careInstructions: text('care_instructions').notNull(),
    deliveryInfo: text('delivery_info').notNull(),
    returnPolicy: text('return_policy').notNull(),
    isFeatured: boolean('is_featured').notNull().default(false),
    isNewArrival: boolean('is_new_arrival').notNull().default(false),
    isBestSeller: boolean('is_best_seller').notNull().default(false),
    isTrending: boolean('is_trending').notNull().default(false),
    isDemo: boolean('is_demo').notNull().default(true),
    isActive: boolean('is_active').notNull().default(true),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (table) => [
    index('products_category_idx').on(table.categoryId),
    index('products_occasion_idx').on(table.occasion),
    index('products_fabric_idx').on(table.fabric),
  ],
);

// 5. Product Variants
export const productVariants = pgTable(
  'product_variants',
  {
    id: serial('id').primaryKey(),
    productId: integer('product_id')
      .references(() => products.id, { onDelete: 'cascade' })
      .notNull(),
    size: text('size').notNull(),
    color: text('color').notNull(),
    colorHex: text('color_hex').notNull().default('#800020'),
    variantSku: text('variant_sku').notNull().unique(),
    additionalPriceInr: integer('additional_price_inr').notNull().default(0),
    isActive: boolean('is_active').notNull().default(true),
  },
  (table) => [index('variants_product_idx').on(table.productId)],
);

// 6. Product Inventory
export const productInventory = pgTable('product_inventory', {
  id: serial('id').primaryKey(),
  variantId: integer('variant_id')
    .references(() => productVariants.id, { onDelete: 'cascade' })
    .notNull()
    .unique(),
  stockQuantity: integer('stock_quantity').notNull().default(0),
  reservedQuantity: integer('reserved_quantity').notNull().default(0),
  lowStockThreshold: integer('low_stock_threshold').notNull().default(5),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// 7. Carts
export const carts = pgTable(
  'carts',
  {
    id: serial('id').primaryKey(),
    userId: integer('user_id').references(() => users.id, { onDelete: 'cascade' }),
    sessionKey: text('session_key').unique(),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (table) => [index('carts_user_idx').on(table.userId)],
);

// 8. Cart Items
export const cartItems = pgTable(
  'cart_items',
  {
    id: serial('id').primaryKey(),
    cartId: integer('cart_id')
      .references(() => carts.id, { onDelete: 'cascade' })
      .notNull(),
    productId: integer('product_id')
      .references(() => products.id, { onDelete: 'cascade' })
      .notNull(),
    variantId: integer('variant_id')
      .references(() => productVariants.id, { onDelete: 'cascade' })
      .notNull(),
    quantity: integer('quantity').notNull().default(1),
    addedAt: timestamp('added_at').defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex('cart_items_cart_variant_idx').on(table.cartId, table.variantId),
  ],
);

// 9. Wishlists
export const wishlists = pgTable('wishlists', {
  id: serial('id').primaryKey(),
  userId: integer('user_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull()
    .unique(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// 10. Wishlist Items
export const wishlistItems = pgTable(
  'wishlist_items',
  {
    id: serial('id').primaryKey(),
    wishlistId: integer('wishlist_id')
      .references(() => wishlists.id, { onDelete: 'cascade' })
      .notNull(),
    productId: integer('product_id')
      .references(() => products.id, { onDelete: 'cascade' })
      .notNull(),
    addedAt: timestamp('added_at').defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex('wishlist_items_unique_idx').on(table.wishlistId, table.productId),
  ],
);

// 11. Addresses
export const addresses = pgTable(
  'addresses',
  {
    id: serial('id').primaryKey(),
    userId: integer('user_id')
      .references(() => users.id, { onDelete: 'cascade' })
      .notNull(),
    label: text('label').notNull().default('Home'),
    recipientName: text('recipient_name').notNull(),
    phone: text('phone').notNull(),
    line1: text('line1').notNull(),
    line2: text('line2').default(''),
    city: text('city').notNull(),
    state: text('state').notNull(),
    postalCode: text('postal_code').notNull(),
    country: text('country').notNull().default('India'),
    isDefault: boolean('is_default').notNull().default(false),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [index('addresses_user_idx').on(table.userId)],
);

// 12. Coupons
export const coupons = pgTable('coupons', {
  id: serial('id').primaryKey(),
  code: text('code').notNull().unique(),
  description: text('description').notNull(),
  discountType: text('discount_type').notNull().default('percentage'), // 'percentage' | 'fixed'
  discountValue: integer('discount_value').notNull(),
  minPurchaseInr: integer('min_purchase_inr').notNull().default(0),
  maxDiscountInr: integer('max_discount_inr'),
  expiresAt: timestamp('expires_at'),
  usageLimit: integer('usage_limit'),
  usedCount: integer('used_count').notNull().default(0),
  isActive: boolean('is_active').notNull().default(true),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// 13. Orders
export const orders = pgTable(
  'orders',
  {
    id: serial('id').primaryKey(),
    orderNumber: text('order_number').notNull().unique(),
    userId: integer('user_id').references(() => users.id, { onDelete: 'set null' }),
    customerName: text('customer_name').notNull(),
    customerEmail: text('customer_email').notNull(),
    customerPhone: text('customer_phone').notNull(),
    shippingAddress: jsonb('shipping_address').notNull(),
    billingAddress: jsonb('billing_address').notNull(),
    deliveryOption: text('delivery_option').notNull().default('standard'),
    subtotalInr: integer('subtotal_inr').notNull(),
    discountInr: integer('discount_inr').notNull().default(0),
    shippingInr: integer('shipping_inr').notNull().default(0),
    totalInr: integer('total_inr').notNull(),
    couponCode: text('coupon_code'),
    paymentMethod: text('payment_method').notNull(), // 'razorpay' | 'cod'
    paymentStatus: text('payment_status').notNull().default('pending'),
    orderStatus: text('order_status').notNull().default('pending'), // pending | confirmed | processing | shipped | delivered | cancelled | returned
    trackingCode: text('tracking_code').notNull(),
    notes: text('notes').default(''),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (table) => [
    index('orders_user_idx').on(table.userId),
    index('orders_number_idx').on(table.orderNumber),
    index('orders_status_idx').on(table.orderStatus),
  ],
);

// 14. Order Items
export const orderItems = pgTable(
  'order_items',
  {
    id: serial('id').primaryKey(),
    orderId: integer('order_id')
      .references(() => orders.id, { onDelete: 'cascade' })
      .notNull(),
    productId: integer('product_id').references(() => products.id, { onDelete: 'set null' }),
    variantId: integer('variant_id').references(() => productVariants.id, { onDelete: 'set null' }),
    productName: text('product_name').notNull(),
    sku: text('sku').notNull(),
    size: text('size').notNull(),
    color: text('color').notNull(),
    unitPriceInr: integer('unit_price_inr').notNull(),
    quantity: integer('quantity').notNull(),
    lineTotalInr: integer('line_total_inr').notNull(),
  },
  (table) => [index('order_items_order_idx').on(table.orderId)],
);

// 15. Payments
export const payments = pgTable(
  'payments',
  {
    id: serial('id').primaryKey(),
    orderId: integer('order_id')
      .references(() => orders.id, { onDelete: 'cascade' })
      .notNull(),
    userId: integer('user_id').references(() => users.id, { onDelete: 'set null' }),
    gateway: text('gateway').notNull(), // 'razorpay' | 'cod' | 'razorpay_test_mode'
    gatewayOrderId: text('gateway_order_id'),
    gatewayPaymentId: text('gateway_payment_id'),
    gatewaySignature: text('gateway_signature'),
    amountInr: integer('amount_inr').notNull(),
    currency: text('currency').notNull().default('INR'),
    status: text('status').notNull().default('pending'), // pending | verified | cod_pending | refunded | failed
    refundStatus: text('refund_status').notNull().default('none'),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [index('payments_order_idx').on(table.orderId)],
);

// 16. Returns
export const returns = pgTable(
  'returns',
  {
    id: serial('id').primaryKey(),
    orderId: integer('order_id')
      .references(() => orders.id, { onDelete: 'cascade' })
      .notNull(),
    userId: integer('user_id').references(() => users.id, { onDelete: 'set null' }),
    reason: text('reason').notNull(),
    resolutionType: text('resolution_type').notNull().default('refund'), // 'refund' | 'exchange'
    status: text('status').notNull().default('requested'), // requested | approved | picked_up | refunded | rejected
    refundAmountInr: integer('refund_amount_inr').notNull().default(0),
    adminNotes: text('admin_notes').default(''),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (table) => [index('returns_order_idx').on(table.orderId)],
);

// 17. Reviews
export const reviews = pgTable(
  'reviews',
  {
    id: serial('id').primaryKey(),
    productId: integer('product_id')
      .references(() => products.id, { onDelete: 'cascade' })
      .notNull(),
    userId: integer('user_id').references(() => users.id, { onDelete: 'set null' }),
    reviewerName: text('reviewer_name').notNull(),
    rating: integer('rating').notNull(),
    title: text('title').notNull(),
    comment: text('comment').notNull(),
    isVerifiedPurchase: boolean('is_verified_purchase').notNull().default(false),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [index('reviews_product_idx').on(table.productId)],
);

// 18. Contact Enquiries
export const contactEnquiries = pgTable('contact_enquiries', {
  id: serial('id').primaryKey(),
  name: text('name').notNull(),
  email: text('email').notNull(),
  phone: text('phone').notNull(),
  subject: text('subject').notNull(),
  message: text('message').notNull(),
  status: text('status').notNull().default('open'), // open | in_progress | resolved
  adminReply: text('admin_reply').default(''),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// 19. Newsletter Subscribers
export const newsletterSubscribers = pgTable('newsletter_subscribers', {
  id: serial('id').primaryKey(),
  email: text('email').notNull().unique(),
  status: text('status').notNull().default('active'),
  subscribedAt: timestamp('subscribed_at').defaultNow().notNull(),
});

// 20. Site Content & Admin Config (CMS & Initial Admin Claim)
export const siteContent = pgTable('site_content', {
  key: text('key').primaryKey(),
  value: text('value').notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// Relations
export const categoriesRelations = relations(categories, ({ many }) => ({
  products: many(products),
}));

export const productsRelations = relations(products, ({ one, many }) => ({
  category: one(categories, {
    fields: [products.categoryId],
    references: [categories.id],
  }),
  variants: many(productVariants),
  reviews: many(reviews),
}));

export const productVariantsRelations = relations(productVariants, ({ one }) => ({
  product: one(products, {
    fields: [productVariants.productId],
    references: [products.id],
  }),
  inventory: one(productInventory, {
    fields: [productVariants.id],
    references: [productInventory.variantId],
  }),
}));

export const ordersRelations = relations(orders, ({ one, many }) => ({
  user: one(users, {
    fields: [orders.userId],
    references: [users.id],
  }),
  items: many(orderItems),
  payments: many(payments),
  returns: many(returns),
}));

export const orderItemsRelations = relations(orderItems, ({ one }) => ({
  order: one(orders, {
    fields: [orderItems.orderId],
    references: [orders.id],
  }),
}));
