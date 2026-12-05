import { Heart, LogOut, MapPin, Package, Plus, Trash2, User } from 'lucide-react';
import { useEffect, useState } from 'react';
import { CustomerAuthCard } from '../components/CustomerAuthCard.tsx';
import { useStore } from '../context/StoreContext.tsx';
import type { Address, Order } from '../types.ts';
import { formatINR } from '../utils/format.ts';

export function AccountPage() {
  const {
    customer,
    customerToken,
    logoutCustomer,
    refreshCustomerProfile,
    wishlist,
    navigate,
    showToast,
  } = useStore();

  const [activeSection, setActiveSection] = useState<'orders' | 'addresses' | 'profile'>('orders');
  const [orders, setOrders] = useState<Order[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(false);

  // Profile edit state
  const [editName, setEditName] = useState('');
  const [editPhone, setEditPhone] = useState('');

  // New Address state
  const [addrLabel, setAddrLabel] = useState('Home');
  const [addrLine, setAddrLine] = useState('');
  const [addrCity, setAddrCity] = useState('');
  const [addrState, setAddrState] = useState('');
  const [addrPin, setAddrPin] = useState('');

  useEffect(() => {
    if (!customer || !customerToken) return;
    setEditName(customer.name);
    setEditPhone(customer.phone);

    setLoadingOrders(true);
    fetch('/api/orders/mine', {
      headers: { Authorization: `Bearer ${customerToken}` },
    })
      .then((res) => (res.ok ? res.json() : { orders: [] }))
      .then((data) => setOrders(data.orders || []))
      .finally(() => setLoadingOrders(false));
  }, [customer, customerToken]);

  const saveProfileAndAddresses = async (nextName: string, nextPhone: string, nextAddresses: Address[]) => {
    if (!customerToken) return;
    const res = await fetch('/api/auth/profile', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${customerToken}`,
      },
      body: JSON.stringify({
        name: nextName,
        phone: nextPhone,
        addresses: nextAddresses,
      }),
    });
    if (res.ok) {
      await refreshCustomerProfile();
      showToast('Account updated');
    }
  };

  const handleAddAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customer || !addrLine.trim() || !addrCity.trim() || !addrPin.trim()) return;
    const newAddress: Address = {
      id: `addr-${Date.now()}`,
      label: addrLabel.trim() || 'Home',
      fullName: customer.name,
      phone: customer.phone,
      line1: addrLine.trim(),
      city: addrCity.trim(),
      state: addrState.trim(),
      pincode: addrPin.trim(),
      isDefault: customer.addresses.length === 0,
    };
    await saveProfileAndAddresses(customer.name, customer.phone, [
      ...customer.addresses,
      newAddress,
    ]);
    setAddrLine('');
    setAddrCity('');
    setAddrState('');
    setAddrPin('');
  };

  const handleDeleteAddress = async (id: string) => {
    if (!customer) return;
    const next = customer.addresses.filter((a) => a.id !== id);
    await saveProfileAndAddresses(customer.name, customer.phone, next);
  };

  if (!customer) {
    return (
      <main className="max-w-md mx-auto px-4 py-12">
        <CustomerAuthCard
          title="Customer Account"
          subtitle="Sign in with your phone number (recommended) or Gmail/email to manage addresses, saved wishlist, and order history."
        />
      </main>
    );
  }

  return (
    <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#E5E2DC]">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#1C1917]">
            Welcome, {customer.name}
          </h1>
          <p className="text-sm text-[#57534E] mt-0.5">{customer.email}</p>
        </div>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => navigate('/wishlist')}
            className="h-10 px-4 rounded-lg border border-[#D6D3CD] bg-white text-sm font-medium inline-flex items-center gap-2 hover:bg-[#F3F1EC]"
          >
            <Heart className="w-4 h-4 text-[#B91C1C]" />
            <span>Wishlist ({wishlist.length})</span>
          </button>
          <button
            type="button"
            onClick={logoutCustomer}
            className="h-10 px-4 rounded-lg border border-[#D6D3CD] bg-white text-sm font-medium text-[#57534E] inline-flex items-center gap-2 hover:text-[#1C1917]"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="mt-6 flex items-center gap-2 overflow-x-auto pb-1">
        {(
          [
            { id: 'orders', label: 'Order History', icon: Package },
            { id: 'addresses', label: 'Saved Addresses', icon: MapPin },
            { id: 'profile', label: 'Profile Settings', icon: User },
          ] as const
        ).map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => setActiveSection(id)}
            className={`px-4 py-2.5 rounded-lg text-sm font-medium inline-flex items-center gap-2 whitespace-nowrap ${
              activeSection === id
                ? 'bg-[#0F5132] text-white'
                : 'bg-white border border-[#E5E2DC] text-[#57534E] hover:text-[#1C1917]'
            }`}
          >
            <Icon className="w-4 h-4" />
            <span>{label}</span>
          </button>
        ))}
      </div>

      {/* Content */}
      <div className="mt-6">
        {activeSection === 'orders' && (
          <div className="space-y-4">
            {loadingOrders ? (
              <p className="text-sm text-[#57534E]">Loading your orders...</p>
            ) : orders.length === 0 ? (
              <div className="bg-white border border-[#E5E2DC] rounded-xl p-10 text-center">
                <p className="text-base font-semibold text-[#1C1917]">No orders placed yet</p>
                <p className="text-sm text-[#57534E] mt-1">
                  Your orders placed while signed in will appear here with live status updates.
                </p>
                <button
                  type="button"
                  onClick={() => navigate('/shop')}
                  className="mt-5 px-5 py-2.5 rounded-lg bg-[#0F5132] text-white text-sm font-medium"
                >
                  Browse Products
                </button>
              </div>
            ) : (
              orders.map((order) => (
                <div
                  key={order.id}
                  className="bg-white border border-[#E5E2DC] rounded-xl p-5 space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#E5E2DC]">
                    <div>
                      <span className="font-mono text-sm font-semibold text-[#1C1917]">
                        Order #{order.orderNumber}
                      </span>
                      <span className="mx-2 text-[#D6D3CD]">·</span>
                      <span className="text-xs text-[#57534E]">
                        {new Date(order.createdAt).toLocaleDateString('en-IN', {
                          dateStyle: 'medium',
                        })}
                      </span>
                    </div>
                    <span className="text-xs font-semibold text-[#0F5132]">
                      Status: {order.status}
                    </span>
                  </div>

                  <div className="space-y-1.5 text-sm tabular-nums">
                    {order.items.map((item) => (
                      <div key={item.productId} className="flex justify-between">
                        <span className="text-[#1C1917]">
                          {item.name} × {item.quantity}
                        </span>
                        <span className="text-[#57534E]">{formatINR(item.lineTotal)}</span>
                      </div>
                    ))}
                  </div>

                  <div className="pt-2 border-t border-[#E5E2DC] flex justify-between text-sm font-bold text-[#1C1917] tabular-nums">
                    <span>Total Paid / Payable</span>
                    <span>{formatINR(order.totalAmount)}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {activeSection === 'addresses' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7 space-y-4">
              {customer.addresses.length === 0 ? (
                <div className="bg-white border border-[#E5E2DC] rounded-xl p-8 text-center text-sm text-[#57534E]">
                  No saved addresses yet. Add one using the form to speed up future checkouts.
                </div>
              ) : (
                customer.addresses.map((addr) => (
                  <div
                    key={addr.id}
                    className="bg-white border border-[#E5E2DC] rounded-xl p-5 flex items-start justify-between gap-4"
                  >
                    <div>
                      <div className="text-xs font-semibold text-[#0F5132]">
                        {addr.label} {addr.isDefault ? '· Default' : ''}
                      </div>
                      <p className="text-sm font-medium text-[#1C1917] mt-1">{addr.line1}</p>
                      <p className="text-xs text-[#57534E] mt-0.5">
                        {addr.city}, {addr.state} — {addr.pincode}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteAddress(addr.id)}
                      aria-label="Delete address"
                      className="p-2 text-[#78716C] hover:text-[#B91C1C]"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))
              )}
            </div>

            <form
              onSubmit={handleAddAddress}
              className="lg:col-span-5 bg-white border border-[#E5E2DC] rounded-xl p-5 space-y-3"
            >
              <h2 className="font-display text-lg font-semibold text-[#1C1917] flex items-center gap-2">
                <Plus className="w-4 h-4 text-[#0F5132]" />
                <span>Add New Address</span>
              </h2>
              <input
                type="text"
                value={addrLabel}
                onChange={(e) => setAddrLabel(e.target.value)}
                placeholder="Label (Home, Office)"
                className="w-full h-10 px-3 rounded-lg border border-[#D6D3CD] text-sm"
              />
              <input
                type="text"
                required
                value={addrLine}
                onChange={(e) => setAddrLine(e.target.value)}
                placeholder="Street / House / Area *"
                className="w-full h-10 px-3 rounded-lg border border-[#D6D3CD] text-sm"
              />
              <div className="grid grid-cols-3 gap-2">
                <input
                  type="text"
                  required
                  value={addrCity}
                  onChange={(e) => setAddrCity(e.target.value)}
                  placeholder="City *"
                  className="h-10 px-2.5 rounded-lg border border-[#D6D3CD] text-sm"
                />
                <input
                  type="text"
                  value={addrState}
                  onChange={(e) => setAddrState(e.target.value)}
                  placeholder="State"
                  className="h-10 px-2.5 rounded-lg border border-[#D6D3CD] text-sm"
                />
                <input
                  type="text"
                  required
                  value={addrPin}
                  onChange={(e) => setAddrPin(e.target.value)}
                  placeholder="Pincode *"
                  className="h-10 px-2.5 rounded-lg border border-[#D6D3CD] text-sm"
                />
              </div>
              <button
                type="submit"
                className="w-full min-h-[42px] rounded-lg bg-[#0F5132] text-white text-sm font-medium hover:bg-[#0B3D26]"
              >
                Save Address
              </button>
            </form>
          </div>
        )}

        {activeSection === 'profile' && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              saveProfileAndAddresses(editName, editPhone, customer.addresses);
            }}
            className="max-w-lg bg-white border border-[#E5E2DC] rounded-xl p-6 space-y-4"
          >
            <h2 className="font-display text-lg font-semibold text-[#1C1917]">Profile Details</h2>
            <div>
              <label className="block text-xs font-medium text-[#57534E] mb-1">Full Name</label>
              <input
                type="text"
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                className="w-full h-11 px-3.5 rounded-lg border border-[#D6D3CD] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#57534E] mb-1">
                Mobile / WhatsApp Number
              </label>
              <input
                type="tel"
                value={editPhone}
                onChange={(e) => setEditPhone(e.target.value)}
                className="w-full h-11 px-3.5 rounded-lg border border-[#D6D3CD] text-sm"
              />
            </div>
            <button
              type="submit"
              className="min-h-[44px] px-5 py-2.5 rounded-lg bg-[#0F5132] text-white text-sm font-medium hover:bg-[#0B3D26]"
            >
              Save Changes
            </button>
          </form>
        )}
      </div>
    </main>
  );
}
