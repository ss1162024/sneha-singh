import { Heart, ShoppingBag } from 'lucide-react';
import { formatInr } from '../lib/api.ts';
import type { Product } from '../types.ts';

interface ProductCardProps {
  product: Product;
  isWishlisted: boolean;
  onOpenProduct: (slug: string) => void;
  onToggleWishlist: (productId: number) => void;
  onQuickAdd: (product: Product) => void;
}

export function ProductCard({
  product,
  isWishlisted,
  onOpenProduct,
  onToggleWishlist,
  onQuickAdd,
}: ProductCardProps) {
  const hasDiscount =
    product.discountPriceInr !== null && product.discountPriceInr < product.priceInr;
  const savingsPct = hasDiscount
    ? Math.round(((product.priceInr - (product.discountPriceInr ?? product.priceInr)) / product.priceInr) * 100)
    : 0;

  return (
    <article className="group flex flex-col bg-[#FFFDF9] border border-[#E8DCC8] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#C5A253]">
      {/* Empty Text-Only Visual Placeholder Frame */}
      <button
        type="button"
        onClick={() => onOpenProduct(product.slug)}
        className="relative aspect-[4/3] w-full bg-[#F4EBDD] border-b border-[#E8DCC8] p-5 flex flex-col justify-between text-left focus-visible:outline-2 focus-visible:outline-[#800020]"
      >
        <div className="flex items-center justify-between text-[11px] text-[#5C1020]/75 tracking-wide">
          <span className="font-mono-tabular">{product.sku}</span>
          <span>{product.inStock ? 'In Stock' : 'Out of Stock'}</span>
        </div>

        <div className="my-auto border border-dashed border-[#C5A253]/60 py-6 px-4 text-center">
          <p className="text-xs text-[#292323]/65 tracking-wide">
            Visual Placeholder · Future Lookbook Frame
          </p>
          <p className="mt-1 font-serif-display text-lg text-[#5C1020]">
            {product.fabric} · {product.embroidery}
          </p>
        </div>

        <div className="flex items-center justify-between text-[11px] text-[#292323]/70">
          <span>{product.occasion}</span>
          {product.isDemo && <span>Demo Piece</span>}
        </div>
      </button>

      {/* Card Body */}
      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center justify-between gap-2 text-xs text-[#292323]/65">
          <span className="truncate">{product.categoryName} · {product.collectionTag}</span>
          <button
            type="button"
            onClick={() => onToggleWishlist(product.id)}
            aria-label={isWishlisted ? 'Remove from wishlist' : 'Save to wishlist'}
            className="p-1.5 text-[#800020] hover:bg-[#F4EBDD] transition-colors shrink-0"
          >
            <Heart className={`h-4 w-4 ${isWishlisted ? 'fill-[#800020]' : ''}`} />
          </button>
        </div>

        <button
          type="button"
          onClick={() => onOpenProduct(product.slug)}
          className="mt-1.5 text-left font-serif-display text-xl font-semibold leading-snug text-[#292323] group-hover:text-[#800020] transition-colors"
        >
          {product.name}
        </button>

        <div className="mt-2 flex items-center gap-2 text-xs text-[#292323]/70">
          <span>Sizes: {product.sizes.join(', ')}</span>
          <span aria-hidden="true">·</span>
          <span className="flex items-center gap-1.5">
            {product.colors.map((c) => (
              <span
                key={c.name}
                title={c.name}
                className="inline-block h-2.5 w-2.5 border border-[#292323]/30"
                style={{ backgroundColor: c.hex }}
              />
            ))}
          </span>
        </div>

        <div className="mt-auto pt-4 flex items-center justify-between gap-3 border-t border-[#E8DCC8]/70">
          <div className="flex items-baseline gap-2 tabular-nums">
            <span className="text-base font-semibold text-[#292323]">
              {formatInr(product.effectivePriceInr)}
            </span>
            {hasDiscount && (
              <>
                <span className="text-xs line-through text-[#292323]/50">
                  {formatInr(product.priceInr)}
                </span>
                <span className="text-xs font-medium text-[#800020]">
                  Save {savingsPct}%
                </span>
              </>
            )}
          </div>

          <button
            type="button"
            disabled={!product.inStock}
            onClick={() => onQuickAdd(product)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium bg-[#800020] text-[#FFF8ED] hover:bg-[#5C1020] disabled:opacity-40 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0"
          >
            <ShoppingBag className="h-3.5 w-3.5" />
            <span>{product.inStock ? 'Add to Bag' : 'Sold Out'}</span>
          </button>
        </div>
      </div>
    </article>
  );
}
