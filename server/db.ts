import fs from 'fs';
import path from 'path';
import type {
  Banner,
  Category,
  Enquiry,
  Order,
  Product,
  StoreSettings,
} from '../src/types.ts';

export interface StoredCustomer {
  id: string;
  name: string;
  email: string;
  phone: string;
  passwordHash: string;
  addresses: {
    id: string;
    label: string;
    fullName: string;
    phone: string;
    line1: string;
    city: string;
    state: string;
    pincode: string;
    isDefault: boolean;
  }[];
  wishlist: string[];
  createdAt: string;
}

export interface StoreDatabase {
  adminPassHash: string | null;
  settings: StoreSettings;
  categories: Category[];
  banners: Banner[];
  products: Product[];
  customers: StoredCustomer[];
  orders: Order[];
  enquiries: Enquiry[];
  orderSequence: number;
}

const DATA_DIR = path.resolve(process.cwd(), 'data');
export const UPLOADS_DIR = path.resolve(DATA_DIR, 'uploads');
const DB_FILE = path.resolve(DATA_DIR, 'store.json');

const SEED_NOW = '2026-12-01T08:00:00.000Z';

function createInitialData(): StoreDatabase {
  return {
    adminPassHash: null,
    orderSequence: 1041,
    settings: {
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
    },
    categories: [
      {
        id: 'cat-immunity',
        name: 'Immunity & Wellness',
        slug: 'immunity-wellness',
        description: 'Classical Ayurvedic tonics, herbal drops, and daily immunity formulations.',
        subcategories: ['Herbal Tonics', 'Tulsi & Giloy Drops', 'Daily Rasayana'],
        image: '/src/assets/images/prod_immunity_elixir_1796138654611.jpg',
      },
      {
        id: 'cat-joint-pain',
        name: 'Joint & Muscle Care',
        slug: 'joint-muscle-care',
        description: 'Warming balms, therapeutic oils, and mobility support blends.',
        subcategories: ['Relief Balms', 'Ortho Oils', 'Bone Vitality'],
        image: '/src/assets/images/prod_joint_care_balm_1796138654393.jpg',
      },
      {
        id: 'cat-hair-care',
        name: 'Hair & Scalp Care',
        slug: 'hair-scalp-care',
        description: 'Cold-pressed botanical hair oils, herbal cleansers, and root nourishment.',
        subcategories: ['Botanical Oils', 'Herbal Shampoos', 'Scalp Serums'],
        image: '/src/assets/images/prod_hair_vitality_oil_1796138656256.jpg',
      },
      {
        id: 'cat-skin-care',
        name: 'Skincare & Radiance',
        slug: 'skincare-radiance',
        description: 'Saffron, aloe vera, and pure botanical creams for healthy, nourished skin.',
        subcategories: ['Day Creams', 'Herbal Cleansers', 'Lip & Body Care'],
        image: '/src/assets/images/prod_skincare_glow_cream_1796138657030.jpg',
      },
      {
        id: 'cat-daily-care',
        name: 'Daily Personal Care',
        slug: 'daily-personal-care',
        description: 'Herbal oral hygiene, digestive churna, and gentle home essentials.',
        subcategories: ['Oral Care', 'Digestive Care', 'Herbal Teas'],
        image: '/src/assets/images/prod_tulsi_wellness_drops_1796138655162.jpg',
      },
    ],
    banners: [
      {
        id: 'banner-hero-1',
        title: 'Pure Ayurvedic Care for Modern Homes',
        subtitle:
          'Curated AWPL wellness elixirs, joint care remedies, and botanical personal care delivered across India with instant WhatsApp checkout.',
        ctaLabel: 'Explore Catalogue',
        ctaTarget: '/shop',
        image: '/src/assets/images/hero_awpl_store_1796138654267.jpg',
        active: true,
        placement: 'hero',
      },
      {
        id: 'banner-promo-1',
        title: 'Seasonal Immunity & Family Wellness Combos',
        subtitle: 'Save up to 28% on curated Giloy, Tulsi, and Ashwagandha daily essentials.',
        ctaLabel: 'View Special Offers',
        ctaTarget: '/shop?filter=offers',
        image: '/src/assets/images/prod_immunity_elixir_1796138654611.jpg',
        active: true,
        placement: 'promo',
      },
    ],
    products: [
      {
        id: 'prod-1',
        slug: 'awpl-immunodoc-herbal-immunity-tonic',
        name: 'ImmunoDoc Herbal Immunity Tonic (500 ml)',
        sku: 'AWPL-IMM-500',
        categoryId: 'cat-immunity',
        subcategory: 'Herbal Tonics',
        shortDescription:
          'Potent Giloy, Ashwagandha, and Tulsi liquid extract formulated for daily seasonal resilience.',
        fullDescription:
          'ImmunoDoc Herbal Immunity Tonic brings together standardized extracts of Giloy, Ashwagandha, Amla, and five sacred Tulsi varieties. Designed for busy households seeking steady year-round immunity, digestive balance, and natural energy without synthetic preservatives.',
        mrp: 1599,
        sellingPrice: 1249,
        inStock: true,
        stockCount: 42,
        images: [
          '/src/assets/images/prod_immunity_elixir_1796138654611.jpg',
          '/src/assets/images/prod_tulsi_wellness_drops_1796138655162.jpg',
        ],
        featured: true,
        bestSeller: true,
        newArrival: false,
        specialOffer: true,
        popularity: 98,
        keywords: ['immunity', 'giloy', 'ashwagandha', 'tonic', 'awpl', 'immunodoc'],
        specifications: [
          { label: 'Net Volume', value: '500 ml Amber Glass Bottle' },
          { label: 'Key Herbs', value: 'Giloy, Ashwagandha, Amla, Panch Tulsi' },
          { label: 'Suggested Use', value: '15–20 ml twice daily with lukewarm water' },
          { label: 'Shelf Life', value: '24 Months from manufacture' },
        ],
        createdAt: SEED_NOW,
        updatedAt: SEED_NOW,
      },
      {
        id: 'prod-2',
        slug: 'awpl-orthodoc-joint-care-relief-balm',
        name: 'OrthoDoc Herbal Joint Care Relief Balm (113 g)',
        sku: 'AWPL-ORT-113',
        categoryId: 'cat-joint-pain',
        subcategory: 'Relief Balms',
        shortDescription:
          'Fast-absorbing turmeric, dry ginger, and eucalyptus balm for stiff joints and sore muscles.',
        fullDescription:
          'Crafted with warming Ayurvedic botanicals including Shunthi (dry ginger), Haldi extract, Gandhapura oil, and Eucalyptus, OrthoDoc Joint Care Relief Balm targets knee stiffness, lower-back fatigue, and post-activity muscle tension with a clean, non-greasy finish.',
        mrp: 849,
        sellingPrice: 649,
        inStock: true,
        stockCount: 35,
        images: [
          '/src/assets/images/prod_joint_care_balm_1796138654393.jpg',
          '/src/assets/images/hero_awpl_store_1796138654267.jpg',
        ],
        featured: true,
        bestSeller: true,
        newArrival: false,
        specialOffer: false,
        popularity: 95,
        keywords: ['joint care', 'pain relief', 'balm', 'orthodoc', 'turmeric', 'ginger'],
        specifications: [
          { label: 'Net Weight', value: '113 g Ceramic Jar' },
          { label: 'Active Botanicals', value: 'Turmeric, Dry Ginger, Eucalyptus, Wintergreen' },
          { label: 'Application', value: 'Gently massage onto affected area 2–3 times daily' },
          { label: 'Texture', value: 'Warming, non-staining herbal balm' },
        ],
        createdAt: SEED_NOW,
        updatedAt: SEED_NOW,
      },
      {
        id: 'prod-3',
        slug: 'awpl-hairdoc-botanical-vitality-oil',
        name: 'HairDoc Botanical Hair Vitality Oil (100 ml)',
        sku: 'AWPL-HAI-100',
        categoryId: 'cat-hair-care',
        subcategory: 'Botanical Oils',
        shortDescription:
          'Cold-pressed Bhringraj, Brahmi, and Amla oil blend for root strength and natural shine.',
        fullDescription:
          'HairDoc Botanical Vitality Oil nourishes hair follicles from root to tip using slow-infused Bhringraj, Brahmi, Hibiscus, and cold-pressed Sesame oil. Helps reduce breakage, calm dry scalp, and support thicker, healthier-looking hair across all hair types.',
        mrp: 720,
        sellingPrice: 540,
        inStock: true,
        stockCount: 50,
        images: [
          '/src/assets/images/prod_hair_vitality_oil_1796138656256.jpg',
          '/src/assets/images/hero_awpl_store_1796138654267.jpg',
        ],
        featured: true,
        bestSeller: true,
        newArrival: false,
        specialOffer: true,
        popularity: 92,
        keywords: ['hair oil', 'bhringraj', 'brahmi', 'hairdoc', 'scalp', 'vitality'],
        specifications: [
          { label: 'Net Volume', value: '100 ml Emerald Glass Dropper' },
          { label: 'Key Ingredients', value: 'Bhringraj, Brahmi, Amla, Cold-Pressed Sesame' },
          { label: 'Mineral Oil Free', value: 'Yes — 100% Paraben & Silicone Free' },
          { label: 'Usage', value: 'Massage into scalp overnight or 2 hours pre-wash' },
        ],
        createdAt: SEED_NOW,
        updatedAt: SEED_NOW,
      },
      {
        id: 'prod-4',
        slug: 'awpl-panch-tulsi-wellness-drops',
        name: 'Panch Tulsi Concentrated Wellness Drops (30 ml)',
        sku: 'AWPL-TUL-030',
        categoryId: 'cat-immunity',
        subcategory: 'Tulsi & Giloy Drops',
        shortDescription:
          'Five-extract liquid Tulsi tincture for respiratory comfort, throat care, and daily hydration.',
        fullDescription:
          'Prepared through steam-distilled hydro-extraction of Rama, Shyama, Vishnu, Barbari, and Nimbu Tulsi leaves, Panch Tulsi Wellness Drops mix effortlessly into warm water, herbal tea, or honey for daily respiratory and digestive wellbeing.',
        mrp: 399,
        sellingPrice: 289,
        inStock: true,
        stockCount: 80,
        images: [
          '/src/assets/images/prod_tulsi_wellness_drops_1796138655162.jpg',
          '/src/assets/images/prod_immunity_elixir_1796138654611.jpg',
        ],
        featured: true,
        bestSeller: true,
        newArrival: true,
        specialOffer: true,
        popularity: 94,
        keywords: ['tulsi', 'drops', 'panch tulsi', 'respiratory', 'immunity', 'awpl'],
        specifications: [
          { label: 'Net Volume', value: '30 ml Frosted Glass Dropper' },
          { label: 'Extracts', value: '5 Sacred Tulsi Species' },
          { label: 'Dosage', value: '2–3 drops in 200 ml warm water or tea' },
          { label: 'Alcohol Free', value: 'Yes — Pure Aqueous Botanical Extract' },
        ],
        createdAt: SEED_NOW,
        updatedAt: SEED_NOW,
      },
      {
        id: 'prod-5',
        slug: 'awpl-kumkumadi-saffron-aloe-radiance-cream',
        name: 'Saffron & Aloe Radiance Facial Cream (50 ml)',
        sku: 'AWPL-SKN-050',
        categoryId: 'cat-skin-care',
        subcategory: 'Day Creams',
        shortDescription:
          'Velvety saffron, aloe vera, and sandalwood daily moisturizer for even-toned hydration.',
        fullDescription:
          'Formulated with Kashmiri Saffron strands, cold-stabilized Aloe Vera gel, and White Sandalwood extract, this breathable day cream locks in moisture without clogging pores while supporting natural skin luminosity under Indian weather conditions.',
        mrp: 995,
        sellingPrice: 749,
        inStock: true,
        stockCount: 28,
        images: [
          '/src/assets/images/prod_skincare_glow_cream_1796138657030.jpg',
          '/src/assets/images/hero_awpl_store_1796138654267.jpg',
        ],
        featured: true,
        bestSeller: false,
        newArrival: true,
        specialOffer: false,
        popularity: 89,
        keywords: ['cream', 'saffron', 'aloe', 'skincare', 'radiance', 'moisturizer'],
        specifications: [
          { label: 'Net Volume', value: '50 ml Matte Ceramic Jar' },
          { label: 'Hero Actives', value: 'Kashmiri Saffron, Aloe Vera, Sandalwood' },
          { label: 'Skin Type', value: 'Normal, Dry, and Combination Skin' },
          { label: 'Dermatology Note', value: 'Zero artificial bleaching agents' },
        ],
        createdAt: SEED_NOW,
        updatedAt: SEED_NOW,
      },
      {
        id: 'prod-6',
        slug: 'awpl-triphala-digestive-balance-elixir',
        name: 'Triphala Digestive Balance Rasayana (500 ml)',
        sku: 'AWPL-DIG-500',
        categoryId: 'cat-daily-care',
        subcategory: 'Digestive Care',
        shortDescription:
          'Traditional Amalaki, Bibhitaki, and Haritaki gentle overnight digestive support juice.',
        fullDescription:
          'A balanced classical blend of wild-harvested Amalaki, Bibhitaki, and Haritaki fruits crafted to promote smooth digestion, gentle morning regularity, and gut comfort without harsh laxatives.',
        mrp: 680,
        sellingPrice: 515,
        inStock: true,
        stockCount: 44,
        images: ['/src/assets/images/prod_immunity_elixir_1796138654611.jpg'],
        featured: false,
        bestSeller: false,
        newArrival: true,
        specialOffer: false,
        popularity: 84,
        keywords: ['triphala', 'digestion', 'gut health', 'rasayana', 'ayurvedic'],
        specifications: [
          { label: 'Net Volume', value: '500 ml' },
          { label: 'Composition', value: 'Equal ratio Amalaki, Bibhitaki, Haritaki' },
          { label: 'Dosage', value: '20 ml at bedtime with lukewarm water' },
        ],
        createdAt: SEED_NOW,
        updatedAt: SEED_NOW,
      },
      {
        id: 'prod-7',
        slug: 'awpl-mahanarayana-ortho-massage-oil',
        name: 'Mahanarayana Ortho Massage Oil (200 ml)',
        sku: 'AWPL-ORT-200',
        categoryId: 'cat-joint-pain',
        subcategory: 'Ortho Oils',
        shortDescription:
          'Deep-penetrating sesame and Ashwagandha therapeutic massage oil for active recovery.',
        fullDescription:
          'Slow-cooked in small batches following classical taila-paka vidhi with Ashwagandha, Bala, Rasna, and Shatavari in cold-pressed sesame oil to soothe tired calves, shoulders, and knees.',
        mrp: 920,
        sellingPrice: 699,
        inStock: true,
        stockCount: 22,
        images: ['/src/assets/images/prod_hair_vitality_oil_1796138656256.jpg'],
        featured: false,
        bestSeller: true,
        newArrival: false,
        specialOffer: true,
        popularity: 87,
        keywords: ['massage oil', 'ortho', 'joint pain', 'mahanarayana', 'ashwagandha'],
        specifications: [
          { label: 'Net Volume', value: '200 ml' },
          { label: 'Base Oil', value: 'Pure Cold-Pressed Sesame Oil' },
          { label: 'Best For', value: 'Warm evening joint and back massage' },
        ],
        createdAt: SEED_NOW,
        updatedAt: SEED_NOW,
      },
      {
        id: 'prod-8',
        slug: 'awpl-neem-clove-herbal-dental-paste',
        name: 'Neem & Clove Herbal Oral Care Paste (150 g)',
        sku: 'AWPL-ORL-150',
        categoryId: 'cat-daily-care',
        subcategory: 'Oral Care',
        shortDescription:
          'Fluoride-free herbal dental formula with Babool, Clove bud oil, and Neem bark.',
        fullDescription:
          'Gentle daily oral hygiene powered by astringent Babool bark, purifying Neem leaf, soothing Clove oil, and crisp Pudina menthol for lasting fresh breath and gum strength.',
        mrp: 240,
        sellingPrice: 185,
        inStock: true,
        stockCount: 95,
        images: ['/src/assets/images/prod_joint_care_balm_1796138654393.jpg'],
        featured: false,
        bestSeller: true,
        newArrival: false,
        specialOffer: false,
        popularity: 91,
        keywords: ['toothpaste', 'dental', 'neem', 'clove', 'oral care', 'fluoride free'],
        specifications: [
          { label: 'Net Weight', value: '150 g' },
          { label: 'Fluoride & SLS Free', value: 'Yes' },
          { label: 'Flavor Profile', value: 'Crisp Clove & Peppermint' },
        ],
        createdAt: SEED_NOW,
        updatedAt: SEED_NOW,
      },
      {
        id: 'prod-9',
        slug: 'awpl-brahmi-scalp-nourishing-serum',
        name: 'Brahmi & Rosemary Scalp Serum (50 ml)',
        sku: 'AWPL-HAI-050',
        categoryId: 'cat-hair-care',
        subcategory: 'Scalp Serums',
        shortDescription:
          'Lightweight leave-in water-based botanical scalp tonic for daily follicle density.',
        fullDescription:
          'Non-sticky morning scalp serum combining Brahmi, Rosemary leaf extract, and Redensyl-friendly botanical peptides for clean daily nourishment without oil residue.',
        mrp: 890,
        sellingPrice: 675,
        inStock: true,
        stockCount: 19,
        images: ['/src/assets/images/prod_tulsi_wellness_drops_1796138655162.jpg'],
        featured: true,
        bestSeller: false,
        newArrival: true,
        specialOffer: false,
        popularity: 82,
        keywords: ['scalp serum', 'brahmi', 'rosemary', 'hair density', 'leave in'],
        specifications: [
          { label: 'Net Volume', value: '50 ml Dropper Bottle' },
          { label: 'Finish', value: 'Water-light, non-oily leave-in' },
          { label: 'Application', value: 'Apply directly to scalp lines daily' },
        ],
        createdAt: SEED_NOW,
        updatedAt: SEED_NOW,
      },
      {
        id: 'prod-10',
        slug: 'awpl-aloe-kumkumadi-night-repair-balm',
        name: 'Aloe & Rosehip Night Repair Cream (50 ml)',
        sku: 'AWPL-SKN-051',
        categoryId: 'cat-skin-care',
        subcategory: 'Lip & Body Care',
        shortDescription:
          'Overnight restorative botanical cream with Rosehip seed, Aloe, and Licorice root.',
        fullDescription:
          'Designed to replenish skin moisture overnight using cold-pressed Rosehip seed oil, Mulathi (licorice root) extract, and soothing Aloe vera butter.',
        mrp: 1150,
        sellingPrice: 825,
        inStock: false,
        stockCount: 0,
        images: ['/src/assets/images/prod_skincare_glow_cream_1796138657030.jpg'],
        featured: false,
        bestSeller: false,
        newArrival: true,
        specialOffer: true,
        popularity: 79,
        keywords: ['night cream', 'rosehip', 'aloe', 'skincare', 'repair'],
        specifications: [
          { label: 'Net Volume', value: '50 ml' },
          { label: 'Key Extracts', value: 'Rosehip, Licorice Root, Aloe Vera' },
          { label: 'Restock Status', value: 'Currently Out of Stock — Enquire on WhatsApp' },
        ],
        createdAt: SEED_NOW,
        updatedAt: SEED_NOW,
      },
    ],
    customers: [],
    orders: [],
    enquiries: [],
  };
}

function ensureStorageDirs(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(UPLOADS_DIR)) {
    fs.mkdirSync(UPLOADS_DIR, { recursive: true });
  }
}

export function readDb(): StoreDatabase {
  ensureStorageDirs();
  if (!fs.existsSync(DB_FILE)) {
    const initial = createInitialData();
    writeDb(initial);
    return initial;
  }
  try {
    const raw = fs.readFileSync(DB_FILE, 'utf-8');
    const parsed = JSON.parse(raw) as StoreDatabase;
    return parsed;
  } catch {
    const fallback = createInitialData();
    writeDb(fallback);
    return fallback;
  }
}

export function writeDb(data: StoreDatabase): void {
  ensureStorageDirs();
  const tempFile = path.resolve(DATA_DIR, `store.${process.pid}.tmp.json`);
  fs.writeFileSync(tempFile, JSON.stringify(data, null, 2), 'utf-8');
  fs.renameSync(tempFile, DB_FILE);
}
