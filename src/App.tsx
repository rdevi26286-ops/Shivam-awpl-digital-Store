import { Component, type ErrorInfo, type ReactNode } from 'react';
import { CartDrawer } from './components/CartDrawer.tsx';
import { Footer } from './components/Footer.tsx';
import { Header } from './components/Header.tsx';
import { StoreProvider, useStore } from './context/StoreContext.tsx';
import { AccountPage } from './pages/AccountPage.tsx';
import { AdminPage } from './pages/AdminPage.tsx';
import { CartPage } from './pages/CartPage.tsx';
import { CategoriesPage } from './pages/CategoriesPage.tsx';
import { HomePage } from './pages/HomePage.tsx';
import { ProductDetailPage } from './pages/ProductDetailPage.tsx';
import { ShopPage } from './pages/ShopPage.tsx';
import { AboutPage, ContactPage, FaqPage, PolicyPage } from './pages/StaticPages.tsx';
import { WishlistPage } from './pages/WishlistPage.tsx';

class AppErrorBoundary extends Component<
  { children: ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };

  static getDerivedStateFromError(): { hasError: boolean } {
    return { hasError: true };
  }

  componentDidCatch(_error: Error, _info: ErrorInfo) {
    // Handled gracefully by fallback UI
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-[#FAF9F6] text-[#1C1917] px-6 text-center">
          <div className="max-w-md space-y-4">
            <h1 className="font-display text-2xl font-semibold">Shivam AWPL Digital Store</h1>
            <p className="text-sm text-[#57534E]">
              Something went wrong loading this page. Please reload or open the link in Chrome / Safari.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-5 py-2.5 rounded-lg bg-[#0F5132] text-white text-sm font-medium hover:bg-[#0B3D26]"
            >
              Reload Store
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

function StoreRouter() {
  const { currentPath, loading, toastMessage } = useStore();
  const pathOnly = currentPath.split('?')[0] || '/';

  const renderPage = () => {
    if (loading) {
      return (
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center">
          <p className="text-sm text-[#57534E]">Loading Shivam AWPL Digital Store...</p>
        </main>
      );
    }

    if (pathOnly === '/' || pathOnly === '') return <HomePage />;
    if (pathOnly === '/shop') return <ShopPage />;
    if (pathOnly === '/categories') return <CategoriesPage />;
    if (pathOnly.startsWith('/product/')) {
      const slug = pathOnly.replace('/product/', '');
      return <ProductDetailPage slug={slug} />;
    }
    if (pathOnly === '/cart') return <CartPage />;
    if (pathOnly === '/wishlist') return <WishlistPage />;
    if (pathOnly === '/account') return <AccountPage />;
    if (pathOnly === '/admin') return <AdminPage />;
    if (pathOnly === '/about') return <AboutPage />;
    if (pathOnly === '/contact') return <ContactPage />;
    if (pathOnly === '/faq') return <FaqPage />;
    if (pathOnly === '/privacy-policy') return <PolicyPage type="privacy" />;
    if (pathOnly === '/terms') return <PolicyPage type="terms" />;
    if (pathOnly === '/shipping-policy') return <PolicyPage type="shipping" />;
    if (pathOnly === '/return-policy') return <PolicyPage type="return" />;

    return <HomePage />;
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF9F6] text-[#1C1917]">
      <Header />
      <div className="flex-1">{renderPage()}</div>
      <Footer />
      <CartDrawer />

      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 px-4 py-3 rounded-lg bg-[#1C1917] text-white text-sm font-medium shadow-lg"
        >
          {toastMessage}
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <AppErrorBoundary>
      <StoreProvider>
        <StoreRouter />
      </StoreProvider>
    </AppErrorBoundary>
  );
}
