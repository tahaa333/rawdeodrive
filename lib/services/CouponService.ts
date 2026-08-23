import prisma from '@/lib/db/prisma';
import mockStore from '@/lib/db/mockStore';

export interface CouponValidationResult {
  isValid: boolean;
  code: string;
  discountType: 'PERCENTAGE' | 'FIXED';
  discountValue: number;
  discountAmount: number;
  message: string;
}

export class CouponService {
  /**
   * Validate a coupon code and calculate exact discount server-side
   */
  static async validateAndCalculate(
    couponCode: string,
    subtotal: number,
    userId?: string
  ): Promise<CouponValidationResult> {
    const cleanCode = couponCode.trim().toUpperCase();

    try {
      const coupon = await prisma.coupon.findUnique({
        where: { code: cleanCode },
      });

      if (!coupon) {
        // Check mock store fallback
        const mockCoupon = mockStore.coupons.find((c) => c.code === cleanCode);
        if (!mockCoupon || !mockCoupon.isActive) {
          return {
            isValid: false,
            code: cleanCode,
            discountType: 'PERCENTAGE',
            discountValue: 0,
            discountAmount: 0,
            message: 'Invalid or inactive promotional code.',
          };
        }
        return this.calculateFromRule(mockCoupon, subtotal);
      }

      if (!coupon.isActive) {
        return {
          isValid: false,
          code: cleanCode,
          discountType: coupon.discountType,
          discountValue: Number(coupon.discountValue),
          discountAmount: 0,
          message: 'This promotional code is no longer active.',
        };
      }

      const now = new Date();
      if (coupon.startDate && now < coupon.startDate) {
        return {
          isValid: false,
          code: cleanCode,
          discountType: coupon.discountType,
          discountValue: Number(coupon.discountValue),
          discountAmount: 0,
          message: 'This promotion has not started yet.',
        };
      }

      if (coupon.expiryDate && now > coupon.expiryDate) {
        return {
          isValid: false,
          code: cleanCode,
          discountType: coupon.discountType,
          discountValue: Number(coupon.discountValue),
          discountAmount: 0,
          message: 'This promotional code has expired.',
        };
      }

      if (coupon.usageLimit && coupon.timesUsed >= coupon.usageLimit) {
        return {
          isValid: false,
          code: cleanCode,
          discountType: coupon.discountType,
          discountValue: Number(coupon.discountValue),
          discountAmount: 0,
          message: 'This promotion has reached its maximum redemption limit.',
        };
      }

      if (coupon.minimumOrderAmount && subtotal < Number(coupon.minimumOrderAmount)) {
        return {
          isValid: false,
          code: cleanCode,
          discountType: coupon.discountType,
          discountValue: Number(coupon.discountValue),
          discountAmount: 0,
          message: `Minimum order of $${Number(coupon.minimumOrderAmount).toFixed(2)} required for this code.`,
        };
      }

      return this.calculateFromRule(
        {
          code: coupon.code,
          discountType: coupon.discountType,
          discountValue: Number(coupon.discountValue),
          maximumDiscountAmount: coupon.maximumDiscountAmount ? Number(coupon.maximumDiscountAmount) : undefined,
        },
        subtotal
      );
    } catch {
      // Memory store fallback
      const mockCoupon = mockStore.coupons.find((c) => c.code === cleanCode);
      if (!mockCoupon || !mockCoupon.isActive) {
        return {
          isValid: false,
          code: cleanCode,
          discountType: 'PERCENTAGE',
          discountValue: 0,
          discountAmount: 0,
          message: 'Invalid or inactive promotional code.',
        };
      }
      return this.calculateFromRule(mockCoupon, subtotal);
    }
  }

  private static calculateFromRule(
    coupon: {
      code: string;
      discountType: 'PERCENTAGE' | 'FIXED';
      discountValue: number;
      minimumOrderAmount?: number;
      maximumDiscountAmount?: number;
    },
    subtotal: number
  ): CouponValidationResult {
    if (coupon.minimumOrderAmount && subtotal < coupon.minimumOrderAmount) {
      return {
        isValid: false,
        code: coupon.code,
        discountType: coupon.discountType,
        discountValue: coupon.discountValue,
        discountAmount: 0,
        message: `Minimum order of $${coupon.minimumOrderAmount.toFixed(2)} required.`,
      };
    }

    let calculatedDiscount = 0;
    if (coupon.discountType === 'PERCENTAGE') {
      calculatedDiscount = (subtotal * coupon.discountValue) / 100;
      if (coupon.maximumDiscountAmount && calculatedDiscount > coupon.maximumDiscountAmount) {
        calculatedDiscount = coupon.maximumDiscountAmount;
      }
    } else {
      calculatedDiscount = Math.min(coupon.discountValue, subtotal);
    }

    calculatedDiscount = Number(calculatedDiscount.toFixed(2));

    return {
      isValid: true,
      code: coupon.code,
      discountType: coupon.discountType,
      discountValue: coupon.discountValue,
      discountAmount: calculatedDiscount,
      message: `Promotional code ${coupon.code} applied successfully!`,
    };
  }
}

export default CouponService;
