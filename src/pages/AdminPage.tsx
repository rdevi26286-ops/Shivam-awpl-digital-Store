import {
  Check,
  Edit3,
  Image as ImageIcon,
  Layers,
  Lock,
  LogOut,
  MessageSquare,
  Package,
  Plus,
  Settings as SettingsIcon,
  ShoppingCart,
  Trash2,
  Upload,
} from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { ProductImage } from '../components/ProductImage.tsx';
import { useStore } from '../context/StoreContext.tsx';
import type {
  Banner,
  Category,
  Enquiry,
  Order,
  OrderStatus,
  Product,
  StoreSettings,
} from '../types.ts';
import { formatINR } from '../utils/format.ts';

type AdminTab = 'overview' | 'products' | 'categories' | 'banners' | 'orders' | 'settings';

export function AdminPage() {
  const {
    products,
    categories,
    banners,
    settings,
    adminToken,
    setAdminToken,
    refreshStorefront,
    showToast,
  } = useStore();

  const [needsSetup, setNeedsSetup] = useState(false);
  const [envConfigured, setEnvConfigured] = useState(false);
  const [statusLoading, setStatusLoading] = useState(true);
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);

  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [orders, setOrders] = useState<Order[]>([]);
  const [enquiries, setEnquiries] = useState<Enquiry[]>([]);
  const [customerCount, setCustomerCount] = useState(0);

  // Product Form State
  const [editingProductId, setEditingProductId] = useState<string | null>(null);
  const [prodFormOpen, setProdFormOpen] = useState(false);
  const [pName, setPName] = useState('');
  const [pSku, setPSku] = useState('');
  const [pCatId, setPCatId] = useState('');
  const [pSubcat, setPSubcat] = useState('');
  const [pShortDesc, setPShortDesc] = useState('');
  const [pFullDesc, setPFullDesc] = useState('');
  const [pMrp, setPMrp] = useState('999');
  const [pPrice, setPPrice] = useState('749');
  const [pStockCount, setPStockCount] = useState('25');
  const [pInStock, setPInStock] = useState(true);
  const [pFeatured, setPFeatured] = useState(false);
  const [pBestSeller, setPBestSeller] = useState(false);
  const [pNewArrival, setPNewArrival] = useState(false);
  const [pSpecialOffer, setPSpecialOffer] = useState(false);
  const [pImages, setPImages] = useState<string[]>([]);
  const [pImageUrlInput, setPImageUrlInput] = useState('');
  const [pKeywords, setPKeywords] = useState('');
  const [pSpecsText, setPSpecsText] = useState('');
  const [uploadingImg, setUploadingImg] = useState(false);

  // Category Form State
  const [editingCatId, setEditingCatId] = useState<string | null>(null);
  const [cName, setCName] = useState('');
  const [cDesc, setCDesc] = useState('');
  const [cSubs, setCSubs] = useState('');
  const [cImg, setCImg] = useState('');

  // Banner Form State
  const [editingBannerId, setEditingBannerId] = useState<string | null>(null);
  const [bTitle, setBTitle] = useState('');
  const [bSubtitle, setBSubtitle] = useState('');
  const [bCtaLabel, setBCtaLabel] = useState('Explore Catalogue');
  const [bCtaTarget, setBCtaTarget] = useState('/shop');
  const [bImage, setBImage] = useState('/src/assets/images/hero_awpl_store_1796138654267.jpg');
  const [bPlacement, setBPlacement] = useState<'hero' | 'promo'>('hero');
  const [bActive, setBActive] = useState(true);

  // Settings Form State
  const [sForm, setSForm] = useState<StoreSettings>(settings);
  const [curAdminPass, setCurAdminPass] = useState('');
  const [newAdminPass, setNewAdminPass] = useState('');
  const [passChangeMsg, setPassChangeMsg] = useState<string | null>(null);

  useEffect(() => {
    setSForm(settings);
  }, [settings]);

  useEffect(() => {
    fetch('/api/admin/status')
      .then((res) => res.json())
      .then((data) => {
        setNeedsSetup(Boolean(data.needsSetup));
        setEnvConfigured(Boolean(data.envConfigured));
      })
      .finally(() => setStatusLoading(false));
  }, []);

  const fetchOverview = useCallback(async () => {
    if (!adminToken) return;
    const res = await fetch('/api/admin/overview', {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    if (res.status === 401 || res.status === 403) {
      setAdminToken(null);
      return;
    }
    if (res.ok) {
      const data = await res.json();
      setOrders(data.orders || []);
      setEnquiries(data.enquiries || []);
      setCustomerCount(data.customerCount || 0);
    }
  }, [adminToken, setAdminToken]);

  useEffect(() => {
    fetchOverview();
  }, [fetchOverview]);

  const handleAdminAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);

    if (needsSetup) {
      if (password.length < 8) {
        setAuthError('Password must be at least 8 characters.');
        return;
      }
      if (password !== confirmPassword) {
        setAuthError('Passwords do not match.');
        return;
      }
      const res = await fetch('/api/admin/claim', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAuthError(data.error || 'Setup failed');
        return;
      }
      setAdminToken(data.token);
      setNeedsSetup(false);
      setPassword('');
      setConfirmPassword('');
      showToast('Admin password configured & signed in');
    } else {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAuthError(data.error || 'Invalid credentials');
        return;
      }
      setAdminToken(data.token);
      setPassword('');
      showToast('Signed in to Admin Dashboard');
    }
  };

  const resetProductForm = () => {
    setEditingProductId(null);
    setPName('');
    setPSku('');
    setPCatId(categories[0]?.id || '');
    setPSubcat('');
    setPShortDesc('');
    setPFullDesc('');
    setPMrp('999');
    setPPrice('749');
    setPStockCount('25');
    setPInStock(true);
    setPFeatured(false);
    setPBestSeller(false);
    setPNewArrival(false);
    setPSpecialOffer(false);
    setPImages([]);
    setPImageUrlInput('');
    setPKeywords('');
    setPSpecsText('');
  };

  const startEditProduct = (p: Product) => {
    setEditingProductId(p.id);
    setPName(p.name);
    setPSku(p.sku);
    setPCatId(p.categoryId);
    setPSubcat(p.subcategory);
    setPShortDesc(p.shortDescription);
    setPFullDesc(p.fullDescription);
    setPMrp(String(p.mrp));
    setPPrice(String(p.sellingPrice));
    setPStockCount(String(p.stockCount));
    setPInStock(p.inStock);
    setPFeatured(p.featured);
    setPBestSeller(p.bestSeller);
    setPNewArrival(p.newArrival);
    setPSpecialOffer(p.specialOffer);
    setPImages(p.images);
    setPKeywords(p.keywords.join(', '));
    setPSpecsText(p.specifications.map((s) => `${s.label}: ${s.value}`).join('\n'));
    setProdFormOpen(true);
  };

  const handleImageFileUpload = async (
    file: File,
    onUrl: (url: string) => void
  ) => {
    if (!adminToken) return;
    if (file.size > 2 * 1024 * 1024) {
      showToast('Image must be 2 MB or smaller');
      return;
    }
    setUploadingImg(true);
    try {
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result));
        reader.onerror = () => reject(new Error('Read failed'));
        reader.readAsDataURL(file);
      });
      const res = await fetch('/api/admin/upload', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({ dataUrl }),
      });
      const data = await res.json();
      if (res.ok && data.url) {
        onUrl(data.url);
        showToast('Image uploaded');
      } else {
        showToast(data.error || 'Upload failed');
      }
    } finally {
      setUploadingImg(false);
    }
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminToken) return;

    const specs = pSpecsText
      .split('\n')
      .map((line) => {
        const idx = line.indexOf(':');
        if (idx === -1) return null;
        return {
          label: line.slice(0, idx).trim(),
          value: line.slice(idx + 1).trim(),
        };
      })
      .filter((s): s is { label: string; value: string } => Boolean(s && s.label && s.value));

    const payload = {
      name: pName,
      sku: pSku,
      categoryId: pCatId || categories[0]?.id,
      subcategory: pSubcat,
      shortDescription: pShortDesc,
      fullDescription: pFullDesc,
      mrp: Number(pMrp),
      sellingPrice: Number(pPrice),
      stockCount: Number(pStockCount),
      inStock: pInStock,
      featured: pFeatured,
      bestSeller: pBestSeller,
      newArrival: pNewArrival,
      specialOffer: pSpecialOffer,
      images: pImages,
      keywords: pKeywords
        .split(',')
        .map((k) => k.trim())
        .filter(Boolean),
      specifications: specs,
    };

    const url = editingProductId
      ? `/api/admin/products/${editingProductId}`
      : '/api/admin/products';
    const res = await fetch(url, {
      method: editingProductId ? 'PUT' : 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify(payload),
    });

    if (res.ok) {
      await refreshStorefront();
      setProdFormOpen(false);
      resetProductForm();
      showToast(editingProductId ? 'Product updated' : 'Product added');
    } else {
      const err = await res.json();
      showToast(err.error || 'Could not save product');
    }
  };

  const handleDeleteProduct = async (id: string) => {
    if (!adminToken) return;
    const res = await fetch(`/api/admin/products/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    if (res.ok) {
      await refreshStorefront();
      showToast('Product deleted');
    }
  };

  const handleToggleProductStock = async (p: Product) => {
    if (!adminToken) return;
    const res = await fetch(`/api/admin/products/${p.id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({ inStock: !p.inStock }),
    });
    if (res.ok) {
      await refreshStorefront();
      showToast(`${p.name} marked ${!p.inStock ? 'In Stock' : 'Out of Stock'}`);
    }
  };

  const handleSaveCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminToken) return;
    const payload = {
      name: cName,
      description: cDesc,
      subcategories: cSubs
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      image: cImg || undefined,
    };
    const url = editingCatId ? `/api/admin/categories/${editingCatId}` : '/api/admin/categories';
    const res = await fetch(url, {
      method: editingCatId ? 'PUT' : 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      await refreshStorefront();
      setEditingCatId(null);
      setCName('');
      setCDesc('');
      setCSubs('');
      setCImg('');
      showToast('Category saved');
    }
  };

  const handleDeleteCategory = async (id: string) => {
    if (!adminToken) return;
    const res = await fetch(`/api/admin/categories/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    if (res.ok) {
      await refreshStorefront();
      showToast('Category deleted');
    }
  };

  const handleSaveBanner = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminToken) return;
    const payload = {
      title: bTitle,
      subtitle: bSubtitle,
      ctaLabel: bCtaLabel,
      ctaTarget: bCtaTarget,
      image: bImage,
      placement: bPlacement,
      active: bActive,
    };
    const url = editingBannerId ? `/api/admin/banners/${editingBannerId}` : '/api/admin/banners';
    const res = await fetch(url, {
      method: editingBannerId ? 'PUT' : 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      await refreshStorefront();
      setEditingBannerId(null);
      setBTitle('');
      setBSubtitle('');
      showToast('Banner saved');
    }
  };

  const handleDeleteBanner = async (id: string) => {
    if (!adminToken) return;
    const res = await fetch(`/api/admin/banners/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    if (res.ok) {
      await refreshStorefront();
      showToast('Banner removed');
    }
  };

  const handleOrderStatus = async (orderId: string, status: OrderStatus) => {
    if (!adminToken) return;
    const res = await fetch(`/api/admin/orders/${orderId}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      await fetchOverview();
      showToast(`Order marked ${status}`);
    }
  };

  const handleResolveEnquiry = async (enquiryId: string, resolved: boolean) => {
    if (!adminToken) return;
    const res = await fetch(`/api/admin/enquiries/${enquiryId}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({ resolved }),
    });
    if (res.ok) {
      await fetchOverview();
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminToken) return;
    const res = await fetch('/api/admin/settings', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify(sForm),
    });
    if (res.ok) {
      await refreshStorefront();
      showToast('Store settings updated');
    }
  };

  const handleChangeAdminPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminToken) return;
    setPassChangeMsg(null);
    const res = await fetch('/api/admin/change-password', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        currentPassword: curAdminPass,
        newPassword: newAdminPass,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setPassChangeMsg(data.error || 'Could not update password');
      return;
    }
    setCurAdminPass('');
    setNewAdminPass('');
    setPassChangeMsg('Admin password updated successfully.');
    showToast('Admin password updated');
  };

  if (statusLoading) {
    return (
      <main className="max-w-md mx-auto px-4 py-20 text-center text-sm text-[#57534E]">
        Checking store administration status...
      </main>
    );
  }

  if (!adminToken) {
    return (
      <main className="max-w-md mx-auto px-4 py-14">
        <div className="bg-white border border-[#E5E2DC] rounded-2xl p-6 sm:p-8">
          <div className="w-11 h-11 rounded-xl bg-[#0F5132]/10 text-[#0F5132] flex items-center justify-center mb-4">
            <Lock className="w-5 h-5" />
          </div>
          <h1 className="font-display text-2xl font-semibold text-[#1C1917]">
            {needsSetup ? 'Set Up Store Admin Password' : 'Admin Dashboard Sign In'}
          </h1>
          <p className="text-sm text-[#57534E] mt-1.5 leading-relaxed">
            {needsSetup
              ? 'Create your private administrator password (at least 8 characters). This is stored securely hashed on the server.'
              : envConfigured
              ? 'Enter your configured server ADMIN_PASSCODE to manage products, categories, banners, and orders.'
              : 'Enter your administrator password to access store management.'}
          </p>

          {authError && (
            <div className="mt-4 p-3 rounded-lg bg-[#FEF2F2] border border-[#FECACA] text-xs text-[#B91C1C]">
              {authError}
            </div>
          )}

          <form onSubmit={handleAdminAuth} className="mt-5 space-y-3.5">
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={needsSetup ? 'Choose Admin Password (8+ chars)' : 'Admin Password'}
              className="w-full h-11 px-3.5 rounded-lg border border-[#D6D3CD] text-sm focus:outline-none focus:border-[#0F5132]"
            />
            {needsSetup && (
              <input
                type="password"
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Confirm Admin Password"
                className="w-full h-11 px-3.5 rounded-lg border border-[#D6D3CD] text-sm focus:outline-none focus:border-[#0F5132]"
              />
            )}
            <button
              type="submit"
              className="w-full min-h-[44px] rounded-lg bg-[#0F5132] text-white text-sm font-medium hover:bg-[#0B3D26]"
            >
              {needsSetup ? 'Save Password & Enter Dashboard' : 'Unlock Admin Dashboard'}
            </button>
          </form>
        </div>
      </main>
    );
  }

  const totalRevenue = orders
    .filter((o) => o.status !== 'Cancelled')
    .reduce((sum, o) => sum + o.totalAmount, 0);
  const pendingOrders = orders.filter((o) => o.status === 'Pending').length;

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#E5E2DC]">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#1C1917]">
            Store Admin Dashboard
          </h1>
          <p className="text-sm text-[#57534E] mt-0.5">
            Manage catalogue, pricing, categories, promotional banners, orders, and store content.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setAdminToken(null)}
          className="h-10 px-4 rounded-lg border border-[#D6D3CD] bg-white text-sm font-medium text-[#57534E] inline-flex items-center gap-2 hover:text-[#1C1917] self-start sm:self-auto"
        >
          <LogOut className="w-4 h-4" />
          <span>Lock Admin</span>
        </button>
      </div>

      {/* Mobile-friendly Tabs */}
      <div className="mt-6 flex items-center gap-2 overflow-x-auto pb-2">
        {(
          [
            { id: 'overview', label: 'Overview', icon: Layers },
            { id: 'products', label: `Products (${products.length})`, icon: Package },
            { id: 'categories', label: `Categories (${categories.length})`, icon: Layers },
            { id: 'banners', label: `Banners (${banners.length})`, icon: ImageIcon },
            { id: 'orders', label: `Orders & Enquiries (${orders.length})`, icon: ShoppingCart },
            { id: 'settings', label: 'Store & Social', icon: SettingsIcon },
          ] as const
        ).map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => setActiveTab(id)}
            className={`px-3.5 py-2.5 rounded-lg text-xs sm:text-sm font-medium inline-flex items-center gap-2 whitespace-nowrap shrink-0 ${
              activeTab === id
                ? 'bg-[#0F5132] text-white'
                : 'bg-white border border-[#E5E2DC] text-[#57534E] hover:text-[#1C1917]'
            }`}
          >
            <Icon className="w-4 h-4" />
            <span>{label}</span>
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <div className="mt-6">
        {activeTab === 'overview' && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 tabular-nums">
              <div className="bg-white border border-[#E5E2DC] rounded-xl p-5">
                <p className="text-xs text-[#57534E]">Active Products</p>
                <p className="text-2xl font-bold text-[#1C1917] mt-1">{products.length}</p>
              </div>
              <div className="bg-white border border-[#E5E2DC] rounded-xl p-5">
                <p className="text-xs text-[#57534E]">Total Orders</p>
                <p className="text-2xl font-bold text-[#1C1917] mt-1">{orders.length}</p>
              </div>
              <div className="bg-white border border-[#E5E2DC] rounded-xl p-5">
                <p className="text-xs text-[#57534E]">Pending Confirmation</p>
                <p className="text-2xl font-bold text-[#B45309] mt-1">{pendingOrders}</p>
              </div>
              <div className="bg-white border border-[#E5E2DC] rounded-xl p-5">
                <p className="text-xs text-[#57534E]">Order Value</p>
                <p className="text-2xl font-bold text-[#0F5132] mt-1">{formatINR(totalRevenue)}</p>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-white border border-[#E5E2DC] rounded-xl p-6">
                <h2 className="font-display text-lg font-semibold text-[#1C1917]">
                  Store Snapshot
                </h2>
                <dl className="mt-4 space-y-2.5 text-sm">
                  <div className="flex justify-between">
                    <dt className="text-[#57534E]">Registered Customers</dt>
                    <dd className="font-semibold tabular-nums">{customerCount}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-[#57534E]">Open Customer Enquiries</dt>
                    <dd className="font-semibold tabular-nums">
                      {enquiries.filter((e) => !e.resolved).length}
                    </dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-[#57534E]">Out of Stock Items</dt>
                    <dd className="font-semibold tabular-nums">
                      {products.filter((p) => !p.inStock).length}
                    </dd>
                  </div>
                </dl>
              </div>

              <div className="bg-white border border-[#E5E2DC] rounded-xl p-6">
                <h2 className="font-display text-lg font-semibold text-[#1C1917]">
                  Free Hosting & Deployment Readiness
                </h2>
                <p className="mt-2 text-sm text-[#57534E] leading-relaxed">
                  Your storefront includes an Express + Vite production build (`npm run build` and
                  `npm start`) and dynamic `/sitemap.xml` + `/robots.txt` for Google Search Console.
                  Free hosting tiers (such as Render free web service, Railway trial, or Cloud Run
                  free tier) work out of the box with a free subdomain. For long-term high-traffic
                  persistent disk storage or custom domain SSL, a modest paid volume/managed
                  database may be optional later.
                </p>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'products' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between gap-4">
              <h2 className="font-display text-xl font-semibold text-[#1C1917]">
                Catalogue Management
              </h2>
              <button
                type="button"
                onClick={() => {
                  resetProductForm();
                  setProdFormOpen(true);
                }}
                className="min-h-[42px] px-4 py-2 rounded-lg bg-[#0F5132] text-white text-sm font-medium inline-flex items-center gap-2 hover:bg-[#0B3D26]"
              >
                <Plus className="w-4 h-4" />
                <span>Add Product</span>
              </button>
            </div>

            {prodFormOpen && (
              <form
                onSubmit={handleSaveProduct}
                className="bg-white border border-[#E5E2DC] rounded-2xl p-6 space-y-4"
              >
                <div className="flex items-center justify-between pb-3 border-b border-[#E5E2DC]">
                  <h3 className="font-display text-lg font-semibold text-[#1C1917]">
                    {editingProductId ? 'Edit Product' : 'Add New Product'}
                  </h3>
                  <button
                    type="button"
                    onClick={() => {
                      setProdFormOpen(false);
                      resetProductForm();
                    }}
                    className="text-xs font-medium text-[#57534E] hover:text-[#1C1917]"
                  >
                    Cancel
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-[#57534E] mb-1">
                      Product Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={pName}
                      onChange={(e) => setPName(e.target.value)}
                      className="w-full h-10 px-3 rounded-lg border border-[#D6D3CD] text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#57534E] mb-1">SKU</label>
                    <input
                      type="text"
                      value={pSku}
                      onChange={(e) => setPSku(e.target.value)}
                      placeholder="AWPL-NEW-01"
                      className="w-full h-10 px-3 rounded-lg border border-[#D6D3CD] text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#57534E] mb-1">
                      Category
                    </label>
                    <select
                      value={pCatId}
                      onChange={(e) => setPCatId(e.target.value)}
                      className="w-full h-10 px-3 rounded-lg border border-[#D6D3CD] text-sm bg-white"
                    >
                      {categories.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#57534E] mb-1">
                      Subcategory
                    </label>
                    <input
                      type="text"
                      value={pSubcat}
                      onChange={(e) => setPSubcat(e.target.value)}
                      placeholder="e.g. Herbal Tonics"
                      className="w-full h-10 px-3 rounded-lg border border-[#D6D3CD] text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#57534E] mb-1">
                      Market MRP (₹) *
                    </label>
                    <input
                      type="number"
                      min={1}
                      required
                      value={pMrp}
                      onChange={(e) => setPMrp(e.target.value)}
                      className="w-full h-10 px-3 rounded-lg border border-[#D6D3CD] text-sm tabular-nums"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#57534E] mb-1">
                      Selling Price (₹) *
                    </label>
                    <input
                      type="number"
                      min={1}
                      required
                      value={pPrice}
                      onChange={(e) => setPPrice(e.target.value)}
                      className="w-full h-10 px-3 rounded-lg border border-[#D6D3CD] text-sm tabular-nums"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#57534E] mb-1">
                      Stock Quantity
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={pStockCount}
                      onChange={(e) => setPStockCount(e.target.value)}
                      className="w-full h-10 px-3 rounded-lg border border-[#D6D3CD] text-sm tabular-nums"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-medium text-[#57534E] mb-1">
                      Search Keywords (comma-separated)
                    </label>
                    <input
                      type="text"
                      value={pKeywords}
                      onChange={(e) => setPKeywords(e.target.value)}
                      placeholder="immunity, giloy, tulsi, wellness"
                      className="w-full h-10 px-3 rounded-lg border border-[#D6D3CD] text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#57534E] mb-1">
                    Short Description
                  </label>
                  <input
                    type="text"
                    value={pShortDesc}
                    onChange={(e) => setPShortDesc(e.target.value)}
                    className="w-full h-10 px-3 rounded-lg border border-[#D6D3CD] text-sm"
                  />
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-[#57534E] mb-1">
                      Full Product Description
                    </label>
                    <textarea
                      rows={4}
                      value={pFullDesc}
                      onChange={(e) => setPFullDesc(e.target.value)}
                      className="w-full p-3 rounded-lg border border-[#D6D3CD] text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#57534E] mb-1">
                      Specifications (one per line: Label: Value)
                    </label>
                    <textarea
                      rows={4}
                      value={pSpecsText}
                      onChange={(e) => setPSpecsText(e.target.value)}
                      placeholder={'Net Volume: 500 ml\nKey Herbs: Giloy, Ashwagandha'}
                      className="w-full p-3 rounded-lg border border-[#D6D3CD] text-sm font-mono"
                    />
                  </div>
                </div>

                {/* Product Images Upload + URL */}
                <div className="space-y-2">
                  <label className="block text-xs font-medium text-[#57534E]">
                    Product Images (Upload PNG/JPG/WebP or add Image URL)
                  </label>
                  <div className="flex flex-wrap items-center gap-2">
                    <label className="h-10 px-4 rounded-lg border border-[#D6D3CD] bg-[#FAF9F6] text-xs font-medium text-[#1C1917] inline-flex items-center gap-2 cursor-pointer hover:bg-[#F3F1EC]">
                      <Upload className="w-4 h-4" />
                      <span>{uploadingImg ? 'Uploading...' : 'Upload Image File'}</span>
                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/webp"
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            handleImageFileUpload(file, (url) => setPImages((prev) => [...prev, url]));
                          }
                        }}
                      />
                    </label>

                    <div className="flex items-center gap-2 flex-1 min-w-[220px]">
                      <input
                        type="text"
                        value={pImageUrlInput}
                        onChange={(e) => setPImageUrlInput(e.target.value)}
                        placeholder="https://... or /src/assets/images/..."
                        className="flex-1 h-10 px-3 rounded-lg border border-[#D6D3CD] text-xs"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          if (pImageUrlInput.trim()) {
                            setPImages((prev) => [...prev, pImageUrlInput.trim()]);
                            setPImageUrlInput('');
                          }
                        }}
                        className="h-10 px-3 rounded-lg bg-[#1C1917] text-white text-xs font-medium"
                      >
                        Add URL
                      </button>
                    </div>
                  </div>

                  {pImages.length > 0 && (
                    <div className="flex flex-wrap gap-3 pt-2">
                      {pImages.map((img, idx) => (
                        <div key={`${img}-${idx}`} className="relative w-20 h-20 rounded-lg border border-[#E5E2DC] overflow-hidden">
                          <ProductImage src={img} alt="Preview" className="w-full h-full object-cover" />
                          <button
                            type="button"
                            onClick={() =>
                              setPImages((prev) => prev.filter((_, i) => i !== idx))
                            }
                            aria-label="Remove image"
                            className="absolute top-1 right-1 w-5 h-5 rounded bg-black/70 text-white text-xs flex items-center justify-center"
                          >
                            ×
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Visibility & Status Flags */}
                <div className="flex flex-wrap gap-5 pt-2">
                  {[
                    { label: 'In Stock', checked: pInStock, set: setPInStock },
                    { label: 'Featured', checked: pFeatured, set: setPFeatured },
                    { label: 'Best Seller', checked: pBestSeller, set: setPBestSeller },
                    { label: 'New Arrival', checked: pNewArrival, set: setPNewArrival },
                    { label: 'Special Offer', checked: pSpecialOffer, set: setPSpecialOffer },
                  ].map((flag) => (
                    <label key={flag.label} className="inline-flex items-center gap-2 text-sm cursor-pointer">
                      <input
                        type="checkbox"
                        checked={flag.checked}
                        onChange={(e) => flag.set(e.target.checked)}
                        className="w-4 h-4 accent-[#0F5132]"
                      />
                      <span>{flag.label}</span>
                    </label>
                  ))}
                </div>

                <div className="pt-2">
                  <button
                    type="submit"
                    className="min-h-[44px] px-6 py-2.5 rounded-lg bg-[#0F5132] text-white text-sm font-medium hover:bg-[#0B3D26]"
                  >
                    {editingProductId ? 'Save Product Changes' : 'Create Product'}
                  </button>
                </div>
              </form>
            )}

            <div className="space-y-3">
              {products.map((p) => {
                const cat = categories.find((c) => c.id === p.categoryId);
                return (
                  <div
                    key={p.id}
                    className="bg-white border border-[#E5E2DC] rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <div className="w-16 h-14 rounded-lg bg-[#F3F1EC] overflow-hidden shrink-0">
                        <ProductImage src={p.images[0]} alt={p.name} className="w-full h-full object-cover" />
                      </div>
                      <div className="min-w-0">
                        <h3 className="text-sm font-semibold text-[#1C1917] truncate">{p.name}</h3>
                        <p className="text-xs text-[#57534E] tabular-nums">
                          {cat?.name || 'Uncategorized'} · MRP {formatINR(p.mrp)} · Selling{' '}
                          <strong>{formatINR(p.sellingPrice)}</strong>
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleToggleProductStock(p)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-medium border ${
                          p.inStock
                            ? 'border-[#0F5132]/30 bg-[#ECFDF5] text-[#0F5132]'
                            : 'border-[#B45309]/30 bg-[#FFFBEB] text-[#B45309]'
                        }`}
                      >
                        {p.inStock ? 'In Stock' : 'Out of Stock'}
                      </button>
                      <button
                        type="button"
                        onClick={() => startEditProduct(p)}
                        className="h-9 px-3 rounded-lg border border-[#D6D3CD] text-xs font-medium inline-flex items-center gap-1.5 hover:bg-[#F3F1EC]"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                        <span>Edit</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteProduct(p.id)}
                        aria-label={`Delete ${p.name}`}
                        className="h-9 px-3 rounded-lg border border-[#FECACA] text-[#B91C1C] text-xs font-medium inline-flex items-center gap-1 hover:bg-[#FEF2F2]"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {activeTab === 'categories' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <form
              onSubmit={handleSaveCategory}
              className="lg:col-span-5 bg-white border border-[#E5E2DC] rounded-xl p-5 space-y-3"
            >
              <h2 className="font-display text-lg font-semibold text-[#1C1917]">
                {editingCatId ? 'Edit Category' : 'Add Category'}
              </h2>
              <input
                type="text"
                required
                value={cName}
                onChange={(e) => setCName(e.target.value)}
                placeholder="Category Name *"
                className="w-full h-10 px-3 rounded-lg border border-[#D6D3CD] text-sm"
              />
              <textarea
                rows={2}
                value={cDesc}
                onChange={(e) => setCDesc(e.target.value)}
                placeholder="Short category description"
                className="w-full p-3 rounded-lg border border-[#D6D3CD] text-sm"
              />
              <input
                type="text"
                value={cSubs}
                onChange={(e) => setCSubs(e.target.value)}
                placeholder="Subcategories (comma-separated)"
                className="w-full h-10 px-3 rounded-lg border border-[#D6D3CD] text-sm"
              />
              <input
                type="text"
                value={cImg}
                onChange={(e) => setCImg(e.target.value)}
                placeholder="Thumbnail image URL (optional)"
                className="w-full h-10 px-3 rounded-lg border border-[#D6D3CD] text-sm"
              />
              <div className="flex gap-2">
                <button
                  type="submit"
                  className="flex-1 min-h-[42px] rounded-lg bg-[#0F5132] text-white text-sm font-medium"
                >
                  {editingCatId ? 'Update Category' : 'Create Category'}
                </button>
                {editingCatId && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingCatId(null);
                      setCName('');
                      setCDesc('');
                      setCSubs('');
                      setCImg('');
                    }}
                    className="px-4 rounded-lg border border-[#D6D3CD] text-sm"
                  >
                    Cancel
                  </button>
                )}
              </div>
            </form>

            <div className="lg:col-span-7 space-y-3">
              {categories.map((cat: Category) => (
                <div
                  key={cat.id}
                  className="bg-white border border-[#E5E2DC] rounded-xl p-4 flex items-start justify-between gap-4"
                >
                  <div>
                    <h3 className="text-sm font-semibold text-[#1C1917]">{cat.name}</h3>
                    <p className="text-xs text-[#57534E] mt-0.5">{cat.description}</p>
                    {cat.subcategories.length > 0 && (
                      <p className="text-xs text-[#0F5132] mt-1.5">
                        Subcategories: {cat.subcategories.join(' · ')}
                      </p>
                    )}
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingCatId(cat.id);
                        setCName(cat.name);
                        setCDesc(cat.description);
                        setCSubs(cat.subcategories.join(', '));
                        setCImg(cat.image || '');
                      }}
                      className="h-9 px-3 rounded-lg border border-[#D6D3CD] text-xs font-medium"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteCategory(cat.id)}
                      className="h-9 px-3 rounded-lg border border-[#FECACA] text-[#B91C1C] text-xs"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'banners' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <form
              onSubmit={handleSaveBanner}
              className="lg:col-span-5 bg-white border border-[#E5E2DC] rounded-xl p-5 space-y-3"
            >
              <h2 className="font-display text-lg font-semibold text-[#1C1917]">
                {editingBannerId ? 'Edit Banner' : 'Add Promotional Banner'}
              </h2>
              <input
                type="text"
                required
                value={bTitle}
                onChange={(e) => setBTitle(e.target.value)}
                placeholder="Banner Headline *"
                className="w-full h-10 px-3 rounded-lg border border-[#D6D3CD] text-sm"
              />
              <textarea
                rows={2}
                value={bSubtitle}
                onChange={(e) => setBSubtitle(e.target.value)}
                placeholder="Subtitle description"
                className="w-full p-3 rounded-lg border border-[#D6D3CD] text-sm"
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  value={bCtaLabel}
                  onChange={(e) => setBCtaLabel(e.target.value)}
                  placeholder="Button Label"
                  className="h-10 px-3 rounded-lg border border-[#D6D3CD] text-sm"
                />
                <input
                  type="text"
                  value={bCtaTarget}
                  onChange={(e) => setBCtaTarget(e.target.value)}
                  placeholder="Target Route (/shop)"
                  className="h-10 px-3 rounded-lg border border-[#D6D3CD] text-sm"
                />
              </div>
              <input
                type="text"
                value={bImage}
                onChange={(e) => setBImage(e.target.value)}
                placeholder="Banner Image URL"
                className="w-full h-10 px-3 rounded-lg border border-[#D6D3CD] text-sm"
              />
              <div className="flex items-center justify-between gap-4">
                <select
                  value={bPlacement}
                  onChange={(e) => setBPlacement(e.target.value as 'hero' | 'promo')}
                  className="h-10 px-3 rounded-lg border border-[#D6D3CD] text-sm bg-white"
                >
                  <option value="hero">Hero Placement</option>
                  <option value="promo">Promo Spotlight</option>
                </select>
                <label className="inline-flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={bActive}
                    onChange={(e) => setBActive(e.target.checked)}
                    className="w-4 h-4 accent-[#0F5132]"
                  />
                  <span>Active</span>
                </label>
              </div>
              <button
                type="submit"
                className="w-full min-h-[42px] rounded-lg bg-[#0F5132] text-white text-sm font-medium"
              >
                {editingBannerId ? 'Save Banner' : 'Create Banner'}
              </button>
            </form>

            <div className="lg:col-span-7 space-y-3">
              {banners.map((b: Banner) => (
                <div
                  key={b.id}
                  className="bg-white border border-[#E5E2DC] rounded-xl p-4 flex items-center justify-between gap-4"
                >
                  <div className="min-w-0">
                    <div className="text-xs text-[#0F5132] font-medium">
                      {b.placement.toUpperCase()} · {b.active ? 'Active' : 'Hidden'}
                    </div>
                    <h3 className="text-sm font-semibold text-[#1C1917] truncate">{b.title}</h3>
                    <p className="text-xs text-[#57534E] truncate">{b.subtitle}</p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingBannerId(b.id);
                        setBTitle(b.title);
                        setBSubtitle(b.subtitle);
                        setBCtaLabel(b.ctaLabel);
                        setBCtaTarget(b.ctaTarget);
                        setBImage(b.image);
                        setBPlacement(b.placement);
                        setBActive(b.active);
                      }}
                      className="h-9 px-3 rounded-lg border border-[#D6D3CD] text-xs font-medium"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteBanner(b.id)}
                      className="h-9 px-3 rounded-lg border border-[#FECACA] text-[#B91C1C] text-xs"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'orders' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-7 space-y-4">
              <h2 className="font-display text-xl font-semibold text-[#1C1917]">
                Customer Orders ({orders.length})
              </h2>
              {orders.length === 0 ? (
                <div className="bg-white border border-[#E5E2DC] rounded-xl p-8 text-sm text-[#57534E]">
                  No orders recorded yet.
                </div>
              ) : (
                orders.map((order) => (
                  <div
                    key={order.id}
                    className="bg-white border border-[#E5E2DC] rounded-xl p-5 space-y-3"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[#E5E2DC]">
                      <div>
                        <span className="font-mono text-sm font-bold text-[#1C1917]">
                          #{order.orderNumber}
                        </span>
                        <span className="mx-2 text-[#D6D3CD]">·</span>
                        <span className="text-xs text-[#57534E]">
                          {order.customerName} ({order.customerPhone})
                        </span>
                      </div>
                      <select
                        value={order.status}
                        onChange={(e) => handleOrderStatus(order.id, e.target.value as OrderStatus)}
                        className="h-9 px-2.5 rounded-lg border border-[#D6D3CD] text-xs font-medium bg-white"
                      >
                        {(
                          ['Pending', 'Confirmed', 'Packed', 'Shipped', 'Delivered', 'Cancelled'] as const
                        ).map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                    </div>
                    <p className="text-xs text-[#57534E]">
                      {[order.shippingAddress, order.city, order.state, order.pincode]
                        .filter(Boolean)
                        .join(', ')}
                    </p>
                    <div className="space-y-1 text-xs tabular-nums">
                      {order.items.map((item) => (
                        <div key={item.productId} className="flex justify-between">
                          <span>
                            {item.name} × {item.quantity}
                          </span>
                          <span>{formatINR(item.lineTotal)}</span>
                        </div>
                      ))}
                      <div className="pt-2 border-t border-[#E5E2DC] flex justify-between font-bold text-sm">
                        <span>Total</span>
                        <span>{formatINR(order.totalAmount)}</span>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            <div className="lg:col-span-5 space-y-4">
              <h2 className="font-display text-xl font-semibold text-[#1C1917] flex items-center gap-2">
                <MessageSquare className="w-5 h-5 text-[#0F5132]" />
                <span>Customer Enquiries ({enquiries.length})</span>
              </h2>
              {enquiries.length === 0 ? (
                <div className="bg-white border border-[#E5E2DC] rounded-xl p-8 text-sm text-[#57534E]">
                  No enquiries submitted yet.
                </div>
              ) : (
                enquiries.map((enq) => (
                  <div
                    key={enq.id}
                    className="bg-white border border-[#E5E2DC] rounded-xl p-4 space-y-2"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-sm font-semibold text-[#1C1917]">{enq.subject}</p>
                        <p className="text-xs text-[#57534E]">
                          {enq.name} · {enq.phone || enq.email}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleResolveEnquiry(enq.id, !enq.resolved)}
                        className={`px-2.5 py-1 rounded text-xs font-medium inline-flex items-center gap-1 ${
                          enq.resolved
                            ? 'bg-[#ECFDF5] text-[#0F5132]'
                            : 'bg-[#FFFBEB] text-[#B45309]'
                        }`}
                      >
                        <Check className="w-3 h-3" />
                        <span>{enq.resolved ? 'Resolved' : 'Mark Done'}</span>
                      </button>
                    </div>
                    <p className="text-xs text-[#1C1917] leading-relaxed">{enq.message}</p>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {activeTab === 'settings' && (
          <form
            onSubmit={handleSaveSettings}
            className="bg-white border border-[#E5E2DC] rounded-2xl p-6 max-w-3xl space-y-5"
          >
            <h2 className="font-display text-xl font-semibold text-[#1C1917]">
              Website Information, WhatsApp & Social Media
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-[#57534E] mb-1">Store Name</label>
                <input
                  type="text"
                  value={sForm.storeName}
                  onChange={(e) => setSForm({ ...sForm, storeName: e.target.value })}
                  className="w-full h-10 px-3 rounded-lg border border-[#D6D3CD] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#57534E] mb-1">
                  WhatsApp Number (with country code, e.g. 919876543210)
                </label>
                <input
                  type="text"
                  value={sForm.whatsappNumber}
                  onChange={(e) => setSForm({ ...sForm, whatsappNumber: e.target.value })}
                  className="w-full h-10 px-3 rounded-lg border border-[#D6D3CD] text-sm font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#57534E] mb-1">
                  Support Phone
                </label>
                <input
                  type="text"
                  value={sForm.supportPhone}
                  onChange={(e) => setSForm({ ...sForm, supportPhone: e.target.value })}
                  className="w-full h-10 px-3 rounded-lg border border-[#D6D3CD] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#57534E] mb-1">
                  Support Email
                </label>
                <input
                  type="email"
                  value={sForm.supportEmail}
                  onChange={(e) => setSForm({ ...sForm, supportEmail: e.target.value })}
                  className="w-full h-10 px-3 rounded-lg border border-[#D6D3CD] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#57534E] mb-1">
                  Free Shipping Threshold (₹)
                </label>
                <input
                  type="number"
                  value={sForm.freeShippingThreshold}
                  onChange={(e) =>
                    setSForm({ ...sForm, freeShippingThreshold: Number(e.target.value) })
                  }
                  className="w-full h-10 px-3 rounded-lg border border-[#D6D3CD] text-sm tabular-nums"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#57534E] mb-1">
                  Standard Shipping Fee (₹)
                </label>
                <input
                  type="number"
                  value={sForm.standardShippingFee}
                  onChange={(e) =>
                    setSForm({ ...sForm, standardShippingFee: Number(e.target.value) })
                  }
                  className="w-full h-10 px-3 rounded-lg border border-[#D6D3CD] text-sm tabular-nums"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#57534E] mb-1">Store Tagline</label>
              <input
                type="text"
                value={sForm.tagline}
                onChange={(e) => setSForm({ ...sForm, tagline: e.target.value })}
                className="w-full h-10 px-3 rounded-lg border border-[#D6D3CD] text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#57534E] mb-1">
                Top Announcement Bar Text
              </label>
              <input
                type="text"
                value={sForm.announcementText}
                onChange={(e) => setSForm({ ...sForm, announcementText: e.target.value })}
                className="w-full h-10 px-3 rounded-lg border border-[#D6D3CD] text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#57534E] mb-1">
                Store Address
              </label>
              <input
                type="text"
                value={sForm.address}
                onChange={(e) => setSForm({ ...sForm, address: e.target.value })}
                className="w-full h-10 px-3 rounded-lg border border-[#D6D3CD] text-sm"
              />
            </div>

            <div className="pt-2 border-t border-[#E5E2DC]">
              <h3 className="text-sm font-semibold text-[#1C1917] mb-3">
                Official Social Media Profile Links
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="url"
                  value={sForm.socialLinks.whatsapp}
                  onChange={(e) =>
                    setSForm({
                      ...sForm,
                      socialLinks: { ...sForm.socialLinks, whatsapp: e.target.value },
                    })
                  }
                  placeholder="WhatsApp URL (https://wa.me/...)"
                  className="h-10 px-3 rounded-lg border border-[#D6D3CD] text-sm"
                />
                <input
                  type="url"
                  value={sForm.socialLinks.instagram}
                  onChange={(e) =>
                    setSForm({
                      ...sForm,
                      socialLinks: { ...sForm.socialLinks, instagram: e.target.value },
                    })
                  }
                  placeholder="Instagram Profile URL"
                  className="h-10 px-3 rounded-lg border border-[#D6D3CD] text-sm"
                />
                <input
                  type="url"
                  value={sForm.socialLinks.facebook}
                  onChange={(e) =>
                    setSForm({
                      ...sForm,
                      socialLinks: { ...sForm.socialLinks, facebook: e.target.value },
                    })
                  }
                  placeholder="Facebook Page URL"
                  className="h-10 px-3 rounded-lg border border-[#D6D3CD] text-sm"
                />
                <input
                  type="url"
                  value={sForm.socialLinks.twitter}
                  onChange={(e) =>
                    setSForm({
                      ...sForm,
                      socialLinks: { ...sForm.socialLinks, twitter: e.target.value },
                    })
                  }
                  placeholder="Twitter / X Profile URL"
                  className="h-10 px-3 rounded-lg border border-[#D6D3CD] text-sm"
                />
              </div>
            </div>

            <button
              type="submit"
              className="min-h-[44px] px-6 py-2.5 rounded-lg bg-[#0F5132] text-white text-sm font-medium hover:bg-[#0B3D26]"
            >
              Save Store Settings
            </button>
          </form>
        )}

        {activeTab === 'settings' && !envConfigured && (
          <form
            onSubmit={handleChangeAdminPassword}
            className="mt-6 bg-white border border-[#E5E2DC] rounded-2xl p-6 max-w-3xl space-y-4"
          >
            <h2 className="font-display text-lg font-semibold text-[#1C1917]">
              Rotate Admin Password
            </h2>
            <p className="text-xs text-[#57534E]">
              Update your administrator password anytime (8–128 characters).
            </p>
            {passChangeMsg && (
              <p className="text-xs font-medium text-[#0F5132]">{passChangeMsg}</p>
            )}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="password"
                required
                value={curAdminPass}
                onChange={(e) => setCurAdminPass(e.target.value)}
                placeholder="Current Admin Password"
                className="h-10 px-3 rounded-lg border border-[#D6D3CD] text-sm"
              />
              <input
                type="password"
                required
                minLength={8}
                value={newAdminPass}
                onChange={(e) => setNewAdminPass(e.target.value)}
                placeholder="New Admin Password (8+ chars)"
                className="h-10 px-3 rounded-lg border border-[#D6D3CD] text-sm"
              />
            </div>
            <button
              type="submit"
              className="min-h-[42px] px-5 py-2 rounded-lg bg-[#1C1917] text-white text-sm font-medium hover:bg-[#0F5132]"
            >
              Update Admin Password
            </button>
          </form>
        )}
      </div>
    </main>
  );
}
