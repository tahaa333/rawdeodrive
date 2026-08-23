'use client';

// Declare gtag on window
declare global {
  interface Window {
    gtag?: (command: string, action: string, params?: Record<string, any>) => void;
    dataLayer?: any[];
  }
}

export function trackGAEvent(action: string, params?: Record<string, any>) {
  if (typeof window !== 'undefined' && window.gtag) {
    window.gtag('event', action, params);
  } else if (process.env.NODE_ENV === 'development') {
    console.log(`[GA4 Event DEV] ${action}:`, params);
  }
}

export const AnalyticsEvents = {
  viewItem: (product: { id: string; name: string; price: number; category?: string }) => {
    trackGAEvent('view_item', {
      currency: 'USD',
      value: product.price,
      items: [
        {
          item_id: product.id,
          item_name: product.name,
          price: product.price,
          item_category: product.category || 'Cophee',
        },
      ],
    });
  },

  addToCart: (product: { id: string; name: string; price: number; quantity: number }) => {
    trackGAEvent('add_to_cart', {
      currency: 'USD',
      value: product.price * product.quantity,
      items: [
        {
          item_id: product.id,
          item_name: product.name,
          price: product.price,
          quantity: product.quantity,
        },
      ],
    });
  },

  removeFromCart: (product: { id: string; name: string; price: number; quantity: number }) => {
    trackGAEvent('remove_from_cart', {
      currency: 'USD',
      value: product.price * product.quantity,
      items: [
        {
          item_id: product.id,
          item_name: product.name,
          price: product.price,
          quantity: product.quantity,
        },
      ],
    });
  },

  beginCheckout: (cart: { items: any[]; totalAmount: number; couponCode?: string }) => {
    trackGAEvent('begin_checkout', {
      currency: 'USD',
      value: cart.totalAmount,
      coupon: cart.couponCode,
      items: cart.items.map((i) => ({
        item_id: i.productId || i.id,
        item_name: i.productName || i.name,
        price: i.priceSnapshot || i.price,
        quantity: i.quantity,
      })),
    });
  },

  purchase: (order: { orderNumber: string; totalAmount: number; taxAmount: number; shippingAmount: number; couponCode?: string; items: any[] }) => {
    trackGAEvent('purchase', {
      transaction_id: order.orderNumber,
      value: order.totalAmount,
      tax: order.taxAmount,
      shipping: order.shippingAmount,
      currency: 'USD',
      coupon: order.couponCode,
      items: order.items.map((i) => ({
        item_id: i.productId || i.sku,
        item_name: i.productName,
        price: i.priceSnapshot,
        quantity: i.quantity,
      })),
    });
  },
};
