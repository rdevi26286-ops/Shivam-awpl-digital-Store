import { ArrowRight, MessageCircle, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { useStore } from '../context/StoreContext.tsx';
import {
  buildCartWhatsAppUrl,
  formatINR,
  resolveCartEntries,
  sanitizeExternalUrl,
} from '../utils/format.ts';
import { ProductImage } from './ProductImage.tsx';

export function CartDrawer() {
  const {
    cart,
    products,
    settings,
    cartDrawerOpen,
    setCartDrawerOpen,
    updateCartQty,
    removeFromCart,
    navigate,
  } = useStore();

  if (!cartDrawerOpen) return null;

  const entries = resolveCartEntries(cart, products);
  const mrpTotal = entries.reduce((sum, e) => sum + e.product.mrp * e.quantity, 0);
  const subtotal = entries.reduce((sum, e) => sum + e.product.sellingPrice * e.quantity, 0);
  const savings = Math.max(0, mrpTotal - subtotal);
  const remainingForFreeShipping = Math.max(0, settings.freeShippingThreshold - subtotal);
  const whatsappUrl = sanitizeExternalUrl(buildCartWhatsAppUrl(settings, entries));

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="fixed inset-0 bg-black/45 transition-opacity"
        onClick={() => setCartDrawerOpen(false)}
        aria-hidden="true"
      />

      <aside
        aria-label="Shopping Cart"
        className="relative w-full max-w-md bg-[#FAF9F6] h-full shadow-2xl border-l border-[#E5E2DC] flex flex-col z-10"
      >
        <div className="px-5 py-4 border-b border-[#E5E2DC] flex items-center justify-between bg-white">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-[#0F5132]" />
            <h2 className="font-display text-lg font-semibold text-[#1C1917]">
              Shopping Cart ({entries.reduce((s, e) => s + e.quantity, 0)})
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setCartDrawerOpen(false)}
            aria-label="Close shopping cart"
            className="w-10 h-10 flex items-center justify-center rounded-lg text-[#57534E] hover:bg-[#F3F1EC]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {entries.length > 0 && (
          <div className="px-5 py-2.5 bg-[#F3F1EC] border-b border-[#E5E2DC] text-xs text-[#1C1917]">
            {remainingForFreeShipping === 0 ? (
              <span className="font-medium text-[#0F5132]">
                Your order qualifies for FREE pan-India shipping.
              </span>
            ) : (
              <span>
                Add <strong className="tabular-nums">{formatINR(remainingForFreeShipping)}</strong> more for free shipping.
              </span>
            )}
          </div>
        )}

        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {entries.length === 0 ? (
            <div className="py-16 text-center">
              <ShoppingBag className="w-10 h-10 text-[#78716C] mx-auto mb-3" strokeWidth={1.5} />
              <p className="text-base font-medium text-[#1C1917]">Your cart is empty</p>
              <p className="text-sm text-[#57534E] mt-1">
                Explore authentic AWPL wellness essentials to get started.
              </p>
              <button
                type="button"
                onClick={() => {
                  setCartDrawerOpen(false);
                  navigate('/shop');
                }}
                className="mt-5 px-5 py-2.5 rounded-lg bg-[#0F5132] text-white text-sm font-medium hover:bg-[#0B3D26]"
              >
                Browse Catalogue
              </button>
            </div>
          ) : (
            entries.map(({ product, quantity }) => (
              <div
                key={product.id}
                className="flex gap-3.5 bg-white p-3.5 rounded-xl border border-[#E5E2DC]"
              >
                <button
                  type="button"
                  onClick={() => {
                    setCartDrawerOpen(false);
                    navigate(`/product/${product.slug}`);
                  }}
                  className="w-20 h-20 rounded-lg overflow-hidden bg-[#F3F1EC] shrink-0"
                >
                  <ProductImage
                    src={product.images[0]}
                    alt={product.name}
                    className="w-full h-full object-cover"
                  />
                </button>

                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setCartDrawerOpen(false);
                        navigate(`/product/${product.slug}`);
                      }}
                      className="text-sm font-semibold text-[#1C1917] text-left line-clamp-2 hover:text-[#0F5132]"
                    >
                      {product.name}
                    </button>
                    <button
                      type="button"
                      onClick={() => removeFromCart(product.id)}
                      aria-label={`Remove ${product.name}`}
                      className="p-1.5 text-[#78716C] hover:text-[#B91C1C]"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="mt-1 flex items-baseline gap-2 tabular-nums">
                    <span className="text-sm font-bold text-[#1C1917]">
                      {formatINR(product.sellingPrice)}
                    </span>
                    {product.mrp > product.sellingPrice && (
                      <span className="text-xs text-[#78716C] line-through">
                        {formatINR(product.mrp)}
                      </span>
                    )}
                  </div>

                  <div className="mt-2.5 flex items-center justify-between">
                    <div className="inline-flex items-center border border-[#D6D3CD] rounded-lg bg-[#FAF9F6]">
                      <button
                        type="button"
                        onClick={() => updateCartQty(product.id, quantity - 1)}
                        aria-label="Decrease quantity"
                        className="w-8 h-8 flex items-center justify-center text-[#1C1917] hover:bg-[#E5E2DC]/60"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="w-8 text-center text-xs font-semibold tabular-nums">
                        {quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateCartQty(product.id, quantity + 1)}
                        aria-label="Increase quantity"
                        className="w-8 h-8 flex items-center justify-center text-[#1C1917] hover:bg-[#E5E2DC]/60"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <span className="text-sm font-semibold text-[#1C1917] tabular-nums">
                      {formatINR(product.sellingPrice * quantity)}
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {entries.length > 0 && (
          <div className="p-5 bg-white border-t border-[#E5E2DC] space-y-3">
            <div className="space-y-1 text-sm tabular-nums">
              <div className="flex justify-between text-[#57534E]">
                <span>Subtotal</span>
                <span className="font-semibold text-[#1C1917]">{formatINR(subtotal)}</span>
              </div>
              {savings > 0 && (
                <div className="flex justify-between text-xs text-[#0F5132]">
                  <span>Total MRP Savings</span>
                  <span>−{formatINR(savings)}</span>
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 gap-2 pt-1">
              <button
                type="button"
                onClick={() => {
                  setCartDrawerOpen(false);
                  navigate('/cart');
                }}
                className="w-full min-h-[44px] px-4 py-2.5 rounded-lg bg-[#0F5132] text-white text-sm font-medium inline-flex items-center justify-center gap-2 hover:bg-[#0B3D26]"
              >
                <span>Proceed to Cart & Checkout</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full min-h-[44px] px-4 py-2.5 rounded-lg border border-[#0F5132] text-[#0F5132] text-sm font-medium inline-flex items-center justify-center gap-2 hover:bg-[#0F5132]/5"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Quick Order on WhatsApp</span>
              </a>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
