export type OrderStatus =
  | 'Pending'
  | 'Confirmed'
  | 'Packed'
  | 'Shipped'
  | 'Delivered'
  | 'Cancelled';

export interface ProductSpec {
  label: string;
  value: string;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  sku: string;
  categoryId: string;
  subcategory: string;
  shortDescription: string;
  fullDescription: string;
  mrp: number;
  sellingPrice: number;
  inStock: boolean;
  stockCount: number;
  images: string[];
  featured: boolean;
  bestSeller: boolean;
  newArrival: boolean;
  specialOffer: boolean;
  popularity: number;
  keywords: string[];
  specifications: ProductSpec[];
  createdAt: string;
  updatedAt: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
  subcategories: string[];
  image?: string;
}

export interface Banner {
  id: string;
  title: string;
  subtitle: string;
  ctaLabel: string;
  ctaTarget: string;
  image: string;
  active: boolean;
  placement: 'hero' | 'promo';
}

export interface StoreSettings {
  storeName: string;
  tagline: string;
  whatsappNumber: string;
  supportEmail: string;
  supportPhone: string;
  address: string;
  businessHours: string;
  freeShippingThreshold: number;
  standardShippingFee: number;
  announcementText: string;
  socialLinks: {
    whatsapp: string;
    instagram: string;
    facebook: string;
    twitter: string;
  };
}

export interface Address {
  id: string;
  label: string;
  fullName: string;
  phone: string;
  line1: string;
  city: string;
  state: string;
  pincode: string;
  isDefault: boolean;
}

export interface CustomerProfile {
  id: string;
  name: string;
  email: string;
  phone: string;
  addresses: Address[];
  wishlist: string[];
  createdAt: string;
}

export interface OrderItem {
  productId: string;
  name: string;
  slug: string;
  image: string;
  mrp: number;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
}

export interface Order {
  id: string;
  orderNumber: string;
  userId: string | null;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  shippingAddress: string;
  city: string;
  state: string;
  pincode: string;
  notes: string;
  orderChannel: 'Web Checkout' | 'WhatsApp Enquiry';
  items: OrderItem[];
  mrpTotal: number;
  subtotal: number;
  shippingFee: number;
  totalAmount: number;
  status: OrderStatus;
  createdAt: string;
  updatedAt: string;
}

export interface Enquiry {
  id: string;
  name: string;
  phone: string;
  email: string;
  subject: string;
  message: string;
  resolved: boolean;
  createdAt: string;
}

export interface CartItem {
  productId: string;
  quantity: number;
}

export interface StorefrontPayload {
  products: Product[];
  categories: Category[];
  banners: Banner[];
  settings: StoreSettings;
}
