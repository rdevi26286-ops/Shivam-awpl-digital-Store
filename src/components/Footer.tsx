import { Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { useStore } from '../context/StoreContext.tsx';
import { sanitizeExternalUrl } from '../utils/format.ts';

export function Footer() {
  const { categories, settings, navigate } = useStore();

  return (
    <footer className="bg-[#1C1917] text-[#E7E5E4] border-t border-[#292524] mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand Column */}
          <div>
            <h3 className="font-display text-xl font-bold text-white">{settings.storeName}</h3>
            <p className="mt-3 text-sm text-[#A8A29E] leading-relaxed">{settings.tagline}</p>

            <div className="mt-5 flex items-center gap-3">
              <a
                href={sanitizeExternalUrl(settings.socialLinks.whatsapp)}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="WhatsApp"
                className="w-10 h-10 rounded-lg bg-[#292524] flex items-center justify-center text-[#E7E5E4] hover:bg-[#0F5132] hover:text-white transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
              </a>
              <a
                href={sanitizeExternalUrl(settings.socialLinks.instagram)}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
                className="w-10 h-10 rounded-lg bg-[#292524] flex items-center justify-center text-[#E7E5E4] hover:bg-[#0F5132] hover:text-white transition-colors"
              >
                <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M7.8 2h8.4C19.4 2 22 4.6 22 7.8v8.4a5.8 5.8 0 0 1-5.8 5.8H7.8C4.6 22 2 19.4 2 16.2V7.8A5.8 5.8 0 0 1 7.8 2m-.2 2A3.6 3.6 0 0 0 4 7.6v8.8C4 18.39 5.61 20 7.6 20h8.8a3.6 3.6 0 0 0 3.6-3.6V7.6C20 5.61 18.39 4 16.4 4H7.6m9.65 1.5a1.25 1.25 0 0 1 1.25 1.25A1.25 1.25 0 0 1 17.25 8 1.25 1.25 0 0 1 16 6.75a1.25 1.25 0 0 1 1.25-1.25M12 7a5 5 0 0 1 5 5 5 5 0 0 1-5 5 5 5 0 0 1-5-5 5 5 0 0 1 5-5m0 2a3 3 0 0 0-3 3 3 3 0 0 0 3 3 3 3 0 0 0 3-3 3 3 0 0 0-3-3Z" />
                </svg>
              </a>
              <a
                href={sanitizeExternalUrl(settings.socialLinks.facebook)}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Facebook"
                className="w-10 h-10 rounded-lg bg-[#292524] flex items-center justify-center text-[#E7E5E4] hover:bg-[#0F5132] hover:text-white transition-colors"
              >
                <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M12 2.04c-5.5 0-10 4.49-10 10.02 0 5 3.66 9.15 8.44 9.9v-7H7.9v-2.9h2.54V9.85c0-2.51 1.49-3.89 3.78-3.89 1.09 0 2.23.19 2.23.19v2.47h-1.26c-1.24 0-1.63.77-1.63 1.56v1.88h2.78l-.45 2.9h-2.33v7a10 10 0 0 0 8.44-9.9c0-5.53-4.5-10.02-10-10.02Z" />
                </svg>
              </a>
              <a
                href={sanitizeExternalUrl(settings.socialLinks.twitter)}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Twitter / X"
                className="w-10 h-10 rounded-lg bg-[#292524] flex items-center justify-center text-[#E7E5E4] hover:bg-[#0F5132] hover:text-white transition-colors"
              >
                <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                </svg>
              </a>
            </div>
          </div>

          {/* Categories */}
          <div>
            <h4 className="text-sm font-semibold text-white mb-4">Popular Categories</h4>
            <ul className="space-y-2.5 text-sm text-[#A8A29E]">
              {categories.slice(0, 6).map((cat) => (
                <li key={cat.id}>
                  <button
                    type="button"
                    onClick={() => navigate(`/shop?category=${encodeURIComponent(cat.id)}`)}
                    className="hover:text-white transition-colors text-left"
                  >
                    {cat.name}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Useful Links & Policies */}
          <div>
            <h4 className="text-sm font-semibold text-white mb-4">Customer Care & Policies</h4>
            <ul className="space-y-2.5 text-sm text-[#A8A29E]">
              <li>
                <button type="button" onClick={() => navigate('/about')} className="hover:text-white">
                  About Us
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigate('/faq')} className="hover:text-white">
                  FAQ
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigate('/shipping-policy')} className="hover:text-white">
                  Shipping & Delivery Policy
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigate('/return-policy')} className="hover:text-white">
                  Return & Refund Policy
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigate('/privacy-policy')} className="hover:text-white">
                  Privacy Policy
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigate('/terms')} className="hover:text-white">
                  Terms & Conditions
                </button>
              </li>
            </ul>
          </div>

          {/* Contact Info */}
          <div>
            <h4 className="text-sm font-semibold text-white mb-4">Contact Store</h4>
            <ul className="space-y-3 text-sm text-[#A8A29E]">
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#A8A29E] shrink-0 mt-0.5" />
                <span>{settings.address}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-[#A8A29E] shrink-0" />
                <a href={`tel:${settings.supportPhone}`} className="hover:text-white">
                  {settings.supportPhone}
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-[#A8A29E] shrink-0" />
                <a href={`mailto:${settings.supportEmail}`} className="hover:text-white break-all">
                  {settings.supportEmail}
                </a>
              </li>
            </ul>
            <div className="mt-4 pt-4 border-t border-[#292524] flex items-center gap-4 text-xs text-[#78716C]">
              <button
                type="button"
                onClick={() => navigate('/admin')}
                className="hover:text-white transition-colors"
              >
                Admin Dashboard
              </button>
              <a href="/sitemap.xml" target="_blank" rel="noopener noreferrer" className="hover:text-white">
                XML Sitemap
              </a>
            </div>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-[#292524] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#78716C]">
          <p>
            © {new Date().getFullYear()} {settings.storeName}. All rights reserved.
          </p>
          <p>{settings.businessHours}</p>
        </div>
      </div>
    </footer>
  );
}
