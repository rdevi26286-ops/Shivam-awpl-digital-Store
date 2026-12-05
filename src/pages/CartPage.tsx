import {
  ArrowLeft,
  CheckCircle2,
  MessageCircle,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { CustomerAuthCard } from '../components/CustomerAuthCard.tsx';
import { ProductImage } from '../components/ProductImage.tsx';
import { useStore } from '../context/StoreContext.tsx';
import type { Order } from '../types.ts';
import {
  buildCartWhatsAppUrl,
  formatINR,
  resolveCartEntries,
  sanitizeExternalUrl,
} from '../utils/format.ts';

export function CartPage() {
  const {
    cart,
    products,
    settings,
    customer,
    customerToken,
    updateCartQty,
    removeFromCart,
    clearCart,
    navigate,
  } = useStore();

  const entries = resolveCartEntries(cart, products);
  const mrpTotal = entries.reduce((sum, e) => sum + e.product.mrp * e.quantity, 0);
  const subtotal = entries.reduce((sum, e) => sum + e.product.sellingPrice * e.quantity, 0);
  const shippingFee =
    subtotal >= settings.freeShippingThreshold || subtotal === 0
      ? 0
      : settings.standardShippingFee;
  const totalAmount = subtotal + shippingFee;
  const savings = Math.max(0, mrpTotal - subtotal);

  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [stateName, setStateName] = useState('');
  const [pincode, setPincode] = useState('');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);
  const [confirmedWhatsAppUrl, setConfirmedWhatsAppUrl] = useState<string>('');

  useEffect(() => {
    if (!customer) return;
    setFullName((prev) => prev || customer.name);
    setPhone((prev) => prev || customer.phone);
    setEmail((prev) => prev || customer.email);
    const defaultAddr =
      customer.addresses.find((a) => a.isDefault) || customer.addresses[0];
    if (defaultAddr) {
      setAddress((prev) => prev || defaultAddr.line1);
      setCity((prev) => prev || defaultAddr.city);
      setStateName((prev) => prev || defaultAddr.state);
      setPincode((prev) => prev || defaultAddr.pincode);
    }
  }, [customer]);

  const placeOrder = async (channel: 'Web Checkout' | 'WhatsApp Enquiry') => {
    setError(null);
    if (!fullName.trim() || phone.trim().length < 7) {
      setError('Please enter your full name and valid phone / WhatsApp number.');
      return;
    }
    if (channel === 'Web Checkout' && (!address.trim() || !city.trim() || !pincode.trim())) {
      setError('Please enter your delivery address, city, and pincode.');
      return;
    }

    setSubmitting(true);
    try {
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (customerToken) headers.Authorization = `Bearer ${customerToken}`;

      const res = await fetch('/api/orders', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          customerName: fullName.trim(),
          customerPhone: phone.trim(),
          customerEmail: email.trim(),
          shippingAddress: address.trim(),
          city: city.trim(),
          state: stateName.trim(),
          pincode: pincode.trim(),
          notes: notes.trim(),
          orderChannel: channel,
          items: entries.map((e) => ({
            productId: e.product.id,
            quantity: e.quantity,
          })),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Could not place order. Please try again.');
        return;
      }

      const savedOrder = data.order as Order;
      const waUrl = sanitizeExternalUrl(
        buildCartWhatsAppUrl(settings, entries, {
          orderNumber: savedOrder.orderNumber,
          name: savedOrder.customerName,
          phone: savedOrder.customerPhone,
          address: [savedOrder.shippingAddress, savedOrder.city, savedOrder.pincode]
            .filter(Boolean)
            .join(', '),
        })
      );

      setConfirmedWhatsAppUrl(waUrl);
      setConfirmedOrder(savedOrder);
      clearCart();
    } catch {
      setError('Network error while saving your order. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (confirmedOrder) {
    return (
      <main className="max-w-3xl mx-auto px-4 sm:px-6 py-12">
        <div className="bg-white border border-[#E5E2DC] rounded-2xl p-6 sm:p-10">
          <div className="flex items-center gap-3 text-[#0F5132]">
            <CheckCircle2 className="w-7 h-7 shrink-0" />
            <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#1C1917]">
              Order #{confirmedOrder.orderNumber} Confirmed
            </h1>
          </div>
          <p className="mt-2 text-sm text-[#57534E]">
            Thank you, {confirmedOrder.customerName}. Your order record has been saved and our team
            will confirm dispatch shortly.
          </p>

          <div className="mt-6 pt-5 border-t border-[#E5E2DC] space-y-2 text-sm tabular-nums">
            {confirmedOrder.items.map((item) => (
              <div key={item.productId} className="flex justify-between gap-4">
                <span className="text-[#1C1917]">
                  {item.name} × {item.quantity}
                </span>
                <span className="font-medium text-[#1C1917]">{formatINR(item.lineTotal)}</span>
              </div>
            ))}
            <div className="pt-3 border-t border-[#E5E2DC] flex justify-between font-bold text-base text-[#1C1917]">
              <span>Total Payable (Cash on Delivery / UPI on WhatsApp)</span>
              <span>{formatINR(confirmedOrder.totalAmount)}</span>
            </div>
          </div>

          <div className="mt-7 flex flex-wrap gap-3">
            {confirmedWhatsAppUrl !== '#' && (
              <a
                href={confirmedWhatsAppUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[44px] px-5 py-2.5 rounded-lg bg-[#0F5132] text-white text-sm font-medium inline-flex items-center gap-2 hover:bg-[#0B3D26]"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Send Order Summary on WhatsApp</span>
              </a>
            )}
            <button
              type="button"
              onClick={() => navigate('/shop')}
              className="min-h-[44px] px-5 py-2.5 rounded-lg border border-[#D6D3CD] text-sm font-medium text-[#1C1917] hover:bg-[#F3F1EC]"
            >
              Continue Shopping
            </button>
          </div>
        </div>
      </main>
    );
  }

  if (entries.length === 0) {
    return (
      <main className="max-w-3xl mx-auto px-4 py-20 text-center">
        <ShoppingBag className="w-12 h-12 text-[#78716C] mx-auto mb-3" strokeWidth={1.5} />
        <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#1C1917]">
          Your Shopping Cart is Empty
        </h1>
        <p className="mt-2 text-sm text-[#57534E]">
          Browse our Ayurvedic wellness, immunity, hair care, and skincare products.
        </p>
        <button
          type="button"
          onClick={() => navigate('/shop')}
          className="mt-6 px-6 py-3 rounded-lg bg-[#0F5132] text-white text-sm font-medium hover:bg-[#0B3D26]"
        >
          Start Shopping
        </button>
      </main>
    );
  }

  const instantWhatsAppUrl = sanitizeExternalUrl(buildCartWhatsAppUrl(settings, entries));

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex items-center justify-between gap-4 mb-6">
        <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#1C1917]">
          Shopping Cart ({entries.reduce((s, e) => s + e.quantity, 0)})
        </h1>
        <button
          type="button"
          onClick={() => navigate('/shop')}
          className="text-sm font-medium text-[#0F5132] inline-flex items-center gap-1.5 hover:underline"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Continue Shopping</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Cart Line Items */}
        <div className="lg:col-span-7 space-y-4">
          {entries.map(({ product, quantity }) => (
            <div
              key={product.id}
              className="bg-white border border-[#E5E2DC] rounded-xl p-4 flex flex-col sm:flex-row gap-4"
            >
              <button
                type="button"
                onClick={() => navigate(`/product/${product.slug}`)}
                className="w-full sm:w-28 aspect-[4/3] sm:aspect-square rounded-lg overflow-hidden bg-[#F3F1EC] shrink-0"
              >
                <ProductImage
                  src={product.images[0]}
                  alt={product.name}
                  className="w-full h-full object-cover"
                />
              </button>

              <div className="flex-1 min-w-0 flex flex-col justify-between">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <button
                      type="button"
                      onClick={() => navigate(`/product/${product.slug}`)}
                      className="text-base font-semibold text-[#1C1917] text-left hover:text-[#0F5132]"
                    >
                      {product.name}
                    </button>
                    <p className="text-xs text-[#78716C] mt-0.5 font-mono">SKU: {product.sku}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeFromCart(product.id)}
                    aria-label={`Remove ${product.name}`}
                    className="p-2 text-[#78716C] hover:text-[#B91C1C]"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                  <div className="inline-flex items-center border border-[#D6D3CD] rounded-lg bg-[#FAF9F6]">
                    <button
                      type="button"
                      onClick={() => updateCartQty(product.id, quantity - 1)}
                      aria-label="Decrease quantity"
                      className="w-9 h-9 flex items-center justify-center hover:bg-[#E5E2DC]/60"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="w-9 text-center text-sm font-semibold tabular-nums">
                      {quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => updateCartQty(product.id, quantity + 1)}
                      aria-label="Increase quantity"
                      className="w-9 h-9 flex items-center justify-center hover:bg-[#E5E2DC]/60"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="text-right tabular-nums">
                    <div className="text-base font-bold text-[#1C1917]">
                      {formatINR(product.sellingPrice * quantity)}
                    </div>
                    {product.mrp > product.sellingPrice && (
                      <div className="text-xs text-[#78716C] line-through">
                        {formatINR(product.mrp * quantity)}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Order Summary & Checkout Form */}
        <div className="lg:col-span-5 space-y-6">
          <section className="bg-white border border-[#E5E2DC] rounded-2xl p-6 space-y-4">
            <h2 className="font-display text-xl font-semibold text-[#1C1917]">Order Summary</h2>
            <div className="space-y-2 text-sm tabular-nums">
              <div className="flex justify-between text-[#57534E]">
                <span>Total MRP</span>
                <span>{formatINR(mrpTotal)}</span>
              </div>
              {savings > 0 && (
                <div className="flex justify-between text-[#0F5132]">
                  <span>Discount Savings</span>
                  <span>−{formatINR(savings)}</span>
                </div>
              )}
              <div className="flex justify-between text-[#57534E]">
                <span>Subtotal</span>
                <span className="font-medium text-[#1C1917]">{formatINR(subtotal)}</span>
              </div>
              <div className="flex justify-between text-[#57534E]">
                <span>Shipping</span>
                <span>{shippingFee === 0 ? 'FREE' : formatINR(shippingFee)}</span>
              </div>
              <div className="pt-3 border-t border-[#E5E2DC] flex justify-between text-base font-bold text-[#1C1917]">
                <span>Total Amount</span>
                <span>{formatINR(totalAmount)}</span>
              </div>
            </div>

            <a
              href={instantWhatsAppUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full min-h-[44px] px-4 py-2.5 rounded-lg border border-[#0F5132] text-[#0F5132] text-sm font-medium inline-flex items-center justify-center gap-2 hover:bg-[#0F5132]/5"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Quick Enquiry / Order via WhatsApp</span>
            </a>
          </section>

          {!customer ? (
            <CustomerAuthCard
              title="Sign In to Confirm Your Order"
              subtitle="Sign in with your phone number (or Gmail below) to confirm delivery details and save your order in Order History."
            />
          ) : (
            <section className="bg-white border border-[#E5E2DC] rounded-2xl p-6 space-y-4">
              <div>
                <h2 className="font-display text-xl font-semibold text-[#1C1917]">
                  Delivery & Order Verification
                </h2>
                <p className="text-xs text-[#57534E] mt-1">
                  Signed in as <strong>{customer.name}</strong> ({customer.phone || customer.email}).
                  Confirm your delivery address below.
                </p>
              </div>

              {error && (
                <div className="p-3 rounded-lg bg-[#FEF2F2] border border-[#FECACA] text-xs text-[#B91C1C]">
                  {error}
                </div>
              )}

              <div className="space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Full Name *"
                    className="h-11 px-3.5 rounded-lg border border-[#D6D3CD] text-sm focus:outline-none focus:border-[#0F5132]"
                  />
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="Mobile / WhatsApp *"
                    className="h-11 px-3.5 rounded-lg border border-[#D6D3CD] text-sm focus:outline-none focus:border-[#0F5132]"
                  />
                </div>

                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Email Address (optional)"
                  className="w-full h-11 px-3.5 rounded-lg border border-[#D6D3CD] text-sm focus:outline-none focus:border-[#0F5132]"
                />

                <input
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="House / Street / Landmark *"
                  className="w-full h-11 px-3.5 rounded-lg border border-[#D6D3CD] text-sm focus:outline-none focus:border-[#0F5132]"
                />

                <div className="grid grid-cols-3 gap-3">
                  <input
                    type="text"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="City *"
                    className="h-11 px-3 rounded-lg border border-[#D6D3CD] text-sm focus:outline-none focus:border-[#0F5132]"
                  />
                  <input
                    type="text"
                    value={stateName}
                    onChange={(e) => setStateName(e.target.value)}
                    placeholder="State"
                    className="h-11 px-3 rounded-lg border border-[#D6D3CD] text-sm focus:outline-none focus:border-[#0F5132]"
                  />
                  <input
                    type="text"
                    value={pincode}
                    onChange={(e) => setPincode(e.target.value)}
                    placeholder="Pincode *"
                    className="h-11 px-3 rounded-lg border border-[#D6D3CD] text-sm focus:outline-none focus:border-[#0F5132]"
                  />
                </div>

                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Delivery instructions or payment preference (COD / UPI)..."
                  className="w-full p-3 rounded-lg border border-[#D6D3CD] text-sm focus:outline-none focus:border-[#0F5132]"
                />

                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => placeOrder('Web Checkout')}
                  className="w-full min-h-[46px] px-5 py-3 rounded-lg bg-[#0F5132] text-white text-sm font-semibold hover:bg-[#0B3D26] disabled:opacity-50"
                >
                  {submitting ? 'Confirming Order...' : `Confirm Order (${formatINR(totalAmount)})`}
                </button>
              </div>
            </section>
          )}
        </div>
      </div>
    </main>
  );
}
