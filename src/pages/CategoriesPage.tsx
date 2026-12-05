import { ArrowRight } from 'lucide-react';
import { ProductImage } from '../components/ProductImage.tsx';
import { useStore } from '../context/StoreContext.tsx';

export function CategoriesPage() {
  const { categories, products, navigate } = useStore();

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="max-w-2xl mb-8">
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#1C1917]">
          Wellness Categories
        </h1>
        <p className="mt-2 text-sm sm:text-base text-[#57534E]">
          Browse Shivam AWPL Digital Store by category or jump straight to a targeted subcategory.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {categories.map((cat) => {
          const catProducts = products.filter((p) => p.categoryId === cat.id);
          return (
            <section
              key={cat.id}
              className="bg-white border border-[#E5E2DC] rounded-2xl overflow-hidden grid grid-cols-1 sm:grid-cols-12"
            >
              <div className="sm:col-span-5 aspect-[4/3] sm:aspect-auto bg-[#F3F1EC]">
                <ProductImage
                  src={cat.image || catProducts[0]?.images[0]}
                  alt={cat.name}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="sm:col-span-7 p-6 flex flex-col justify-between">
                <div>
                  <p className="text-xs text-[#0F5132] font-medium tabular-nums">
                    {catProducts.length} {catProducts.length === 1 ? 'Product' : 'Products'}
                  </p>
                  <h2 className="font-display text-xl font-semibold text-[#1C1917] mt-1">
                    {cat.name}
                  </h2>
                  <p className="text-sm text-[#57534E] mt-2 leading-relaxed">{cat.description}</p>

                  {cat.subcategories.length > 0 && (
                    <div className="mt-4 flex flex-wrap gap-2">
                      {cat.subcategories.map((sub) => (
                        <button
                          key={sub}
                          type="button"
                          onClick={() =>
                            navigate(
                              `/shop?category=${encodeURIComponent(cat.id)}&sub=${encodeURIComponent(sub)}`
                            )
                          }
                          className="px-3 py-1.5 rounded-lg border border-[#E5E2DC] bg-[#FAF9F6] text-xs font-medium text-[#1C1917] hover:border-[#0F5132] hover:text-[#0F5132] transition-colors"
                        >
                          {sub}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                <div className="mt-6 pt-4 border-t border-[#E5E2DC]">
                  <button
                    type="button"
                    onClick={() => navigate(`/shop?category=${encodeURIComponent(cat.id)}`)}
                    className="text-sm font-semibold text-[#0F5132] inline-flex items-center gap-1.5 hover:underline"
                  >
                    <span>Explore {cat.name}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </section>
          );
        })}
      </div>
    </main>
  );
}
