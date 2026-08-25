import prisma from '@/lib/db/prisma';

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
   * Validate a coupon code and calculate exact discount strictly against Azure MySQL database
   */
  static async validateAndCalculate(
    couponCode: string,
    subtotal: number,
    userId?: string
  ): Promise<CouponValidationResult> {
    const cleanCode = couponCode.trim().toUpperCase();

    if (!cleanCode) {
      return {
        isValid: false,
        code: '',
        discountType: 'PERCENTAGE',
        discountValue: 0,
        discountAmount: 0,
        message: 'Please enter a promotional code.',
      };
    }

    try {
      const coupon = await prisma.coupon.findUnique({
        where: { code: cleanCode },
      });

      if (!coupon) {
        return {
          isValid: false,
          code: cleanCode,
          discountType: 'PERCENTAGE',
          discountValue: 0,
          discountAmount: 0,
          message: `Promotional code "${cleanCode}" does not exist or has been removed.`,
        };
      }

      if (!coupon.isActive) {
        return {
          isValid: false,
          code: cleanCode,
          discountType: coupon.discountType as any,
          discountValue: Number(coupon.discountValue),
          discountAmount: 0,
          message: 'This promotional code is currently inactive.',
        };
      }

      const now = new Date();
      if (coupon.startDate && now < coupon.startDate) {
        return {
          isValid: false,
          code: cleanCode,
          discountType: coupon.discountType as any,
          discountValue: Number(coupon.discountValue),
          discountAmount: 0,
          message: 'This promotion has not started yet.',
        };
      }

      if (coupon.expiryDate && now > coupon.expiryDate) {
        return {
          isValid: false,
          code: cleanCode,
          discountType: coupon.discountType as any,
          discountValue: Number(coupon.discountValue),
          discountAmount: 0,
          message: 'This promotional code has expired.',
        };
      }

      if (coupon.usageLimit !== null && coupon.usageLimit !== undefined && coupon.timesUsed >= coupon.usageLimit) {
        return {
          isValid: false,
          code: cleanCode,
          discountType: coupon.discountType as any,
          discountValue: Number(coupon.discountValue),
          discountAmount: 0,
          message: `This promotional code has reached its maximum usage limit (${coupon.usageLimit} use${coupon.usageLimit === 1 ? '' : 's'}).`,
        };
      }

      if (coupon.minimumOrderAmount && subtotal < Number(coupon.minimumOrderAmount)) {
        return {
          isValid: false,
          code: cleanCode,
          discountType: coupon.discountType as any,
          discountValue: Number(coupon.discountValue),
          discountAmount: 0,
          message: `Minimum bag subtotal of $${Number(coupon.minimumOrderAmount).toFixed(2)} required for this code.`,
        };
      }

      let calculatedDiscount = 0;
      const numValue = Number(coupon.discountValue);

      if (coupon.discountType === 'PERCENTAGE') {
        calculatedDiscount = (subtotal * numValue) / 100;
        if (coupon.maximumDiscountAmount && calculatedDiscount > Number(coupon.maximumDiscountAmount)) {
          calculatedDiscount = Number(coupon.maximumDiscountAmount);
        }
      } else {
        calculatedDiscount = Math.min(numValue, subtotal);
      }

      calculatedDiscount = Number(calculatedDiscount.toFixed(2));

      return {
        isValid: true,
        code: coupon.code,
        discountType: coupon.discountType as any,
        discountValue: numValue,
        discountAmount: calculatedDiscount,
        message: `Promotional code ${coupon.code} applied successfully!`,
      };
    } catch (err: any) {
      console.error('[CouponService] Database error validating coupon:', err);
      return {
        isValid: false,
        code: cleanCode,
        discountType: 'PERCENTAGE',
        discountValue: 0,
        discountAmount: 0,
        message: 'Unable to validate promotional code at this time.',
      };
    }
  }
}

export default CouponService;
