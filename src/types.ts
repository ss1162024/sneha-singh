export interface AuthUser {
  id: number;
  uid: string | null;
  email: string;
  fullName: string;
  role: string;
  isAdmin: boolean;
  authProvider: string;
}

export interface Category {
  id: number;
  name: string;
  slug: string;
  groupName: string;
  description: string;
  displayOrder: number;
  isActive: boolean;
  productCount?: number;
  inStockCount?: number;
  minPriceInr?: number | null;
  maxPriceInr?: number | null;
}

export interface StoreCoupon {
  code: string;
  description: string;
  discountType?: string;
  discountValue?: number;
  minPurchaseInr: number;
  maxDiscountInr?: number | null;
}

export interface StorefrontSummary {
  totalCategories: number;
  totalProducts: number;
  totalVariants: number;
  totalInStockUnits: number;
  lowStockProducts: number;
  minPriceInr: number | null;
  maxPriceInr: number | null;
  activeCouponCount: number;
  fabrics: string[];
  occasions: string[];
}

export interface ProductVariant {
  id: number;
  productId: number;
  size: string;
  color: string;
  colorHex: string;
  variantSku: string;
  additionalPriceInr: number;
  isActive: boolean;
  stockQuantity: number;
  lowStockThreshold: number;
}

export interface Product {
  id: number;
  sku: string;
  name: string;
  slug: string;
  categoryId: number;
  categoryName: string;
  categorySlug: string;
  collectionTag: string;
  priceInr: number;
  discountPriceInr: number | null;
  effectivePriceInr: number;
  description: string;
  fabric: string;
  embroidery: string;
  occasion: string;
  careInstructions: string;
  deliveryInfo: string;
  returnPolicy: string;
  isFeatured: boolean;
  isNewArrival: boolean;
  isBestSeller: boolean;
  isTrending: boolean;
  isDemo: boolean;
  isActive: boolean;
  totalStock: number;
  inStock: boolean;
  sizes: string[];
  colors: Array<{ name: string; hex: string }>;
  variants: ProductVariant[];
}

export interface ProductReview {
  id: number;
  productId: number;
  reviewerName: string;
  rating: number;
  title: string;
  comment: string;
  isVerifiedPurchase: boolean;
  createdAt: string;
}

export interface CartEntry {
  key: string;
  dbItemId?: number;
  productId: number;
  variantId: number;
  productName: string;
  slug: string;
  sku: string;
  size: string;
  color: string;
  colorHex: string;
  unitPriceInr: number;
  quantity: number;
  maxStock: number;
}

export interface AddressRecord {
  id: number;
  label: string;
  recipientName: string;
  phone: string;
  line1: string;
  line2: string | null;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  isDefault: boolean;
}

export interface OrderItemRecord {
  id: number;
  productName: string;
  sku: string;
  size: string;
  color: string;
  unitPriceInr: number;
  quantity: number;
  lineTotalInr: number;
}

export interface OrderRecord {
  id: number;
  orderNumber: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  shippingAddress: Record<string, string>;
  billingAddress: Record<string, string>;
  deliveryOption: string;
  subtotalInr: number;
  discountInr: number;
  shippingInr: number;
  totalInr: number;
  couponCode: string | null;
  paymentMethod: string;
  paymentStatus: string;
  orderStatus: string;
  trackingCode: string;
  createdAt: string;
  items: OrderItemRecord[];
  returns?: Array<{
    id: number;
    reason: string;
    resolutionType: string;
    status: string;
    refundAmountInr: number;
  }>;
}

export type PageRoute =
  | 'home'
  | 'shop'
  | 'collections'
  | 'product'
  | 'wishlist'
  | 'cart'
  | 'checkout'
  | 'account'
  | 'about'
  | 'contact'
  | 'track'
  | 'size-guide'
  | 'faq'
  | 'policies'
  | 'admin'
  | 'rd-report';
