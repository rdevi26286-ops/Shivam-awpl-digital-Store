import { Mail, Phone } from 'lucide-react';
import { useState } from 'react';
import { useStore } from '../context/StoreContext.tsx';

interface CustomerAuthCardProps {
  title?: string;
  subtitle?: string;
  onSuccess?: () => void;
}

export function CustomerAuthCard({
  title = 'Sign In or Create Account',
  subtitle = 'Use your phone number as your primary sign-in, or continue with Gmail / email below.',
  onSuccess,
}: CustomerAuthCardProps) {
  const { loginCustomer, registerCustomer } = useStore();

  const [authTab, setAuthTab] = useState<'login' | 'register'>('login');
  const [method, setMethod] = useState<'phone' | 'email'>('phone');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setSubmitting(true);
    try {
      const identifier = method === 'phone' ? phone.trim() : email.trim();
      const res =
        authTab === 'login'
          ? await loginCustomer(identifier, password)
          : await registerCustomer({
              name: name.trim(),
              phone: phone.trim(),
              email: email.trim(),
              password,
            });
      if (!res.ok) {
        setAuthError(res.error || 'Authentication failed');
        return;
      }
      onSuccess?.();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-white border border-[#E5E2DC] rounded-2xl p-6 sm:p-7">
      <h2 className="font-display text-xl sm:text-2xl font-semibold text-[#1C1917]">{title}</h2>
      <p className="text-sm text-[#57534E] mt-1 leading-relaxed">{subtitle}</p>

      {/* Sign In / New Customer Toggle */}
      <div className="mt-5 grid grid-cols-2 p-1 bg-[#F3F1EC] rounded-lg">
        <button
          type="button"
          onClick={() => {
            setAuthTab('login');
            setAuthError(null);
          }}
          className={`py-2 text-sm font-medium rounded-md transition-colors ${
            authTab === 'login' ? 'bg-white text-[#1C1917] shadow-xs' : 'text-[#57534E]'
          }`}
        >
          Sign In
        </button>
        <button
          type="button"
          onClick={() => {
            setAuthTab('register');
            setAuthError(null);
          }}
          className={`py-2 text-sm font-medium rounded-md transition-colors ${
            authTab === 'register' ? 'bg-white text-[#1C1917] shadow-xs' : 'text-[#57534E]'
          }`}
        >
          New Customer
        </button>
      </div>

      {authError && (
        <div className="mt-4 p-3 rounded-lg bg-[#FEF2F2] border border-[#FECACA] text-xs text-[#B91C1C]">
          {authError}
        </div>
      )}

      {/* Primary Method Indicator: Phone Number First */}
      <form onSubmit={handleSubmit} className="mt-5 space-y-3.5">
        {authTab === 'register' && (
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Full Name *"
            className="w-full h-11 px-3.5 rounded-lg border border-[#D6D3CD] text-sm focus:outline-none focus:border-[#0F5132]"
          />
        )}

        {method === 'phone' ? (
          <div>
            <label className="block text-xs font-medium text-[#0F5132] mb-1">
              Phone Number (Recommended)
            </label>
            <div className="relative">
              <Phone className="w-4 h-4 text-[#78716C] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="10-digit Mobile / WhatsApp Number"
                className="w-full h-11 pl-10 pr-3.5 rounded-lg border border-[#D6D3CD] text-sm focus:outline-none focus:border-[#0F5132]"
              />
            </div>
          </div>
        ) : (
          <div>
            <label className="block text-xs font-medium text-[#57534E] mb-1">
              Gmail / Email Address
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-[#78716C] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="yourname@gmail.com"
                className="w-full h-11 pl-10 pr-3.5 rounded-lg border border-[#D6D3CD] text-sm focus:outline-none focus:border-[#0F5132]"
              />
            </div>
          </div>
        )}

        {authTab === 'register' && method === 'phone' && (
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Gmail / Email (optional)"
            className="w-full h-11 px-3.5 rounded-lg border border-[#D6D3CD] text-sm focus:outline-none focus:border-[#0F5132]"
          />
        )}

        {authTab === 'register' && method === 'email' && (
          <input
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="Mobile Number (optional)"
            className="w-full h-11 px-3.5 rounded-lg border border-[#D6D3CD] text-sm focus:outline-none focus:border-[#0F5132]"
          />
        )}

        <input
          type="password"
          required
          minLength={6}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Password (min. 6 characters)"
          className="w-full h-11 px-3.5 rounded-lg border border-[#D6D3CD] text-sm focus:outline-none focus:border-[#0F5132]"
        />

        <button
          type="submit"
          disabled={submitting}
          className="w-full min-h-[44px] rounded-lg bg-[#0F5132] text-white text-sm font-medium hover:bg-[#0B3D26] disabled:opacity-50 transition-colors"
        >
          {submitting
            ? 'Please wait...'
            : authTab === 'login'
            ? method === 'phone'
              ? 'Continue with Phone Number'
              : 'Continue with Gmail / Email'
            : 'Create Account & Continue'}
        </button>
      </form>

      {/* Secondary Alternative Method Below */}
      <div className="mt-5 pt-4 border-t border-[#E5E2DC]">
        <p className="text-xs text-[#78716C] text-center mb-2.5">Other Sign-In Option</p>
        {method === 'phone' ? (
          <button
            type="button"
            onClick={() => {
              setMethod('email');
              setAuthError(null);
            }}
            className="w-full min-h-[42px] px-4 rounded-lg border border-[#D6D3CD] bg-[#FAF9F6] text-xs sm:text-sm font-medium text-[#1C1917] inline-flex items-center justify-center gap-2 hover:bg-[#F3F1EC] transition-colors"
          >
            <Mail className="w-4 h-4 text-[#57534E]" />
            <span>Continue with Gmail / Email instead</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={() => {
              setMethod('phone');
              setAuthError(null);
            }}
            className="w-full min-h-[42px] px-4 rounded-lg border border-[#0F5132]/40 bg-[#0F5132]/5 text-xs sm:text-sm font-medium text-[#0F5132] inline-flex items-center justify-center gap-2 hover:bg-[#0F5132]/10 transition-colors"
          >
            <Phone className="w-4 h-4" />
            <span>Use Phone Number (Recommended)</span>
          </button>
        )}
      </div>
    </div>
  );
}
