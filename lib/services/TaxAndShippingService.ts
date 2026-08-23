import prisma from '@/lib/db/prisma';
import mockStore from '@/lib/db/mockStore';

export class TaxService {
  /**
   * Calculate US sales tax dynamically from Admin settings (never hardcoded in frontend)
   */
  static async calculateTax(subtotalAfterDiscount: number, stateCode?: string): Promise<{ rate: number; taxAmount: number }> {
    try {
      const taxSetting = await prisma.taxSetting.findFirst({
        where: { isActive: true },
      });
      const rate = taxSetting ? Number(taxSetting.rate) : mockStore.settings.taxRate;
      const taxAmount = Number(((subtotalAfterDiscount * rate) / 100).toFixed(2));
      return { rate, taxAmount };
    } catch {
      // Fallback
      const rate = mockStore.settings.taxRate;
      const taxAmount = Number(((subtotalAfterDiscount * rate) / 100).toFixed(2));
      return { rate, taxAmount };
    }
  }

  static async getTaxRate(): Promise<number> {
    try {
      const taxSetting = await prisma.taxSetting.findFirst({
        where: { isActive: true },
      });
      return taxSetting ? Number(taxSetting.rate) : mockStore.settings.taxRate;
    } catch {
      return mockStore.settings.taxRate;
    }
  }
}

export class ShippingService {
  /**
   * Calculates delivery charge for USA orders with free shipping threshold support
   */
  static async calculateShipping(subtotalAfterDiscount: number, countryCode: string = 'US'): Promise<{
    shippingAmount: number;
    isFree: boolean;
    freeThreshold: number;
    baseRate: number;
  }> {
    if (countryCode !== 'US') {
      throw new Error('International shipping is currently not available at launch.');
    }

    try {
      const shippingSetting = await prisma.shippingSetting.findFirst({
        where: { isActive: true, countryCode: 'US' },
      });

      const baseRate = shippingSetting ? Number(shippingSetting.baseRate) : mockStore.settings.shippingBaseRate;
      const freeThreshold = shippingSetting ? Number(shippingSetting.freeThreshold) : mockStore.settings.freeShippingThreshold;

      if (subtotalAfterDiscount >= freeThreshold) {
        return {
          shippingAmount: 0.00,
          isFree: true,
          freeThreshold,
          baseRate,
        };
      }

      return {
        shippingAmount: baseRate,
        isFree: false,
        freeThreshold,
        baseRate,
      };
    } catch {
      const baseRate = mockStore.settings.shippingBaseRate;
      const freeThreshold = mockStore.settings.freeShippingThreshold;

      if (subtotalAfterDiscount >= freeThreshold) {
        return {
          shippingAmount: 0.00,
          isFree: true,
          freeThreshold,
          baseRate,
        };
      }

      return {
        shippingAmount: baseRate,
        isFree: false,
        freeThreshold,
        baseRate,
      };
    }
  }
}

export default { TaxService, ShippingService };
