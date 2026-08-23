'use client';

import React, { useState, useEffect } from 'react';
import { MapPin, Plus, Trash2, CheckCircle2, Edit2 } from 'lucide-react';

interface AddressItem {
  id: string;
  fullName: string;
  phone: string;
  addressLine1: string;
  addressLine2?: string;
  city: string;
  state: string;
  zipCode: string;
  country: string;
  isDefault: boolean;
}

export default function AccountAddressesPage() {
  const [addresses, setAddresses] = useState<AddressItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/account/profile')
      .then((res) => res.json())
      .then((json) => {
        if (json.success) {
          const user = json.user;
          const userOrders = json.orders || [];
          const extractedAddresses: AddressItem[] = [];

          userOrders.forEach((order: any, idx: number) => {
            const addr = order.shippingAddressSnapshot || order.shippingAddress;
            if (addr && addr.addressLine1) {
              const exists = extractedAddresses.some(
                (a) => a.addressLine1.toLowerCase() === addr.addressLine1.toLowerCase()
              );
              if (!exists) {
                extractedAddresses.push({
                  id: `addr_ord_${idx}`,
                  fullName: addr.fullName || user.name || 'Client',
                  phone: addr.phone || user.phone || '',
                  addressLine1: addr.addressLine1,
                  addressLine2: addr.addressLine2 || '',
                  city: addr.city || '',
                  state: addr.state || 'CA',
                  zipCode: addr.zipCode || '',
                  country: addr.country || 'United States',
                  isDefault: extractedAddresses.length === 0,
                });
              }
            }
          });

          if (extractedAddresses.length > 0) {
            setAddresses(extractedAddresses);
          }
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const [isAdding, setIsAdding] = useState(false);
  const [newAddr, setNewAddr] = useState({
    fullName: '',
    phone: '',
    addressLine1: '',
    addressLine2: '',
    city: '',
    state: 'CA',
    zipCode: '',
  });

  const handleSetDefault = (id: string) => {
    setAddresses((prev) =>
      prev.map((a) => ({ ...a, isDefault: a.id === id }))
    );
  };

  const handleDelete = (id: string) => {
    setAddresses((prev) => prev.filter((a) => a.id !== id));
  };

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const item: AddressItem = {
      id: `addr_${Date.now()}`,
      ...newAddr,
      country: 'United States',
      isDefault: addresses.length === 0,
    };
    setAddresses([...addresses, item]);
    setIsAdding(false);
    setNewAddr({
      fullName: '',
      phone: '',
      addressLine1: '',
      addressLine2: '',
      city: '',
      state: 'CA',
      zipCode: '',
    });
  };

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between pb-4 border-b border-zinc-800">
        <div>
          <h2 className="font-serif-luxury text-2xl font-bold text-white">
            Saved Shipping Destinations
          </h2>
          <p className="text-xs text-zinc-400 font-light">
            Manage your verified United States residential and business delivery addresses.
          </p>
        </div>

        <button
          onClick={() => setIsAdding(!isAdding)}
          className="px-4 py-2.5 bg-gold-gradient text-black font-bold text-xs uppercase tracking-wider rounded flex items-center space-x-1.5 shadow"
        >
          <Plus className="w-4 h-4" />
          <span>{isAdding ? 'Cancel' : 'Add New Address'}</span>
        </button>
      </div>

      {/* Add New Address Drawer/Form */}
      {isAdding && (
        <form
          onSubmit={handleAddSubmit}
          className="bg-[#0C0C0E] border border-amber-500/40 rounded-lg p-6 sm:p-8 space-y-4 animate-in fade-in"
        >
          <h3 className="font-serif-luxury text-lg font-bold text-white uppercase tracking-wider">
            Add Verified US Address
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs uppercase tracking-wider text-zinc-400 mb-1">
                Recipient Full Name *
              </label>
              <input
                type="text"
                required
                value={newAddr.fullName}
                onChange={(e) => setNewAddr({ ...newAddr, fullName: e.target.value })}
                placeholder="Victoria Sterling"
                className="w-full bg-zinc-950 border border-zinc-700 rounded px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-400"
              />
            </div>

            <div>
              <label className="block text-xs uppercase tracking-wider text-zinc-400 mb-1">
                Contact Phone *
              </label>
              <input
                type="tel"
                required
                value={newAddr.phone}
                onChange={(e) => setNewAddr({ ...newAddr, phone: e.target.value })}
                placeholder="+1 (555) 019-2834"
                className="w-full bg-zinc-950 border border-zinc-700 rounded px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-400"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs uppercase tracking-wider text-zinc-400 mb-1">
                Street Address *
              </label>
              <input
                type="text"
                required
                value={newAddr.addressLine1}
                onChange={(e) => setNewAddr({ ...newAddr, addressLine1: e.target.value })}
                placeholder="740 Park Avenue"
                className="w-full bg-zinc-950 border border-zinc-700 rounded px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-400"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs uppercase tracking-wider text-zinc-400 mb-1">
                Apartment / Suite (Optional)
              </label>
              <input
                type="text"
                value={newAddr.addressLine2}
                onChange={(e) => setNewAddr({ ...newAddr, addressLine2: e.target.value })}
                placeholder="Suite 14B"
                className="w-full bg-zinc-950 border border-zinc-700 rounded px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-400"
              />
            </div>

            <div>
              <label className="block text-xs uppercase tracking-wider text-zinc-400 mb-1">
                City *
              </label>
              <input
                type="text"
                required
                value={newAddr.city}
                onChange={(e) => setNewAddr({ ...newAddr, city: e.target.value })}
                placeholder="New York"
                className="w-full bg-zinc-950 border border-zinc-700 rounded px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-400"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-xs uppercase tracking-wider text-zinc-400 mb-1">
                  State *
                </label>
                <input
                  type="text"
                  required
                  maxLength={2}
                  value={newAddr.state}
                  onChange={(e) => setNewAddr({ ...newAddr, state: e.target.value.toUpperCase() })}
                  placeholder="NY"
                  className="w-full bg-zinc-950 border border-zinc-700 rounded px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-400 uppercase"
                />
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wider text-zinc-400 mb-1">
                  ZIP Code *
                </label>
                <input
                  type="text"
                  required
                  value={newAddr.zipCode}
                  onChange={(e) => setNewAddr({ ...newAddr, zipCode: e.target.value })}
                  placeholder="10021"
                  className="w-full bg-zinc-950 border border-zinc-700 rounded px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-400"
                />
              </div>
            </div>
          </div>

          <div className="pt-2">
            <button
              type="submit"
              className="px-6 py-2.5 bg-gold-gradient text-black font-bold text-xs uppercase tracking-wider rounded"
            >
              Save Address
            </button>
          </div>
        </form>
      )}

      {/* Address Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {addresses.map((addr) => (
          <div
            key={addr.id}
            className={`bg-[#0C0C0E] border rounded-lg p-6 space-y-4 flex flex-col justify-between ${
              addr.isDefault
                ? 'border-amber-400 shadow-[0_0_15px_rgba(212,175,55,0.15)]'
                : 'border-zinc-800'
            }`}
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <MapPin className="w-4 h-4 text-amber-400" />
                  <strong className="text-sm font-bold text-white">{addr.fullName}</strong>
                </div>
                {addr.isDefault && (
                  <span className="px-2 py-0.5 bg-amber-400 text-black font-extrabold text-[9px] uppercase tracking-widest rounded">
                    Default
                  </span>
                )}
              </div>

              <div className="text-xs text-zinc-300 space-y-0.5 font-light">
                <p>{addr.addressLine1}</p>
                {addr.addressLine2 && <p>{addr.addressLine2}</p>}
                <p>{addr.city}, {addr.state} {addr.zipCode}</p>
                <p className="text-zinc-500">{addr.country} · {addr.phone}</p>
              </div>
            </div>

            <div className="pt-4 border-t border-zinc-800 flex items-center justify-between text-xs">
              {!addr.isDefault ? (
                <button
                  onClick={() => handleSetDefault(addr.id)}
                  className="text-amber-400 hover:underline uppercase text-[11px] font-semibold"
                >
                  Set as Default
                </button>
              ) : (
                <span className="text-emerald-400 text-[11px] flex items-center space-x-1">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Primary</span>
                </span>
              )}

              {addresses.length > 1 && (
                <button
                  onClick={() => handleDelete(addr.id)}
                  className="text-zinc-500 hover:text-red-400 p-1"
                  title="Delete address"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
