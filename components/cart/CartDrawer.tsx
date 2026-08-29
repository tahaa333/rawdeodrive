'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { X, Trash2, Plus, Minus, ShoppingBag, ArrowRight, Sparkles, Tag } from 'lucide-react';
import { useCart } from '@/lib/cart/CartContext';
import { formatPrice } from '@/lib/utils';

export function CartDrawer() {
  const pathname = usePathname();
  const {
    items,
    isCartOpen,
    setIsCartOpen,
    removeItem,
    updateQuantity,
    subtotal,
    appliedCoupon,
    applyCoupon,
    removeCoupon,
  } = useCart();

  // Hide customer cart drawer on all /admin pages
  if (pathname?.startsWith('/admin')) {
    return null;
  }

  const [couponInput, setCouponInput] = useState('');
  const [couponMessage, setCouponMessage] = useState<{ text: string; isError: boolean } | null>(null);
  const [isApplyingCoupon, setIsApplyingCoupon] = useState(false);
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

  // Fetch live store offer settings on mount / open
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
    if (isCartOpen) {
      loadSettings();
    }
  }, [isCartOpen]);

  const effectiveCartSubtotal = subtotal - (appliedCoupon?.discountAmount || 0);
  const remainingForOffer = Math.max(0, cartOffer.threshold - effectiveCartSubtotal);
  const offerProgressPercent =
    cartOffer.threshold > 0 ? Math.min(100, Math.round((effectiveCartSubtotal / cartOffer.threshold) * 100)) : 100;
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

  const handleApplyCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!couponInput.trim()) return;
    setIsApplyingCoupon(true);
    setCouponMessage(null);

    const result = await applyCoupon(couponInput.trim());
    if (result.success) {
      setCouponMessage({ text: result.message, isError: false });
      setCouponInput('');
    } else {
      setCouponMessage({ text: result.message, isError: true });
    }
    setIsApplyingCoupon(false);
  };

  if (!isCartOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      {/* Backdrop */}
      <div
        onClick={() => setIsCartOpen(false)}
        className="absolute inset-0 bg-black/80 backdrop-blur-sm transition-opacity animate-in fade-in duration-300"
      />

      <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-md bg-white dark:bg-[#0C0C0F] border-l border-[#D4AF37]/35 dark:border-amber-500/30 text-[#18130E] dark:text-white flex flex-col justify-between shadow-2xl animate-in slide-in-from-right duration-300">
          {/* Header */}
          <div className="p-6 border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <ShoppingBag className="w-5 h-5 text-amber-700 dark:text-amber-400" />
              <h2 className="font-serif-luxury text-lg font-bold text-gold-gradient uppercase tracking-wider">
                Your Luxury Bag ({items.reduce((s, i) => s + i.quantity, 0)})
              </h2>
            </div>
            <button
              onClick={() => setIsCartOpen(false)}
              className="p-1.5 text-zinc-500 dark:text-zinc-400 hover:text-black dark:hover:text-white rounded-full transition-colors"
              aria-label="Close Shopping Bag"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Dynamic Cart Offer & Minimum Spend Threshold Progress (Hidden if disabled by admin) */}
          {cartOffer.enabled && (
            <div className="bg-[#FAF6EE] dark:bg-zinc-950 px-6 py-3.5 border-b border-zinc-200 dark:border-zinc-800/80 space-y-2 animate-in fade-in duration-200">
              {cartOffer.threshold > 0 ? (
                <div>
                  {!isOfferUnlocked ? (
                    <div>
                      <p className="text-xs text-zinc-700 dark:text-zinc-300 font-light flex items-center justify-between">
                        <span>
                          Add <strong className="text-amber-800 dark:text-amber-400 font-mono">{formatPrice(remainingForOffer)}</strong> for <strong className="text-zinc-900 dark:text-white">{cartOffer.type === 'PERCENT_DISCOUNT' ? `${cartOffer.value}% OFF` : cartOffer.type === 'FIXED_DISCOUNT' ? `$${cartOffer.value} OFF` : cartOffer.value}</strong>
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
                  <Sparkles className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 flex-shrink-0" />
                  <span className="font-medium tracking-wide text-[11px]">
                    {cartOffer.headline}
                  </span>
                </div>
              )}
            </div>
          )}

          {/* Cart Items List */}
          <div className="flex-1 overflow-y-auto p-6 space-y-6 divide-y divide-zinc-200 dark:divide-zinc-800/60">
            {items.length === 0 ? (
              <div className="py-16 text-center space-y-4">
                <div className="w-16 h-16 rounded-full bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 flex items-center justify-center mx-auto text-zinc-400 dark:text-zinc-500">
                  <ShoppingBag className="w-8 h-8" />
                </div>
                <h3 className="font-serif-luxury text-lg text-zinc-800 dark:text-zinc-300">Your bag is empty</h3>
                <p className="text-xs text-zinc-500 max-w-xs mx-auto">
                  Explore our caffeine-free Cophee formulations and elevate your daily ritual.
                </p>
                <Link
                  href="/shop"
                  onClick={() => setIsCartOpen(false)}
                  className="inline-block px-6 py-3 bg-gold-gradient text-black font-bold text-xs uppercase tracking-widest rounded-sm hover:brightness-110 transition-all"
                >
                  Explore Collection
                </Link>
              </div>
            ) : (
              items.map((item) => {
                const effectivePrice = item.salePrice || item.price;
                return (
                  <div key={item.id} className="pt-6 first:pt-0 flex space-x-4">
                    {/* Item Image */}
                    <div className="relative w-20 h-24 bg-[#FAF6EE] dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded p-1 flex-shrink-0 flex items-center justify-center">
                      <Image
                        src={item.thumbnailUrl || '/assets/images/s3x-cophee.png'}
                        alt={item.name}
                        fill
                        className="object-contain p-1"
                      />
                    </div>

                    {/* Item Details */}
                    <div className="flex-1 flex flex-col justify-between">
                      <div className="flex justify-between items-start">
                        <div>
                          <h4 className="font-serif-luxury text-sm font-bold text-zinc-900 dark:text-zinc-100">
                            {item.name}
                          </h4>
                          <span className="text-[10px] text-zinc-500 uppercase tracking-widest">
                            SKU: {item.sku}
                          </span>
                        </div>
                        <button
                          onClick={() => removeItem(item.id)}
                          className="text-zinc-400 hover:text-red-500 dark:text-zinc-500 dark:hover:text-red-400 transition-colors p-1"
                          title="Remove item"
                          aria-label={`Remove ${item.name} from bag`}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                      <div className="flex items-center justify-between pt-2">
                        {/* Quantity Controls */}
                        <div className="flex items-center space-x-2 bg-zinc-50 dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 rounded px-2 py-1">
                          <button
                            onClick={() => updateQuantity(item.id, item.quantity - 1)}
                            className="text-zinc-600 dark:text-zinc-400 hover:text-black dark:hover:text-white transition-colors"
                            aria-label="Decrease quantity"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="text-xs font-semibold px-1 w-5 text-center text-zinc-900 dark:text-white">
                            {item.quantity}
                          </span>
                          <button
                            onClick={() => updateQuantity(item.id, item.quantity + 1)}
                            className="text-zinc-600 dark:text-zinc-400 hover:text-black dark:hover:text-white transition-colors"
                            aria-label="Increase quantity"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>

                        {/* Price */}
                        <div className="text-right">
                          <span className="text-sm font-bold text-amber-800 dark:text-amber-400 font-mono">
                            {formatPrice(effectivePrice * item.quantity)}
                          </span>
                          {item.quantity > 1 && (
                            <span className="text-[10px] text-zinc-500 block">
                              {formatPrice(effectivePrice)} each
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Footer & Totals */}
          {items.length > 0 && (
            <div className="p-6 bg-[#FAF6EE] dark:bg-zinc-950 border-t border-zinc-200 dark:border-zinc-800 space-y-4">
              {/* Coupon Section */}
              <div>
                {appliedCoupon ? (
                  <div className="flex items-center justify-between bg-amber-100 dark:bg-amber-950/40 border border-amber-500/40 px-3 py-2 rounded text-xs">
                    <div className="flex items-center space-x-2 text-amber-900 dark:text-amber-300">
                      <Tag className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                      <span>
                        Code: <strong>{appliedCoupon.code}</strong> (-{formatPrice(appliedCoupon.discountAmount)})
                      </span>
                    </div>
                    <button
                      onClick={removeCoupon}
                      className="text-[10px] uppercase text-zinc-500 hover:text-red-500 dark:text-zinc-400 dark:hover:text-red-400 tracking-wider transition-colors"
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
                      placeholder="PROMO CODE (e.g. LUXURY15)"
                      className="bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 text-xs px-3 py-2 rounded-l text-zinc-900 dark:text-white focus:outline-none focus:border-amber-500 flex-1 uppercase tracking-wider placeholder:text-zinc-400 dark:placeholder:text-zinc-500"
                    />
                    <button
                      type="submit"
                      disabled={isApplyingCoupon || !couponInput.trim()}
                      className="bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-amber-800 dark:text-amber-400 text-xs font-bold px-4 py-2 rounded-r border-y border-r border-zinc-300 dark:border-zinc-700 transition-colors uppercase tracking-wider disabled:opacity-50"
                    >
                      Apply
                    </button>
                  </form>
                )}
                {couponMessage && (
                  <p
                    className={`text-[11px] mt-1.5 ${
                      couponMessage.isError ? 'text-red-500' : 'text-amber-700 dark:text-amber-300'
                    }`}
                  >
                    {couponMessage.text}
                  </p>
                )}
              </div>

              {/* Subtotal & Totals Breakout */}
              <div className="space-y-2 text-xs text-zinc-600 dark:text-zinc-400">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span className="text-zinc-900 dark:text-white font-medium">{formatPrice(subtotal)}</span>
                </div>
                {offerDiscount > 0 && (
                  <div className="flex justify-between text-emerald-600 dark:text-emerald-400 font-medium">
                    <span>Cart Offer ({cartOffer.headline || 'Special Reward'})</span>
                    <span>-{formatPrice(offerDiscount)}</span>
                  </div>
                )}
                {appliedCoupon && (
                  <div className="flex justify-between text-amber-800 dark:text-amber-300 font-medium">
                    <span>Privilege Discount ({appliedCoupon.code})</span>
                    <span>-{formatPrice(appliedCoupon.discountAmount)}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span>Estimated Tax & Shipping</span>
                  <span className="text-zinc-500">Calculated at Checkout</span>
                </div>
                <div className="flex justify-between text-base font-bold text-amber-800 dark:text-amber-400 pt-2 border-t border-zinc-200 dark:border-zinc-800">
                  <span>Estimated Total</span>
                  <span>
                    {formatPrice(Math.max(0, subtotal - (appliedCoupon?.discountAmount || 0) - offerDiscount))}
                  </span>
                </div>
              </div>

              {/* Checkout Action Button */}
              <Link
                href="/checkout"
                onClick={() => setIsCartOpen(false)}
                className="w-full py-4 bg-gold-gradient text-black font-extrabold text-xs tracking-[0.25em] uppercase rounded-sm shadow-[0_0_25px_rgba(212,175,55,0.35)] hover:brightness-110 transition-all flex items-center justify-center space-x-2"
              >
                <span>PROCEED TO CHECKOUT</span>
                <ArrowRight className="w-4 h-4" />
              </Link>

              <div className="text-center">
                <Link
                  href="/cart"
                  onClick={() => setIsCartOpen(false)}
                  className="text-[11px] text-zinc-500 hover:text-amber-800 dark:text-zinc-400 dark:hover:text-amber-300 uppercase tracking-widest transition-colors"
                >
                  View Full Cart Page
                </Link>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default CartDrawer;
