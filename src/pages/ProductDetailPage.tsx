import { ArrowLeft, Check, Heart, ShoppingBag, Star } from 'lucide-react';
import { useEffect, useState } from 'react';
import { apiRequest, formatInr } from '../lib/api.ts';
import { findBundledProductBySlug } from '../lib/storefrontSnapshot.ts';
import type { AuthUser, Product, ProductReview } from '../types.ts';

interface ProductDetailPageProps {
  slug: string;
  user: AuthUser | null;
  wishlistIds: number[];
  onBackToShop: () => void;
  onAddToCart: (product: Product, variantId: number, quantity: number) => void;
  onToggleWishlist: (productId: number) => void;
  onOpenSizeGuide: () => void;
}

export function ProductDetailPage({
  slug,
  user,
  wishlistIds,
  onBackToShop,
  onAddToCart,
  onToggleWishlist,
  onOpenSizeGuide,
}: ProductDetailPageProps) {
  const [product, setProduct] = useState<Product | null>(null);
  const [reviews, setReviews] = useState<ProductReview[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [selectedColor, setSelectedColor] = useState<string>('');
  const [selectedSize, setSelectedSize] = useState<string>('');
  const [quantity, setQuantity] = useState(1);
  const [addedFeedback, setAddedFeedback] = useState(false);

  const [reviewRating, setReviewRating] = useState(5);
  const [reviewTitle, setReviewTitle] = useState('');
  const [reviewComment, setReviewComment] = useState('');
  const [reviewMessage, setReviewMessage] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    async function loadPdp() {
      setLoading(true);
      setError(null);
      try {
        const data = await apiRequest<{ product: Product; reviews: ProductReview[] }>(
          `/api/store/products/${slug}`,
          { skipAuth: true },
        );
        if (active) {
          setProduct(data.product);
          setReviews(data.reviews);
          if (data.product.colors[0]) setSelectedColor(data.product.colors[0].name);
          if (data.product.sizes[0]) setSelectedSize(data.product.sizes[0]);
        }
      } catch (err) {
        if (active) {
          const fallback = findBundledProductBySlug(slug);
          if (fallback) {
            setProduct(fallback);
            setReviews([]);
            if (fallback.colors[0]) setSelectedColor(fallback.colors[0].name);
            if (fallback.sizes[0]) setSelectedSize(fallback.sizes[0]);
            setError(null);
          } else {
            setError(err instanceof Error ? err.message : 'Unable to load product.');
          }
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    loadPdp();
    return () => {
      active = false;
    };
  }, [slug]);

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl px-6 py-16">
        <div className="h-[520px] border border-[#E8DCC8] bg-[#F4EBDD]/50 animate-pulse" />
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="mx-auto max-w-4xl px-6 py-20 text-center">
        <p className="text-sm text-[#800020]">{error || 'Product not found.'}</p>
        <button
          type="button"
          onClick={onBackToShop}
          className="mt-4 border border-[#800020] px-5 py-2 text-xs font-medium text-[#800020]"
        >
          Back to Shop
        </button>
      </div>
    );
  }

  const matchedVariant =
    product.variants.find((v) => v.color === selectedColor && v.size === selectedSize) ??
    product.variants[0];

  const stockForVariant = matchedVariant?.stockQuantity ?? 0;
  const isWishlisted = wishlistIds.includes(product.id);
  const hasDiscount =
    product.discountPriceInr !== null && product.discountPriceInr < product.priceInr;

  function handleAdd() {
    if (!matchedVariant || stockForVariant < 1 || !product) return;
    onAddToCart(product, matchedVariant.id, Math.min(quantity, stockForVariant));
    setAddedFeedback(true);
    setTimeout(() => setAddedFeedback(false), 1800);
  }

  async function handleSubmitReview(e: React.FormEvent) {
    e.preventDefault();
    setReviewMessage(null);
    try {
      const res = await apiRequest<{ review: ProductReview }>(
        `/api/store/products/${product!.slug}/reviews`,
        {
          method: 'POST',
          body: JSON.stringify({
            rating: reviewRating,
            title: reviewTitle,
            comment: reviewComment,
          }),
        },
      );
      setReviews((prev) => [res.review, ...prev]);
      setReviewTitle('');
      setReviewComment('');
      setReviewMessage('Thank you. Your review has been published.');
    } catch (err) {
      setReviewMessage(err instanceof Error ? err.message : 'Unable to submit review.');
    }
  }

  return (
    <div className="mx-auto max-w-7xl px-6 py-12">
      <button
        type="button"
        onClick={onBackToShop}
        className="inline-flex items-center gap-2 text-xs font-medium text-[#800020] hover:underline mb-8"
      >
        <ArrowLeft className="h-3.5 w-3.5" /> Back to Catalog
      </button>

      {/* Contiguous Purchase Module */}
      <div className="grid gap-12 lg:grid-cols-12 items-start">
        {/* Left: Empty Product Image Placeholder */}
        <div className="lg:col-span-6 lg:sticky lg:top-24 border border-[#E8DCC8] bg-[#F4EBDD] aspect-[4/5] p-8 flex flex-col justify-between">
          <div className="flex items-center justify-between text-xs text-[#5C1020]/80">
            <span className="font-mono-tabular">SKU: {matchedVariant?.variantSku || product.sku}</span>
            <span>{product.isDemo ? 'Demo Catalog Item' : 'Active Edition'}</span>
          </div>

          <div className="my-auto border border-dashed border-[#C5A253]/70 py-16 px-6 text-center">
            <p className="text-xs uppercase tracking-[0.16em] text-[#292323]/60">
              Empty Image Placeholder
            </p>
            <p className="mt-3 font-serif-display text-3xl text-[#5C1020]">{product.name}</p>
            <p className="mt-2 text-xs text-[#292323]/70">
              Text-Only Version · Reserved Frame for Future Atelier Photography
            </p>
          </div>

          <div className="grid grid-cols-3 gap-4 border-t border-[#C5A253]/40 pt-4 text-xs text-[#292323]/80">
            <div>
              <p className="text-[#292323]/55">Fabric</p>
              <p className="font-medium mt-0.5">{product.fabric}</p>
            </div>
            <div>
              <p className="text-[#292323]/55">Craft</p>
              <p className="font-medium mt-0.5">{product.embroidery}</p>
            </div>
            <div>
              <p className="text-[#292323]/55">Occasion</p>
              <p className="font-medium mt-0.5">{product.occasion}</p>
            </div>
          </div>
        </div>

        {/* Right: Purchase & Specification Details */}
        <div className="lg:col-span-6 space-y-6">
          <div>
            <p className="text-xs text-[#800020] tracking-wide">
              {product.categoryName} · {product.collectionTag} · {product.sku}
            </p>
            <h1 className="mt-2 font-serif-display text-4xl font-semibold text-[#292323] leading-tight">
              {product.name}
            </h1>

            <div className="mt-4 flex items-baseline gap-3 tabular-nums">
              <span className="text-2xl font-semibold text-[#292323]">
                {formatInr(product.effectivePriceInr)}
              </span>
              {hasDiscount && (
                <>
                  <span className="text-base line-through text-[#292323]/45">
                    {formatInr(product.priceInr)}
                  </span>
                  <span className="text-xs font-medium text-[#800020]">
                    Inclusive of taxes
                  </span>
                </>
              )}
            </div>
          </div>

          <p className="text-sm leading-relaxed text-[#292323]/85">{product.description}</p>

          {/* Color Selector */}
          <div className="space-y-2 pt-2">
            <p className="text-xs font-semibold text-[#292323]">
              Color: <span className="font-normal text-[#292323]/75">{selectedColor}</span>
            </p>
            <div className="flex flex-wrap gap-2">
              {product.colors.map((c) => (
                <button
                  key={c.name}
                  type="button"
                  onClick={() => setSelectedColor(c.name)}
                  className={`inline-flex items-center gap-2 px-3.5 py-2 text-xs border transition-colors ${
                    selectedColor === c.name
                      ? 'border-[#800020] bg-[#800020]/5 font-semibold text-[#800020]'
                      : 'border-[#E8DCC8] bg-[#FFFDF9] text-[#292323]'
                  }`}
                >
                  <span
                    className="h-3 w-3 border border-[#292323]/25"
                    style={{ backgroundColor: c.hex }}
                  />
                  <span>{c.name}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Size Selector */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-[#292323]">
                Select Size ({selectedSize})
              </span>
              <button
                type="button"
                onClick={onOpenSizeGuide}
                className="text-[#800020] underline underline-offset-4"
              >
                Indian Ethnic Size Guide
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              {product.sizes.map((sz) => {
                const v = product.variants.find(
                  (item) => item.color === selectedColor && item.size === sz,
                );
                const qtyAvail = v?.stockQuantity ?? 0;
                return (
                  <button
                    key={sz}
                    type="button"
                    onClick={() => setSelectedSize(sz)}
                    className={`min-w-12 px-3.5 py-2 text-xs border transition-colors ${
                      selectedSize === sz
                        ? 'bg-[#800020] text-[#FFF8ED] border-[#800020]'
                        : 'bg-[#FFFDF9] text-[#292323] border-[#E8DCC8] hover:border-[#800020]'
                    } ${qtyAvail === 0 ? 'opacity-50' : ''}`}
                  >
                    {sz}
                  </button>
                );
              })}
            </div>
            <p className="text-xs text-[#292323]/70 tabular-nums">
              Availability:{' '}
              {stockForVariant > 0
                ? `${stockForVariant} unit(s) ready for dispatch`
                : 'Currently out of stock in this variant'}
            </p>
          </div>

          {/* Quantity & Actions */}
          <div className="flex flex-wrap items-center gap-3 pt-2">
            <div className="inline-flex items-center border border-[#E8DCC8] bg-[#FFFDF9]">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="px-3.5 py-2.5 text-sm hover:bg-[#F4EBDD]"
              >
                -
              </button>
              <span className="px-4 py-2.5 text-sm font-mono-tabular">{quantity}</span>
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.min(Math.max(1, stockForVariant), q + 1))}
                className="px-3.5 py-2.5 text-sm hover:bg-[#F4EBDD]"
              >
                +
              </button>
            </div>

            <button
              type="button"
              disabled={stockForVariant < 1}
              onClick={handleAdd}
              className="flex-1 inline-flex items-center justify-center gap-2 bg-[#800020] px-6 py-3 text-sm font-medium text-[#FFF8ED] hover:bg-[#5C1020] disabled:opacity-40 transition-colors whitespace-nowrap"
            >
              {addedFeedback ? (
                <>
                  <Check className="h-4 w-4" /> Added to Bag
                </>
              ) : (
                <>
                  <ShoppingBag className="h-4 w-4" /> Add to Shopping Bag
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => onToggleWishlist(product.id)}
              className="inline-flex items-center gap-2 border border-[#E8DCC8] bg-[#FFFDF9] px-4 py-3 text-sm text-[#800020] hover:border-[#800020] transition-colors"
            >
              <Heart className={`h-4 w-4 ${isWishlisted ? 'fill-[#800020]' : ''}`} />
              <span>{isWishlisted ? 'Saved' : 'Wishlist'}</span>
            </button>
          </div>

          {/* Garment Metadata Specifications */}
          <div className="border-t border-[#E8DCC8] pt-6 space-y-4 text-sm">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="border border-[#E8DCC8] bg-[#FFFDF9] p-4">
                <p className="text-xs font-semibold text-[#5C1020]">Fabric & Craft</p>
                <p className="mt-1 text-xs text-[#292323]/80">
                  {product.fabric} · {product.embroidery}
                </p>
              </div>
              <div className="border border-[#E8DCC8] bg-[#FFFDF9] p-4">
                <p className="text-xs font-semibold text-[#5C1020]">Care Instructions</p>
                <p className="mt-1 text-xs text-[#292323]/80">{product.careInstructions}</p>
              </div>
              <div className="border border-[#E8DCC8] bg-[#FFFDF9] p-4">
                <p className="text-xs font-semibold text-[#5C1020]">Delivery Information</p>
                <p className="mt-1 text-xs text-[#292323]/80">{product.deliveryInfo}</p>
              </div>
              <div className="border border-[#E8DCC8] bg-[#FFFDF9] p-4">
                <p className="text-xs font-semibold text-[#5C1020]">Return & Exchange Policy</p>
                <p className="mt-1 text-xs text-[#292323]/80">{product.returnPolicy}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Customer Reviews Section */}
      <section className="mt-16 border-t border-[#E8DCC8] pt-12 grid gap-10 lg:grid-cols-12">
        <div className="lg:col-span-7 space-y-5">
          <h2 className="font-serif-display text-2xl font-semibold text-[#292323]">
            Customer Reviews ({reviews.length})
          </h2>
          {reviews.length === 0 ? (
            <p className="text-sm text-[#292323]/70">
              No reviews yet for this garment. Be the first to share your fit and fabric experience.
            </p>
          ) : (
            <div className="space-y-4">
              {reviews.map((rev) => (
                <div key={rev.id} className="border border-[#E8DCC8] bg-[#FFFDF9] p-5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-[#292323]">{rev.reviewerName}</span>
                    <span className="inline-flex items-center gap-1 text-[#C5A253]">
                      {Array.from({ length: rev.rating }).map((_, idx) => (
                        <Star key={idx} className="h-3.5 w-3.5 fill-[#C5A253]" />
                      ))}
                    </span>
                  </div>
                  <p className="mt-2 text-sm font-semibold text-[#5C1020]">{rev.title}</p>
                  <p className="mt-1 text-sm text-[#292323]/80">{rev.comment}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="lg:col-span-5 border border-[#E8DCC8] bg-[#FFFDF9] p-6">
          <h3 className="font-serif-display text-xl font-semibold text-[#292323]">
            Write a Review
          </h3>
          {!user ? (
            <p className="mt-2 text-xs text-[#292323]/70">
              Please sign in via My Account to submit a verified customer review.
            </p>
          ) : (
            <form onSubmit={handleSubmitReview} className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-medium text-[#292323]/80">Rating</label>
                <select
                  value={reviewRating}
                  onChange={(e) => setReviewRating(Number(e.target.value))}
                  className="mt-1 w-full border border-[#E8DCC8] bg-[#FFF8ED] px-3 py-2 text-sm"
                >
                  {[5, 4, 3, 2, 1].map((r) => (
                    <option key={r} value={r}>
                      {r} Stars
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-[#292323]/80">Headline</label>
                <input
                  type="text"
                  required
                  value={reviewTitle}
                  onChange={(e) => setReviewTitle(e.target.value)}
                  placeholder="Summarize fit & craftsmanship"
                  className="mt-1 w-full border border-[#E8DCC8] bg-[#FFF8ED] px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#292323]/80">Review</label>
                <textarea
                  rows={3}
                  required
                  value={reviewComment}
                  onChange={(e) => setReviewComment(e.target.value)}
                  placeholder="How was the drape, fabric feel, and tailoring?"
                  className="mt-1 w-full border border-[#E8DCC8] bg-[#FFF8ED] px-3 py-2 text-sm"
                />
              </div>
              <button
                type="submit"
                className="bg-[#800020] px-5 py-2.5 text-xs font-medium text-[#FFF8ED] hover:bg-[#5C1020]"
              >
                Publish Review
              </button>
              {reviewMessage && (
                <p className="text-xs text-[#5C1020]">{reviewMessage}</p>
              )}
            </form>
          )}
        </div>
      </section>
    </div>
  );
}
