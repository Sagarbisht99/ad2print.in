/**
 * Coupon maths shared by the browser preview and the server.
 *
 * Coupon codes themselves live in MongoDB and are created/deleted from
 * /admin/coupons. A coupon is a flat rupee discount off the GST-inclusive
 * order total. The browser only previews the discount; /api/create-order
 * re-reads the coupon and decides the amount that is actually charged.
 */

import type { Pricing } from "@/lib/pricing";

/** Razorpay cannot charge less than ₹1. */
export const MIN_PAYABLE_PAISE = 100;

export type Coupon = {
  code: string;
  /** Flat discount in paise, taken off the order total. */
  discountPaise: number;
};

export function normalizeCouponCode(code?: string | null) {
  return (code ?? "").trim().toUpperCase();
}

/**
 * The discount actually available for a total. Capped so the payable amount
 * never drops below ₹1, whatever the admin has configured.
 */
export function couponDiscountFor(totalPaise: number, coupon: Coupon) {
  return Math.max(0, Math.min(coupon.discountPaise, totalPaise - MIN_PAYABLE_PAISE));
}

/** Returns a copy of `pricing` with the coupon discount applied. */
export function applyCouponDiscount(pricing: Pricing, coupon: Coupon): Pricing {
  const discountPaise = couponDiscountFor(pricing.totalPaise, coupon);
  return {
    ...pricing,
    totalPaise: pricing.totalPaise - discountPaise,
    discountPaise,
    couponCode: coupon.code,
  };
}
