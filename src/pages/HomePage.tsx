import { ArrowRight, MessageCircle, Search, ShieldCheck, Sparkles, Truck, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import { ProductCard } from '../components/ProductCard.tsx';
import { ProductImage } from '../components/ProductImage.tsx';
import { useStore } from '../context/StoreContext.tsx';
import { buildWhatsAppNumber, sanitizeExternalUrl } from '../utils/format.ts';

type ShowcaseTab = 'featured' | 'bestSeller' | 'newArrival' | 'specialOffer';

export function HomePage() {
  const { products, categories, banners, settings, navigate } = useStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState<ShowcaseTab>('featured');
  const [bannerDismissed, setBannerDismissed] = useState(false);

  const heroBanner = useMemo(
    () => banners.find((b) => b.active && b.placement === 'hero') || banners[0],
    [banners]
  );

  const promoBanner = useMemo(
    () => banners.find((b) => b.active && b.placement === 'promo'),
    [banners]
  );

  const showcaseProducts = useMemo(() => {
    const filtered = products.filter((p) => {
      if (activeTab === 'featured') return p.featured;
      if (activeTab === 'bestSeller') return p.bestSeller;
      if (activeTab === 'newArrival') return p.newArrival;
      return p.specialOffer;
    });
    return (filtered.length > 0 ? filtered : products).slice(0, 6);
  }, [products, activeTab]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    navigate(q ? `/shop?q=${encodeURIComponent(q)}` : '/shop');
  };

  const whatsappDirectUrl = sanitizeExternalUrl(
    `https://wa.me/${buildWhatsAppNumber(settings.whatsappNumber)}?text=${encodeURIComponent(
      `Hello ${settings.storeName}, I would like assistance choosing products from your catalogue.`
    )}`
  );

  return (
    <main>
      {/* Slim Dismissible Announcement Strip */}
      {!bannerDismissed && settings.announcementText && (
        <div className="bg-[#0F5132] text-white text-xs sm:text-[13px] px-4 py-2">
          <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
            <p className="truncate font-medium">{settings.announcementText}</p>
            <button
              type="button"
              onClick={() => setBannerDismissed(true)}
              aria-label="Dismiss announcement"
              className="p-1 rounded hover:bg-white/15 shrink-0"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Search & Quick Category Toolbar */}
      <section className="border-b border-[#E5E2DC] bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex flex-col md:flex-row md:items-center gap-3">
          <form onSubmit={handleSearchSubmit} className="relative flex-1 max-w-xl">
            <Search className="w-4 h-4 text-[#78716C] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search immunity tonics, hair oils, joint care, skincare..."
              aria-label="Search products"
              className="w-full h-11 pl-10 pr-24 rounded-lg border border-[#D6D3CD] bg-[#FAF9F6] text-sm text-[#1C1917] placeholder:text-[#78716C] focus:outline-none focus:border-[#0F5132] focus:bg-white"
            />
            <button
              type="submit"
              className="absolute right-1.5 top-1.5 h-8 px-3.5 rounded-md bg-[#1C1917] text-white text-xs font-medium hover:bg-[#0F5132] transition-colors"
            >
              Search
            </button>
          </form>

          <div className="flex items-center gap-2 overflow-x-auto pb-1 md:pb-0">
            {categories.slice(0, 5).map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => navigate(`/shop?category=${encodeURIComponent(cat.id)}`)}
                className="px-3 py-2 rounded-lg text-xs font-medium text-[#57534E] bg-[#FAF9F6] border border-[#E5E2DC] hover:border-[#0F5132] hover:text-[#0F5132] whitespace-nowrap shrink-0 transition-colors"
              >
                {cat.name}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-10 pb-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-stretch bg-white border border-[#E5E2DC] rounded-2xl overflow-hidden">
          <div className="lg:col-span-5 p-6 sm:p-10 lg:p-12 flex flex-col justify-center">
            <p className="text-xs font-medium tracking-wide text-[#0F5132] mb-3">
              Shivam AWPL Digital Store · Pan-India Delivery
            </p>
            <h1 className="font-display text-3xl sm:text-4xl lg:text-[2.65rem] font-semibold text-[#1C1917] leading-[1.15] text-balance">
              {heroBanner?.title || 'Pure Ayurvedic Care for Modern Homes'}
            </h1>
            <p className="mt-4 text-sm sm:text-base text-[#57534E] leading-relaxed max-w-lg">
              {heroBanner?.subtitle || settings.tagline}
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => navigate(heroBanner?.ctaTarget || '/shop')}
                className="min-h-[44px] px-6 py-2.5 rounded-lg bg-[#0F5132] text-white text-sm font-medium inline-flex items-center gap-2 hover:bg-[#0B3D26] transition-colors whitespace-nowrap"
              >
                <span>{heroBanner?.ctaLabel || 'Explore Catalogue'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <a
                href={whatsappDirectUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[44px] px-5 py-2.5 rounded-lg border border-[#D6D3CD] bg-[#FAF9F6] text-[#1C1917] text-sm font-medium inline-flex items-center gap-2 hover:bg-[#F3F1EC] transition-colors whitespace-nowrap"
              >
                <MessageCircle className="w-4 h-4 text-[#0F5132]" />
                <span>Order via WhatsApp</span>
              </a>
            </div>
          </div>

          <div className="lg:col-span-7 min-h-[240px] sm:min-h-[340px] lg:min-h-[430px] bg-[#F3F1EC]">
            <ProductImage
              src={heroBanner?.image || '/src/assets/images/hero_awpl_store_1796138654267.jpg'}
              alt={heroBanner?.title || settings.storeName}
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </section>

      {/* Popular Categories */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-end justify-between gap-4 mb-6">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#1C1917]">
              Shop by Category
            </h2>
            <p className="text-sm text-[#57534E] mt-1">
              Explore targeted Ayurvedic formulations across daily wellness needs.
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate('/categories')}
            className="text-sm font-medium text-[#0F5132] hover:underline whitespace-nowrap shrink-0"
          >
            All Categories
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          {categories.map((cat) => {
            const count = products.filter((p) => p.categoryId === cat.id).length;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => navigate(`/shop?category=${encodeURIComponent(cat.id)}`)}
                className="group text-left bg-white border border-[#E5E2DC] rounded-xl overflow-hidden hover:border-[#0F5132] transition-colors"
              >
                <div className="aspect-[4/3] bg-[#F3F1EC] overflow-hidden">
                  <ProductImage
                    src={cat.image}
                    alt={cat.name}
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                </div>
                <div className="p-3.5">
                  <h3 className="text-sm font-semibold text-[#1C1917] group-hover:text-[#0F5132] truncate">
                    {cat.name}
                  </h3>
                  <p className="text-xs text-[#78716C] mt-0.5 tabular-nums">
                    {count} {count === 1 ? 'Product' : 'Products'}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Interactive Tabbed Product Showcase */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#1C1917]">
              Curated Wellness Essentials
            </h2>
            <p className="text-sm text-[#57534E] mt-1">
              Transparent MRP pricing, direct savings, and instant cart or WhatsApp checkout.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Product collections"
            className="inline-flex items-center gap-1 p-1 bg-[#F3F1EC] border border-[#E5E2DC] rounded-lg overflow-x-auto max-w-full"
          >
            {(
              [
                { id: 'featured', label: 'Featured' },
                { id: 'bestSeller', label: 'Best Sellers' },
                { id: 'newArrival', label: 'New Arrivals' },
                { id: 'specialOffer', label: 'Special Offers' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                role="tab"
                type="button"
                aria-selected={activeTab === tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-3.5 py-2 rounded-md text-xs sm:text-sm font-medium whitespace-nowrap shrink-0 transition-colors ${
                  activeTab === tab.id
                    ? 'bg-white text-[#1C1917] shadow-xs'
                    : 'text-[#57534E] hover:text-[#1C1917]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {showcaseProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>

        <div className="mt-8 flex justify-center">
          <button
            type="button"
            onClick={() => navigate('/shop')}
            className="min-h-[44px] px-7 py-2.5 rounded-lg border border-[#1C1917] text-[#1C1917] text-sm font-medium inline-flex items-center gap-2 hover:bg-[#1C1917] hover:text-white transition-colors"
          >
            <span>Browse All {products.length} Products</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </section>

      {/* Promotional Spotlight + Store Assurance */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {promoBanner && (
          <div className="mb-8 bg-[#1C1917] text-white rounded-2xl overflow-hidden grid grid-cols-1 md:grid-cols-12 items-stretch">
            <div className="md:col-span-7 p-6 sm:p-10 flex flex-col justify-center">
              <p className="text-xs font-medium text-[#D97706] mb-2">Special Seasonal Offer</p>
              <h2 className="font-display text-2xl sm:text-3xl font-semibold text-white text-balance">
                {promoBanner.title}
              </h2>
              <p className="mt-3 text-sm sm:text-base text-[#D6D3D1] max-w-xl">
                {promoBanner.subtitle}
              </p>
              <div className="mt-6">
                <button
                  type="button"
                  onClick={() => navigate(promoBanner.ctaTarget || '/shop?filter=offers')}
                  className="min-h-[44px] px-5 py-2.5 rounded-lg bg-white text-[#1C1917] text-sm font-semibold hover:bg-[#F3F1EC] transition-colors inline-flex items-center gap-2"
                >
                  <span>{promoBanner.ctaLabel}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
            <div className="md:col-span-5 min-h-[200px] bg-[#292524]">
              <ProductImage
                src={promoBanner.image}
                alt={promoBanner.title}
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white border border-[#E5E2DC] rounded-xl p-6">
            <ShieldCheck className="w-6 h-6 text-[#0F5132] mb-3" />
            <h3 className="text-base font-semibold text-[#1C1917]">Authentic AWPL Formulations</h3>
            <p className="mt-1.5 text-sm text-[#57534E] leading-relaxed">
              Freshly sourced, sealed Ayurvedic products with clear batch details and transparent MRP savings.
            </p>
          </div>
          <div className="bg-white border border-[#E5E2DC] rounded-xl p-6">
            <MessageCircle className="w-6 h-6 text-[#0F5132] mb-3" />
            <h3 className="text-base font-semibold text-[#1C1917]">One-Tap WhatsApp Ordering</h3>
            <p className="mt-1.5 text-sm text-[#57534E] leading-relaxed">
              Send an itemized order summary directly to our store desk for fast confirmation and dosage guidance.
            </p>
          </div>
          <div className="bg-white border border-[#E5E2DC] rounded-xl p-6">
            <Truck className="w-6 h-6 text-[#0F5132] mb-3" />
            <h3 className="text-base font-semibold text-[#1C1917]">
              Free Shipping Above ₹{settings.freeShippingThreshold}
            </h3>
            <p className="mt-1.5 text-sm text-[#57534E] leading-relaxed">
              Reliable pan-India doorstep dispatch with easy order tracking from your customer account.
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}
