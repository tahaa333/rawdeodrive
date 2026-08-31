'use client';

import React, { useState, useEffect } from 'react';
import { loadStripe, StripeElementsOptions } from '@stripe/stripe-js';
import {
  Elements,
  PaymentElement,
  useStripe,
  useElements,
} from '@stripe/react-stripe-js';
import { Lock, ShieldCheck, AlertCircle, Loader2 } from 'lucide-react';
import { formatPrice } from '@/lib/utils';
import { AnalyticsEvents } from '@/lib/analytics/events';

const stripePublishableKey = process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY || 'pk_test_51U7KjzDh73tQeFZgMmECHZDgoDiNQtq57bNrNjpxpWBmFguDZmWMIOAAP2VhiQuwhaWmhXgJ0pc2D17SM1QTDxJ900GlQ2ej1F';
const stripePromise = loadStripe(stripePublishableKey);

interface StripeCheckoutFormProps {
  clientSecret: string;
  totalAmount: number;
  formData: any;
  items: any[];
  appliedCoupon: any;
  shippingCharge: number;
  estimatedTax: number;
  clearCart: () => void;
  onSuccess: (orderNumber: string) => void;
  onError: (msg: string) => void;
}

function InnerStripeForm({
  clientSecret,
  totalAmount,
  formData,
  items,
  appliedCoupon,
  shippingCharge,
  estimatedTax,
  clearCart,
  onSuccess,
  onError,
}: StripeCheckoutFormProps) {
  const stripe = useStripe();
  const elements = useElements();
  const [isPaying, setIsPaying] = useState(false);
  const [errorMessage, setLocalError] = useState<string | null>(null);

  const handlePay = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError(null);

    if (!stripe || !elements) {
      setLocalError('Stripe security engine is still initializing. Please wait a moment.');
      return;
    }

    if (!formData.fullName || !formData.email || !formData.phone || !formData.addressLine1 || !formData.city || !formData.zipCode) {
      setLocalError('Please complete all mandatory delivery address fields above.');
      onError('Please complete all mandatory delivery address fields above.');
      return;
    }

    setIsPaying(true);

    try {
      // 1. Validate the Elements form before confirming payment
      const { error: submitError } = await elements.submit();
      if (submitError) {
        setLocalError(submitError.message || 'Invalid card information provided.');
        setIsPaying(false);
        return;
      }

      const currentPiId = clientSecret.includes('_secret') ? clientSecret.split('_secret')[0] : clientSecret;

      // 2. Save delivery and cart details to sessionStorage for fallback recovery
      if (typeof window !== 'undefined') {
        try {
          sessionStorage.setItem(`rdd_checkout_${currentPiId}`, JSON.stringify({
            formData,
            items,
            appliedCoupon,
          }));
        } catch {}
      }

      // Sync customer details to Stripe PaymentIntent metadata before confirmation
      try {
        await fetch('/api/checkout/init-intent', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            items,
            couponCode: appliedCoupon?.code,
            email: formData.email,
            existingPaymentIntentId: currentPiId,
            customerName: formData.fullName,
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
          }),
        });
      } catch (syncErr) {
        console.warn('[Stripe intent metadata sync warning]:', syncErr);
      }

      // 3. Confirm Payment directly with Stripe API
      const result = await stripe.confirmPayment({
        elements,
        clientSecret,
        confirmParams: {
          return_url: `${window.location.origin}/checkout/success?payment_intent_id=${currentPiId}`,
          payment_method_data: {
            billing_details: {
              name: formData.fullName,
              email: formData.email,
              phone: formData.phone,
              address: {
                line1: formData.addressLine1,
                line2: formData.addressLine2 || undefined,
                city: formData.city,
                state: formData.state,
                postal_code: formData.zipCode,
                country: 'US',
              },
            },
          },
        },
        redirect: 'if_required',
      });

      if (result.error) {
        // Payment failed or was declined by issuing bank - DO NOT CREATE ORDER
        console.error('[Stripe Payment Failed]:', result.error);
        const msg = result.error.message || 'Payment authorization was declined by your issuing bank. No funds have been charged.';
        setLocalError(msg);
        onError(msg);
        setIsPaying(false);
        window.location.href = `/checkout/failed?reason=${encodeURIComponent(msg)}`;
        return;
      }

      // 4. ONLY WHEN Payment Succeeded: Create the PAID & CONFIRMED order in MySQL
      const paymentIntent = result.paymentIntent;
      if (paymentIntent && paymentIntent.status === 'succeeded') {
        const orderRes = await fetch('/api/checkout/create-order', {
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
            paymentMethod: 'STRIPE',
            paymentIntentId: paymentIntent.id,
          }),
        });

        const orderData = await orderRes.json();
        if (!orderRes.ok || !orderData.success) {
          throw new Error(orderData.error || 'Payment succeeded, but failed to record order reference. Please contact concierge.');
        }

        const activeOrderNumber = orderData.orderNumber;

        // Track purchase analytics event
        AnalyticsEvents.purchase({
          orderNumber: activeOrderNumber,
          totalAmount,
          taxAmount: estimatedTax,
          shippingAmount: shippingCharge,
          couponCode: appliedCoupon?.code,
          items,
        });

        clearCart();
        window.location.href = `/checkout/success?orderNumber=${activeOrderNumber}&payment_intent_id=${paymentIntent.id}`;
      } else {
        const statusMsg = `Payment status: ${paymentIntent?.status || 'incomplete'}. Funds were not captured.`;
        setLocalError(statusMsg);
        onError(statusMsg);
        setIsPaying(false);
        window.location.href = `/checkout/failed?reason=${encodeURIComponent(statusMsg)}`;
      }
    } catch (err: any) {
      console.error('Checkout processing error:', err);
      const msg = err.message || 'An unexpected error occurred during payment processing.';
      setLocalError(msg);
      onError(msg);
      setIsPaying(false);
    }
  };

  return (
    <div className="space-y-6">
      {errorMessage && (
        <div className="p-4 bg-red-950/40 border border-red-500/50 rounded-lg flex items-start space-x-3 text-red-200 text-xs">
          <AlertCircle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <span className="font-bold uppercase tracking-wider block">Payment Authorization Declined</span>
            <span>{errorMessage}</span>
          </div>
        </div>
      )}

      <div className="p-4 bg-[#09090B] border border-zinc-800 rounded-lg">
        <PaymentElement
          options={{
            layout: 'tabs',
          }}
        />
      </div>

      <button
        type="button"
        onClick={handlePay}
        disabled={isPaying || !stripe || !elements}
        className={`w-full py-4 rounded font-serif-luxury font-black text-xs uppercase tracking-[0.25em] transition-all flex items-center justify-center space-x-2 shadow-2xl ${
          isPaying
            ? 'bg-zinc-800 text-zinc-500 cursor-not-allowed'
            : 'bg-gold-gradient text-black hover:opacity-95 hover:shadow-[0_0_25px_rgba(212,175,55,0.4)]'
        }`}
      >
        {isPaying ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin text-amber-500" />
            <span>AUTHORIZING WITH STRIPE...</span>
          </>
        ) : (
          <>
            <Lock className="w-3.5 h-3.5 text-black" />
            <span>AUTHORIZE & PAY {formatPrice(totalAmount)}</span>
          </>
        )}
      </button>
    </div>
  );
}

