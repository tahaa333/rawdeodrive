'use client';

import React, { useState, useEffect, useRef } from 'react';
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
  Loader2,
} from 'lucide-react';
import { useCart } from '@/lib/cart/CartContext';
import { formatPrice } from '@/lib/utils';
import { AnalyticsEvents } from '@/lib/analytics/events';
import StripeElementsCheckout from '@/components/checkout/StripeElementsCheckout';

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
  const [clientSecret, setClientSecret] = useState<string | null>(null);
  const [paymentIntentId, setPaymentIntentId] = useState<string | null>(null);
  const paymentIntentIdRef = useRef<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [storeRules, setStoreRules] = useState({
    cartOfferEnabled: false,
    cartOfferType: 'FIXED_DISCOUNT',
    cartOfferValue: '20',
    cartOfferThreshold: 100.0,
    cartOfferHeadline: 'GET $20 OFF ON ORDERS ABOVE $100',
    taxRate: 8.0,
    shippingBaseRate: 7.95,
  });

  useEffect(() => {
    async function loadStoreRules() {
      try {
        const res = await fetch('/api/settings', { cache: 'no-store' });
        const data = await res.json();
        if (data.success && data.settings) {
          setStoreRules({
            cartOfferEnabled: Boolean(data.settings.cartOfferEnabled),
            cartOfferType: data.settings.cartOfferType || 'FIXED_DISCOUNT',
            cartOfferValue: String(data.settings.cartOfferValue || '20'),
            cartOfferThreshold: Number(data.settings.cartOfferThreshold) || 100.0,
            cartOfferHeadline: data.settings.cartOfferHeadline || '',
            taxRate: Number(data.settings.taxRate) || 8.0,
            shippingBaseRate: Number(data.settings.shippingBaseRate) || 7.95,
          });
        }
      } catch (e) {
        console.warn('Failed to load store rules:', e);
      }
    }
    loadStoreRules();
  }, []);

  // Dynamic calculations
  const rawSubtotal = subtotal;
  const couponDiscount = appliedCoupon?.discountAmount || 0;

  let offerDiscount = 0;
  if (storeRules.cartOfferEnabled) {
    const threshold = storeRules.cartOfferThreshold || 0;
    const isUnlocked = threshold === 0 || rawSubtotal >= threshold;
    if (isUnlocked) {
      const valNum = parseFloat(storeRules.cartOfferValue) || 0;
      if (storeRules.cartOfferType === 'PERCENT_DISCOUNT') {
        offerDiscount = Number(((rawSubtotal * valNum) / 100).toFixed(2));
      } else if (storeRules.cartOfferType === 'FIXED_DISCOUNT') {
        offerDiscount = Number(Math.min(rawSubtotal, valNum).toFixed(2));
      }
    }
  }

  const totalDiscounts = Number((couponDiscount + offerDiscount).toFixed(2));
  const subtotalAfterDiscounts = Math.max(0, Number((rawSubtotal - totalDiscounts).toFixed(2)));

  const isFreeShipping =
    storeRules.cartOfferEnabled &&
    storeRules.cartOfferType === 'FREE_SHIPPING' &&
    (storeRules.cartOfferThreshold === 0 || rawSubtotal >= storeRules.cartOfferThreshold);

  const shippingCharge = isFreeShipping ? 0.0 : storeRules.shippingBaseRate;
  const estimatedTax = Number(((subtotalAfterDiscounts * storeRules.taxRate) / 100).toFixed(2));
  const finalTotal = Number((subtotalAfterDiscounts + shippingCharge + estimatedTax).toFixed(2));

  // Keep paymentIntentId ref synced
  useEffect(() => {
    paymentIntentIdRef.current = paymentIntentId;
  }, [paymentIntentId]);

  // Autofill Logged-In User Information and Default Address (Strict Login Enforcement)
  useEffect(() => {
    async function loadUserData() {
      try {
        const [profileRes, addrRes] = await Promise.all([
          fetch('/api/account/profile'),
          fetch('/api/account/addresses'),
        ]);

        if (profileRes.status === 401) {
          router.push('/login?redirect=/checkout');
          return;
        }

        const profileData = await profileRes.json();
        const addrData = await addrRes.json();

        if (profileData.success && profileData.user) {
          const user = profileData.user;
          const addresses = addrData.success ? addrData.addresses || [] : [];
          const defaultAddr = addresses.find((a: any) => a.isDefaultShipping) || addresses[0];

          setFormData((prev) => ({
            ...prev,
            fullName: defaultAddr?.fullName || user.name || prev.fullName,
            email: user.email || prev.email,
            phone: defaultAddr?.phone || user.phone || prev.phone,
            addressLine1: defaultAddr?.addressLine1 || prev.addressLine1,
            addressLine2: defaultAddr?.addressLine2 || prev.addressLine2,
            city: defaultAddr?.city || prev.city,
            state: defaultAddr?.state || prev.state,
            zipCode: defaultAddr?.zipCode || prev.zipCode,
            country: defaultAddr?.country || prev.country,
          }));
        }
      } catch (err) {
        console.warn('Could not prefill user checkout profile:', err);
      }
    }

    loadUserData();
  }, [router]);

  // Initialize or update Stripe Client Secret when items or coupon changes
  useEffect(() => {
    if (items.length === 0) return;

    let isMounted = true;
    async function initStripeIntent() {
      try {
        const res = await fetch('/api/checkout/init-intent', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            items,
            couponCode: appliedCoupon?.code,
            email: formData.email || undefined,
            existingPaymentIntentId: paymentIntentIdRef.current || undefined,
          }),
        });

        const data = await res.json();
        if (isMounted && data.success) {
          if (data.clientSecret) setClientSecret(data.clientSecret);
          if (data.paymentIntentId) setPaymentIntentId(data.paymentIntentId);
        }
      } catch (err) {
        console.error('Failed to initialize Stripe PaymentIntent:', err);
      }
    }

    initStripeIntent();

    return () => {
      isMounted = false;
    };
  }, [items, appliedCoupon?.code]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handlePayPalCheckout = async () => {
    setErrorMessage(null);

    if (items.length === 0) {
      setErrorMessage('Your bag is empty.');
      return;
    }

    if (!formData.fullName || !formData.email || !formData.phone || !formData.addressLine1 || !formData.city || !formData.zipCode) {
      setErrorMessage('Please complete all mandatory delivery address fields.');
      return;
    }

    setIsProcessing(true);

    try {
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
          paymentMethod: 'PAYPAL',
        }),
      });

      const orderData = await res.json();
      if (!res.ok || !orderData.success) {
        throw new Error(orderData.error || 'Failed to initialize PayPal order.');
      }

      // Confirm PayPal order
      const confirmRes = await fetch('/api/payments/confirm', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          orderNumber: orderData.orderNumber,
          provider: 'PAYPAL',
          providerPaymentId: orderData.paypal?.orderId || `paypal_${Date.now()}`,
          details: {
            payerEmail: formData.email,
          },
        }),
      });

      const confirmData = await confirmRes.json();
      if (!confirmRes.ok || !confirmData.success) {
        throw new Error(confirmData.error || 'PayPal verification failed.');
      }

      AnalyticsEvents.purchase({
        orderNumber: orderData.orderNumber,
        totalAmount: orderData.totalAmount,
        taxAmount: estimatedTax,
        shippingAmount: shippingCharge,
        couponCode: appliedCoupon?.code,
        items,
      });

      clearCart();
      router.push(`/checkout/success?orderNumber=${orderData.orderNumber}`);
    } catch (err: any) {
      console.error('PayPal checkout error:', err);
      setErrorMessage(err.message || 'PayPal transaction failed.');
      setIsProcessing(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-[#050505] dark:bg-[#050505] bg-[#FAF4EB] text-[#18130E] dark:text-white pt-32 pb-20 text-center space-y-6">
        <h1 className="text-3xl font-serif-luxury text-gold-gradient">Your Bag is Empty</h1>
        <p className="text-sm text-zinc-600 dark:text-zinc-400">Please add items to your cart before proceeding to checkout.</p>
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
    <div className="bg-[#050505] dark:bg-[#050505] bg-[#FAF4EB] text-[#18130E] dark:text-white pt-28 pb-28 min-h-screen transition-colors duration-500">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Checkout Header */}
        <div className="text-center space-y-3 mb-12">
          <div className="inline-flex items-center space-x-2 text-xs uppercase tracking-[0.3em] text-amber-800 dark:text-amber-400 font-semibold">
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

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* Customer & Shipping Form (7 cols) */}
          <div className="lg:col-span-7 space-y-8">
            {/* Section 1: Customer Identification */}
            <div className="bg-white dark:bg-[#0C0C0E] border border-[#D4AF37]/35 dark:border-amber-500/20 rounded-lg p-6 sm:p-8 space-y-6 shadow-[0_10px_35px_rgba(184,134,11,0.06)] dark:shadow-none">
              <div className="flex items-center space-x-3 pb-3 border-b border-zinc-200 dark:border-zinc-800">
                <div className="w-7 h-7 rounded-full bg-amber-100 dark:bg-amber-950/60 border border-amber-500 text-amber-900 dark:text-amber-400 text-xs font-bold flex items-center justify-center">
                  1
                </div>
                <h2 className="font-serif-luxury text-lg font-bold text-zinc-900 dark:text-white uppercase tracking-wider">
                  Customer Information
                </h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-xs uppercase tracking-wider text-zinc-600 dark:text-zinc-400 mb-1.5 font-medium">
                    Full Legal Name *
                  </label>
                  <input
                    type="text"
                    name="fullName"
                    value={formData.fullName}
                    onChange={handleChange}
                    placeholder="e.g. Victoria Sterling"
                    required
                    className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-700 rounded px-3.5 py-2.5 text-xs text-zinc-900 dark:text-white focus:outline-none focus:border-amber-500 placeholder:text-zinc-400 dark:placeholder:text-zinc-600"
                  />
                </div>

                <div>
                  <label className="block text-xs uppercase tracking-wider text-zinc-600 dark:text-zinc-400 mb-1.5 font-medium">
                    Email Address (For Order Confirmation & Tracking) *
                  </label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="v.sterling@luxurymail.com"
                    required
                    className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-700 rounded px-3.5 py-2.5 text-xs text-zinc-900 dark:text-white focus:outline-none focus:border-amber-500 placeholder:text-zinc-400 dark:placeholder:text-zinc-600"
                  />
                </div>

                <div>
                  <label className="block text-xs uppercase tracking-wider text-zinc-600 dark:text-zinc-400 mb-1.5 font-medium">
                    Mobile Phone Number *
                  </label>
                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    placeholder="+1 (555) 019-2834"
                    required
                    className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-700 rounded px-3.5 py-2.5 text-xs text-zinc-900 dark:text-white focus:outline-none focus:border-amber-500 placeholder:text-zinc-400 dark:placeholder:text-zinc-600"
                  />
                </div>
              </div>
            </div>

            {/* Section 2: US Shipping Destination */}
            <div className="bg-white dark:bg-[#0C0C0E] border border-[#D4AF37]/35 dark:border-amber-500/20 rounded-lg p-6 sm:p-8 space-y-6 shadow-[0_10px_35px_rgba(184,134,11,0.06)] dark:shadow-none">
              <div className="flex items-center space-x-3 pb-3 border-b border-zinc-200 dark:border-zinc-800">
                <div className="w-7 h-7 rounded-full bg-amber-100 dark:bg-amber-950/60 border border-amber-500 text-amber-900 dark:text-amber-400 text-xs font-bold flex items-center justify-center">
                  2
                </div>
                <h2 className="font-serif-luxury text-lg font-bold text-zinc-900 dark:text-white uppercase tracking-wider">
                  USA Shipping Destination
                </h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-xs uppercase tracking-wider text-zinc-600 dark:text-zinc-400 mb-1.5 font-medium">
                    Street Address *
                  </label>
                  <input
                    type="text"
                    name="addressLine1"
                    value={formData.addressLine1}
                    onChange={handleChange}
                    placeholder="740 Park Avenue"
                    required
                    className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-700 rounded px-3.5 py-2.5 text-xs text-zinc-900 dark:text-white focus:outline-none focus:border-amber-500 placeholder:text-zinc-400 dark:placeholder:text-zinc-600"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs uppercase tracking-wider text-zinc-600 dark:text-zinc-400 mb-1.5 font-medium">
                    Suite / Apartment / Floor (Optional)
                  </label>
                  <input
                    type="text"
                    name="addressLine2"
                    value={formData.addressLine2}
                    onChange={handleChange}
                    placeholder="Suite 14B"
                    className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-700 rounded px-3.5 py-2.5 text-xs text-zinc-900 dark:text-white focus:outline-none focus:border-amber-500 placeholder:text-zinc-400 dark:placeholder:text-zinc-600"
                  />
                </div>

                <div>
                  <label className="block text-xs uppercase tracking-wider text-zinc-600 dark:text-zinc-400 mb-1.5 font-medium">
                    City *
                  </label>
                  <input
                    type="text"
                    name="city"
                    value={formData.city}
                    onChange={handleChange}
                    placeholder="New York"
                    required
                    className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-700 rounded px-3.5 py-2.5 text-xs text-zinc-900 dark:text-white focus:outline-none focus:border-amber-500 placeholder:text-zinc-400 dark:placeholder:text-zinc-600"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-xs uppercase tracking-wider text-zinc-600 dark:text-zinc-400 mb-1.5 font-medium">
                      State *
                    </label>
                    <select
                      name="state"
                      value={formData.state}
                      onChange={handleChange}
                      className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-700 rounded px-3 py-2.5 text-xs text-zinc-900 dark:text-white focus:outline-none focus:border-amber-500"
                    >
                      {US_STATES.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs uppercase tracking-wider text-zinc-600 dark:text-zinc-400 mb-1.5 font-medium">
                      ZIP Code *
                    </label>
                    <input
                      type="text"
                      name="zipCode"
                      value={formData.zipCode}
                      onChange={handleChange}
                      placeholder="10021"
                      required
                      className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-700 rounded px-3 py-2.5 text-xs text-zinc-900 dark:text-white focus:outline-none focus:border-amber-500 placeholder:text-zinc-400 dark:placeholder:text-zinc-600 font-mono"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Section 3: Payment Method & Stripe Elements */}
            <div className="bg-white dark:bg-[#0C0C0E] border border-[#D4AF37]/35 dark:border-amber-500/20 rounded-lg p-6 sm:p-8 space-y-6 shadow-[0_10px_35px_rgba(184,134,11,0.06)] dark:shadow-none">
              <div className="flex items-center space-x-3 pb-3 border-b border-zinc-200 dark:border-zinc-800">
                <div className="w-7 h-7 rounded-full bg-amber-100 dark:bg-amber-950/60 border border-amber-500 text-amber-900 dark:text-amber-400 text-xs font-bold flex items-center justify-center">
                  3
                </div>
                <h2 className="font-serif-luxury text-lg font-bold text-zinc-900 dark:text-white uppercase tracking-wider">
                  Payment Method
                </h2>
              </div>

              {/* Method Options */}
              <div className="grid grid-cols-1 gap-4">
                <button
                  type="button"
                  onClick={() => setPaymentMethod('STRIPE')}
                  className="p-4 rounded border text-left flex flex-col justify-between space-y-2 bg-amber-50/80 dark:bg-amber-950/30 border-amber-400 shadow-[0_0_15px_rgba(212,175,55,0.15)] transition-all cursor-default"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-wider text-zinc-900 dark:text-white">
                      Credit / Debit Card (Stripe Secure Vault)
                    </span>
                    <CreditCard className="w-4 h-4 text-amber-700 dark:text-amber-400" />
                  </div>
                  <span className="text-[10px] text-zinc-600 dark:text-zinc-400">
                    256-Bit SSL Encrypted · Visa, Mastercard, American Express, Apple Pay & Google Pay
                  </span>
                </button>
              </div>

              {/* Payment Section Renders */}
              {paymentMethod === 'STRIPE' ? (
                <div className="pt-2">
                  {clientSecret ? (
                    <StripeElementsCheckout
                      clientSecret={clientSecret}
                      totalAmount={finalTotal}
                      formData={formData}
                      items={items}
                      appliedCoupon={appliedCoupon}
                      shippingCharge={shippingCharge}
                      estimatedTax={estimatedTax}
                      clearCart={clearCart}
                      onSuccess={(orderNum) => router.push(`/checkout/success?orderNumber=${orderNum}`)}
                      onError={(msg) => setErrorMessage(msg)}
                    />
                  ) : (
                    <div className="p-6 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-lg text-center space-y-3">
                      <Loader2 className="w-6 h-6 animate-spin text-amber-600 dark:text-amber-400 mx-auto" />
                      <p className="text-xs text-zinc-600 dark:text-zinc-400">Connecting to Stripe Secure Payments...</p>
                    </div>
                  )}
                </div>
              ) : (
                <div className="space-y-4 pt-2">
                  <div className="p-4 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded text-center text-xs text-zinc-600 dark:text-zinc-400">
                    You will be connected to PayPal to authenticate your transaction safely.
                  </div>
                  <button
                    type="button"
                    onClick={handlePayPalCheckout}
                    disabled={isProcessing}
                    className="w-full py-4 bg-[#FFC439] hover:bg-[#F2BA36] text-[#003087] font-bold text-xs uppercase tracking-widest rounded transition-all flex items-center justify-center space-x-2"
                  >
                    {isProcessing ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <span>PAY WITH PAYPAL ({formatPrice(finalTotal)})</span>
                    )}
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Order Summary Column (5 cols) */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-white dark:bg-[#0C0C0E] border border-[#D4AF37]/40 dark:border-amber-500/30 rounded-lg p-6 sm:p-8 space-y-6 sticky top-28 shadow-[0_15px_45px_rgba(184,134,11,0.08)] dark:shadow-2xl">
              <h3 className="font-serif-luxury text-lg font-bold text-gold-gradient uppercase tracking-wider">
                Order Review ({items.length} {items.length === 1 ? 'Item' : 'Items'})
              </h3>

              {/* Items Mini List */}
              <div className="divide-y divide-zinc-200 dark:divide-zinc-800/80 max-h-60 overflow-y-auto pr-2 space-y-3">
                {items.map((item) => (
                  <div key={item.id} className="pt-3 first:pt-0 flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className="relative w-12 h-14 bg-[#FAF6EE] dark:bg-zinc-950 rounded border border-zinc-200 dark:border-zinc-800 p-1 flex-shrink-0">
                        <Image
                          src={item.thumbnailUrl || '/assets/images/s3x-cophee.png'}
                          alt={item.name}
                          fill
                          className="object-contain p-1"
                        />
                      </div>
                      <div>
                        <h4 className="text-xs font-bold text-zinc-900 dark:text-white line-clamp-1">{item.name}</h4>
                        <span className="text-[10px] text-zinc-500 font-mono">
                          Qty: {item.quantity} × {formatPrice(item.salePrice || item.price)}
                        </span>
                      </div>
                    </div>
                    <span className="text-xs font-bold text-amber-800 dark:text-amber-400 font-mono">
                      {formatPrice((item.salePrice || item.price) * item.quantity)}
                    </span>
                  </div>
                ))}
              </div>

              {/* Price Breakdown */}
              <div className="space-y-3 text-xs text-zinc-600 dark:text-zinc-400 border-t border-zinc-200 dark:border-zinc-800 pt-4">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span className="text-zinc-900 dark:text-white font-semibold font-mono">{formatPrice(rawSubtotal)}</span>
                </div>

                {offerDiscount > 0 && (
                  <div className="flex justify-between text-emerald-600 dark:text-emerald-400 font-medium">
                    <span>Cart Reward ({storeRules.cartOfferHeadline || 'Offer Discount'})</span>
                    <span className="font-mono">-{formatPrice(offerDiscount)}</span>
                  </div>
                )}

                {appliedCoupon && (
                  <div className="flex justify-between text-amber-800 dark:text-amber-300 font-medium">
                    <span>Privilege Code ({appliedCoupon.code})</span>
                    <span className="font-mono">-{formatPrice(appliedCoupon.discountAmount)}</span>
                  </div>
                )}

                <div className="flex justify-between">
                  <span>US Domestic Shipping</span>
                  <span className="text-zinc-900 dark:text-white">
                    {isFreeShipping ? (
                      <span className="text-amber-700 dark:text-amber-400 font-bold">COMPLIMENTARY</span>
                    ) : (
                      formatPrice(shippingCharge)
                    )}
                  </span>
                </div>

                <div className="flex justify-between">
                  <span>Estimated US Sales Tax ({storeRules.taxRate}%)</span>
                  <span className="text-zinc-900 dark:text-white font-mono">{formatPrice(estimatedTax)}</span>
                </div>

                <div className="flex justify-between text-lg font-bold text-amber-800 dark:text-amber-400 pt-4 border-t border-zinc-200 dark:border-zinc-800">
                  <span>Total Amount (USD)</span>
                  <span className="font-mono">{formatPrice(finalTotal)}</span>
                </div>
              </div>

              {errorMessage && (
                <div className="p-3 bg-red-100 dark:bg-red-950/60 border border-red-500/50 rounded text-xs text-red-900 dark:text-red-300 flex items-center space-x-2">
                  <AlertCircle className="w-4 h-4 flex-shrink-0" />
                  <span>{errorMessage}</span>
                </div>
              )}

              <div className="p-4 bg-zinc-50 dark:bg-zinc-950/60 border border-zinc-200 dark:border-zinc-800/80 rounded space-y-2">
                <div className="flex items-center space-x-2 text-xs text-amber-800 dark:text-amber-400 font-semibold">
                  <ShieldCheck className="w-4 h-4" />
                  <span>Direct USA Laboratory Fulfillment</span>
                </div>
                <p className="text-[10px] text-zinc-500 dark:text-zinc-400 leading-relaxed">
                  Every order is custom verified, sealed, and dispatched with real-time courier telemetry.
                </p>
              </div>

              <p className="text-[10px] text-zinc-500 text-center leading-relaxed">
                By completing payment, you confirm your acceptance of RAWdeoDRIVE™ Terms & Conditions and Privacy Policy.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
