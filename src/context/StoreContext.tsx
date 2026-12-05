import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type {
  Banner,
  CartItem,
  Category,
  CustomerProfile,
  Product,
  StorefrontPayload,
  StoreSettings,
} from '../types.ts';

interface StoreContextValue {
  loading: boolean;
  products: Product[];
  categories: Category[];
  banners: Banner[];
  settings: StoreSettings;
  refreshStorefront: () => Promise<void>;

  // Navigation & SEO
  currentPath: string;
  navigate: (path: string) => void;

  // Cart
  cart: CartItem[];
  cartCount: number;
  cartDrawerOpen: boolean;
  setCartDrawerOpen: (open: boolean) => void;
  addToCart: (productId: string, quantity?: number, openDrawer?: boolean) => void;
  updateCartQty: (productId: string, quantity: number) => void;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;

  // Wishlist
  wishlist: string[];
  toggleWishlist: (productId: string) => void;
  isWishlisted: (productId: string) => boolean;

  // Customer Auth (in-memory token only)
  customerToken: string | null;
  customer: CustomerProfile | null;
  loginCustomer: (identifier: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  registerCustomer: (data: {
    name: string;
    phone: string;
    email?: string;
    password: string;
  }) => Promise<{ ok: boolean; error?: string }>;
  logoutCustomer: () => void;
  refreshCustomerProfile: () => Promise<void>;

  // Admin Auth (in-memory token only)
  adminToken: string | null;
  setAdminToken: (token: string | null) => void;

  // Toast feedback
  toastMessage: string | null;
  showToast: (msg: string) => void;
}

const DEFAULT_SETTINGS: StoreSettings = {
  storeName: 'Shivam AWPL Digital Store',
  tagline: 'Authentic Ayurvedic Wellness, Personal Care & Daily Vitality',
  whatsappNumber: '919876543210',
  supportEmail: 'support@shivamawplstore.in',
  supportPhone: '+91 98765 43210',
  address: 'Shop 14, Wellness Arcade, Sector 18, Lucknow, Uttar Pradesh 226016',
  businessHours: 'Monday – Saturday, 9:30 AM – 8:00 PM IST',
  freeShippingThreshold: 999,
  standardShippingFee: 60,
  announcementText: 'Free pan-India shipping on orders above ₹999 · Instant WhatsApp order support',
  socialLinks: {
    whatsapp: 'https://wa.me/919876543210',
    instagram: 'https://instagram.com/shivamawplstore',
    facebook: 'https://facebook.com/shivamawplstore',
    twitter: 'https://x.com/shivamawplstore',
  },
};

const CART_STORAGE_KEY = 'shivam_awpl_cart_v1';
const WISHLIST_STORAGE_KEY = 'shivam_awpl_wishlist_v1';

const StoreContext = createContext<StoreContextValue | null>(null);

function readStoredCart(): CartItem[] {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (i): i is CartItem =>
        i && typeof i.productId === 'string' && typeof i.quantity === 'number' && i.quantity > 0
    );
  } catch {
    return [];
  }
}

