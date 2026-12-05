import { CheckCircle2, ChevronDown, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { useState } from 'react';
import { useStore } from '../context/StoreContext.tsx';
import { buildWhatsAppNumber, sanitizeExternalUrl } from '../utils/format.ts';

export function AboutPage() {
  const { settings, navigate } = useStore();
  return (
    <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      <div>
        <p className="text-xs font-medium text-[#0F5132]">Our Story & Standards</p>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#1C1917] mt-2">
          About {settings.storeName}
        </h1>
        <p className="mt-4 text-base text-[#57534E] leading-relaxed">
          {settings.storeName} is an independent digital storefront dedicated to making authentic
          AWPL Ayurvedic wellness, immunity tonics, joint care formulations, and botanical daily
          personal care accessible to families across India.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        <div className="bg-white border border-[#E5E2DC] rounded-xl p-6">
          <h2 className="font-display text-xl font-semibold text-[#1C1917]">
            Transparent Pricing & Guidance
          </h2>
          <p className="mt-2 text-sm text-[#57534E] leading-relaxed">
            Every product clearly lists its Market MRP, our store selling price, and exact savings—so
            you always know what you pay before ordering.
          </p>
        </div>
        <div className="bg-white border border-[#E5E2DC] rounded-xl p-6">
          <h2 className="font-display text-xl font-semibold text-[#1C1917]">
            Personal WhatsApp Desk
          </h2>
          <p className="mt-2 text-sm text-[#57534E] leading-relaxed">
            Whether you prefer placing an instant cart order or asking usage questions before
            buying, our WhatsApp order desk connects you directly with a store representative.
          </p>
        </div>
      </div>

      <div className="pt-4">
        <button
          type="button"
          onClick={() => navigate('/shop')}
          className="min-h-[44px] px-6 py-2.5 rounded-lg bg-[#0F5132] text-white text-sm font-medium hover:bg-[#0B3D26]"
        >
          Explore Our Catalogue
        </button>
      </div>
    </main>
  );
}

export function ContactPage() {
  const { settings } = useStore();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const whatsappUrl = sanitizeExternalUrl(
    `https://wa.me/${buildWhatsAppNumber(settings.whatsappNumber)}`
  );

  const submitEnquiry = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const res = await fetch('/api/enquiries', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, phone, email, subject, message }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || 'Could not send enquiry.');
      return;
    }
    setSent(true);
    setName('');
    setPhone('');
    setEmail('');
    setSubject('');
    setMessage('');
  };

  return (
    <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="max-w-2xl mb-10">
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#1C1917]">
          Contact Us
        </h1>
        <p className="mt-2 text-sm sm:text-base text-[#57534E]">
          Questions about product ingredients, bulk orders, or delivery status? Reach us directly.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-white border border-[#E5E2DC] rounded-xl p-6 space-y-4">
            <div className="flex items-start gap-3">
              <MapPin className="w-5 h-5 text-[#0F5132] shrink-0 mt-0.5" />
              <div>
                <h2 className="text-sm font-semibold text-[#1C1917]">Store Address</h2>
                <p className="text-sm text-[#57534E] mt-0.5">{settings.address}</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Phone className="w-5 h-5 text-[#0F5132] shrink-0 mt-0.5" />
              <div>
                <h2 className="text-sm font-semibold text-[#1C1917]">Phone & Support Hours</h2>
                <p className="text-sm text-[#57534E] mt-0.5">{settings.supportPhone}</p>
                <p className="text-xs text-[#78716C] mt-0.5">{settings.businessHours}</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Mail className="w-5 h-5 text-[#0F5132] shrink-0 mt-0.5" />
              <div>
                <h2 className="text-sm font-semibold text-[#1C1917]">Email</h2>
                <p className="text-sm text-[#57534E] mt-0.5">{settings.supportEmail}</p>
              </div>
            </div>
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full min-h-[44px] mt-2 px-4 py-2.5 rounded-lg bg-[#0F5132] text-white text-sm font-medium inline-flex items-center justify-center gap-2 hover:bg-[#0B3D26]"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Chat on WhatsApp</span>
            </a>
          </div>
        </div>

        <div className="lg:col-span-7 bg-white border border-[#E5E2DC] rounded-xl p-6 sm:p-8">
          <h2 className="font-display text-xl font-semibold text-[#1C1917] mb-4">
            Send an Enquiry
          </h2>
          {sent && (
            <div className="mb-4 p-4 rounded-lg bg-[#ECFDF5] border border-[#A7F3D0] text-sm text-[#0F5132] flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>Your enquiry has been received. Our team will respond shortly.</span>
            </div>
          )}
          {error && (
            <div className="mb-4 p-3 rounded-lg bg-[#FEF2F2] border border-[#FECACA] text-xs text-[#B91C1C]">
              {error}
            </div>
          )}
          <form onSubmit={submitEnquiry} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your Name *"
                className="h-11 px-3.5 rounded-lg border border-[#D6D3CD] text-sm"
              />
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="Phone / WhatsApp *"
                className="h-11 px-3.5 rounded-lg border border-[#D6D3CD] text-sm"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email (optional)"
                className="h-11 px-3.5 rounded-lg border border-[#D6D3CD] text-sm"
              />
              <input
                type="text"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="Subject (e.g. Bulk Order)"
                className="h-11 px-3.5 rounded-lg border border-[#D6D3CD] text-sm"
              />
            </div>
            <textarea
              rows={4}
              required
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Write your question or product enquiry..."
              className="w-full p-3.5 rounded-lg border border-[#D6D3CD] text-sm"
            />
            <button
              type="submit"
              className="min-h-[44px] px-6 py-2.5 rounded-lg bg-[#1C1917] text-white text-sm font-medium hover:bg-[#0F5132] transition-colors"
            >
              Submit Enquiry
            </button>
          </form>
        </div>
      </div>
    </main>
  );
}

const FAQ_ITEMS = [
  {
    q: 'How does WhatsApp ordering work?',
    a: 'Add your chosen products to your cart (or tap Order / Enquire on WhatsApp on any product page) and our website prepares a clean itemized summary with quantities, individual prices, and total amount. Sending that message connects you directly with our order desk.',
  },
  {
    q: 'Are all products sealed and authentic?',
    a: 'Yes. Every item listed on Shivam AWPL Digital Store is supplied in sealed retail packaging with printed MRP, batch details, and clear expiry dates.',
  },
  {
    q: 'What are the delivery charges and timelines?',
    a: 'Orders meeting the free-shipping threshold ship free across India. Standard orders typically dispatch within 24–48 business hours and arrive in 3–7 business days depending on your pincode.',
  },
  {
    q: 'Can I save items to my Wishlist or track my orders?',
    a: 'Yes. Use the Wishlist button on any product card to save favourites locally or sync them with your free Customer Account to access order history and saved addresses anytime.',
  },
];

export function FaqPage() {
  const [openIdx, setOpenIdx] = useState<number | null>(0);
  return (
    <main className="max-w-3xl mx-auto px-4 sm:px-6 py-12">
      <h1 className="font-display text-3xl font-semibold text-[#1C1917] mb-2">
        Frequently Asked Questions
      </h1>
      <p className="text-sm text-[#57534E] mb-8">
        Quick answers about ordering, WhatsApp checkout, delivery, and customer accounts.
      </p>

      <div className="space-y-3">
        {FAQ_ITEMS.map((item, idx) => (
          <div key={item.q} className="bg-white border border-[#E5E2DC] rounded-xl overflow-hidden">
            <button
              type="button"
              onClick={() => setOpenIdx(openIdx === idx ? null : idx)}
              className="w-full px-5 py-4 text-left flex items-center justify-between gap-4 font-semibold text-sm sm:text-base text-[#1C1917]"
            >
              <span>{item.q}</span>
              <ChevronDown
                className={`w-4 h-4 shrink-0 transition-transform ${
                  openIdx === idx ? 'rotate-180' : ''
                }`}
              />
            </button>
            {openIdx === idx && (
              <div className="px-5 pb-4 text-sm text-[#57534E] leading-relaxed border-t border-[#E5E2DC] pt-3">
                {item.a}
              </div>
            )}
          </div>
        ))}
      </div>
    </main>
  );
}

export function PolicyPage({
  type,
}: {
  type: 'privacy' | 'terms' | 'shipping' | 'return';
}) {
  const { settings } = useStore();
  const content: Record<
    typeof type,
    { title: string; sections: { heading: string; body: string }[] }
  > = {
    privacy: {
      title: 'Privacy Policy',
      sections: [
        {
          heading: 'Information We Collect',
          body: `When you register an account, place an order, or submit an enquiry on ${settings.storeName}, we collect your name, phone number, email address, and delivery address solely to process and deliver your order.`,
        },
        {
          heading: 'How We Protect Your Data',
          body: 'Account passwords are encrypted using strong salted cryptographic hashing on our server. We never sell or rent customer contact details to third-party marketers.',
        },
        {
          heading: 'Cart & Wishlist Storage',
          body: 'Guest shopping cart and wishlist selections are saved locally in your browser so your selections stay intact when you refresh.',
        },
      ],
    },
    terms: {
      title: 'Terms & Conditions',
      sections: [
        {
          heading: 'Pricing & Availability',
          body: 'All product prices are listed in Indian Rupees (INR) alongside Market MRP. Stock availability is updated regularly; in case an item becomes unavailable after ordering, we notify you promptly via phone or WhatsApp.',
        },
        {
          heading: 'Product Information',
          body: 'Ayurvedic and herbal wellness products are intended for general wellbeing and personal care. Please read label instructions and consult a qualified healthcare professional for specific medical conditions.',
        },
      ],
    },
    shipping: {
      title: 'Shipping & Delivery Policy',
      sections: [
        {
          heading: 'Dispatch & Delivery Windows',
          body: `Orders confirmed before 3:00 PM IST are typically dispatched within 1–2 business days. Estimated delivery across India is 3–7 business days depending on courier serviceability.`,
        },
        {
          heading: 'Shipping Charges',
          body: `Orders of ₹${settings.freeShippingThreshold} or more qualify for free standard shipping. Below that threshold, a flat ₹${settings.standardShippingFee} shipping fee applies.`,
        },
      ],
    },
    return: {
      title: 'Return & Refund Policy',
      sections: [
        {
          heading: 'Damaged or Incorrect Items',
          body: `If you receive a damaged, leaked, or incorrect item, contact us via WhatsApp (${settings.supportPhone}) or email (${settings.supportEmail}) within 48 hours of delivery with an unboxing photo for a prompt replacement or refund.`,
        },
        {
          heading: 'Eligibility Conditions',
          body: 'Returned items must be unused, unopened, and in their original sealed retail packaging. Opened consumables and personal care jars cannot be returned unless defective upon arrival.',
        },
      ],
    },
  };

  const doc = content[type];
  return (
    <main className="max-w-3xl mx-auto px-4 sm:px-6 py-12">
      <h1 className="font-display text-3xl font-semibold text-[#1C1917] mb-6">{doc.title}</h1>
      <div className="bg-white border border-[#E5E2DC] rounded-2xl p-6 sm:p-8 space-y-6">
        {doc.sections.map((sec) => (
          <section key={sec.heading}>
            <h2 className="text-base font-semibold text-[#1C1917]">{sec.heading}</h2>
            <p className="mt-1.5 text-sm text-[#57534E] leading-relaxed">{sec.body}</p>
          </section>
        ))}
      </div>
    </main>
  );
}
