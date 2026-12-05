import { Search, SlidersHorizontal, X } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { ProductCard } from '../components/ProductCard.tsx';
import { useStore } from '../context/StoreContext.tsx';
import { getDiscountPercent } from '../utils/format.ts';

type SortOption = 'popularity' | 'price-asc' | 'price-desc' | 'discount' | 'newest';

export function ShopPage() {
  const { products, categories, currentPath } = useStore();

  const urlParams = useMemo(() => {
    const queryStr = currentPath.includes('?') ? currentPath.split('?')[1] : '';
    return new URLSearchParams(queryStr);
  }, [currentPath]);

  const [search, setSearch] = useState(() => urlParams.get('q') || '');
  const [selectedCategory, setSelectedCategory] = useState(() => urlParams.get('category') || 'all');
  const [selectedSubcategory, setSelectedSubcategory] = useState(
    () => urlParams.get('sub') || 'all'
  );
  const [collectionFilter, setCollectionFilter] = useState(
    () => urlParams.get('filter') || 'all'
  );
  const [maxPrice, setMaxPrice] = useState<number>(5000);
  const [inStockOnly, setInStockOnly] = useState(false);
  const [sortBy, setSortBy] = useState<SortOption>('popularity');
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  useEffect(() => {
    setSearch(urlParams.get('q') || '');
    setSelectedCategory(urlParams.get('category') || 'all');
    setSelectedSubcategory(urlParams.get('sub') || 'all');
    setCollectionFilter(urlParams.get('filter') || 'all');
  }, [urlParams]);

  const activeCategoryObj = categories.find((c) => c.id === selectedCategory);

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products
      .filter((p) => {
        if (selectedCategory !== 'all' && p.categoryId !== selectedCategory) return false;
        if (selectedSubcategory !== 'all' && p.subcategory !== selectedSubcategory) return false;
        if (collectionFilter === 'featured' && !p.featured) return false;
        if (collectionFilter === 'bestsellers' && !p.bestSeller) return false;
        if (collectionFilter === 'new' && !p.newArrival) return false;
        if (collectionFilter === 'offers' && !p.specialOffer) return false;
        if (p.sellingPrice > maxPrice) return false;
        if (inStockOnly && !p.inStock) return false;

        if (q) {
          const catName = categories.find((c) => c.id === p.categoryId)?.name || '';
          const haystack = [
            p.name,
            p.sku,
            p.shortDescription,
            p.subcategory,
            catName,
            ...p.keywords,
          ]
            .join(' ')
            .toLowerCase();
          if (!haystack.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'price-asc') return a.sellingPrice - b.sellingPrice;
        if (sortBy === 'price-desc') return b.sellingPrice - a.sellingPrice;
        if (sortBy === 'discount') {
          return (
            getDiscountPercent(b.mrp, b.sellingPrice) - getDiscountPercent(a.mrp, a.sellingPrice)
          );
        }
        if (sortBy === 'newest') return b.createdAt.localeCompare(a.createdAt);
        return b.popularity - a.popularity;
      });
  }, [
    products,
    categories,
    search,
    selectedCategory,
    selectedSubcategory,
    collectionFilter,
    maxPrice,
    inStockOnly,
    sortBy,
  ]);

  const resetFilters = () => {
    setSearch('');
    setSelectedCategory('all');
    setSelectedSubcategory('all');
    setCollectionFilter('all');
    setMaxPrice(5000);
    setInStockOnly(false);
  };

  const renderFiltersContent = () => (
    <div className="space-y-6">
      <div>
        <h3 className="text-xs font-semibold uppercase tracking-wider text-[#57534E] mb-3">
          Categories
        </h3>
        <div className="space-y-1.5">
          <button
            type="button"
            onClick={() => {
              setSelectedCategory('all');
              setSelectedSubcategory('all');
            }}
            className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${
              selectedCategory === 'all'
                ? 'bg-[#0F5132] text-white font-medium'
                : 'text-[#1C1917] hover:bg-[#F3F1EC]'
            }`}
          >
            All Categories
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => {
                setSelectedCategory(cat.id);
                setSelectedSubcategory('all');
              }}
              className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${
                selectedCategory === cat.id
                  ? 'bg-[#0F5132] text-white font-medium'
                  : 'text-[#1C1917] hover:bg-[#F3F1EC]'
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>
      </div>

      {activeCategoryObj && activeCategoryObj.subcategories.length > 0 && (
        <div>
          <h3 className="text-xs font-semibold uppercase tracking-wider text-[#57534E] mb-3">
            Subcategories
          </h3>
          <div className="space-y-1.5">
            <button
              type="button"
              onClick={() => setSelectedSubcategory('all')}
              className={`w-full text-left px-3 py-1.5 rounded-lg text-xs transition-colors ${
                selectedSubcategory === 'all'
                  ? 'bg-[#1C1917] text-white font-medium'
                  : 'text-[#57534E] hover:bg-[#F3F1EC]'
              }`}
            >
              All {activeCategoryObj.name}
            </button>
            {activeCategoryObj.subcategories.map((sub) => (
              <button
                key={sub}
                type="button"
                onClick={() => setSelectedSubcategory(sub)}
                className={`w-full text-left px-3 py-1.5 rounded-lg text-xs transition-colors ${
                  selectedSubcategory === sub
                    ? 'bg-[#1C1917] text-white font-medium'
                    : 'text-[#57534E] hover:bg-[#F3F1EC]'
                }`}
              >
                {sub}
              </button>
            ))}
          </div>
        </div>
      )}

      <div>
        <h3 className="text-xs font-semibold uppercase tracking-wider text-[#57534E] mb-3">
          Collections
        </h3>
        <div className="grid grid-cols-2 gap-1.5">
          {[
            { id: 'all', label: 'All Items' },
            { id: 'featured', label: 'Featured' },
            { id: 'bestsellers', label: 'Best Sellers' },
            { id: 'new', label: 'New Arrivals' },
            { id: 'offers', label: 'Special Offers' },
          ].map((col) => (
            <button
              key={col.id}
              type="button"
              onClick={() => setCollectionFilter(col.id)}
              className={`px-2.5 py-2 rounded-lg text-xs font-medium text-center transition-colors ${
                collectionFilter === col.id
                  ? 'bg-[#0F5132]/10 text-[#0F5132] border border-[#0F5132]'
                  : 'bg-[#FAF9F6] text-[#57534E] border border-[#E5E2DC] hover:text-[#1C1917]'
              }`}
            >
              {col.label}
            </button>
          ))}
        </div>
      </div>

      <div>
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-[#57534E]">
            Max Price
          </h3>
          <span className="text-xs font-semibold text-[#1C1917] tabular-nums">
            {maxPrice >= 5000 ? 'Any' : `Up to ₹${maxPrice}`}
          </span>
        </div>
        <input
          type="range"
          min={200}
          max={5000}
          step={100}
          value={maxPrice}
          onChange={(e) => setMaxPrice(Number(e.target.value))}
          aria-label="Maximum selling price"
          className="w-full accent-[#0F5132]"
        />
        <div className="flex justify-between text-[11px] text-[#78716C] tabular-nums mt-1">
          <span>₹200</span>
          <span>₹2,500</span>
          <span>₹5,000+</span>
        </div>
      </div>

      <label className="flex items-center gap-2.5 text-sm text-[#1C1917] cursor-pointer">
        <input
          type="checkbox"
          checked={inStockOnly}
          onChange={(e) => setInStockOnly(e.target.checked)}
          className="w-4 h-4 accent-[#0F5132] rounded"
        />
        <span>In Stock Only</span>
      </label>

      <button
        type="button"
        onClick={resetFilters}
        className="w-full py-2.5 rounded-lg border border-[#D6D3CD] text-xs font-medium text-[#57534E] hover:text-[#1C1917] hover:bg-[#F3F1EC]"
      >
        Reset All Filters
      </button>
    </div>
  );

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Page Heading & Search + Sort Bar */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-[#E5E2DC]">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#1C1917]">
            Product Catalogue
          </h1>
          <p className="text-sm text-[#57534E] mt-1 tabular-nums">
            Showing {filteredProducts.length} of {products.length} authentic products
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full md:w-auto">
          <div className="relative flex-1 sm:w-72">
            <Search className="w-4 h-4 text-[#78716C] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search products or keywords..."
              aria-label="Search catalogue"
              className="w-full h-11 pl-9 pr-3 rounded-lg border border-[#D6D3CD] bg-white text-sm text-[#1C1917] focus:outline-none focus:border-[#0F5132]"
            />
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setMobileFilterOpen(true)}
              className="lg:hidden h-11 px-4 rounded-lg border border-[#D6D3CD] bg-white text-sm font-medium text-[#1C1917] inline-flex items-center gap-2"
            >
              <SlidersHorizontal className="w-4 h-4" />
              <span>Filters</span>
            </button>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              aria-label="Sort products"
              className="h-11 px-3 rounded-lg border border-[#D6D3CD] bg-white text-sm text-[#1C1917] focus:outline-none focus:border-[#0F5132]"
            >
              <option value="popularity">Sort: Popularity</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="discount">Highest Discount</option>
              <option value="newest">Newest Arrivals</option>
            </select>
          </div>
        </div>
      </div>

      <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Desktop Sidebar Filters */}
        <aside className="hidden lg:block lg:col-span-3">
          <div className="bg-white border border-[#E5E2DC] rounded-xl p-5 sticky top-24">
            {renderFiltersContent()}
          </div>
        </aside>

        {/* Product Grid */}
        <div className="lg:col-span-9">
          {filteredProducts.length === 0 ? (
            <div className="bg-white border border-[#E5E2DC] rounded-xl p-12 text-center">
              <p className="text-lg font-semibold text-[#1C1917]">No matching products found</p>
              <p className="text-sm text-[#57534E] mt-1">
                Try clearing a filter or searching with another keyword.
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="mt-5 px-5 py-2.5 rounded-lg bg-[#0F5132] text-white text-sm font-medium hover:bg-[#0B3D26]"
              >
                Show All Products
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
              {filteredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Mobile Filter Drawer */}
      {mobileFilterOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex justify-end">
          <div
            className="fixed inset-0 bg-black/45"
            onClick={() => setMobileFilterOpen(false)}
            aria-hidden="true"
          />
          <div className="relative w-80 max-w-[90vw] bg-white h-full p-5 overflow-y-auto z-10">
            <div className="flex items-center justify-between pb-4 mb-4 border-b border-[#E5E2DC]">
              <h2 className="font-display text-lg font-semibold text-[#1C1917]">Filter Products</h2>
              <button
                type="button"
                onClick={() => setMobileFilterOpen(false)}
                aria-label="Close filters"
                className="w-10 h-10 flex items-center justify-center rounded-lg hover:bg-[#F3F1EC]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            {renderFiltersContent()}
            <button
              type="button"
              onClick={() => setMobileFilterOpen(false)}
              className="mt-6 w-full min-h-[44px] rounded-lg bg-[#0F5132] text-white text-sm font-medium"
            >
              Apply Filters ({filteredProducts.length})
            </button>
          </div>
        </div>
      )}
    </main>
  );
}
