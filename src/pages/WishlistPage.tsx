import { Heart, ShoppingBag, Trash2 } from 'lucide-react';
import { ProductImage } from '../components/ProductImage.tsx';
import { useStore } from '../context/StoreContext.tsx';
import { formatINR, getDiscountPercent } from '../utils/format.ts';

export function WishlistPage() {
  const { wishlist, products, toggleWishlist, addToCart, navigate } = useStore();

  const savedProducts = products.filter((p) => wishlist.includes(p.id));

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex items-end justify-between gap-4 pb-6 border-b border-[#E5E2DC] mb-8">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#1C1917]">
            Saved Wishlist ({savedProducts.length})
          </h1>
          <p className="text-sm text-[#57534E] mt-1">
            Keep track of Ayurvedic essentials you want to order later.
          </p>
        </div>
        <button
          type="button"
          onClick={() => navigate('/shop')}
          className="text-sm font-medium text-[#0F5132] hover:underline whitespace-nowrap"
        >
          Explore Shop
        </button>
      </div>

      {savedProducts.length === 0 ? (
        <div className="bg-white border border-[#E5E2DC] rounded-2xl p-12 text-center">
          <Heart className="w-10 h-10 text-[#78716C] mx-auto mb-3" strokeWidth={1.5} />
          <h2 className="text-lg font-semibold text-[#1C1917]">Your wishlist is empty</h2>
          <p className="text-sm text-[#57534E] mt-1">
            Tap the heart icon on any product card to save it here for quick access.
          </p>
          <button
            type="button"
            onClick={() => navigate('/shop')}
            className="mt-6 px-6 py-2.5 rounded-lg bg-[#0F5132] text-white text-sm font-medium hover:bg-[#0B3D26]"
          >
            Browse Products
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {savedProducts.map((product) => {
            const discount = getDiscountPercent(product.mrp, product.sellingPrice);
            return (
              <div
                key={product.id}
                className="bg-white border border-[#E5E2DC] rounded-xl overflow-hidden flex flex-col"
              >
                <button
                  type="button"
                  onClick={() => navigate(`/product/${product.slug}`)}
                  className="aspect-[4/3] bg-[#F3F1EC] overflow-hidden"
                >
                  <ProductImage
                    src={product.images[0]}
                    alt={product.name}
                    className="w-full h-full object-cover"
                  />
                </button>
                <div className="p-4 flex-1 flex flex-col">
                  <button
                    type="button"
                    onClick={() => navigate(`/product/${product.slug}`)}
                    className="text-left font-semibold text-base text-[#1C1917] hover:text-[#0F5132] line-clamp-2"
                  >
                    {product.name}
                  </button>

                  <div className="mt-2 flex items-baseline gap-2 tabular-nums">
                    <span className="text-lg font-bold text-[#1C1917]">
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

                  <div className="mt-auto pt-4 flex items-center gap-2">
                    <button
                      type="button"
                      disabled={!product.inStock}
                      onClick={() => {
                        addToCart(product.id, 1, true);
                      }}
                      className="flex-1 min-h-[44px] px-4 py-2 rounded-lg bg-[#0F5132] text-white text-sm font-medium inline-flex items-center justify-center gap-2 hover:bg-[#0B3D26] disabled:opacity-50"
                    >
                      <ShoppingBag className="w-4 h-4" />
                      <span>{product.inStock ? 'Move to Cart' : 'Out of Stock'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleWishlist(product.id)}
                      aria-label={`Remove ${product.name} from wishlist`}
                      className="w-11 h-11 rounded-lg border border-[#E5E2DC] text-[#57534E] hover:text-[#B91C1C] hover:bg-[#FEF2F2] flex items-center justify-center"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </main>
  );
}
