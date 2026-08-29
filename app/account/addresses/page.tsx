'use client';

import React, { useState, useEffect } from 'react';
import { MapPin, Plus, Trash2, CheckCircle2, Edit2, AlertCircle, Loader2 } from 'lucide-react';

interface AddressItem {
  id: string;
  fullName: string;
  phone: string;
  addressLine1: string;
  addressLine2?: string | null;
  city: string;
  state: string;
  zipCode: string;
  country: string;
  isDefaultShipping: boolean;
}

export default function AccountAddressesPage() {
  const [addresses, setAddresses] = useState<AddressItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const [isAdding, setIsAdding] = useState(false);
  const [newAddr, setNewAddr] = useState({
    fullName: '',
    phone: '',
    addressLine1: '',
    addressLine2: '',
    city: '',
    state: 'CA',
    zipCode: '',
    country: 'US',
    isDefault: false,
  });

  const loadAddresses = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/account/addresses');
      const data = await res.json();
      if (data.success) {
        setAddresses(data.addresses || []);
      }
    } catch (err: any) {
      console.error('Failed to load addresses:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAddresses();
  }, []);

  const handleSetDefault = async (id: string) => {
    try {
      setActionLoading(true);
      setErrorMessage(null);
      setSuccessMessage(null);

      const res = await fetch('/api/account/addresses', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, isDefault: true }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to update default address.');
      }

      setSuccessMessage('Default delivery address updated.');
      await loadAddresses();
    } catch (err: any) {
      setErrorMessage(err.message || 'Error setting default address.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to remove this delivery address?')) return;

    try {
      setActionLoading(true);
      setErrorMessage(null);
      setSuccessMessage(null);

      const res = await fetch(`/api/account/addresses?id=${encodeURIComponent(id)}`, {
        method: 'DELETE',
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to delete address.');
      }

      setSuccessMessage('Address removed successfully.');
      await loadAddresses();
    } catch (err: any) {
      setErrorMessage(err.message || 'Error deleting address.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleAddSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setActionLoading(true);
    setErrorMessage(null);
    setSuccessMessage(null);

    try {
      const res = await fetch('/api/account/addresses', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newAddr),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to save address.');
      }

      setSuccessMessage('New address saved to your client portfolio.');
      setIsAdding(false);
      setNewAddr({
        fullName: '',
        phone: '',
        addressLine1: '',
        addressLine2: '',
        city: '',
        state: 'CA',
        zipCode: '',
        country: 'US',
        isDefault: false,
      });
      await loadAddresses();
    } catch (err: any) {
      setErrorMessage(err.message || 'Error saving address.');
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-zinc-200 dark:border-zinc-800 gap-4">
        <div>
          <h2 className="font-serif-luxury text-2xl font-bold text-zinc-900 dark:text-white">
            Delivery & Residence Vault
          </h2>
          <p className="text-xs text-zinc-600 dark:text-zinc-400 font-light">
            Manage your destination addresses for discreet, white-glove fulfillment.
          </p>
        </div>
        {!isAdding && (
          <button
            onClick={() => setIsAdding(true)}
            className="inline-flex items-center space-x-2 px-4 py-2 bg-amber-100 dark:bg-amber-950/60 border border-amber-500/40 text-amber-900 dark:text-amber-300 hover:bg-amber-200 dark:hover:bg-amber-500/20 text-xs tracking-wider uppercase font-semibold rounded transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>Add New Address</span>
          </button>
        )}
      </div>

      {successMessage && (
        <div className="p-3.5 bg-emerald-100 dark:bg-emerald-950/60 border border-emerald-500/40 rounded flex items-center space-x-2 text-xs text-emerald-900 dark:text-emerald-300">
          <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
          <span>{successMessage}</span>
        </div>
      )}

      {errorMessage && (
        <div className="p-3.5 bg-red-100 dark:bg-red-950/60 border border-red-500/50 rounded flex items-center space-x-2 text-xs text-red-900 dark:text-red-300">
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* Add New Address Drawer/Form */}
      {isAdding && (
        <div className="bg-white dark:bg-[#0C0C0E] border border-[#D4AF37]/40 dark:border-amber-500/40 rounded-lg p-6 sm:p-8 space-y-6 animate-in fade-in duration-200 shadow-[0_10px_35px_rgba(184,134,11,0.08)] dark:shadow-none">
          <div className="flex items-center justify-between pb-3 border-b border-zinc-200 dark:border-zinc-800">
            <h3 className="font-serif-luxury text-base font-bold text-amber-800 dark:text-amber-300 uppercase tracking-wider">
              Add New Delivery Residence
            </h3>
            <button
              onClick={() => setIsAdding(false)}
              className="text-xs text-zinc-500 dark:text-zinc-400 hover:text-black dark:hover:text-white"
            >
              Cancel
            </button>
          </div>

          <form onSubmit={handleAddSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs uppercase tracking-wider text-zinc-600 dark:text-zinc-400 mb-1 font-medium">
                Recipient Full Name *
              </label>
              <input
                type="text"
                required
                value={newAddr.fullName}
                onChange={(e) => setNewAddr({ ...newAddr, fullName: e.target.value })}
                placeholder="e.g. Victoria Sterling"
                className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-700 rounded px-3.5 py-2.5 text-xs text-zinc-900 dark:text-white focus:outline-none focus:border-amber-500 placeholder:text-zinc-400 dark:placeholder:text-zinc-600"
              />
            </div>

            <div>
              <label className="block text-xs uppercase tracking-wider text-zinc-600 dark:text-zinc-400 mb-1 font-medium">
                Contact Phone *
              </label>
              <input
                type="tel"
                required
                value={newAddr.phone}
                onChange={(e) => setNewAddr({ ...newAddr, phone: e.target.value })}
                placeholder="+1 (555) 019-2834"
                className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-700 rounded px-3.5 py-2.5 text-xs text-zinc-900 dark:text-white focus:outline-none focus:border-amber-500 font-mono placeholder:text-zinc-400 dark:placeholder:text-zinc-600"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs uppercase tracking-wider text-zinc-600 dark:text-zinc-400 mb-1 font-medium">
                Street Address *
              </label>
              <input
                type="text"
                required
                value={newAddr.addressLine1}
                onChange={(e) => setNewAddr({ ...newAddr, addressLine1: e.target.value })}
                placeholder="e.g. 9601 Wilshire Blvd, Suite 400"
                className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-700 rounded px-3.5 py-2.5 text-xs text-zinc-900 dark:text-white focus:outline-none focus:border-amber-500 placeholder:text-zinc-400 dark:placeholder:text-zinc-600"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs uppercase tracking-wider text-zinc-600 dark:text-zinc-400 mb-1 font-medium">
                Suite / Apartment / Floor (Optional)
              </label>
              <input
                type="text"
                value={newAddr.addressLine2}
                onChange={(e) => setNewAddr({ ...newAddr, addressLine2: e.target.value })}
                placeholder="Penthouse 4B"
                className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-700 rounded px-3.5 py-2.5 text-xs text-zinc-900 dark:text-white focus:outline-none focus:border-amber-500 placeholder:text-zinc-400 dark:placeholder:text-zinc-600"
              />
            </div>

            <div>
              <label className="block text-xs uppercase tracking-wider text-zinc-600 dark:text-zinc-400 mb-1 font-medium">
                City *
              </label>
              <input
                type="text"
                required
                value={newAddr.city}
                onChange={(e) => setNewAddr({ ...newAddr, city: e.target.value })}
                placeholder="Beverly Hills"
                className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-700 rounded px-3.5 py-2.5 text-xs text-zinc-900 dark:text-white focus:outline-none focus:border-amber-500 placeholder:text-zinc-400 dark:placeholder:text-zinc-600"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs uppercase tracking-wider text-zinc-600 dark:text-zinc-400 mb-1 font-medium">
                  State / Region *
                </label>
                <input
                  type="text"
                  required
                  value={newAddr.state}
                  onChange={(e) => setNewAddr({ ...newAddr, state: e.target.value })}
                  placeholder="CA"
                  className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-700 rounded px-3.5 py-2.5 text-xs text-zinc-900 dark:text-white focus:outline-none focus:border-amber-500 uppercase"
                />
              </div>
              <div>
                <label className="block text-xs uppercase tracking-wider text-zinc-600 dark:text-zinc-400 mb-1 font-medium">
                  ZIP / Postal *
                </label>
                <input
                  type="text"
                  required
                  value={newAddr.zipCode}
                  onChange={(e) => setNewAddr({ ...newAddr, zipCode: e.target.value })}
                  placeholder="90210"
                  className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-700 rounded px-3.5 py-2.5 text-xs text-zinc-900 dark:text-white focus:outline-none focus:border-amber-500 font-mono"
                />
              </div>
            </div>

            <div className="sm:col-span-2 flex items-center space-x-2 pt-2">
              <input
                type="checkbox"
                id="defaultCheck"
                checked={newAddr.isDefault}
                onChange={(e) => setNewAddr({ ...newAddr, isDefault: e.target.checked })}
                className="rounded border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-950 text-amber-500 focus:ring-amber-400"
              />
              <label htmlFor="defaultCheck" className="text-xs text-zinc-700 dark:text-zinc-300">
                Set as my default primary shipping address
              </label>
            </div>

            <div className="sm:col-span-2 pt-3 flex items-center justify-end space-x-3">
              <button
                type="button"
                onClick={() => setIsAdding(false)}
                className="px-4 py-2 text-xs text-zinc-500 dark:text-zinc-400 hover:text-black dark:hover:text-white"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={actionLoading}
                className="px-6 py-2.5 bg-gold-gradient text-black font-bold text-xs tracking-wider uppercase rounded shadow hover:brightness-110 disabled:opacity-50 flex items-center space-x-2"
              >
                {actionLoading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                <span>Save to Portfolio</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Address Cards Grid */}
      {loading ? (
        <div className="py-12 text-center text-xs text-zinc-600 dark:text-zinc-400 flex items-center justify-center space-x-2">
          <Loader2 className="w-4 h-4 animate-spin text-amber-700 dark:text-amber-400" />
          <span>Accessing encrypted address records...</span>
        </div>
      ) : addresses.length === 0 ? (
        <div className="bg-white dark:bg-[#0C0C0E] border border-zinc-200 dark:border-zinc-800 rounded-lg p-12 text-center space-y-4 shadow-sm">
          <MapPin className="w-10 h-10 text-zinc-400 dark:text-zinc-600 mx-auto" />
          <h3 className="font-serif-luxury text-lg font-bold text-zinc-900 dark:text-white">No Addresses Configured</h3>
          <p className="text-xs text-zinc-600 dark:text-zinc-400 font-light max-w-sm mx-auto">
            You have not added any delivery addresses yet. Add your preferred residence for seamless one-touch checkout.
          </p>
          <button
            onClick={() => setIsAdding(true)}
            className="inline-flex items-center space-x-2 px-6 py-2.5 bg-amber-100 dark:bg-amber-950/60 border border-amber-500/40 text-amber-900 dark:text-amber-300 hover:bg-amber-200 dark:hover:bg-amber-500/20 text-xs tracking-wider uppercase font-semibold rounded transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>Add Delivery Address</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {addresses.map((addr) => (
            <div
              key={addr.id}
              className={`bg-white dark:bg-[#0C0C0E] border rounded-lg p-6 space-y-4 relative flex flex-col justify-between transition-all shadow-[0_10px_35px_rgba(184,134,11,0.06)] dark:shadow-none ${
                addr.isDefaultShipping
                  ? 'border-[#D4AF37] dark:border-amber-500/50 shadow-[0_0_20px_rgba(212,175,55,0.1)]'
                  : 'border-zinc-200 dark:border-zinc-800 hover:border-zinc-300 dark:hover:border-zinc-700'
              }`}
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <MapPin className="w-4 h-4 text-amber-800 dark:text-amber-400" />
                    <span className="font-serif-luxury text-sm font-bold text-zinc-900 dark:text-white">
                      {addr.fullName}
                    </span>
                  </div>
                  {addr.isDefaultShipping ? (
                    <span className="px-2 py-0.5 bg-amber-100 dark:bg-amber-950 border border-amber-500 text-amber-900 dark:text-amber-300 text-[10px] uppercase font-bold tracking-wider rounded">
                      Default Delivery
                    </span>
                  ) : (
                    <button
                      onClick={() => handleSetDefault(addr.id)}
                      disabled={actionLoading}
                      className="text-[10px] text-zinc-500 hover:text-amber-800 dark:text-zinc-400 dark:hover:text-amber-400 uppercase tracking-wider font-medium transition-colors"
                    >
                      Make Default
                    </button>
                  )}
                </div>

                <div className="text-xs text-zinc-700 dark:text-zinc-300 font-light space-y-0.5 leading-relaxed">
                  <p>{addr.addressLine1}</p>
                  {addr.addressLine2 && <p>{addr.addressLine2}</p>}
                  <p>
                    {addr.city}, {addr.state} {addr.zipCode}
                  </p>
                  <p className="text-zinc-500">{addr.country}</p>
                </div>

                <div className="pt-2 border-t border-zinc-200 dark:border-zinc-800/80 text-[11px] text-zinc-600 dark:text-zinc-400 font-mono">
                  {addr.phone}
                </div>
              </div>

              <div className="flex items-center justify-end space-x-4 pt-3 border-t border-zinc-200 dark:border-zinc-800">
                <button
                  onClick={() => handleDelete(addr.id)}
                  disabled={actionLoading}
                  className="text-xs text-red-600 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300 flex items-center space-x-1 transition-colors"
                  title="Remove address"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Remove</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
