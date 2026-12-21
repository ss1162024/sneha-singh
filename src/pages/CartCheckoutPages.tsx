import { CheckCircle2, ShieldCheck, Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { apiRequest, formatInr } from '../lib/api.ts';
import type { AddressRecord, AuthUser, CartEntry, OrderRecord } from '../types.ts';

interface CartPageProps {
  items: CartEntry[];
  appliedCoupon: { code: string; discountInr: number; description: string } | null;
  onUpdateQty: (key: string, quantity: number) => void;
  onRemoveItem: (key: string) => void;
  onApplyCoupon: (coupon: { code: string; discountInr: number; description: string } | null) => void;
  onProceedCheckout: () => void;
  onContinueShop: () => void;
}

export function CartPage({
  items,
  appliedCoupon,
  onUpdateQty,
  onRemoveItem,
  onApplyCoupon,
  onProceedCheckout,
  onContinueShop,
}: CartPageProps) {
  const [couponInput, setCouponInput] = useState(appliedCoupon?.code || '');
  const [couponMessage, setCouponMessage] = useState<string | null>(null);

  const subtotalInr = items.reduce((acc, item) => acc + item.unitPriceInr * item.quantity, 0);
  const discountInr = appliedCoupon ? Math.min(appliedCoupon.discountInr, subtotalInr) : 0;
  const netAfterDiscount = Math.max(0, subtotalInr - discountInr);
  const shippingInr = items.length === 0 ? 0 : netAfterDiscount >= 2499 ? 0 : 149;
  const totalInr = netAfterDiscount + shippingInr;

  async function handleCouponSubmit(e: React.FormEvent) {
    e.preventDefault();
    setCouponMessage(null);
    if (!couponInput.trim()) return;
    try {
      const res = await apiRequest<{
        coupon: { code: string; description: string; discountInr: number };
      }>('/api/store/coupons/validate', {
        method: 'POST',
        body: JSON.stringify({ code: couponInput, subtotalInr }),
      });
      onApplyCoupon(res.coupon);
      setCouponMessage(`Applied ${res.coupon.code}: ${res.coupon.description}`);
    } catch (err) {
      onApplyCoupon(null);
      setCouponMessage(err instanceof Error ? err.message : 'Invalid coupon.');
    }
  }

  return (
    <div className="mx-auto max-w-7xl px-6 py-12">
      <div className="border-b border-[#E8DCC8] pb-6 flex items-end justify-between">
        <div>
          <p className="text-xs font-medium tracking-[0.16em] uppercase text-[#800020]">
            Selected Ensemble Review
          </p>
          <h1 className="mt-1 font-serif-display text-4xl font-semibold text-[#292323]">
            Shopping Bag ({items.reduce((s, i) => s + i.quantity, 0)})
          </h1>
        </div>
        <button
          type="button"
          onClick={onContinueShop}
          className="text-xs font-medium text-[#800020] underline underline-offset-4"
        >
          Continue Shopping
        </button>
      </div>

      {items.length === 0 ? (
        <div className="mt-12 border border-[#E8DCC8] bg-[#FFFDF9] p-12 text-center max-w-xl mx-auto">
          <h2 className="font-serif-display text-2xl text-[#292323]">Your shopping bag is empty</h2>
          <p className="mt-2 text-sm text-[#292323]/70">
            Explore our salwar suit sets, salwar kameez, and Anarkali suits to begin your order.
          </p>
          <button
            type="button"
            onClick={onContinueShop}
            className="mt-6 bg-[#800020] px-6 py-3 text-xs font-medium text-[#FFF8ED] hover:bg-[#5C1020]"
          >
            Browse Catalog
          </button>
        </div>
      ) : (
        <div className="mt-8 grid gap-10 lg:grid-cols-12 items-start">
          <div className="lg:col-span-8 space-y-4">
            {items.map((item) => (
              <div
                key={item.key}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border border-[#E8DCC8] bg-[#FFFDF9] p-5"
              >
                <div className="space-y-1">
                  <p className="text-xs font-mono-tabular text-[#800020]">{item.sku}</p>
                  <h3 className="font-serif-display text-xl font-semibold text-[#292323]">
                    {item.productName}
                  </h3>
                  <p className="text-xs text-[#292323]/75">
                    Size: {item.size} · Color: {item.color}
                  </p>
                </div>

                <div className="flex items-center gap-6">
                  <div className="inline-flex items-center border border-[#E8DCC8]">
                    <button
                      type="button"
                      onClick={() => onUpdateQty(item.key, Math.max(1, item.quantity - 1))}
                      className="px-3 py-1.5 text-sm hover:bg-[#F4EBDD]"
                    >
                      -
                    </button>
                    <span className="px-3.5 py-1.5 text-xs font-mono-tabular">{item.quantity}</span>
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateQty(item.key, Math.min(item.maxStock, item.quantity + 1))
                      }
                      className="px-3 py-1.5 text-sm hover:bg-[#F4EBDD]"
                    >
                      +
                    </button>
                  </div>

                  <p className="w-24 text-right text-sm font-semibold tabular-nums text-[#292323]">
                    {formatInr(item.unitPriceInr * item.quantity)}
                  </p>

                  <button
                    type="button"
                    onClick={() => onRemoveItem(item.key)}
                    aria-label="Remove item"
                    className="p-2 text-[#292323]/55 hover:text-[#800020]"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Summary */}
          <aside className="lg:col-span-4 border border-[#E8DCC8] bg-[#FFFDF9] p-6 space-y-5">
            <h2 className="font-serif-display text-2xl font-semibold text-[#292323] border-b border-[#E8DCC8] pb-3">
              Order Summary
            </h2>

            <form onSubmit={handleCouponSubmit} className="space-y-2">
              <label className="block text-xs font-medium text-[#292323]/80">
                Promotional Coupon (Try: VASTRA10, FESTIVE500, SUIT15)
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value)}
                  placeholder="Enter code"
                  className="flex-1 border border-[#E8DCC8] bg-[#FFF8ED] px-3 py-2 text-xs uppercase font-mono-tabular"
                />
                <button
                  type="submit"
                  className="border border-[#800020] px-4 py-2 text-xs font-medium text-[#800020] hover:bg-[#800020] hover:text-[#FFF8ED] transition-colors"
                >
                  Apply
                </button>
              </div>
              {couponMessage && <p className="text-xs text-[#5C1020]">{couponMessage}</p>}
            </form>

            <div className="space-y-2.5 border-t border-[#E8DCC8] pt-4 text-sm tabular-nums">
              <div className="flex justify-between">
                <span className="text-[#292323]/75">Subtotal</span>
                <span>{formatInr(subtotalInr)}</span>
              </div>
              {discountInr > 0 && (
                <div className="flex justify-between text-[#1F4E3D]">
                  <span>Coupon Discount ({appliedCoupon?.code})</span>
                  <span>-{formatInr(discountInr)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-[#292323]/75">Standard Shipping</span>
                <span>{shippingInr === 0 ? 'Complimentary' : formatInr(shippingInr)}</span>
              </div>
              <div className="flex justify-between border-t border-[#E8DCC8] pt-3 text-base font-semibold text-[#292323]">
                <span>Estimated Total</span>
                <span>{formatInr(totalInr)}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={onProceedCheckout}
              className="w-full bg-[#800020] py-3.5 text-sm font-medium text-[#FFF8ED] hover:bg-[#5C1020] transition-colors"
            >
              Proceed to Checkout
            </button>
          </aside>
        </div>
      )}
    </div>
  );
}

interface CheckoutPageProps {
  items: CartEntry[];
  user: AuthUser | null;
  appliedCoupon: { code: string; discountInr: number; description: string } | null;
  onOrderCompleted: (order: OrderRecord) => void;
  onBackToCart: () => void;
  onTrackOrder: (orderNumber: string) => void;
}

export function CheckoutPage({
  items,
  user,
  appliedCoupon,
  onOrderCompleted,
  onBackToCart,
  onTrackOrder,
}: CheckoutPageProps) {
  const [savedAddresses, setSavedAddresses] = useState<AddressRecord[]>([]);
  const [customerName, setCustomerName] = useState(user?.fullName || '');
  const [customerEmail, setCustomerEmail] = useState(user?.email || '');
  const [customerPhone, setCustomerPhone] = useState('');

  const [line1, setLine1] = useState('');
  const [line2, setLine2] = useState('');
  const [city, setCity] = useState('');
  const [stateName, setStateName] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [sameAsShipping, setSameAsShipping] = useState(true);
  const [billingLine1, setBillingLine1] = useState('');
  const [billingCity, setBillingCity] = useState('');
  const [billingState, setBillingState] = useState('');
  const [billingPostal, setBillingPostal] = useState('');

  const [deliveryOption, setDeliveryOption] = useState<'standard' | 'express'>('standard');
  const [paymentMethod, setPaymentMethod] = useState<'razorpay' | 'cod'>('razorpay');
  const [notes, setNotes] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [pendingPaymentStep, setPendingPaymentStep] = useState<{
    order: OrderRecord;
    paymentSession: {
      mode: 'cod' | 'live_razorpay' | 'razorpay_test_mode';
      gatewayOrderId: string;
      keyId?: string;
      amountInr: number;
    };
  } | null>(null);
  const [confirmedOrder, setConfirmedOrder] = useState<OrderRecord | null>(null);

  useEffect(() => {
    if (user && user.id > 0) {
      setCustomerName((prev) => prev || user.fullName);
      setCustomerEmail((prev) => prev || user.email);
      apiRequest<{ addresses: AddressRecord[] }>('/api/account/addresses')
        .then((res) => {
          setSavedAddresses(res.addresses);
          const def = res.addresses.find((a) => a.isDefault) ?? res.addresses[0];
          if (def) {
            setCustomerName(def.recipientName);
            setCustomerPhone(def.phone);
            setLine1(def.line1);
            setLine2(def.line2 || '');
            setCity(def.city);
            setStateName(def.state);
            setPostalCode(def.postalCode);
          }
        })
        .catch(() => {});
    }
  }, [user]);

  const subtotalInr = items.reduce((acc, item) => acc + item.unitPriceInr * item.quantity, 0);
  const discountInr = appliedCoupon ? Math.min(appliedCoupon.discountInr, subtotalInr) : 0;
  const netAfterDiscount = Math.max(0, subtotalInr - discountInr);
  const shippingInr =
    deliveryOption === 'express' ? 249 : netAfterDiscount >= 2499 ? 0 : 149;
  const totalInr = netAfterDiscount + shippingInr;

  async function handlePlaceOrder(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    const shippingAddress = {
      recipientName: customerName,
      phone: customerPhone,
      line1,
      line2,
      city,
      state: stateName,
      postalCode,
      country: 'India',
    };
    const billingAddress = sameAsShipping
      ? shippingAddress
      : {
          recipientName: customerName,
          phone: customerPhone,
          line1: billingLine1,
          city: billingCity,
          state: billingState,
          postalCode: billingPostal,
          country: 'India',
        };

    try {
      const res = await apiRequest<{
        order: OrderRecord;
        items: OrderRecord['items'];
        paymentSession: {
          mode: 'cod' | 'live_razorpay' | 'razorpay_test_mode';
          gatewayOrderId: string;
          keyId?: string;
          amountInr: number;
        };
      }>('/api/account/checkout/place-order', {
        method: 'POST',
        body: JSON.stringify({
          customerName,
          customerEmail,
          customerPhone,
          shippingAddress,
          billingAddress,
          deliveryOption,
          paymentMethod,
          couponCode: appliedCoupon?.code ?? null,
          notes,
          items: items.map((i) => ({ variantId: i.variantId, quantity: i.quantity })),
        }),
      });

      const fullOrder: OrderRecord = { ...res.order, items: res.items };

      if (res.paymentSession.mode === 'cod') {
        setConfirmedOrder(fullOrder);
        onOrderCompleted(fullOrder);
      } else {
        setPendingPaymentStep({ order: fullOrder, paymentSession: res.paymentSession });
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to place order.');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleCompleteTestOrLivePayment(simulateSuccess: boolean) {
    if (!pendingPaymentStep) return;
    setSubmitting(true);
    setError(null);
    try {
      const res = await apiRequest<{ order: OrderRecord }>(
        '/api/account/checkout/verify-payment',
        {
          method: 'POST',
          body: JSON.stringify({
            orderNumber: pendingPaymentStep.order.orderNumber,
            gatewayOrderId: pendingPaymentStep.paymentSession.gatewayOrderId,
            simulateSuccess,
          }),
        },
      );
      const completed: OrderRecord = {
        ...res.order,
        items: pendingPaymentStep.order.items,
      };
      setPendingPaymentStep(null);
      setConfirmedOrder(completed);
      onOrderCompleted(completed);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Payment verification failed.');
    } finally {
      setSubmitting(false);
    }
  }

  if (confirmedOrder) {
    return (
      <div className="mx-auto max-w-3xl px-6 py-16">
        <div className="border border-[#C5A253] bg-[#FFFDF9] p-8 space-y-6">
          <div className="flex items-center gap-3 text-[#1F4E3D]">
            <CheckCircle2 className="h-6 w-6" />
            <p className="text-xs font-semibold uppercase tracking-widest">Order Confirmed</p>
          </div>

          <div>
            <h1 className="font-serif-display text-3xl font-semibold text-[#292323]">
              Thank you, {confirmedOrder.customerName}
            </h1>
            <p className="mt-1 text-sm text-[#292323]/75">
              Order <span className="font-mono-tabular font-semibold">{confirmedOrder.orderNumber}</span>{' '}
              is recorded in our database and preparing for atelier dispatch.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 border-y border-[#E8DCC8] py-4 text-xs">
            <div>
              <p className="text-[#292323]/60">Tracking Code</p>
              <p className="mt-1 font-mono-tabular font-semibold">{confirmedOrder.trackingCode}</p>
            </div>
            <div>
              <p className="text-[#292323]/60">Payment Method</p>
              <p className="mt-1 font-medium uppercase">{confirmedOrder.paymentMethod}</p>
            </div>
            <div>
              <p className="text-[#292323]/60">Payment Status</p>
              <p className="mt-1 font-medium capitalize">{confirmedOrder.paymentStatus.replace('_', ' ')}</p>
            </div>
            <div>
              <p className="text-[#292323]/60">Total Paid / Due</p>
              <p className="mt-1 font-semibold tabular-nums">{formatInr(confirmedOrder.totalInr)}</p>
            </div>
          </div>

          <div className="space-y-2 text-sm">
            <p className="text-xs font-semibold text-[#5C1020]">Items Ordered</p>
            {confirmedOrder.items.map((item, i) => (
              <div key={i} className="flex justify-between text-xs border-b border-[#E8DCC8]/50 pb-2">
                <span>
                  {item.productName} ({item.size}, {item.color}) × {item.quantity}
                </span>
                <span className="font-mono-tabular">{formatInr(item.lineTotalInr)}</span>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap gap-3 pt-2">
            <button
              type="button"
              onClick={() => onTrackOrder(confirmedOrder.orderNumber)}
              className="bg-[#800020] px-5 py-2.5 text-xs font-medium text-[#FFF8ED]"
            >
              Track This Order
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (pendingPaymentStep) {
    return (
      <div className="mx-auto max-w-xl px-6 py-16">
        <div className="border border-[#C5A253] bg-[#FFFDF9] p-8 space-y-5">
          <div className="flex items-center gap-2 text-[#800020]">
            <ShieldCheck className="h-5 w-5" />
            <span className="text-xs font-semibold uppercase tracking-wider">
              {pendingPaymentStep.paymentSession.mode === 'live_razorpay'
                ? 'Razorpay Payment Verification'
                : 'Razorpay Sandbox / Test Simulation Mode'}
            </span>
          </div>

          <h2 className="font-serif-display text-2xl font-semibold text-[#292323]">
            Complete Payment for Order {pendingPaymentStep.order.orderNumber}
          </h2>

          <p className="text-sm text-[#292323]/80">
            Gateway Order ID:{' '}
            <span className="font-mono-tabular font-medium">
              {pendingPaymentStep.paymentSession.gatewayOrderId}
            </span>
          </p>
          <p className="text-lg font-semibold tabular-nums text-[#292323]">
            Amount Payable: {formatInr(pendingPaymentStep.paymentSession.amountInr)}
          </p>

          {pendingPaymentStep.paymentSession.mode === 'razorpay_test_mode' && (
            <p className="text-xs text-[#292323]/70 border border-[#E8DCC8] bg-[#F4EBDD] p-3">
              Live Razorpay API keys (`RAZORPAY_KEY_ID` / `RAZORPAY_KEY_SECRET`) are not set in
              server environment variables. Confirming below verifies the transaction in Razorpay
              Test Simulation Mode and updates your PostgreSQL order & payment records.
            </p>
          )}

          {error && <p className="text-xs text-[#800020]">{error}</p>}

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              disabled={submitting}
              onClick={() => handleCompleteTestOrLivePayment(true)}
              className="flex-1 bg-[#800020] py-3 text-xs font-medium text-[#FFF8ED] hover:bg-[#5C1020] disabled:opacity-50"
            >
              {submitting ? 'Verifying...' : 'Authorize & Complete Payment'}
            </button>
            <button
              type="button"
              disabled={submitting}
              onClick={() => handleCompleteTestOrLivePayment(false)}
              className="border border-[#E8DCC8] px-4 py-3 text-xs text-[#292323]"
            >
              Simulate Decline
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-6 py-12">
      <div className="border-b border-[#E8DCC8] pb-6 flex items-end justify-between">
        <div>
          <p className="text-xs font-medium tracking-[0.16em] uppercase text-[#800020]">
            Secure Order Placement
          </p>
          <h1 className="mt-1 font-serif-display text-4xl font-semibold text-[#292323]">
            Checkout
          </h1>
        </div>
        <button
          type="button"
          onClick={onBackToCart}
          className="text-xs font-medium text-[#800020] underline underline-offset-4"
        >
          Back to Shopping Bag
        </button>
      </div>

      {items.length === 0 ? (
        <div className="mt-12 border border-[#E8DCC8] bg-[#FFFDF9] p-10 text-center">
          <p className="text-sm text-[#292323]/75">Add garments to your bag before checking out.</p>
        </div>
      ) : (
        <form onSubmit={handlePlaceOrder} className="mt-8 grid gap-10 lg:grid-cols-12 items-start">
          <div className="lg:col-span-8 space-y-8">
            {savedAddresses.length > 0 && (
              <div className="border border-[#E8DCC8] bg-[#FFFDF9] p-5 space-y-3">
                <p className="text-xs font-semibold text-[#5C1020]">Use Saved Address</p>
                <div className="grid gap-3 sm:grid-cols-2">
                  {savedAddresses.map((addr) => (
                    <button
                      key={addr.id}
                      type="button"
                      onClick={() => {
                        setCustomerName(addr.recipientName);
                        setCustomerPhone(addr.phone);
                        setLine1(addr.line1);
                        setLine2(addr.line2 || '');
                        setCity(addr.city);
                        setStateName(addr.state);
                        setPostalCode(addr.postalCode);
                      }}
                      className="border border-[#E8DCC8] p-3 text-left text-xs hover:border-[#800020]"
                    >
                      <p className="font-semibold">{addr.label} · {addr.recipientName}</p>
                      <p className="mt-1 text-[#292323]/75">
                        {addr.line1}, {addr.city}, {addr.state} - {addr.postalCode}
                      </p>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Customer Details */}
            <section className="border border-[#E8DCC8] bg-[#FFFDF9] p-6 space-y-4">
              <h2 className="font-serif-display text-2xl font-semibold text-[#292323]">
                1. Customer Information
              </h2>
              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label className="block text-xs font-medium text-[#292323]/80">Full Name</label>
                  <input
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    className="mt-1 w-full border border-[#E8DCC8] bg-[#FFF8ED] px-3 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#292323]/80">Email Address</label>
                  <input
                    type="email"
                    required
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                    className="mt-1 w-full border border-[#E8DCC8] bg-[#FFF8ED] px-3 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#292323]/80">Mobile Phone</label>
                  <input
                    type="tel"
                    required
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder="+91 98..."
                    className="mt-1 w-full border border-[#E8DCC8] bg-[#FFF8ED] px-3 py-2.5 text-sm"
                  />
                </div>
              </div>
            </section>

            {/* Shipping & Billing */}
            <section className="border border-[#E8DCC8] bg-[#FFFDF9] p-6 space-y-4">
              <h2 className="font-serif-display text-2xl font-semibold text-[#292323]">
                2. Shipping & Billing Address
              </h2>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-[#292323]/80">Address Line 1</label>
                  <input
                    type="text"
                    required
                    value={line1}
                    onChange={(e) => setLine1(e.target.value)}
                    placeholder="House / Flat No., Building, Street"
                    className="mt-1 w-full border border-[#E8DCC8] bg-[#FFF8ED] px-3 py-2.5 text-sm"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-[#292323]/80">Landmark / Locality (Optional)</label>
                  <input
                    type="text"
                    value={line2}
                    onChange={(e) => setLine2(e.target.value)}
                    className="mt-1 w-full border border-[#E8DCC8] bg-[#FFF8ED] px-3 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#292323]/80">City</label>
                  <input
                    type="text"
                    required
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="mt-1 w-full border border-[#E8DCC8] bg-[#FFF8ED] px-3 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#292323]/80">State</label>
                  <input
                    type="text"
                    required
                    value={stateName}
                    onChange={(e) => setStateName(e.target.value)}
                    className="mt-1 w-full border border-[#E8DCC8] bg-[#FFF8ED] px-3 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#292323]/80">PIN Code</label>
                  <input
                    type="text"
                    required
                    value={postalCode}
                    onChange={(e) => setPostalCode(e.target.value)}
                    className="mt-1 w-full border border-[#E8DCC8] bg-[#FFF8ED] px-3 py-2.5 text-sm"
                  />
                </div>
              </div>

              <label className="flex items-center gap-2 text-xs text-[#292323]/80 pt-2">
                <input
                  type="checkbox"
                  checked={sameAsShipping}
                  onChange={(e) => setSameAsShipping(e.target.checked)}
                  className="accent-[#800020]"
                />
                <span>Billing address is the same as shipping address</span>
              </label>

              {!sameAsShipping && (
                <div className="grid gap-4 sm:grid-cols-2 pt-3 border-t border-[#E8DCC8]">
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-medium text-[#292323]/80">Billing Address Line 1</label>
                    <input
                      type="text"
                      required
                      value={billingLine1}
                      onChange={(e) => setBillingLine1(e.target.value)}
                      className="mt-1 w-full border border-[#E8DCC8] bg-[#FFF8ED] px-3 py-2.5 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#292323]/80">Billing City</label>
                    <input
                      type="text"
                      required
                      value={billingCity}
                      onChange={(e) => setBillingCity(e.target.value)}
                      className="mt-1 w-full border border-[#E8DCC8] bg-[#FFF8ED] px-3 py-2.5 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#292323]/80">Billing State & PIN</label>
                    <div className="flex gap-2 mt-1">
                      <input
                        type="text"
                        required
                        placeholder="State"
                        value={billingState}
                        onChange={(e) => setBillingState(e.target.value)}
                        className="w-1/2 border border-[#E8DCC8] bg-[#FFF8ED] px-3 py-2.5 text-sm"
                      />
                      <input
                        type="text"
                        required
                        placeholder="PIN"
                        value={billingPostal}
                        onChange={(e) => setBillingPostal(e.target.value)}
                        className="w-1/2 border border-[#E8DCC8] bg-[#FFF8ED] px-3 py-2.5 text-sm"
                      />
                    </div>
                  </div>
                </div>
              )}
            </section>

            {/* Delivery & Payment Method */}
            <section className="border border-[#E8DCC8] bg-[#FFFDF9] p-6 space-y-5">
              <h2 className="font-serif-display text-2xl font-semibold text-[#292323]">
                3. Delivery & Payment Selection
              </h2>

              <div className="grid gap-3 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => setDeliveryOption('standard')}
                  className={`border p-4 text-left text-xs ${
                    deliveryOption === 'standard'
                      ? 'border-[#800020] bg-[#800020]/5'
                      : 'border-[#E8DCC8]'
                  }`}
                >
                  <p className="font-semibold text-sm text-[#292323]">Standard Courier (4–6 Days)</p>
                  <p className="mt-1 text-[#292323]/70">
                    {netAfterDiscount >= 2499 ? 'Complimentary above ₹2,499' : '₹149 flat shipping'}
                  </p>
                </button>
                <button
                  type="button"
                  onClick={() => setDeliveryOption('express')}
                  className={`border p-4 text-left text-xs ${
                    deliveryOption === 'express'
                      ? 'border-[#800020] bg-[#800020]/5'
                      : 'border-[#E8DCC8]'
                  }`}
                >
                  <p className="font-semibold text-sm text-[#292323]">Express Atelier Air (2–3 Days)</p>
                  <p className="mt-1 text-[#292323]/70">₹249 priority dispatch</p>
                </button>
              </div>

              <div className="grid gap-3 sm:grid-cols-2 pt-2">
                <button
                  type="button"
                  onClick={() => setPaymentMethod('razorpay')}
                  className={`border p-4 text-left text-xs ${
                    paymentMethod === 'razorpay'
                      ? 'border-[#800020] bg-[#800020]/5'
                      : 'border-[#E8DCC8]'
                  }`}
                >
                  <p className="font-semibold text-sm text-[#292323]">
                    Online Payment (Razorpay UPI / Cards / Netbanking)
                  </p>
                  <p className="mt-1 text-[#292323]/70">
                    Verified server-side HMAC signature check (Test Simulation when keys unset)
                  </p>
                </button>
                <button
                  type="button"
                  onClick={() => setPaymentMethod('cod')}
                  className={`border p-4 text-left text-xs ${
                    paymentMethod === 'cod'
                      ? 'border-[#800020] bg-[#800020]/5'
                      : 'border-[#E8DCC8]'
                  }`}
                >
                  <p className="font-semibold text-sm text-[#292323]">Cash on Delivery (COD)</p>
                  <p className="mt-1 text-[#292323]/70">
                    Pay {formatInr(totalInr)} upon doorstep delivery
                  </p>
                </button>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#292323]/80">
                  Tailoring / Delivery Notes (Optional)
                </label>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Preferred delivery window or gift note"
                  className="mt-1 w-full border border-[#E8DCC8] bg-[#FFF8ED] px-3 py-2.5 text-sm"
                />
              </div>
            </section>
          </div>

          <aside className="lg:col-span-4 border border-[#E8DCC8] bg-[#FFFDF9] p-6 space-y-5 sticky top-24">
            <h2 className="font-serif-display text-2xl font-semibold text-[#292323] border-b border-[#E8DCC8] pb-3">
              Summary ({items.length} items)
            </h2>
            <div className="space-y-3 max-h-60 overflow-y-auto">
              {items.map((i) => (
                <div key={i.key} className="flex justify-between text-xs">
                  <span className="text-[#292323]/85 pr-2">
                    {i.productName} ({i.size}) × {i.quantity}
                  </span>
                  <span className="font-mono-tabular shrink-0">
                    {formatInr(i.unitPriceInr * i.quantity)}
                  </span>
                </div>
              ))}
            </div>

            <div className="space-y-2 border-t border-[#E8DCC8] pt-4 text-sm tabular-nums">
              <div className="flex justify-between">
                <span className="text-[#292323]/75">Subtotal</span>
                <span>{formatInr(subtotalInr)}</span>
              </div>
              {discountInr > 0 && (
                <div className="flex justify-between text-[#1F4E3D]">
                  <span>Discount ({appliedCoupon?.code})</span>
                  <span>-{formatInr(discountInr)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-[#292323]/75">Shipping</span>
                <span>{shippingInr === 0 ? 'Complimentary' : formatInr(shippingInr)}</span>
              </div>
              <div className="flex justify-between border-t border-[#E8DCC8] pt-3 text-base font-semibold">
                <span>Total Payable</span>
                <span>{formatInr(totalInr)}</span>
              </div>
            </div>

            {error && <p className="text-xs text-[#800020]">{error}</p>}

            <button
              type="submit"
              disabled={submitting}
              className="w-full bg-[#800020] py-3.5 text-sm font-medium text-[#FFF8ED] hover:bg-[#5C1020] disabled:opacity-50 transition-colors"
            >
              {submitting ? 'Placing Order...' : `Place Order (${formatInr(totalInr)})`}
            </button>
          </aside>
        </form>
      )}
    </div>
  );
}
