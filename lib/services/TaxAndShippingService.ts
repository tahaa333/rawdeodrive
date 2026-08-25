import prisma from '@/lib/db/prisma';
import mockStore from '@/lib/db/mockStore';

export interface StoreRules {
  cartOfferEnabled: boolean;
  cartOfferType: 'FREE_SHIPPING' | 'PERCENT_DISCOUNT' | 'FIXED_DISCOUNT' | 'FREE_GIFT' | 'CUSTOM';
  cartOfferValue: string;
  cartOfferThreshold: number;
  cartOfferHeadline: string;
  cartOfferSubtext: string;
  cartOfferAutoApply: boolean;
  taxRate: number;
  shippingBaseRate: number;
}

export const DEFAULT_RULES: StoreRules = {
  cartOfferEnabled: false,
  cartOfferType: 'FIXED_DISCOUNT',
  cartOfferValue: '20',
  cartOfferThreshold: 100.0,
  cartOfferHeadline: 'GET $20 OFF ON ORDERS ABOVE $100',
  cartOfferSubtext: 'Unlocked automatically when your bag subtotal reaches the threshold',
  cartOfferAutoApply: true,
  taxRate: 8.0,
  shippingBaseRate: 7.95,
};

export async function getStoreRules(): Promise<StoreRules> {
  try {
    const records = await prisma.siteSetting.findMany();
    const map: Record<string, string> = {};
    for (const r of records) {
      map[r.key] = r.value;
    }

    return {
      cartOfferEnabled: map.cartOfferEnabled === 'true',
      cartOfferType: (map.cartOfferType as any) || DEFAULT_RULES.cartOfferType,
      cartOfferValue: map.cartOfferValue !== undefined ? map.cartOfferValue : DEFAULT_RULES.cartOfferValue,
      cartOfferThreshold: map.cartOfferThreshold !== undefined ? parseFloat(map.cartOfferThreshold) || 0 : DEFAULT_RULES.cartOfferThreshold,
      cartOfferHeadline: map.cartOfferHeadline || DEFAULT_RULES.cartOfferHeadline,
      cartOfferSubtext: map.cartOfferSubtext || DEFAULT_RULES.cartOfferSubtext,
      cartOfferAutoApply: map.cartOfferAutoApply !== undefined ? map.cartOfferAutoApply === 'true' : DEFAULT_RULES.cartOfferAutoApply,
      taxRate: map.taxRate !== undefined ? parseFloat(map.taxRate) || DEFAULT_RULES.taxRate : DEFAULT_RULES.taxRate,
      shippingBaseRate: map.shippingBaseRate !== undefined ? parseFloat(map.shippingBaseRate) || DEFAULT_RULES.shippingBaseRate : DEFAULT_RULES.shippingBaseRate,
    };
  } catch (err) {
    console.warn('[StoreRules] Error loading from DB, using defaults:', err);
    return DEFAULT_RULES;
  }
}

export class TaxService {
  static async calculateTax(taxableAmount: number, stateCode?: string): Promise<{ rate: number; taxAmount: number }> {
    const rules = await getStoreRules();
    const rate = rules.taxRate;
    const taxAmount = Number(((Math.max(0, taxableAmount) * rate) / 100).toFixed(2));
    return { rate, taxAmount };
  }

  static async getTaxRate(): Promise<number> {
    const rules = await getStoreRules();
    return rules.taxRate;
  }
}

export class ShippingService {
  static async calculateShipping(
    subtotal: number,
    countryCode: string = 'US'
  ): Promise<{
    shippingAmount: number;
    isFree: boolean;
    freeThreshold: number;
    baseRate: number;
  }> {
    if (countryCode !== 'US') {
      throw new Error('International shipping is currently not available at launch.');
    }

    const rules = await getStoreRules();
    const baseRate = rules.shippingBaseRate;

    // Complimentary shipping ONLY if cart offer is enabled AND type is FREE_SHIPPING AND subtotal >= threshold
    const isFree =
      rules.cartOfferEnabled &&
      rules.cartOfferType === 'FREE_SHIPPING' &&
      (rules.cartOfferThreshold === 0 || subtotal >= rules.cartOfferThreshold);

    return {
      shippingAmount: isFree ? 0.0 : baseRate,
      isFree,
      freeThreshold: rules.cartOfferThreshold,
      baseRate,
    };
  }
}

export class CartOfferService {
  static async calculateOfferDiscount(rawSubtotal: number): Promise<{
    offerDiscount: number;
    isUnlocked: boolean;
    offerType: string;
    offerValue: string;
    headline: string;
  }> {
    const rules = await getStoreRules();

    if (!rules.cartOfferEnabled) {
      return {
        offerDiscount: 0,
        isUnlocked: false,
        offerType: rules.cartOfferType,
        offerValue: rules.cartOfferValue,
        headline: rules.cartOfferHeadline,
      };
    }

    const threshold = rules.cartOfferThreshold || 0;
    const isUnlocked = threshold === 0 || rawSubtotal >= threshold;

    if (!isUnlocked) {
      return {
        offerDiscount: 0,
        isUnlocked: false,
        offerType: rules.cartOfferType,
        offerValue: rules.cartOfferValue,
        headline: rules.cartOfferHeadline,
      };
    }

    let discount = 0;
    const valNum = parseFloat(rules.cartOfferValue) || 0;

    if (rules.cartOfferType === 'PERCENT_DISCOUNT') {
      discount = Number(((rawSubtotal * valNum) / 100).toFixed(2));
    } else if (rules.cartOfferType === 'FIXED_DISCOUNT') {
      discount = Number(Math.min(rawSubtotal, valNum).toFixed(2));
    }

    return {
      offerDiscount: discount,
      isUnlocked: true,
      offerType: rules.cartOfferType,
      offerValue: rules.cartOfferValue,
      headline: rules.cartOfferHeadline,
    };
  }
}

export default { TaxService, ShippingService, CartOfferService, getStoreRules };