export default function StripeElementsCheckout(props: StripeCheckoutFormProps) {
  if (!props.clientSecret) {
    return (
      <div className="p-6 bg-zinc-950 border border-zinc-800 rounded-lg text-center space-y-3">
        <Loader2 className="w-6 h-6 animate-spin text-amber-400 mx-auto" />
        <p className="text-xs text-zinc-400">Initializing 256-Bit Stripe Secure Gateway...</p>
      </div>
    );
  }

  const options: StripeElementsOptions = {
    clientSecret: props.clientSecret,
    fonts: [
      {
        cssSrc: 'https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700&family=Cinzel:wght@600;700&display=swap',
      },
    ],
    appearance: {
      theme: 'night',
      variables: {
        colorPrimary: '#D4AF37',
        colorBackground: '#09090B',
        colorText: '#FFFFFF',
        colorDanger: '#EF4444',
        colorTextSecondary: '#A1A1AA',
        colorTextPlaceholder: '#52525B',
        fontFamily: "'Plus Jakarta Sans', system-ui, -apple-system, sans-serif",
        fontSizeBase: '13px',
        fontWeightNormal: '400',
        borderRadius: '6px',
        spacingUnit: '4px',
      },
      rules: {
        '.Input': {
          border: '1px solid #27272A',
          backgroundColor: '#09090B',
          color: '#FFFFFF',
          fontSize: '13px',
          padding: '12px 14px',
          boxShadow: 'none',
          transition: 'border-color 0.2s ease, box-shadow 0.2s ease',
        },
        '.Input:focus': {
          border: '1px solid #D4AF37',
          boxShadow: '0 0 12px rgba(212, 175, 55, 0.25)',
        },
        '.Label': {
          color: '#D4AF37',
          fontSize: '11px',
          textTransform: 'uppercase',
          letterSpacing: '0.08em',
          fontWeight: '700',
          marginBottom: '6px',
          fontFamily: "'Plus Jakarta Sans', system-ui, sans-serif",
        },
        '.Tab': {
          border: '1px solid #27272A',
          backgroundColor: '#0C0C0E',
          color: '#A1A1AA',
          fontSize: '12px',
          fontWeight: '600',
          letterSpacing: '0.05em',
          textTransform: 'uppercase',
          padding: '12px 16px',
          transition: 'all 0.2s ease',
        },
        '.Tab--selected': {
          border: '1px solid #D4AF37',
          backgroundColor: '#1C1917',
          color: '#D4AF37',
          boxShadow: '0 0 12px rgba(212, 175, 55, 0.2)',
        },
        '.Tab:hover': {
          border: '1px solid #52525B',
          color: '#FFFFFF',
        },
        '.TabIcon--selected': {
          color: '#D4AF37',
        },
        '.Block': {
          backgroundColor: '#09090B',
          borderColor: '#27272A',
          borderRadius: '6px',
        },
        '.TermsText': {
          color: '#71717A',
          fontSize: '11px',
        },
      },
    },
  };

  return (
    <Elements stripe={stripePromise} options={options} key={props.clientSecret}>
      <InnerStripeForm {...props} />
    </Elements>
  );
}
