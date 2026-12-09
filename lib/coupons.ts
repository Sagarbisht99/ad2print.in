/**
 * Static coupon codes.
 *
 * A coupon is a flat, all-inclusive price: when one applies, the payable
 * amount is exactly the coupon's total in paise, whatever the package, the
 * extra lines, GST or the convenience charge would otherwise be.
 *
 * The table lives in code on purpose ("static"): the payment summary in the
 * browser and the create-order API read the same list, and the API is the only
 * place that decides what is actually charged. Adding or removing a coupon is
 * a one-line change here.
 */

import type { Pricing } from "@/lib/pricing";

export type Coupon = {
  code: string;
  /** Flat, all-inclusive payable amount in paise. */
  totalPaise: number;
  /** Short label shown next to the code. */
  label: string;
};

const COUPONS: Record<string, Coupon> = {
  PRINT100: {
    code: "PRINT100",
    totalPaise: 100,
    label: "Flat ₹1 payment",
  },
};

export function normalizeCouponCode(code?: string | null) {
  return (code ?? "").trim().toUpperCase();
}

/** Returns the coupon for a code, or null when the code is not valid. */
export function getCoupon(code?: string | null): Coupon | null {
  const normalized = normalizeCouponCode(code);
  if (!normalized) return null;
  return COUPONS[normalized] ?? null;
}

/** All-inclusive pricing for an order paid with a flat-price coupon. */
export function couponPricing(coupon: Coupon): Pricing {
  return {
    basePaise: coupon.totalPaise,
    gstPaise: 0,
    gstRate: 0,
    conveniencePaise: 0,
    totalPaise: coupon.totalPaise,
  };
}
