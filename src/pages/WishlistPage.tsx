import { Heart } from 'lucide-react';
import { ProductCard } from '../components/ProductCard.tsx';
import type { Product } from '../types.ts';

interface WishlistPageProps {
  products: Product[];
  wishlistIds: number[];
  onOpenProduct: (slug: string) => void;
  onToggleWishlist: (productId: number) => void;
  onQuickAdd: (product: Product) => void;
  onBrowseShop: () => void;
}

export function WishlistPage({
  products,
  wishlistIds,
  onOpenProduct,
  onToggleWishlist,
  onQuickAdd,
  onBrowseShop,
}: WishlistPageProps) {
  const savedProducts = products.filter((p) => wishlistIds.includes(p.id));

  return (
    <div className="mx-auto max-w-7xl px-6 py-12">
      <div className="border-b border-[#E8DCC8] pb-6">
        <p className="text-xs font-medium tracking-[0.16em] uppercase text-[#800020]">
          Saved Wardrobe Selection
        </p>
        <h1 className="mt-1 font-serif-display text-4xl font-semibold text-[#292323]">
          Your Wishlist ({savedProducts.length})
        </h1>
      </div>

      {savedProducts.length === 0 ? (
        <div className="mt-12 border border-[#E8DCC8] bg-[#FFFDF9] p-12 text-center max-w-xl mx-auto">
          <Heart className="h-8 w-8 text-[#800020]/50 mx-auto" />
          <h2 className="mt-4 font-serif-display text-2xl text-[#292323]">
            Your wishlist is currently empty
          </h2>
          <p className="mt-2 text-sm text-[#292323]/70">
            Save your favorite salwar suits, salwar kameez, and Anarkali suits while browsing to
            compare fabrics and silhouettes later.
          </p>
          <button
            type="button"
            onClick={onBrowseShop}
            className="mt-6 bg-[#800020] px-6 py-3 text-xs font-medium text-[#FFF8ED] hover:bg-[#5C1020]"
          >
            Explore Catalog
          </button>
        </div>
      ) : (
        <div className="mt-8 grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
          {savedProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              isWishlisted={true}
              onOpenProduct={onOpenProduct}
              onToggleWishlist={onToggleWishlist}
              onQuickAdd={onQuickAdd}
            />
          ))}
        </div>
      )}
    </div>
  );
}
