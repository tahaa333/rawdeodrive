'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ShoppingBag, Trash2, Plus, Minus, ArrowRight, ShieldCheck, Tag, Sparkles } from 'lucide-react';
import { useCart } from '@/lib/cart/CartContext';
import { formatPrice } from '@/lib/utils';

export default function CartPage() {
  const {
    items,
    removeItem,
    updateQuantity,
    subtotal,
    appliedCoupon,
    applyCoupon,
    removeCoupon,
  } = useCart();

  const [couponInput, setCouponInput] = useState('');
  const [couponMessage, setCouponMessage] = useState<{ text: string; isError: boolean } | null>(null);
  const [isApplying, setIsApplying] = useState(false);
  const [cartOffer, setCartOffer] = useState<{
    enabled: boolean;
    type: string;
    value: string;
    threshold: number;
    headline: string;
    subtext: string;
  }>({
    enabled: true,
    type: 'FREE_SHIPPING',
    value: 'Free USA Priority Delivery',
    threshold: 75.0,
    headline: 'Complimentary Express US Courier Delivery',
    subtext: 'Unlocked on all formulation orders reaching the cart threshold',
  });

  React.useEffect(() => {
    async function loadSettings() {
      try {
        const res = await fetch('/api/settings', { cache: 'no-store' });
        const data = await res.json();
        if (data.success && data.settings) {
          setCartOffer({
            enabled: Boolean(data.settings.cartOfferEnabled),
            type: data.settings.cartOfferType || 'FREE_SHIPPING',
            value: data.settings.cartOfferValue || 'Free USA Priority Delivery',
            threshold: Number(data.settings.cartOfferThreshold) || 0,
            headline: data.settings.cartOfferHeadline || 'Complimentary Express US Courier Delivery',
            subtext: data.settings.cartOfferSubtext || '',
          });
        }
      } catch (e) {
        console.warn('Failed to load cart offer settings:', e);
      }
    }
    loadSettings();
  }, []);

  const discountedSubtotal = Math.max(0, subtotal - (appliedCoupon?.discountAmount || 0));
  const remainingForOffer = Math.max(0, cartOffer.threshold - discountedSubtotal);
  const offerProgressPercent =
    cartOffer.threshold > 0 ? Math.min(100, Math.round((discountedSubtotal / cartOffer.threshold) * 100)) : 100;
  const isOfferUnlocked = cartOffer.threshold === 0 || remainingForOffer === 0;

  let offerDiscount = 0;
  if (cartOffer.enabled && isOfferUnlocked) {
    const valNum = parseFloat(cartOffer.value) || 0;
    if (cartOffer.type === 'PERCENT_DISCOUNT') {
      offerDiscount = Number(((subtotal * valNum) / 100).toFixed(2));
    } else if (cartOffer.type === 'FIXED_DISCOUNT') {
      offerDiscount = Number(Math.min(subtotal, valNum).toFixed(2));
    }
  }

  const finalEstimatedSubtotal = Math.max(0, subtotal - (appliedCoupon?.discountAmount || 0) - offerDiscount);

  const handleApplyCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!couponInput.trim()) return;
    setIsApplying(true);
    setCouponMessage(null);

    const result = await applyCoupon(couponInput.trim());
    if (result.success) {
      setCouponMessage({ text: result.message, isError: false });
      setCouponInput('');
    } else {
      setCouponMessage({ text: result.message, isError: true });
    }
    setIsApplying(false);
  };

  return (
    <div className="bg-[#050505] dark:bg-[#050505] bg-[#FAF7F2] text-[#18130E] dark:text-white pt-28 pb-24 min-h-screen transition-colors duration-500">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center space-y-4 mb-12">
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-serif-luxury font-black text-gold-gradient tracking-tight">
            YOUR LUXURY BAG
          </h1>
          <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 font-light">
            Review your artisanal Cophee selections before entering our secure checkout vault.
          </p>
        </div>

        {items.length === 0 ? (
          <div className="bg-white dark:bg-[#0C0C0E] border border-zinc-200 dark:border-zinc-800 rounded-lg p-16 text-center space-y-6 max-w-xl mx-auto shadow-[0_10px_35px_rgba(184,134,11,0.06)] dark:shadow-none">
            <div className="w-20 h-20 rounded-full bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 flex items-center justify-center mx-auto text-zinc-400 dark:text-zinc-500">
              <ShoppingBag className="w-10 h-10" />
            </div>
            <h2 className="font-serif-luxury text-2xl text-zinc-900 dark:text-white">Your Bag is Empty</h2>
            <p className="text-xs text-zinc-600 dark:text-zinc-400">
              Explore our signature caffeine-free instant botanical Cophee and face elixirs.
            </p>
            <Link
              href="/shop"
              className="inline-block px-8 py-4 bg-gold-gradient text-black font-bold text-xs uppercase tracking-[0.2em] rounded-sm shadow-xl hover:brightness-110"
            >
              Explore The Collection
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
            {/* Items Table / List (7 cols) */}
            <div className="lg:col-span-8 space-y-6">
              {/* Dynamic Luxury Cart Offer & Minimum Spend Threshold (Hidden if disabled by admin) */}
              {cartOffer.enabled && (
                <div className="bg-white dark:bg-zinc-950 border border-[#D4AF37]/35 dark:border-amber-500/30 p-4 rounded-md space-y-2 animate-in fade-in duration-200 shadow-sm">
                  {cartOffer.threshold > 0 ? (
                    <div>
                      {!isOfferUnlocked ? (
                        <div>
                          <p className="text-xs text-zinc-700 dark:text-zinc-300 font-light flex items-center justify-between">
                            <span>
                              Add <strong className="text-amber-800 dark:text-amber-400 font-mono font-bold">{formatPrice(remainingForOffer)}</strong> more to unlock <strong className="text-zinc-900 dark:text-white">{cartOffer.type === 'PERCENT_DISCOUNT' ? `${cartOffer.value}% OFF` : cartOffer.type === 'FIXED_DISCOUNT' ? `$${cartOffer.value} OFF` : cartOffer.value}</strong>
                            </span>
                            <span className="text-[10px] text-zinc-500 font-mono">{offerProgressPercent}%</span>
                          </p>
                          <div className="w-full bg-zinc-200 dark:bg-zinc-800 h-1.5 rounded-full mt-2 overflow-hidden">
                            <div
                              className="bg-gradient-to-r from-amber-400 via-amber-500 to-amber-600 h-full rounded-full transition-all duration-500"
                              style={{ width: `${offerProgressPercent}%` }}
                            />
                          </div>
                        </div>
                      ) : (
                        <div className="flex items-center space-x-2 text-xs text-amber-900 dark:text-amber-300">
                          <Sparkles className="w-4 h-4 text-amber-600 dark:text-amber-400 flex-shrink-0 animate-pulse" />
                          <span className="font-semibold uppercase tracking-wider text-[11px]">
                            UNLOCKED: You qualify for {cartOffer.type === 'PERCENT_DISCOUNT' ? `${cartOffer.value}% OFF` : cartOffer.type === 'FIXED_DISCOUNT' ? `$${cartOffer.value} OFF` : cartOffer.value}!
                          </span>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="flex items-center space-x-2 text-xs text-amber-900 dark:text-amber-300">
                      <Sparkles className="w-4 h-4 text-amber-600 dark:text-amber-400 flex-shrink-0" />
                      <span className="font-medium tracking-wide">
                        {cartOffer.headline}
                      </span>
                    </div>
                  )}
                </div>
              )}

              {/* Items Card List */}
              <div className="bg-white dark:bg-[#0C0C0E] border border-zinc-200 dark:border-zinc-800 rounded-lg divide-y divide-zinc-200 dark:divide-zinc-800/80 overflow-hidden shadow-[0_10px_35px_rgba(184,134,11,0.06)] dark:shadow-none">
                {items.map((item) => {
                  const effectivePrice = item.salePrice || item.price;
                  return (
                    <div key={item.id} className="p-6 flex flex-col sm:flex-row items-center justify-between gap-6">
                      {/* Image + Title */}
                      <div className="flex items-center space-x-4 w-full sm:w-auto">
                        <div className="relative w-20 h-24 bg-[#FAF6EE] dark:bg-zinc-950 rounded border border-zinc-200 dark:border-zinc-800 p-2 flex-shrink-0">
                          <Image
                            src={item.thumbnailUrl || '/assets/images/s3x-cophee.png'}
                            alt={item.name}
                            fill
                            className="object-contain p-1"
                          />
                        </div>
                        <div>
                          <Link href={`/products/${item.slug}`} className="hover:text-amber-700 dark:hover:text-amber-300 transition-colors">
                            <h3 className="font-serif-luxury text-base font-bold text-zinc-900 dark:text-white">
                              {item.name}
                            </h3>
                          </Link>
                          <span className="text-[10px] text-zinc-500 uppercase tracking-widest block mt-1">
                            SKU: {item.sku}
                          </span>
                          <span className="text-xs font-semibold text-amber-800 dark:text-amber-400 block mt-1 font-mono">
                            {formatPrice(effectivePrice)}
                          </span>
                        </div>
                      </div>

                      {/* Quantity Controls + Line Total */}
                      <div className="flex items-center justify-between sm:justify-end space-x-6 w-full sm:w-auto">
                        <div className="flex items-center space-x-3 bg-zinc-50 dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 rounded px-3 py-1.5">
                          <button
                            onClick={() => updateQuantity(item.id, item.quantity - 1)}
                            className="text-zinc-600 dark:text-zinc-400 hover:text-black dark:hover:text-white"
                            aria-label="Decrease"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="text-xs font-bold text-zinc-900 dark:text-white w-6 text-center">
                            {item.quantity}
                          </span>
                          <button
                            onClick={() => updateQuantity(item.id, item.quantity + 1)}
                            className="text-zinc-600 dark:text-zinc-400 hover:text-black dark:hover:text-white"
                            aria-label="Increase"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <div className="text-right min-w-[80px]">
                          <span className="text-sm font-bold text-amber-800 dark:text-amber-400 font-mono">
                            {formatPrice(effectivePrice * item.quantity)}
                          </span>
                        </div>

                        <button
                          onClick={() => removeItem(item.id)}
                          className="text-zinc-400 hover:text-red-500 dark:text-zinc-500 dark:hover:text-red-400 transition-colors p-2"
                          title="Remove item"
                          aria-label="Remove item"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="flex justify-between items-center text-xs text-zinc-600 dark:text-zinc-400 pt-2">
                <Link href="/shop" className="hover:text-amber-800 dark:hover:text-amber-300 uppercase tracking-wider underline">
                  ← Continue Shopping
                </Link>
              </div>
            </div>

            {/* Order Summary & Checkout Box (5 cols) */}
            <div className="lg:col-span-4 space-y-6">
              <div className="bg-white dark:bg-[#0C0C0E] border border-[#D4AF37]/40 dark:border-amber-500/30 rounded-lg p-6 space-y-6 shadow-[0_15px_45px_rgba(184,134,11,0.08)] dark:shadow-2xl">
                <h3 className="font-serif-luxury text-lg font-bold text-gold-gradient uppercase tracking-wider">
                  Order Summary
                </h3>

                {/* Promo Code Form */}
                <div className="pt-2 border-t border-zinc-200 dark:border-zinc-800">
                  {appliedCoupon ? (
                    <div className="flex items-center justify-between bg-amber-100 dark:bg-amber-950/40 border border-amber-500/40 p-3 rounded text-xs">
                      <div className="flex items-center space-x-2 text-amber-900 dark:text-amber-300">
                        <Tag className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                        <span>
                          Code: <strong>{appliedCoupon.code}</strong> (-{formatPrice(appliedCoupon.discountAmount)})
                        </span>
                      </div>
                      <button
                        onClick={removeCoupon}
                        className="text-[10px] text-zinc-500 hover:text-red-500 dark:text-zinc-400 dark:hover:text-red-400 uppercase tracking-wider"
                      >
                        Remove
                      </button>
                    </div>
                  ) : (
                    <form onSubmit={handleApplyCoupon} className="flex">
                      <input
                        type="text"
                        value={couponInput}
                        onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                        placeholder="PROMO CODE (LUXURY15)"
                        className="bg-zinc-50 dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-700 text-xs px-3 py-2.5 rounded-l text-zinc-900 dark:text-white focus:outline-none focus:border-amber-500 flex-1 uppercase tracking-wider placeholder:text-zinc-400 dark:placeholder:text-zinc-500"
                      />
                      <button
                        type="submit"
                        disabled={isApplying || !couponInput.trim()}
                        className="bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-amber-800 dark:text-amber-400 text-xs font-bold px-4 py-2.5 rounded-r border-y border-r border-zinc-300 dark:border-zinc-700 uppercase tracking-wider"
                      >
                        Apply
                      </button>
                    </form>
                  )}
                  {couponMessage && (
                    <p className={`text-[11px] mt-1.5 ${couponMessage.isError ? 'text-red-500' : 'text-amber-700 dark:text-amber-300'}`}>
                      {couponMessage.text}
                    </p>
                  )}
                </div>

                {/* Line Items Calculations */}
                <div className="space-y-3 text-xs text-zinc-600 dark:text-zinc-400 border-t border-zinc-200 dark:border-zinc-800 pt-4">
                  <div className="flex justify-between">
                    <span>Bag Subtotal</span>
                    <span className="text-zinc-900 dark:text-white font-medium font-mono">{formatPrice(subtotal)}</span>
                  </div>

                  {offerDiscount > 0 && (
                    <div className="flex justify-between text-emerald-600 dark:text-emerald-400 font-medium">
                      <span>Cart Reward ({cartOffer.headline || 'Offer Discount'})</span>
                      <span className="font-mono">-{formatPrice(offerDiscount)}</span>
                    </div>
                  )}

                  {appliedCoupon && (
                    <div className="flex justify-between text-amber-800 dark:text-amber-300 font-medium">
                      <span>Privilege Discount ({appliedCoupon.code})</span>
                      <span className="font-mono">-{formatPrice(appliedCoupon.discountAmount)}</span>
                    </div>
                  )}

                  <div className="flex justify-between">
                    <span>US Courier Shipping</span>
                    <span>Calculated at checkout</span>
                  </div>

                  <div className="flex justify-between">
                    <span>Estimated Sales Tax</span>
                    <span>Calculated at checkout</span>
                  </div>

                  <div className="flex justify-between text-base font-bold text-amber-800 dark:text-amber-400 pt-4 border-t border-zinc-200 dark:border-zinc-800">
                    <span>Estimated Total</span>
                    <span className="font-mono">{formatPrice(finalEstimatedSubtotal)}</span>
                  </div>
                </div>

                {/* Checkout Link */}
                <Link
                  href="/checkout"
                  className="w-full py-4 bg-gold-gradient text-black font-extrabold text-xs tracking-[0.25em] uppercase rounded-sm shadow-[0_0_25px_rgba(212,175,55,0.35)] hover:brightness-110 transition-all flex items-center justify-center space-x-2"
                >
                  <span>PROCEED TO SECURE CHECKOUT</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>

                <div className="flex items-center justify-center space-x-2 text-[11px] text-zinc-500 pt-2">
                  <ShieldCheck className="w-4 h-4 text-amber-700 dark:text-amber-400" />
                  <span>Stripe & PayPal 256-Bit Encrypted Vault</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
