import { normalizeCouponCode, type Coupon } from "@/lib/coupons";
import { CouponModel } from "@/lib/models/Coupon";
import { dbConnect } from "@/lib/mongodb";

/**
 * Looks a coupon up in MongoDB. Callers that only need to display a code can
 * use the client-safe helpers in lib/coupons.ts; anything that decides money
 * must use this server-side lookup.
 */
export async function findCouponByCode(code?: string | null): Promise<Coupon | null> {
  const normalized = normalizeCouponCode(code);
  if (!normalized) return null;

  await dbConnect();
  const doc = await CouponModel.findOne({ code: normalized }).lean();
  if (!doc || typeof doc.discountPaise !== "number") return null;

  return { code: doc.code, discountPaise: doc.discountPaise };
}
