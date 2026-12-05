import { Heart, Menu, Search, ShoppingBag, User, X } from 'lucide-react';
import { useState } from 'react';
import { useStore } from '../context/StoreContext.tsx';

export function Header() {
  const {
    currentPath,
    navigate,
    cartCount,
    setCartDrawerOpen,
    wishlist,
    customer,
    settings,
  } = useStore();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const pathOnly = currentPath.split('?')[0];

  const navItems = [
    { label: 'Home', path: '/' },
    { label: 'Shop', path: '/shop' },
    { label: 'Categories', path: '/categories' },
    { label: 'About', path: '/about' },
    { label: 'Contact', path: '/contact' },
  ];

  const goTo = (path: string) => {
    setMobileMenuOpen(false);
    navigate(path);
  };

  return (
    <>
      <header className="sticky top-0 z-40 h-14 sm:h-16 bg-[#FAF9F6]/95 backdrop-blur border-b border-[#E5E2DC]">
        <div className="max-w-7xl mx-auto h-full px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4 sm:gap-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open menu"
              className="md:hidden w-10 h-10 -ml-2 flex items-center justify-center rounded-lg text-[#1C1917] hover:bg-[#F3F1EC]"
            >
              <Menu className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={() => goTo('/')}
              className="font-display text-lg sm:text-xl font-bold tracking-tight text-[#1C1917] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:underline"
            >
              {settings.storeName.replace(' Digital Store', '')}
            </button>
          </div>

          {/* Zone 2: Clean Single-Line Nav Links */}
          <nav
            aria-label="Primary Navigation"
            className="hidden md:flex items-center gap-6 lg:gap-8 text-sm font-medium text-[#57534E]"
          >
            {navItems.map((item) => {
              const active = pathOnly === item.path;
              return (
                <button
                  key={item.path}
                  type="button"
                  onClick={() => goTo(item.path)}
                  className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                    active
                      ? 'text-[#0F5132] border-[#0F5132] font-semibold'
                      : 'border-transparent hover:text-[#1C1917] hover:border-[#D6D3CD]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Action Controls */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={() => goTo('/shop')}
              aria-label="Search products"
              className="w-10 h-10 flex items-center justify-center rounded-lg text-[#1C1917] hover:bg-[#F3F1EC] transition-colors"
            >
              <Search className="w-[18px] h-[18px]" />
            </button>

            <button
              type="button"
              onClick={() => goTo('/wishlist')}
              aria-label={`Wishlist (${wishlist.length} saved)`}
              className="relative w-10 h-10 flex items-center justify-center rounded-lg text-[#1C1917] hover:bg-[#F3F1EC] transition-colors"
            >
              <Heart className="w-[18px] h-[18px]" />
              {wishlist.length > 0 && (
                <span className="absolute top-1.5 right-1.5 min-w-[16px] h-4 px-1 rounded-full bg-[#B45309] text-white text-[10px] font-semibold flex items-center justify-center tabular-nums">
                  {wishlist.length}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => goTo('/account')}
              aria-label={customer ? `Account (${customer.name})` : 'Sign in or Account'}
              className="hidden sm:flex items-center gap-1.5 h-10 px-2.5 rounded-lg text-sm font-medium text-[#1C1917] hover:bg-[#F3F1EC] transition-colors whitespace-nowrap shrink-0"
            >
              <User className="w-[18px] h-[18px]" />
              <span className="max-w-[90px] truncate">{customer ? customer.name.split(' ')[0] : 'Account'}</span>
            </button>

            <button
              type="button"
              onClick={() => setCartDrawerOpen(true)}
              className="h-10 px-3.5 sm:px-4 rounded-lg bg-[#0F5132] text-white text-sm font-medium inline-flex items-center gap-2 hover:bg-[#0B3D26] transition-colors whitespace-nowrap shrink-0 tabular-nums"
              aria-label={`Open shopping cart with ${cartCount} items`}
            >
              <ShoppingBag className="w-4 h-4 shrink-0" />
              <span>Cart</span>
              <span className="text-xs font-semibold bg-white/20 px-1.5 py-0.5 rounded">
                {cartCount}
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 md:hidden">
          <div
            className="fixed inset-0 bg-black/40"
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
          />
          <aside className="fixed inset-y-0 left-0 w-72 max-w-[85vw] bg-[#FAF9F6] border-r border-[#E5E2DC] p-5 flex flex-col justify-between overflow-y-auto">
            <div>
              <div className="flex items-center justify-between pb-4 border-b border-[#E5E2DC]">
                <span className="font-display text-lg font-bold text-[#1C1917]">
                  {settings.storeName}
                </span>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  aria-label="Close menu"
                  className="w-10 h-10 flex items-center justify-center rounded-lg text-[#57534E] hover:bg-[#F3F1EC]"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <nav className="mt-4 flex flex-col gap-1">
                {navItems.map((item) => (
                  <button
                    key={item.path}
                    type="button"
                    onClick={() => goTo(item.path)}
                    className={`w-full text-left px-3 py-3 rounded-lg text-sm font-medium transition-colors ${
                      pathOnly === item.path
                        ? 'bg-[#0F5132]/10 text-[#0F5132] font-semibold'
                        : 'text-[#1C1917] hover:bg-[#F3F1EC]'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => goTo('/cart')}
                  className="w-full text-left px-3 py-3 rounded-lg text-sm font-medium text-[#1C1917] hover:bg-[#F3F1EC]"
                >
                  Shopping Cart ({cartCount})
                </button>
                <button
                  type="button"
                  onClick={() => goTo('/wishlist')}
                  className="w-full text-left px-3 py-3 rounded-lg text-sm font-medium text-[#1C1917] hover:bg-[#F3F1EC]"
                >
                  Wishlist ({wishlist.length})
                </button>
                <button
                  type="button"
                  onClick={() => goTo('/account')}
                  className="w-full text-left px-3 py-3 rounded-lg text-sm font-medium text-[#1C1917] hover:bg-[#F3F1EC]"
                >
                  {customer ? `My Account (${customer.name})` : 'Login / Register'}
                </button>
                <button
                  type="button"
                  onClick={() => goTo('/faq')}
                  className="w-full text-left px-3 py-3 rounded-lg text-sm font-medium text-[#1C1917] hover:bg-[#F3F1EC]"
                >
                  FAQ & Help
                </button>
              </nav>
            </div>

            <div className="pt-4 border-t border-[#E5E2DC] space-y-2">
              <button
                type="button"
                onClick={() => goTo('/admin')}
                className="w-full text-left px-3 py-2.5 rounded-lg text-xs font-medium text-[#57534E] hover:bg-[#F3F1EC]"
              >
                Admin Dashboard
              </button>
            </div>
          </aside>
        </div>
      )}
    </>
  );
}
