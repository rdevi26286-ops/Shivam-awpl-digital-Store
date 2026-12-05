import {
  Check,
  ChevronRight,
  Copy,
  Heart,
  MessageCircle,
  Minus,
  Plus,
  ShoppingBag,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { ProductCard } from '../components/ProductCard.tsx';
import { ProductImage } from '../components/ProductImage.tsx';
import { useStore } from '../context/StoreContext.tsx';
import {
  buildSingleProductWhatsAppUrl,
  buildTwitterShareUrl,
  formatINR,
  getDiscountPercent,
  sanitizeExternalUrl,
} from '../utils/format.ts';

export function ProductDetailPage({ slug }: { slug: string }) {
  const {
    products,
    categories,
    settings,
    navigate,
    addToCart,
    toggleWishlist,
    isWishlisted,
    showToast,
  } = useStore();

  const product = useMemo(
    () => products.find((p) => p.slug === decodeURIComponent(slug)),
    [products, slug]
  );

  const [selectedImageIdx, setSelectedImageIdx] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [copiedLink, setCopiedLink] = useState(false);

  useEffect(() => {
    setSelectedImageIdx(0);
    setQuantity(1);
  }, [slug]);

  // Inject Schema.org Product JSON-LD for SEO
  useEffect(() => {
    if (!product) return;
    const scriptId = 'product-jsonld';
    const existing = document.getElementById(scriptId);
    if (existing) existing.remove();

    const script = document.createElement('script');
    script.id = scriptId;
    script.type = 'application/ld+json';
    script.textContent = JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'Product',
      name: product.name,
      sku: product.sku,
      description: product.fullDescription || product.shortDescription,
      image: product.images[0] || '',
      offers: {
        '@type': 'Offer',
        priceCurrency: 'INR',
        price: product.sellingPrice,
        availability: product.inStock
          ? 'https://schema.org/InStock'
          : 'https://schema.org/OutOfStock',
      },
    });
    document.head.appendChild(script);
    return () => {
      document.getElementById(scriptId)?.remove();
    };
  }, [product]);

  if (!product) {
    return (
      <main className="max-w-3xl mx-auto px-4 py-20 text-center">
        <h1 className="font-display text-2xl font-semibold text-[#1C1917]">Product not found</h1>
        <p className="mt-2 text-sm text-[#57534E]">
          This product may have been removed or renamed in the catalogue.
        </p>
        <button
          type="button"
          onClick={() => navigate('/shop')}
          className="mt-6 px-5 py-2.5 rounded-lg bg-[#0F5132] text-white text-sm font-medium"
        >
          Back to Shop
        </button>
      </main>
    );
  }

  const category = categories.find((c) => c.id === product.categoryId);
  const discount = getDiscountPercent(product.mrp, product.sellingPrice);
  const savings = Math.max(0, product.mrp - product.sellingPrice);
  const wishlisted = isWishlisted(product.id);
  const whatsappUrl = sanitizeExternalUrl(
    buildSingleProductWhatsAppUrl(settings, product, quantity)
  );
  const twitterShareUrl = sanitizeExternalUrl(
    buildTwitterShareUrl(product, window.location.origin)
  );

  const relatedProducts = products
    .filter((p) => p.id !== product.id && p.categoryId === product.categoryId)
    .slice(0, 3);

  const fallbackRelated =
    relatedProducts.length > 0
      ? relatedProducts
      : products.filter((p) => p.id !== product.id).slice(0, 3);

  const handleCopyLink = () => {
    navigator.clipboard?.writeText(window.location.href).then(() => {
      setCopiedLink(true);
      showToast('Product link copied');
      window.setTimeout(() => setCopiedLink(false), 2000);
    });
  };

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 pb-24 lg:pb-12">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-[#57534E] mb-6 overflow-x-auto whitespace-nowrap">
        <button type="button" onClick={() => navigate('/')} className="hover:text-[#1C1917]">
          Home
        </button>
        <ChevronRight className="w-3.5 h-3.5 shrink-0" />
        <button type="button" onClick={() => navigate('/shop')} className="hover:text-[#1C1917]">
          Shop
        </button>
        {category && (
          <>
            <ChevronRight className="w-3.5 h-3.5 shrink-0" />
            <button
              type="button"
              onClick={() => navigate(`/shop?category=${encodeURIComponent(category.id)}`)}
              className="hover:text-[#1C1917]"
            >
              {category.name}
            </button>
          </>
        )}
        <ChevronRight className="w-3.5 h-3.5 shrink-0" />
        <span className="text-[#1C1917] font-medium truncate">{product.name}</span>
      </nav>

      {/* Main PDP Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        {/* Sticky Image Gallery Left */}
        <div className="lg:col-span-6 lg:sticky lg:top-24 space-y-3">
          <div className="aspect-[4/3] w-full bg-[#F3F1EC] border border-[#E5E2DC] rounded-2xl overflow-hidden">
            <ProductImage
              src={product.images[selectedImageIdx] || product.images[0]}
              alt={product.name}
              className="w-full h-full object-cover"
            />
          </div>

          {product.images.length > 1 && (
            <div className="flex items-center gap-3 overflow-x-auto pb-1">
              {product.images.map((img, idx) => (
                <button
                  key={`${img}-${idx}`}
                  type="button"
                  onClick={() => setSelectedImageIdx(idx)}
                  aria-label={`View product image ${idx + 1}`}
                  className={`w-20 h-16 rounded-lg overflow-hidden border-2 shrink-0 bg-[#F3F1EC] ${
                    selectedImageIdx === idx ? 'border-[#0F5132]' : 'border-transparent opacity-75 hover:opacity-100'
                  }`}
                >
                  <ProductImage src={img} alt={`${product.name} ${idx + 1}`} className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Contiguous Purchase Module Right */}
        <div className="lg:col-span-6 space-y-6">
          <div className="bg-white border border-[#E5E2DC] rounded-2xl p-6 sm:p-8">
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#57534E]">
              <span>{category?.name || 'Ayurvedic Wellness'}</span>
              {product.subcategory && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>{product.subcategory}</span>
                </>
              )}
              <span aria-hidden="true">·</span>
              <span className="font-mono">SKU: {product.sku}</span>
            </div>

            <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#1C1917] mt-2 leading-tight text-balance">
              {product.name}
            </h1>

            <p className="mt-3 text-sm sm:text-base text-[#57534E] leading-relaxed">
              {product.shortDescription}
            </p>

            {/* Pricing Block */}
            <div className="mt-6 pt-5 border-t border-[#E5E2DC]">
              <div className="flex items-baseline flex-wrap gap-3 tabular-nums">
                <span className="text-3xl font-bold text-[#1C1917]">
                  {formatINR(product.sellingPrice)}
                </span>
                {product.mrp > product.sellingPrice && (
                  <span className="text-base text-[#78716C] line-through">
                    MRP {formatINR(product.mrp)}
                  </span>
                )}
                {discount > 0 && (
                  <span className="text-sm font-semibold text-[#0F5132]">
                    Save {formatINR(savings)} ({discount}% off)
                  </span>
                )}
              </div>
              <p className="text-xs text-[#78716C] mt-1">
                Inclusive of all taxes · Free delivery above {formatINR(settings.freeShippingThreshold)}
              </p>

              <p className="mt-3 text-sm font-medium">
                Availability:{' '}
                {product.inStock ? (
                  <span className="text-[#0F5132]">
                    In Stock ({product.stockCount} units ready to ship)
                  </span>
                ) : (
                  <span className="text-[#B45309]">
                    Currently Out of Stock (Contact on WhatsApp for restock ETA)
                  </span>
                )}
              </p>
            </div>

            {/* Quantity & Action Buttons */}
            <div className="mt-6 space-y-3">
              <div className="flex items-center gap-4">
                <span className="text-sm font-medium text-[#1C1917]">Quantity</span>
                <div className="inline-flex items-center border border-[#D6D3CD] rounded-lg bg-[#FAF9F6]">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    aria-label="Decrease quantity"
                    className="w-10 h-10 flex items-center justify-center text-[#1C1917] hover:bg-[#E5E2DC]/60"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="w-10 text-center text-sm font-semibold tabular-nums">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.min(20, q + 1))}
                    aria-label="Increase quantity"
                    className="w-10 h-10 flex items-center justify-center text-[#1C1917] hover:bg-[#E5E2DC]/60"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                <button
                  type="button"
                  disabled={!product.inStock}
                  onClick={() => addToCart(product.id, quantity, true)}
                  className="min-h-[46px] px-5 py-2.5 rounded-lg bg-[#0F5132] text-white text-sm font-medium inline-flex items-center justify-center gap-2 hover:bg-[#0B3D26] disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  <ShoppingBag className="w-4 h-4" />
                  <span>Add to Cart</span>
                </button>

                <button
                  type="button"
                  disabled={!product.inStock}
                  onClick={() => {
                    addToCart(product.id, quantity, false);
                    navigate('/cart');
                  }}
                  className="min-h-[46px] px-5 py-2.5 rounded-lg bg-[#1C1917] text-white text-sm font-medium inline-flex items-center justify-center gap-2 hover:bg-[#292524] disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  <span>Buy Now</span>
                </button>
              </div>

              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full min-h-[46px] px-5 py-2.5 rounded-lg border border-[#0F5132] text-[#0F5132] text-sm font-medium inline-flex items-center justify-center gap-2 hover:bg-[#0F5132]/5 transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                <span>
                  {product.inStock ? 'Order / Enquire on WhatsApp' : 'Enquire on WhatsApp'}
                </span>
              </a>

              {/* Wishlist & Social Sharing */}
              <div className="pt-3 border-t border-[#E5E2DC] flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => toggleWishlist(product.id)}
                  className="inline-flex items-center gap-2 text-sm font-medium text-[#1C1917] hover:text-[#0F5132] py-1.5"
                >
                  <Heart
                    className={`w-4 h-4 ${wishlisted ? 'fill-[#B91C1C] text-[#B91C1C]' : ''}`}
                  />
                  <span>{wishlisted ? 'Saved in Wishlist' : 'Save to Wishlist'}</span>
                </button>

                <div className="flex items-center gap-3">
                  <a
                    href={twitterShareUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#E5E2DC] text-xs font-medium text-[#1C1917] hover:bg-[#F3F1EC]"
                  >
                    <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                    </svg>
                    <span>Share on X</span>
                  </a>
                  <button
                    type="button"
                    onClick={handleCopyLink}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#E5E2DC] text-xs font-medium text-[#1C1917] hover:bg-[#F3F1EC]"
                  >
                    {copiedLink ? <Check className="w-3.5 h-3.5 text-[#0F5132]" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedLink ? 'Copied' : 'Copy Link'}</span>
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Full Description & Specifications */}
          <div className="bg-white border border-[#E5E2DC] rounded-2xl p-6 sm:p-8 space-y-6">
            <div>
              <h2 className="font-display text-xl font-semibold text-[#1C1917] mb-2">
                Product Description
              </h2>
              <p className="text-sm sm:text-base text-[#57534E] leading-relaxed whitespace-pre-line">
                {product.fullDescription || product.shortDescription}
              </p>
            </div>

            {product.specifications.length > 0 && (
              <div className="pt-5 border-t border-[#E5E2DC]">
                <h2 className="font-display text-xl font-semibold text-[#1C1917] mb-3">
                  Specifications & Usage Details
                </h2>
                <dl className="divide-y divide-[#E5E2DC]">
                  {product.specifications.map((spec, idx) => (
                    <div
                      key={`${spec.label}-${idx}`}
                      className="py-3 grid grid-cols-1 sm:grid-cols-3 gap-1 sm:gap-4 text-sm"
                    >
                      <dt className="font-medium text-[#57534E]">{spec.label}</dt>
                      <dd className="sm:col-span-2 text-[#1C1917]">{spec.value}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Related Products */}
      {fallbackRelated.length > 0 && (
        <section className="mt-14 pt-10 border-t border-[#E5E2DC]">
          <h2 className="font-display text-2xl font-semibold text-[#1C1917] mb-6">
            Related Recommendations
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {fallbackRelated.map((rel) => (
              <ProductCard key={rel.id} product={rel} />
            ))}
          </div>
        </section>
      )}

      {/* Compact Mobile Sticky Purchase Bar (<= 56px, well within 15% mobile height cap) */}
      <div className="fixed bottom-0 inset-x-0 z-30 lg:hidden bg-white border-t border-[#E5E2DC] px-4 py-2 flex items-center justify-between gap-3">
        <div className="tabular-nums">
          <div className="text-base font-bold text-[#1C1917]">{formatINR(product.sellingPrice)}</div>
          {product.mrp > product.sellingPrice && (
            <div className="text-[11px] text-[#78716C] line-through">{formatINR(product.mrp)}</div>
          )}
        </div>
        <div className="flex items-center gap-2">
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Order via WhatsApp"
            className="w-11 h-11 rounded-lg border border-[#0F5132] text-[#0F5132] flex items-center justify-center"
          >
            <MessageCircle className="w-4 h-4" />
          </a>
          <button
            type="button"
            disabled={!product.inStock}
            onClick={() => addToCart(product.id, quantity, true)}
            className="h-11 px-5 rounded-lg bg-[#0F5132] text-white text-sm font-medium disabled:opacity-50"
          >
            {product.inStock ? 'Add to Cart' : 'Out of Stock'}
          </button>
        </div>
      </div>
    </main>
  );
}
