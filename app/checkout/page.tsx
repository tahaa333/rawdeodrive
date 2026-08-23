'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ShieldCheck,
  Lock,
  CreditCard,
  Truck,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  ArrowRight,
  Tag,
} from 'lucide-react';
import { useCart } from '@/lib/cart/CartContext';
import { formatPrice } from '@/lib/utils';
import { AnalyticsEvents } from '@/lib/analytics/events';

const US_STATES = [
  'AL', 'AK', 'AZ', 'AR', 'CA', 'CO', 'CT', 'DE', 'FL', 'GA',
  'HI', 'ID', 'IL', 'IN', 'IA', 'KS', 'KY', 'LA', 'ME', 'MD',
  'MA', 'MI', 'MN', 'MS', 'MO', 'MT', 'NE', 'NV', 'NH', 'NJ',
  'NM', 'NY', 'NC', 'ND', 'OH', 'OK', 'OR', 'PA', 'RI', 'SC',
  'SD', 'TN', 'TX', 'UT', 'VT', 'VA', 'WA', 'WV', 'WI', 'WY',
];

export default function CheckoutPage() {
  const router = useRouter();
  const { items, subtotal, appliedCoupon, clearCart } = useCart();

  // Form State
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    addressLine1: '',
    addressLine2: '',
    city: '',
    state: 'CA',
    zipCode: '',
    country: 'US',
  });

  const [paymentMethod, setPaymentMethod] = useState<'STRIPE' | 'PAYPAL'>('STRIPE');
  const [cardDetails, setCardDetails] = useState({
    cardNumber: '4242 •••• •••• 4242',
    expDate: '12/28',
    cvv: '888',
    cardholder: '',
  });

  const [isProcessing, setIsProcessing] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Dynamic calculations
  const discountedSubtotal = Math.max(0, subtotal - (appliedCoupon?.discountAmount || 0));
  const isFreeShipping = discountedSubtotal >= 75.0;
  const shippingCharge = isFreeShipping ? 0.0 : 7.95;
  const taxRate = 8.0; // 8.0% standard
  const estimatedTax = Number(((discountedSubtotal * taxRate) / 100).toFixed(2));
  const finalTotal = Number((discountedSubtotal + shippingCharge + estimatedTax).toFixed(2));

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleCardChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setCardDetails({ ...cardDetails, [e.target.name]: e.target.value });
  };

  const handleSubmitOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (items.length === 0) {
      setErrorMessage('Your luxury bag is empty.');
      return;
    }

    if (!formData.fullName || !formData.email || !formData.phone || !formData.addressLine1 || !formData.city || !formData.zipCode) {
      setErrorMessage('Please fill in all mandatory customer and delivery fields.');
      return;
    }

    setIsProcessing(true);

    try {
      // 1. Create order on server with verified prices and tax/shipping
      const res = await fetch('/api/checkout/create-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerName: formData.fullName,
          customerEmail: formData.email,
          customerPhone: formData.phone,
          shippingAddress: {
            fullName: formData.fullName,
            phone: formData.phone,
            addressLine1: formData.addressLine1,
            addressLine2: formData.addressLine2,
            city: formData.city,
            state: formData.state,
            zipCode: formData.zipCode,
            country: 'US',
          },
          items: items.map((i) => ({ productId: i.id, quantity: i.quantity })),
          couponCode: appliedCoupon?.code,
          paymentMethod,
        }),
      });

      const orderData = await res.json();

      if (!res.ok || !orderData.success) {
        throw new Error(orderData.error || 'Failed to process order.');
      }

      // 2. Simulate / Confirm Payment Capture on Server
      const confirmRes = await fetch('/api/payments/confirm', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          orderNumber: orderData.orderNumber,
          provider: paymentMethod,
          providerPaymentId:
            paymentMethod === 'STRIPE'
              ? orderData.stripe?.paymentIntentId || `pi_stripe_${Date.now()}`
              : orderData.paypal?.orderId || `paypal_${Date.now()}`,
          details: {
            brand: paymentMethod === 'STRIPE' ? 'Visa' : 'PayPal Vault',
            last4: '4242',
            payerEmail: formData.email,
          },
        }),
      });

      const confirmData = await confirmRes.json();

      if (!confirmRes.ok || !confirmData.success) {
        throw new Error(confirmData.error || 'Payment verification failed.');
      }

      // 3. Track Purchase Analytics Event
      AnalyticsEvents.purchase({
        orderNumber: orderData.orderNumber,
        totalAmount: orderData.totalAmount,
        taxAmount: estimatedTax,
        shippingAmount: shippingCharge,
        couponCode: appliedCoupon?.code,
        items,
      });

      // 4. Clear bag & redirect to confirmation
      clearCart();
      router.push(`/checkout/success?orderNumber=${orderData.orderNumber}`);
    } catch (err: any) {
      console.error('Checkout failed:', err);
      setErrorMessage(err.message || 'An unexpected error occurred during checkout.');
      setIsProcessing(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-[#050505] text-white pt-32 pb-20 text-center space-y-6">
        <h1 className="text-3xl font-serif-luxury text-gold-gradient">Your Bag is Empty</h1>
        <p className="text-sm text-zinc-400">Please add items to your cart before proceeding to checkout.</p>
        <Link
          href="/shop"
          className="inline-block px-8 py-3.5 bg-gold-gradient text-black font-bold text-xs uppercase tracking-widest rounded shadow-xl"
        >
          Explore Collection
        </Link>
      </div>
    );
  }

  return (
    <div className="bg-[#050505] text-white pt-28 pb-28 min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Checkout Header */}
        <div className="text-center space-y-3 mb-12">
          <div className="inline-flex items-center space-x-2 text-xs uppercase tracking-[0.3em] text-amber-400 font-semibold">
            <Lock className="w-3.5 h-3.5" />
            <span>256-Bit Encrypted Luxury Checkout</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-serif-luxury font-black text-gold-gradient tracking-tight">
            FINAL ORDER CONFIRMATION
          </h1>
          <p className="text-xs text-zinc-500 uppercase tracking-widest">
            USA Direct Destination · No Cash On Delivery
          </p>
        </div>

        <form onSubmit={handleSubmitOrder}>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
            {/* Customer & Shipping Form (7 cols) */}
            <div className="lg:col-span-7 space-y-8">
              {/* Section 1: Customer Identification */}
              <div className="bg-[#0C0C0E] border border-amber-500/20 rounded-lg p-6 sm:p-8 space-y-6">
                <div className="flex items-center space-x-3 pb-3 border-b border-zinc-800">
                  <div className="w-7 h-7 rounded-full bg-amber-950/60 border border-amber-500/40 text-amber-400 text-xs font-bold flex items-center justify-center">
                    1
                  </div>
                  <h2 className="font-serif-luxury text-lg font-bold text-white uppercase tracking-wider">
                    Customer Information
                  </h2>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="sm:col-span-2">
                    <label className="block text-xs uppercase tracking-wider text-zinc-400 mb-1.5">
                      Full Legal Name *
                    </label>
                    <input
                      type="text"
                      name="fullName"
                      value={formData.fullName}
                      onChange={handleChange}
                      placeholder="e.g. Victoria Sterling"
                      required
                      className="w-full bg-zinc-950 border border-zinc-700 rounded px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-amber-400 placeholder:text-zinc-600"
                    />
                  </div>

                  <div>
                    <label className="block text-xs uppercase tracking-wider text-zinc-400 mb-1.5">
                      Email Address (For Order Updates) *
                    </label>
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      placeholder="v.sterling@luxurymail.com"
                      required
                      className="w-full bg-zinc-950 border border-zinc-700 rounded px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-amber-400 placeholder:text-zinc-600"
                    />
                  </div>

                  <div>
                    <label className="block text-xs uppercase tracking-wider text-zinc-400 mb-1.5">
                      Mobile Phone Number *
                    </label>
                    <input
                      type="tel"
                      name="phone"
                      value={formData.phone}
                      onChange={handleChange}
                      placeholder="+1 (555) 019-2834"
                      required
                      className="w-full bg-zinc-950 border border-zinc-700 rounded px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-amber-400 placeholder:text-zinc-600"
                    />
                  </div>
                </div>
              </div>

              {/* Section 2: US Shipping Destination */}
              <div className="bg-[#0C0C0E] border border-amber-500/20 rounded-lg p-6 sm:p-8 space-y-6">
                <div className="flex items-center space-x-3 pb-3 border-b border-zinc-800">
                  <div className="w-7 h-7 rounded-full bg-amber-950/60 border border-amber-500/40 text-amber-400 text-xs font-bold flex items-center justify-center">
                    2
                  </div>
                  <h2 className="font-serif-luxury text-lg font-bold text-white uppercase tracking-wider">
                    USA Shipping Destination
                  </h2>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="sm:col-span-2">
                    <label className="block text-xs uppercase tracking-wider text-zinc-400 mb-1.5">
                      Street Address *
                    </label>
                    <input
                      type="text"
                      name="addressLine1"
                      value={formData.addressLine1}
                      onChange={handleChange}
                      placeholder="740 Park Avenue"
                      required
                      className="w-full bg-zinc-950 border border-zinc-700 rounded px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-amber-400 placeholder:text-zinc-600"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-xs uppercase tracking-wider text-zinc-400 mb-1.5">
                      Suite / Apartment / Floor (Optional)
                    </label>
                    <input
                      type="text"
                      name="addressLine2"
                      value={formData.addressLine2}
                      onChange={handleChange}
                      placeholder="Suite 14B"
                      className="w-full bg-zinc-950 border border-zinc-700 rounded px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-amber-400 placeholder:text-zinc-600"
                    />
                  </div>

                  <div>
                    <label className="block text-xs uppercase tracking-wider text-zinc-400 mb-1.5">
                      City *
                    </label>
                    <input
                      type="text"
                      name="city"
                      value={formData.city}
                      onChange={handleChange}
                      placeholder="New York"
                      required
                      className="w-full bg-zinc-950 border border-zinc-700 rounded px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-amber-400 placeholder:text-zinc-600"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-xs uppercase tracking-wider text-zinc-400 mb-1.5">
                        State *
                      </label>
                      <select
                        name="state"
                        value={formData.state}
                        onChange={handleChange}
                        className="w-full bg-zinc-950 border border-zinc-700 rounded px-3 py-2.5 text-xs text-white focus:outline-none focus:border-amber-400"
                      >
                        {US_STATES.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs uppercase tracking-wider text-zinc-400 mb-1.5">
                        ZIP Code *
                      </label>
                      <input
                        type="text"
                        name="zipCode"
                        value={formData.zipCode}
                        onChange={handleChange}
                        placeholder="10021"
                        required
                        className="w-full bg-zinc-950 border border-zinc-700 rounded px-3 py-2.5 text-xs text-white focus:outline-none focus:border-amber-400 placeholder:text-zinc-600"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Section 3: Payment Method Selector */}
              <div className="bg-[#0C0C0E] border border-amber-500/20 rounded-lg p-6 sm:p-8 space-y-6">
                <div className="flex items-center space-x-3 pb-3 border-b border-zinc-800">
                  <div className="w-7 h-7 rounded-full bg-amber-950/60 border border-amber-500/40 text-amber-400 text-xs font-bold flex items-center justify-center">
                    3
                  </div>
                  <h2 className="font-serif-luxury text-lg font-bold text-white uppercase tracking-wider">
                    Payment Method
                  </h2>
                </div>

                {/* Method Options */}
                <div className="grid grid-cols-2 gap-4">
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('STRIPE')}
                    className={`p-4 rounded border text-left flex flex-col justify-between space-y-2 transition-all ${
                      paymentMethod === 'STRIPE'
                        ? 'bg-amber-950/30 border-amber-400 shadow-[0_0_15px_rgba(212,175,55,0.2)]'
                        : 'bg-zinc-950 border-zinc-800 opacity-70 hover:opacity-100'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold uppercase tracking-wider text-white">
                        Credit / Debit Card
                      </span>
                      <CreditCard className="w-4 h-4 text-amber-400" />
                    </div>
                    <span className="text-[10px] text-zinc-400">
                      Stripe 256-Bit Vault (Visa, Mastercard, AMEX)
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPaymentMethod('PAYPAL')}
                    className={`p-4 rounded border text-left flex flex-col justify-between space-y-2 transition-all ${
                      paymentMethod === 'PAYPAL'
                        ? 'bg-amber-950/30 border-amber-400 shadow-[0_0_15px_rgba(212,175,55,0.2)]'
                        : 'bg-zinc-950 border-zinc-800 opacity-70 hover:opacity-100'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold uppercase tracking-wider text-white">
                        PayPal
                      </span>
                      <span className="text-xs font-bold text-[#0079C1]">PayPal</span>
                    </div>
                    <span className="text-[10px] text-zinc-400">
                      Express Checkout / Balance
                    </span>
                  </button>
                </div>

                {/* Card Fields Preview */}
                {paymentMethod === 'STRIPE' ? (
                  <div className="space-y-4 pt-4 border-t border-zinc-800/80">
                    <div>
                      <label className="block text-xs uppercase tracking-wider text-zinc-400 mb-1.5">
                        Card Number
                      </label>
                      <input
                        type="text"
                        name="cardNumber"
                        value={cardDetails.cardNumber}
                        onChange={handleCardChange}
                        className="w-full bg-zinc-950 border border-zinc-700 rounded px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-amber-400 font-mono"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs uppercase tracking-wider text-zinc-400 mb-1.5">
                          Expiration Date
                        </label>
                        <input
                          type="text"
                          name="expDate"
                          value={cardDetails.expDate}
                          onChange={handleCardChange}
                          placeholder="MM/YY"
                          className="w-full bg-zinc-950 border border-zinc-700 rounded px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-amber-400 font-mono"
                        />
                      </div>
                      <div>
                        <label className="block text-xs uppercase tracking-wider text-zinc-400 mb-1.5">
                          Security CVV
                        </label>
                        <input
                          type="password"
                          name="cvv"
                          value={cardDetails.cvv}
                          onChange={handleCardChange}
                          placeholder="•••"
                          maxLength={4}
                          className="w-full bg-zinc-950 border border-zinc-700 rounded px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-amber-400 font-mono"
                        />
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="p-4 bg-zinc-950 border border-zinc-800 rounded text-center text-xs text-zinc-400">
                    You will be connected to PayPal to authenticate your transaction safely.
                  </div>
                )}
              </div>
            </div>

            {/* Order Summary Column (5 cols) */}
            <div className="lg:col-span-5 space-y-6">
              <div className="bg-[#0C0C0E] border border-amber-500/30 rounded-lg p-6 sm:p-8 space-y-6 sticky top-28 shadow-2xl">
                <h3 className="font-serif-luxury text-lg font-bold text-gold-gradient uppercase tracking-wider">
                  Order Review ({items.length} {items.length === 1 ? 'Item' : 'Items'})
                </h3>

                {/* Items Mini List */}
                <div className="divide-y divide-zinc-800/80 max-h-60 overflow-y-auto pr-2 space-y-3">
                  {items.map((item) => (
                    <div key={item.id} className="pt-3 first:pt-0 flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <div className="relative w-12 h-14 bg-zinc-950 rounded border border-zinc-800 p-1 flex-shrink-0">
                          <Image
                            src={item.thumbnailUrl || '/assets/images/s3x-cophee.png'}
                            alt={item.name}
                            fill
                            className="object-contain p-1"
                          />
                        </div>
                        <div>
                          <h4 className="text-xs font-bold text-white line-clamp-1">{item.name}</h4>
                          <span className="text-[10px] text-zinc-500">
                            Qty: {item.quantity} × {formatPrice(item.salePrice || item.price)}
                          </span>
                        </div>
                      </div>
                      <span className="text-xs font-bold text-amber-400">
                        {formatPrice((item.salePrice || item.price) * item.quantity)}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Price Breakdown */}
                <div className="space-y-3 text-xs text-zinc-400 border-t border-zinc-800 pt-4">
                  <div className="flex justify-between">
                    <span>Subtotal</span>
                    <span className="text-white font-semibold">{formatPrice(subtotal)}</span>
                  </div>

                  {appliedCoupon && (
                    <div className="flex justify-between text-amber-300">
                      <span>Privilege Code ({appliedCoupon.code})</span>
                      <span>-{formatPrice(appliedCoupon.discountAmount)}</span>
                    </div>
                  )}

                  <div className="flex justify-between">
                    <span>US Domestic Shipping</span>
                    <span className="text-white">
                      {isFreeShipping ? (
                        <span className="text-amber-400 font-bold">COMPLIMENTARY</span>
                      ) : (
                        formatPrice(shippingCharge)
                      )}
                    </span>
                  </div>

                  <div className="flex justify-between">
                    <span>Estimated US Sales Tax (8.0%)</span>
                    <span className="text-white">{formatPrice(estimatedTax)}</span>
                  </div>

                  <div className="flex justify-between text-lg font-bold text-amber-400 pt-4 border-t border-zinc-800">
                    <span>Total Amount (USD)</span>
                    <span>{formatPrice(finalTotal)}</span>
                  </div>
                </div>

                {errorMessage && (
                  <div className="p-3 bg-red-950/60 border border-red-500/50 rounded text-xs text-red-300 flex items-center space-x-2">
                    <AlertCircle className="w-4 h-4 flex-shrink-0" />
                    <span>{errorMessage}</span>
                  </div>
                )}

                {/* Submit Action Button */}
                <button
                  type="submit"
                  disabled={isProcessing}
                  className="w-full py-4 bg-gold-gradient text-black font-extrabold text-xs tracking-[0.25em] uppercase rounded-sm shadow-[0_0_30px_rgba(212,175,55,0.4)] hover:brightness-110 active:scale-95 transition-all flex items-center justify-center space-x-2 disabled:opacity-50"
                >
                  {isProcessing ? (
                    <span>AUTHORIZING VAULT TRANSACTION...</span>
                  ) : (
                    <>
                      <span>PAY {formatPrice(finalTotal)} & PLACE ORDER</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>

                <p className="text-[10px] text-zinc-500 text-center leading-relaxed">
                  By clicking Place Order, you confirm your acceptance of the RAWdeoDRIVE™ Terms & Conditions and Privacy Policy. Direct fulfillment in the United States.
                </p>
              </div>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
