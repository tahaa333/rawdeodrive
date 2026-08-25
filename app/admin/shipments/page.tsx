'use client';

import React, { useState, useEffect } from 'react';
import {
  Truck,
  CheckCircle2,
  Package,
  Clock,
  MapPin,
  Send,
  AlertCircle,
  ExternalLink,
  RefreshCw,
  Loader2,
} from 'lucide-react';
import { formatPrice, formatDate } from '@/lib/utils';

export default function AdminShipmentsPage() {
  const [orders, setOrders] = useState<any[]>([]);
  const [selectedOrderNumber, setSelectedOrderNumber] = useState('');
  const [loading, setLoading] = useState(true);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/admin/orders');
      const json = await res.json();
      if (json.success && Array.isArray(json.orders)) {
        // Exclude refunded or cancelled orders from shipment dispatching
        const dispatchableOrders = json.orders.filter(
          (o: any) => o.orderStatus !== 'REFUNDED' && o.paymentStatus !== 'REFUNDED' && o.orderStatus !== 'CANCELLED'
        );
        setOrders(dispatchableOrders);
        if (dispatchableOrders.length > 0) {
          if (!dispatchableOrders.some((o: any) => o.orderNumber === selectedOrderNumber)) {
            setSelectedOrderNumber(dispatchableOrders[0].orderNumber);
          }
        } else {
          setSelectedOrderNumber('');
        }
      }
    } catch (err) {
      console.error('Failed to load orders for shipments:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const [form, setForm] = useState({
    courierName: 'USPS Priority Express',
    trackingNumber: '1Z9999999999999999',
    trackingUrl: 'https://www.ups.com/track?tracknum=1Z9999999999999999',
    status: 'IN_TRANSIT' as 'PACKED' | 'SHIPPED' | 'IN_TRANSIT' | 'OUT_FOR_DELIVERY' | 'DELIVERED',
    location: 'Distribution Hub, New York',
    notes: 'Package cleared sorting facility. On schedule for priority delivery.',
  });

  const [isUpdating, setIsUpdating] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const selectedOrder = orders.find((o) => o.orderNumber === selectedOrderNumber);

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedOrderNumber) return;

    setIsUpdating(true);
    setErrorMsg(null);
    setSuccessMsg(null);

    try {
      const res = await fetch('/api/admin/shipments/update', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          orderNumber: selectedOrderNumber,
          ...form,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to update shipment.');
      }

      setSuccessMsg(data.message);
      fetchOrders();
    } catch (err: any) {
      setErrorMsg(err.message || 'Error occurred.');
    } finally {
      setIsUpdating(false);
    }
  };

  const address = selectedOrder?.shippingAddressSnapshot || selectedOrder?.shippingAddress || {};

  return (
    <div className="space-y-10">
      {/* Header */}
      <div className="pb-6 border-b border-zinc-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center space-x-2 text-[10px] uppercase tracking-[0.3em] text-amber-400 font-bold mb-1">
            <Truck className="w-3.5 h-3.5" />
            <span>Fulfillment Logistics Console</span>
          </div>
          <h1 className="font-serif-luxury text-3xl font-black text-white">
            Manual Shipment & Tracking Management
          </h1>
          <p className="text-xs text-zinc-400 font-light">
            Assign courier numbers and advance shipment milestones. Refunded and cancelled orders are automatically excluded.
          </p>
        </div>

        <button
          onClick={fetchOrders}
          disabled={loading}
          className="px-4 py-2.5 bg-zinc-900 border border-zinc-700 hover:border-amber-400 text-zinc-300 hover:text-white text-xs rounded transition-all flex items-center space-x-2 self-start sm:self-auto"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin text-amber-400' : ''}`} />
          <span>{loading ? 'Syncing...' : 'Sync Shipments'}</span>
        </button>
      </div>

      {successMsg && (
        <div className="p-4 bg-emerald-950/70 border border-emerald-500/50 rounded flex items-center space-x-3 text-xs text-emerald-300">
          <CheckCircle2 className="w-5 h-5 flex-shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {errorMsg && (
        <div className="p-4 bg-red-950/70 border border-red-500/50 rounded flex items-center space-x-3 text-xs text-red-300">
          <AlertCircle className="w-5 h-5 flex-shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {orders.length === 0 && !loading ? (
        <div className="p-12 bg-[#0A0A0D] border border-zinc-800 rounded-lg text-center space-y-3">
          <Package className="w-8 h-8 text-zinc-600 mx-auto" />
          <h3 className="text-sm font-bold text-white uppercase tracking-wider">No Dispatchable Orders Pending</h3>
          <p className="text-xs text-zinc-500 max-w-md mx-auto">
            All active client orders have either been fulfilled, or are marked as refunded/cancelled.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Form Column (6 cols) */}
          <div className="lg:col-span-6 bg-[#0A0A0D] border border-amber-500/30 rounded-lg p-6 sm:p-8 space-y-6 shadow-xl">
            <h2 className="font-serif-luxury text-lg font-bold text-gold-gradient uppercase tracking-wider">
              Dispatch Telemetry Control
            </h2>

            <form onSubmit={handleUpdate} className="space-y-4">
              <div>
                <label className="block text-xs uppercase tracking-wider text-zinc-400 mb-1.5 font-medium">
                  Select Customer Order *
                </label>
                <select
                  value={selectedOrderNumber}
                  onChange={(e) => setSelectedOrderNumber(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-700 rounded px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-amber-400 font-mono"
                >
                  {orders.map((o) => (
                    <option key={o.id} value={o.orderNumber}>
                      {o.orderNumber} — {o.customerName} ({formatPrice(o.totalAmount)})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs uppercase tracking-wider text-zinc-400 mb-1.5 font-medium">
                    Courier Name *
                  </label>
                  <select
                    value={form.courierName}
                    onChange={(e) => setForm({ ...form, courierName: e.target.value })}
                    className="w-full bg-zinc-950 border border-zinc-700 rounded px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-amber-400"
                  >
                    <option value="USPS Priority Express">USPS Priority Express</option>
                    <option value="UPS Ground / Next Day">UPS Ground / Next Day</option>
                    <option value="FedEx Express Priority">FedEx Express Priority</option>
                    <option value="DHL Express Domestic">DHL Express Domestic</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs uppercase tracking-wider text-zinc-400 mb-1.5 font-medium">
                    Shipment Stage *
                  </label>
                  <select
                    value={form.status}
                    onChange={(e) => setForm({ ...form, status: e.target.value as any })}
                    className="w-full bg-zinc-950 border border-zinc-700 rounded px-3.5 py-2.5 text-xs text-amber-300 font-bold focus:outline-none focus:border-amber-400 uppercase"
                  >
                    <option value="PACKED">PACKED & SEALED</option>
                    <option value="SHIPPED">DISPATCHED (SHIPPED)</option>
                    <option value="IN_TRANSIT">IN TRANSIT</option>
                    <option value="OUT_FOR_DELIVERY">OUT FOR DELIVERY</option>
                    <option value="DELIVERED">DELIVERED</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wider text-zinc-400 mb-1.5 font-medium">
                  Courier Tracking Number *
                </label>
                <input
                  type="text"
                  required
                  value={form.trackingNumber}
                  onChange={(e) => setForm({ ...form, trackingNumber: e.target.value })}
                  placeholder="1Z9999999999999999"
                  className="w-full bg-zinc-950 border border-zinc-700 rounded px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-amber-400 font-mono"
                />
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wider text-zinc-400 mb-1.5 font-medium">
                  Live Courier Portal URL (Optional)
                </label>
                <input
                  type="url"
                  value={form.trackingUrl}
                  onChange={(e) => setForm({ ...form, trackingUrl: e.target.value })}
                  placeholder="https://www.ups.com/track?tracknum=..."
                  className="w-full bg-zinc-950 border border-zinc-700 rounded px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-amber-400"
                />
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wider text-zinc-400 mb-1.5 font-medium">
                  Current Physical Location
                </label>
                <input
                  type="text"
                  value={form.location}
                  onChange={(e) => setForm({ ...form, location: e.target.value })}
                  placeholder="Distribution Hub, Maspeth NY"
                  className="w-full bg-zinc-950 border border-zinc-700 rounded px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-amber-400"
                />
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wider text-zinc-400 mb-1.5 font-medium">
                  Milestone Notes / Customer Remarks
                </label>
                <textarea
                  rows={3}
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                  placeholder="Dispatched from laboratory. Expected arrival in 2 business days."
                  className="w-full bg-zinc-950 border border-zinc-700 rounded p-3 text-xs text-white focus:outline-none focus:border-amber-400"
                />
              </div>

              <button
                type="submit"
                disabled={isUpdating || !selectedOrderNumber}
                className="w-full py-4 bg-gold-gradient text-black font-extrabold text-xs tracking-[0.25em] uppercase rounded-sm shadow-[0_0_20px_rgba(212,175,55,0.3)] hover:brightness-110 active:scale-95 transition-all flex items-center justify-center space-x-2 disabled:opacity-50"
              >
                {isUpdating ? (
                  <span>SYNCHRONIZING TELEMETRY & SENDING EMAIL...</span>
                ) : (
                  <>
                    <span>UPDATE SHIPMENT & DISPATCH EMAIL</span>
                    <Send className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>
          </div>

          {/* Selected Order Summary Card (6 cols) */}
          <div className="lg:col-span-6 space-y-6">
            {selectedOrder && (
              <div className="bg-[#0A0A0D] border border-zinc-800 rounded-lg p-6 sm:p-8 space-y-6">
                <div className="flex items-center justify-between pb-4 border-b border-zinc-800">
                  <div>
                    <span className="text-[10px] uppercase tracking-widest text-amber-400 font-bold block">
                      Order Overview
                    </span>
                    <h3 className="font-mono text-xl font-bold text-white">
                      {selectedOrder.orderNumber}
                    </h3>
                  </div>
                  <span className="px-3 py-1 bg-amber-950/60 border border-amber-500/40 text-amber-300 text-xs font-bold uppercase rounded">
                    {selectedOrder.shipmentStatus}
                  </span>
                </div>

                {/* Customer Info */}
                <div className="grid grid-cols-2 gap-4 text-xs">
                  <div>
                    <span className="text-zinc-500 block uppercase tracking-wider text-[10px]">Client</span>
                    <strong className="text-white">{selectedOrder.customerName}</strong>
                  </div>
                  <div>
                    <span className="text-zinc-500 block uppercase tracking-wider text-[10px]">Email</span>
                    <span className="text-zinc-300">{selectedOrder.customerEmail}</span>
                  </div>
                  <div>
                    <span className="text-zinc-500 block uppercase tracking-wider text-[10px]">Phone</span>
                    <span className="text-zinc-300 font-mono">{selectedOrder.customerPhone}</span>
                  </div>
                  <div>
                    <span className="text-zinc-500 block uppercase tracking-wider text-[10px]">Order Value</span>
                    <strong className="text-amber-400 font-mono">{formatPrice(selectedOrder.totalAmount)}</strong>
                  </div>
                </div>

                {/* Shipping Destination */}
                <div className="p-4 bg-zinc-950 rounded border border-zinc-800 text-xs space-y-1">
                  <span className="text-[10px] uppercase tracking-widest text-amber-400 font-bold block">
                    Delivery Destination Snapshot:
                  </span>
                  <p className="text-white font-medium">{selectedOrder.customerName || address.fullName}</p>
                  <p className="text-zinc-400">{address.addressLine1 || address.address || 'Address on file'}</p>
                  {address.city && (
                    <p className="text-zinc-400">
                      {address.city}, {address.state} {address.zipCode}
                    </p>
                  )}
                  <p className="text-zinc-500 uppercase font-mono text-[10px]">{address.country || 'United States'}</p>
                </div>

                {/* Events History */}
                <div className="space-y-3 pt-2">
                  <h4 className="text-xs uppercase tracking-wider text-amber-400 font-bold">
                    Logged Tracking Events ({selectedOrder.shipments?.[0]?.events?.length || 0})
                  </h4>
                  <div className="space-y-2 max-h-48 overflow-y-auto pr-2">
                    {selectedOrder.shipments?.[0]?.events?.map((evt: any, idx: number) => (
                      <div key={idx} className="p-3 bg-zinc-950 rounded text-xs space-y-0.5 border border-zinc-800/80">
                        <div className="flex justify-between font-bold text-white">
                          <span>{evt.status}</span>
                          <span className="text-[10px] text-zinc-500 font-mono">{formatDate(evt.eventTimestamp || evt.createdAt || evt.timestamp)}</span>
                        </div>
                        <p className="text-zinc-400">{evt.description}</p>
                        {evt.location && <span className="text-[10px] text-amber-400 block">{evt.location}</span>}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
