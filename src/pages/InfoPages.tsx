import { CheckCircle2, Search } from 'lucide-react';
import { useEffect, useState } from 'react';
import { apiRequest, formatInr } from '../lib/api.ts';

export function AboutPage() {
  return (
    <div className="mx-auto max-w-5xl px-6 py-14 space-y-12">
      <div className="border-b border-[#E8DCC8] pb-8">
        <p className="text-xs font-medium tracking-[0.16em] uppercase text-[#800020]">
          Our Heritage & Atelier
        </p>
        <h1 className="mt-2 font-serif-display text-4xl font-semibold text-[#292323]">
          About YOUNIQUE VASTRA
        </h1>
        <p className="mt-4 text-base leading-relaxed text-[#292323]/80 max-w-3xl">
          YOUNIQUE VASTRA was conceived as a contemporary house of traditional Indian ethnic wear—where
          time-honored regional weaves meet architectural modern tailoring for women across India
          and the global diaspora.
        </p>
      </div>

      <div className="grid gap-8 md:grid-cols-2">
        <div className="border border-[#E8DCC8] bg-[#FFFDF9] p-7 space-y-3">
          <h2 className="font-serif-display text-2xl font-semibold text-[#5C1020]">Our Vision</h2>
          <p className="text-sm leading-relaxed text-[#292323]/80">
            To become India’s most trusted direct-to-consumer destination for occasion, bridal, and
            everyday ethnic ensembles—celebrating artisanal weaves without opaque boutique markups.
          </p>
        </div>
        <div className="border border-[#E8DCC8] bg-[#FFFDF9] p-7 space-y-3">
          <h2 className="font-serif-display text-2xl font-semibold text-[#5C1020]">Our Mission</h2>
          <p className="text-sm leading-relaxed text-[#292323]/80">
            To deliver breathable fabrics, inclusive XS–XXL grading, transparent fabric and craft
            provenance, and dependable Pan-India fulfillment for every milestone from daily workwear
            to bridal ceremonies.
          </p>
        </div>
      </div>

      <div className="border border-[#E8DCC8] bg-[#F4EBDD]/60 p-8 space-y-4">
        <h2 className="font-serif-display text-2xl font-semibold text-[#292323]">
          Four Pillars of Craftsmanship
        </h2>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4 pt-2 text-sm">
          <div>
            <p className="font-semibold text-[#800020]">01. Authentic Weaves</p>
            <p className="mt-1 text-xs text-[#292323]/80">
              Chanderi, Banarasi, Maheshwari, Mulmul, and Raw Silk sourced from cluster artisans.
            </p>
          </div>
          <div>
            <p className="font-semibold text-[#800020]">02. Hand Embroidery</p>
            <p className="mt-1 text-xs text-[#292323]/80">
              Heirloom zari, zardozi, gota patti, chikankari, and resham threadwork.
            </p>
          </div>
          <div>
            <p className="font-semibold text-[#800020]">03. Inclusive Fit</p>
            <p className="mt-1 text-xs text-[#292323]/80">
              Standardized XS–XXL Indian body-block measurements with generous seam allowances.
            </p>
          </div>
          <div>
            <p className="font-semibold text-[#800020]">04. Transparent Care</p>
            <p className="mt-1 text-xs text-[#292323]/80">
              Explicit fiber disclosures and longevity care guides accompany every SKU.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export function ContactPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [status, setStatus] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setStatus(null);
    try {
      await apiRequest('/api/store/contact', {
        method: 'POST',
        body: JSON.stringify({ name, email, phone, subject, message }),
        skipAuth: true,
      });
      setStatus({
        type: 'success',
        text: 'Your enquiry has been recorded. Our client concierge will respond within 24 business hours.',
      });
      setName('');
      setEmail('');
      setPhone('');
      setSubject('');
      setMessage('');
    } catch (err) {
      setStatus({
        type: 'error',
        text: err instanceof Error ? err.message : 'Unable to send enquiry.',
      });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-6xl px-6 py-14 grid gap-12 lg:grid-cols-12">
      <div className="lg:col-span-5 space-y-6">
        <div>
          <p className="text-xs font-medium tracking-[0.16em] uppercase text-[#800020]">
            Client Concierge
          </p>
          <h1 className="mt-2 font-serif-display text-4xl font-semibold text-[#292323]">
            Contact YOUNIQUE VASTRA
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-[#292323]/80">
            Reach our styling and customer care desk for bridal customization, bulk wedding family
            orders, size consultations, or order support.
          </p>
        </div>

        <div className="border border-[#E8DCC8] bg-[#FFFDF9] p-6 space-y-4 text-sm">
          <div>
            <p className="text-xs font-semibold text-[#800020]">Atelier & Flagship Desk</p>
            <p className="mt-1 text-xs text-[#292323]/80">
              Johari Bazaar Heritage Lane, Jaipur, Rajasthan 302003, India
            </p>
          </div>
          <div>
            <p className="text-xs font-semibold text-[#800020]">Customer Support</p>
            <p className="mt-1 text-xs text-[#292323]/80">
              concierge@youniquevastra.in · +91 141 400 8290 (Mon–Sat, 10 AM – 7 PM IST)
            </p>
          </div>
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        className="lg:col-span-7 border border-[#E8DCC8] bg-[#FFFDF9] p-8 space-y-4"
      >
        <h2 className="font-serif-display text-2xl font-semibold text-[#292323]">
          Send an Enquiry
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-medium text-[#292323]/80">Full Name</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-1 w-full border border-[#E8DCC8] bg-[#FFF8ED] px-3 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#292323]/80">Email Address</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1 w-full border border-[#E8DCC8] bg-[#FFF8ED] px-3 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#292323]/80">Phone Number</label>
            <input
              type="tel"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="mt-1 w-full border border-[#E8DCC8] bg-[#FFF8ED] px-3 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#292323]/80">Subject</label>
            <input
              type="text"
              required
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="Bridal appointment / Sizing / Order"
              className="mt-1 w-full border border-[#E8DCC8] bg-[#FFF8ED] px-3 py-2.5 text-sm"
            />
          </div>
        </div>
        <div>
          <label className="block text-xs font-medium text-[#292323]/80">Message</label>
          <textarea
            rows={4}
            required
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            className="mt-1 w-full border border-[#E8DCC8] bg-[#FFF8ED] px-3 py-2.5 text-sm"
          />
        </div>
        <button
          type="submit"
          disabled={submitting}
          className="bg-[#800020] px-6 py-3 text-xs font-medium text-[#FFF8ED] hover:bg-[#5C1020] disabled:opacity-50"
        >
          {submitting ? 'Submitting...' : 'Submit Enquiry'}
        </button>
        {status && (
          <p className={`text-xs ${status.type === 'success' ? 'text-[#1F4E3D]' : 'text-[#800020]'}`}>
            {status.text}
          </p>
        )}
      </form>
    </div>
  );
}

export function TrackOrderPage({ initialOrderNumber = '' }: { initialOrderNumber?: string }) {
  const [orderNumber, setOrderNumber] = useState(initialOrderNumber);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [tracked, setTracked] = useState<{
    orderNumber: string;
    orderStatus: string;
    paymentStatus: string;
    paymentMethod: string;
    deliveryOption: string;
    trackingCode: string;
    totalInr: number;
    createdAt: string;
    items: Array<{
      productName: string;
      sku: string;
      size: string;
      color: string;
      quantity: number;
      lineTotalInr: number;
    }>;
  } | null>(null);

  async function lookup(num: string) {
    if (!num.trim()) return;
    setLoading(true);
    setError(null);
    try {
      const res = await apiRequest<{ order: NonNullable<typeof tracked> }>(
        `/api/store/track/${encodeURIComponent(num.trim())}`,
        { skipAuth: true },
      );
      setTracked(res.order);
    } catch (err) {
      setTracked(null);
      setError(err instanceof Error ? err.message : 'Order not found.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (initialOrderNumber) {
      setOrderNumber(initialOrderNumber);
      lookup(initialOrderNumber);
    }
  }, [initialOrderNumber]);

  const steps = ['pending', 'confirmed', 'processing', 'shipped', 'delivered'];
  const currentIdx = tracked ? steps.indexOf(tracked.orderStatus) : -1;

  return (
    <div className="mx-auto max-w-3xl px-6 py-14 space-y-8">
      <div className="text-center">
        <p className="text-xs font-medium tracking-[0.16em] uppercase text-[#800020]">
          Live Shipment Status
        </p>
        <h1 className="mt-2 font-serif-display text-4xl font-semibold text-[#292323]">
          Track Your Order
        </h1>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          lookup(orderNumber);
        }}
        className="flex gap-3"
      >
        <input
          type="text"
          required
          value={orderNumber}
          onChange={(e) => setOrderNumber(e.target.value)}
          placeholder="Enter Order Number (e.g. YV-123456-ABCD)"
          className="flex-1 border border-[#C5A253] bg-[#FFFDF9] px-4 py-3 text-sm font-mono-tabular uppercase"
        />
        <button
          type="submit"
          disabled={loading}
          className="inline-flex items-center gap-2 bg-[#800020] px-6 py-3 text-xs font-medium text-[#FFF8ED]"
        >
          <Search className="h-4 w-4" />
          <span>{loading ? 'Searching...' : 'Track'}</span>
        </button>
      </form>

      {error && <p className="text-xs text-[#800020] text-center">{error}</p>}

      {tracked && (
        <div className="border border-[#E8DCC8] bg-[#FFFDF9] p-8 space-y-6">
          <div className="flex flex-wrap justify-between gap-4 border-b border-[#E8DCC8] pb-4 text-xs">
            <div>
              <p className="font-mono-tabular text-base font-semibold text-[#800020]">
                {tracked.orderNumber}
              </p>
              <p className="text-[#292323]/70 mt-1">
                Courier Tracking: <span className="font-mono-tabular">{tracked.trackingCode}</span>
              </p>
            </div>
            <div className="text-right tabular-nums">
              <p className="font-semibold text-sm">{formatInr(tracked.totalInr)}</p>
              <p className="text-[#292323]/70 capitalize mt-1">
                Payment: {tracked.paymentMethod.toUpperCase()} ({tracked.paymentStatus.replace('_', ' ')})
              </p>
            </div>
          </div>

          {tracked.orderStatus === 'cancelled' ? (
            <p className="text-sm font-medium text-[#800020]">This order has been cancelled.</p>
          ) : (
            <div className="grid grid-cols-5 gap-2 text-center text-xs">
              {steps.map((s, idx) => (
                <div
                  key={s}
                  className={`p-3 border ${
                    idx <= currentIdx
                      ? 'border-[#800020] bg-[#800020]/10 text-[#800020] font-semibold'
                      : 'border-[#E8DCC8] text-[#292323]/50'
                  }`}
                >
                  <CheckCircle2 className="h-4 w-4 mx-auto mb-1" />
                  <span className="capitalize">{s}</span>
                </div>
              ))}
            </div>
          )}

          <div className="space-y-2 border-t border-[#E8DCC8] pt-4 text-xs">
            {tracked.items.map((item, i) => (
              <div key={i} className="flex justify-between">
                <span>
                  {item.productName} ({item.size}, {item.color}) × {item.quantity}
                </span>
                <span className="font-mono-tabular">{formatInr(item.lineTotalInr)}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export function SizeGuidePage() {
  const rows = [
    { size: 'XS', bust: '32', waist: '26', hip: '35', kurta: '44' },
    { size: 'S', bust: '34', waist: '28', hip: '37', kurta: '44' },
    { size: 'M', bust: '36', waist: '30', hip: '39', kurta: '45' },
    { size: 'L', bust: '38', waist: '32', hip: '41', kurta: '45' },
    { size: 'XL', bust: '40', waist: '34', hip: '43', kurta: '46' },
    { size: 'XXL', bust: '42', waist: '36', hip: '45', kurta: '46' },
  ];

  return (
    <div className="mx-auto max-w-4xl px-6 py-14 space-y-8">
      <div className="border-b border-[#E8DCC8] pb-6">
        <p className="text-xs font-medium tracking-[0.16em] uppercase text-[#800020]">
          Garment Measurement Standards
        </p>
        <h1 className="mt-2 font-serif-display text-4xl font-semibold text-[#292323]">
          Indian Ethnic Wear Size Guide
        </h1>
        <p className="mt-2 text-sm text-[#292323]/75">
          All measurements are body measurements in inches. Salwar suits and Anarkalis include a
          standard 1.5-inch internal seam allowance for custom local alterations.
        </p>
      </div>

      <div className="overflow-x-auto border border-[#E8DCC8] bg-[#FFFDF9]">
        <table className="w-full text-left text-sm tabular-nums">
          <thead className="border-b border-[#E8DCC8] bg-[#F4EBDD] text-xs font-semibold text-[#5C1020]">
            <tr>
              <th className="px-5 py-3.5">Size</th>
              <th className="px-5 py-3.5">Bust (in)</th>
              <th className="px-5 py-3.5">Waist (in)</th>
              <th className="px-5 py-3.5">Hip (in)</th>
              <th className="px-5 py-3.5">Kurta Length (in)</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E8DCC8]/70">
            {rows.map((r) => (
              <tr key={r.size}>
                <td className="px-5 py-3 font-semibold text-[#800020]">{r.size}</td>
                <td className="px-5 py-3">{r.bust}"</td>
                <td className="px-5 py-3">{r.waist}"</td>
                <td className="px-5 py-3">{r.hip}"</td>
                <td className="px-5 py-3">{r.kurta}"</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function FaqPage() {
  const faqs = [
    {
      q: 'Why are product galleries displayed as text-only frames?',
      a: 'This version of YOUNIQUE VASTRA is engineered as a pure typographic, text-only e-commerce showcase with structured placeholder frames ready for future catalog photography.',
    },
    {
      q: 'How long does Pan-India shipping take?',
      a: 'Standard orders dispatch within 48 hours and arrive in 4–6 business days (complimentary above ₹2,999). Express Atelier Air delivers in 2–3 business days.',
    },
    {
      q: 'Is Cash on Delivery (COD) available?',
      a: 'Yes, Cash on Delivery is supported across eligible Indian pin codes alongside online payment verification.',
    },
    {
      q: 'What is your return and size exchange policy?',
      a: 'Unworn garments with original atelier tags can be exchanged or refunded within 10 days of delivery directly from your Order History dashboard.',
    },
  ];

  return (
    <div className="mx-auto max-w-4xl px-6 py-14 space-y-8">
      <div className="border-b border-[#E8DCC8] pb-6">
        <p className="text-xs font-medium tracking-[0.16em] uppercase text-[#800020]">
          Client Assistance
        </p>
        <h1 className="mt-2 font-serif-display text-4xl font-semibold text-[#292323]">
          Frequently Asked Questions
        </h1>
      </div>
      <div className="space-y-4">
        {faqs.map((item) => (
          <div key={item.q} className="border border-[#E8DCC8] bg-[#FFFDF9] p-6">
            <h2 className="font-serif-display text-xl font-semibold text-[#5C1020]">{item.q}</h2>
            <p className="mt-2 text-sm leading-relaxed text-[#292323]/80">{item.a}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

export function PoliciesPage() {
  return (
    <div className="mx-auto max-w-4xl px-6 py-14 space-y-10">
      <div className="border-b border-[#E8DCC8] pb-6">
        <p className="text-xs font-medium tracking-[0.16em] uppercase text-[#800020]">
          Store Governance
        </p>
        <h1 className="mt-2 font-serif-display text-4xl font-semibold text-[#292323]">
          Store Policies & Legal Disclosures
        </h1>
      </div>

      <section className="space-y-2 border border-[#E8DCC8] bg-[#FFFDF9] p-6">
        <h2 className="font-serif-display text-2xl font-semibold text-[#5C1020]">
          Shipping Policy
        </h2>
        <p className="text-sm leading-relaxed text-[#292323]/80">
          Orders placed before 2 PM IST are processed within 48 business hours. Complimentary
          standard shipping applies on net orders of ₹2,999 or higher; a ₹149 shipping charge applies
          below ₹2,999. Express air shipping is billed at ₹249.
        </p>
      </section>

      <section className="space-y-2 border border-[#E8DCC8] bg-[#FFFDF9] p-6">
        <h2 className="font-serif-display text-2xl font-semibold text-[#5C1020]">
          Return & Refund Policy
        </h2>
        <p className="text-sm leading-relaxed text-[#292323]/80">
          Customers may initiate an exchange or refund within 10 days of delivery provided original
          tags, packaging, and unworn condition are preserved. Refunds are credited within 5–7
          working days after quality inspection.
        </p>
      </section>

      <section className="space-y-2 border border-[#E8DCC8] bg-[#FFFDF9] p-6">
        <h2 className="font-serif-display text-2xl font-semibold text-[#5C1020]">
          Privacy Policy & Payment Security
        </h2>
        <p className="text-sm leading-relaxed text-[#292323]/80">
          YOUNIQUE VASTRA never stores raw card numbers or CVV credentials. Customer passwords are
          protected using salted cryptographic scrypt hashing, and personal shipping data is used
          strictly for order fulfillment and requested dispatches.
        </p>
      </section>

      <section className="space-y-2 border border-[#E8DCC8] bg-[#FFFDF9] p-6">
        <h2 className="font-serif-display text-2xl font-semibold text-[#5C1020]">
          Terms & Conditions
        </h2>
        <p className="text-sm leading-relaxed text-[#292323]/80">
          All garment pricing is listed in Indian Rupees (INR) inclusive of applicable taxes. Demo
          catalog pieces are clearly marked as sample listings for store evaluation.
        </p>
      </section>
    </div>
  );
}