function readStoredWishlist(): string[] {
  try {
    const raw = localStorage.getItem(WISHLIST_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((id): id is string => typeof id === 'string') : [];
  } catch {
    return [];
  }
}

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [loading, setLoading] = useState(true);
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [banners, setBanners] = useState<Banner[]>([]);
  const [settings, setSettings] = useState<StoreSettings>(DEFAULT_SETTINGS);

  const [currentPath, setCurrentPath] = useState<string>(() => {
    return window.location.pathname + window.location.search;
  });

  const [cart, setCart] = useState<CartItem[]>(() => readStoredCart());
  const [cartDrawerOpen, setCartDrawerOpen] = useState(false);
  const [wishlist, setWishlist] = useState<string[]>(() => readStoredWishlist());

  // Tokens held strictly in React memory (never persisted to localStorage)
  const [customerToken, setCustomerToken] = useState<string | null>(null);
  const [customer, setCustomer] = useState<CustomerProfile | null>(null);
  const [adminToken, setAdminToken] = useState<string | null>(null);

  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const t = window.setTimeout(() => setToastMessage(null), 2600);
    return () => window.clearTimeout(t);
  }, [toastMessage]);

  const refreshStorefront = useCallback(async () => {
    try {
      const res = await fetch('/api/storefront');
      if (!res.ok) return;
      const data = (await res.json()) as StorefrontPayload;
      setProducts(data.products || []);
      setCategories(data.categories || []);
      setBanners(data.banners || []);
      if (data.settings) setSettings(data.settings);
    } catch {
      // Fall back gracefully to initial state if network request fails
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshStorefront();
  }, [refreshStorefront]);

  // Persist cart & guest wishlist in localStorage
  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Ignore storage quota errors
    }
  }, [cart]);

  useEffect(() => {
    try {
      localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(wishlist));
    } catch {
      // Ignore storage quota errors
    }
  }, [wishlist]);

  useEffect(() => {
    const onPopState = () => {
      setCurrentPath(window.location.pathname + window.location.search);
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigate = useCallback((nextPath: string) => {
    const target = nextPath.startsWith('/') ? nextPath : `/${nextPath}`;
    window.history.pushState({}, '', target);
    setCurrentPath(target);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  // Update SEO document title & meta description per route
  useEffect(() => {
    const pathOnly = currentPath.split('?')[0];
    let title = `${settings.storeName} – Ayurvedic Wellness & Herbal Essentials`;
    let desc =
      'Shop authentic Ayurvedic wellness, immunity tonics, joint care balms, and botanical personal care at Shivam AWPL Digital Store.';

    if (pathOnly === '/shop') {
      title = `Shop All Products | ${settings.storeName}`;
      desc =
        'Browse our complete AWPL Ayurvedic wellness, hair care, skincare, and daily essentials catalog with instant WhatsApp ordering.';
    } else if (pathOnly === '/categories') {
      title = `Product Categories | ${settings.storeName}`;
    } else if (pathOnly.startsWith('/product/')) {
      const slug = decodeURIComponent(pathOnly.replace('/product/', ''));
      const matched = products.find((p) => p.slug === slug);
      if (matched) {
        title = `${matched.name} | ${settings.storeName}`;
        desc = matched.shortDescription || desc;
      }
    } else if (pathOnly === '/cart') {
      title = `Shopping Cart | ${settings.storeName}`;
    } else if (pathOnly === '/wishlist') {
      title = `Saved Wishlist | ${settings.storeName}`;
    } else if (pathOnly === '/account') {
      title = `Customer Account | ${settings.storeName}`;
    } else if (pathOnly === '/about') {
      title = `About Us | ${settings.storeName}`;
    } else if (pathOnly === '/contact') {
      title = `Contact Us | ${settings.storeName}`;
    } else if (pathOnly === '/faq') {
      title = `Frequently Asked Questions | ${settings.storeName}`;
    } else if (pathOnly === '/privacy-policy') {
      title = `Privacy Policy | ${settings.storeName}`;
    } else if (pathOnly === '/terms') {
      title = `Terms & Conditions | ${settings.storeName}`;
    } else if (pathOnly === '/shipping-policy') {
      title = `Shipping & Delivery Policy | ${settings.storeName}`;
    } else if (pathOnly === '/return-policy') {
      title = `Return & Refund Policy | ${settings.storeName}`;
    } else if (pathOnly === '/admin') {
      title = `Admin Dashboard | ${settings.storeName}`;
    }

    document.title = title;
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) metaDesc.setAttribute('content', desc);
    const ogTitle = document.querySelector('meta[property="og:title"]');
    if (ogTitle) ogTitle.setAttribute('content', title);
    const ogDesc = document.querySelector('meta[property="og:description"]');
    if (ogDesc) ogDesc.setAttribute('content', desc);
  }, [currentPath, products, settings.storeName]);

  const addToCart = useCallback(
    (productId: string, quantity = 1, openDrawer = true) => {
      setCart((prev) => {
        const existing = prev.find((i) => i.productId === productId);
        if (existing) {
          return prev.map((i) =>
            i.productId === productId ? { ...i, quantity: Math.min(99, i.quantity + quantity) } : i
          );
        }
        return [...prev, { productId, quantity: Math.min(99, Math.max(1, quantity)) }];
      });
      if (openDrawer) {
        setCartDrawerOpen(true);
      } else {
        showToast('Added to shopping cart');
      }
    },
    [showToast]
  );

  const updateCartQty = useCallback((productId: string, quantity: number) => {
    if (quantity <= 0) {
      setCart((prev) => prev.filter((i) => i.productId !== productId));
      return;
    }
    setCart((prev) =>
      prev.map((i) => (i.productId === productId ? { ...i, quantity: Math.min(99, quantity) } : i))
    );
  }, []);

  const removeFromCart = useCallback((productId: string) => {
    setCart((prev) => prev.filter((i) => i.productId !== productId));
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
  }, []);

  const cartCount = useMemo(() => cart.reduce((sum, item) => sum + item.quantity, 0), [cart]);

  const toggleWishlist = useCallback(
    (productId: string) => {
      setWishlist((prev) => {
        const exists = prev.includes(productId);
        const next = exists ? prev.filter((id) => id !== productId) : [...prev, productId];
        showToast(exists ? 'Removed from wishlist' : 'Saved to wishlist');

        if (customerToken) {
          fetch('/api/auth/wishlist', {
            method: 'PUT',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${customerToken}`,
            },
            body: JSON.stringify({ wishlist: next }),
          }).catch(() => {});
        }
        return next;
      });
    },
    [customerToken, showToast]
  );

  const isWishlisted = useCallback((productId: string) => wishlist.includes(productId), [wishlist]);

  const refreshCustomerProfile = useCallback(async () => {
    if (!customerToken) return;
    const res = await fetch('/api/auth/me', {
      headers: { Authorization: `Bearer ${customerToken}` },
    });
    if (res.ok) {
      const data = await res.json();
      if (data.user) {
        setCustomer(data.user);
        if (Array.isArray(data.user.wishlist) && data.user.wishlist.length > 0) {
          setWishlist((prev) => Array.from(new Set([...prev, ...data.user.wishlist])));
        }
      }
    }
  }, [customerToken]);

  const loginCustomer = useCallback(
    async (identifier: string, password: string) => {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identifier, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        return { ok: false, error: data.error || 'Sign in failed' };
      }
      setCustomerToken(data.token);
      setCustomer(data.user);
      if (Array.isArray(data.user?.wishlist)) {
        setWishlist((prev) => Array.from(new Set([...prev, ...data.user.wishlist])));
      }
      showToast(`Welcome back, ${data.user.name}`);
      return { ok: true };
    },
    [showToast]
  );

  const registerCustomer = useCallback(
    async (payload: { name: string; phone: string; email?: string; password: string }) => {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...payload, wishlist }),
      });
      const data = await res.json();
      if (!res.ok) {
        return { ok: false, error: data.error || 'Registration failed' };
      }
      setCustomerToken(data.token);
      setCustomer(data.user);
      showToast(`Account created for ${data.user.name}`);
      return { ok: true };
    },
    [wishlist, showToast]
  );

  const logoutCustomer = useCallback(() => {
    setCustomerToken(null);
    setCustomer(null);
    showToast('Signed out');
  }, [showToast]);

  const value: StoreContextValue = {
    loading,
    products,
    categories,
    banners,
    settings,
    refreshStorefront,
    currentPath,
    navigate,
    cart,
    cartCount,
    cartDrawerOpen,
    setCartDrawerOpen,
    addToCart,
    updateCartQty,
    removeFromCart,
    clearCart,
    wishlist,
    toggleWishlist,
    isWishlisted,
    customerToken,
    customer,
    loginCustomer,
    registerCustomer,
    logoutCustomer,
    refreshCustomerProfile,
    adminToken,
    setAdminToken,
    toastMessage,
    showToast,
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
