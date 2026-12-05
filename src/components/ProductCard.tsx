import { Heart, ShoppingBag } from 'lucide-react';
import { useStore } from '../context/StoreContext.tsx';
import type { Product } from '../types.ts';
import { formatINR, getDiscountPercent } from '../utils/format.ts';
import { ProductImage } from './ProductImage.tsx';

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const { categories, navigate, addToCart, toggleWishlist, isWishlisted } = useStore();
  const category = categories.find((c) => c.id === product.categoryId);
  const discount = getDiscountPercent(product.mrp, product.sellingPrice);
  const wishlisted = isWishlisted(product.id);

  return (
    <article className="group flex flex-col bg-white border border-[#E5E2DC] rounded-xl overflow-hidden transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
      <div className="relative aspect-[4/3] w-full bg-[#F3F1EC] overflow-hidden">
        <button
          type="button"
          onClick={() => navigate(`/product/${product.slug}`)}
          className="block w-full h-full text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F5132]"
          aria-label={`View ${product.name}`}
        >
          <ProductImage
            src={product.images[0]}
            alt={product.name}
            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
          />
        </button>

        <button
          type="button"
          onClick={() => toggleWishlist(product.id)}
          aria-label={wishlisted ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
          className="absolute top-2.5 right-2.5 w-11 h-11 flex items-center justify-center rounded-lg bg-white/95 border border-[#E5E2DC] text-[#1C1917] shadow-xs transition-colors hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F5132]"
        >
          <Heart
            className={`w-4 h-4 ${wishlisted ? 'fill-[#B91C1C] text-[#B91C1C]' : 'text-[#57534E]'}`}
          />
        </button>
      </div>

      <div className="flex flex-col flex-1 p-4">
        <div className="flex items-center gap-1.5 text-xs text-[#57534E] mb-1.5 truncate">
          <span className="truncate">{category?.name || 'Wellness'}</span>
          {product.subcategory && (
            <>
              <span aria-hidden="true">·</span>
              <span className="truncate">{product.subcategory}</span>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => navigate(`/product/${product.slug}`)}
          className="text-left focus-visible:outline-none focus-visible:underline"
        >
          <h3 className="text-[15px] sm:text-base font-semibold text-[#1C1917] leading-snug line-clamp-2 min-h-[2.6rem] group-hover:text-[#0F5132] transition-colors">
            {product.name}
          </h3>
        </button>

        <p className="mt-1.5 text-xs sm:text-[13px] text-[#57534E] line-clamp-2 leading-relaxed">
          {product.shortDescription}
        </p>

        <div className="mt-auto pt-4">
          <div className="flex items-baseline flex-wrap gap-x-2 gap-y-0.5 tabular-nums">
            <span className="text-base sm:text-lg font-bold text-[#1C1917]">
              {formatINR(product.sellingPrice)}
            </span>
            {product.mrp > product.sellingPrice && (
              <span className="text-xs text-[#78716C] line-through">
                {formatINR(product.mrp)}
              </span>
            )}
            {discount > 0 && (
              <span className="text-xs font-semibold text-[#0F5132]">{discount}% off</span>
            )}
          </div>

          <div className="mt-1 text-xs font-medium">
            {product.inStock ? (
              <span className="text-[#0F5132]">In Stock</span>
            ) : (
              <span className="text-[#B45309]">Out of Stock · Enquire</span>
            )}
          </div>

          <div className="mt-3 flex items-center gap-2">
            {product.inStock ? (
              <button
                type="button"
                onClick={() => addToCart(product.id, 1, true)}
                className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-[#0F5132] text-white text-sm font-medium transition-colors hover:bg-[#0B3D26] active:scale-[0.99] whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#0F5132]"
              >
                <ShoppingBag className="w-4 h-4 shrink-0" />
                <span>Add to Cart</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => navigate(`/product/${product.slug}`)}
                className="w-full min-h-[44px] inline-flex items-center justify-center px-4 py-2 rounded-lg border border-[#D6D3CD] bg-[#FAF9F6] text-[#1C1917] text-sm font-medium transition-colors hover:bg-[#F3F1EC] whitespace-nowrap"
              >
                View Details
              </button>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}
