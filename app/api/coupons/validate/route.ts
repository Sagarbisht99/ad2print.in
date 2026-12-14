import { NextResponse } from "next/server";
import { z } from "zod";
import { findCouponByCode } from "@/lib/coupons-db";
import { clientIp, rateLimit, tooMany } from "@/lib/rate-limit";

export const runtime = "nodejs";

const validateSchema = z.object({
  code: z.string().trim().min(1, "Enter a coupon code").max(40),
});

/**
 * Public coupon lookup used by the checkout preview. It only returns the
 * discount shown to the customer; /api/create-order re-reads the coupon and
 * decides the amount that is actually charged.
 */
export async function POST(request: Request) {
  const limited = rateLimit(`coupon-validate:${clientIp(request)}`, 30, 15 * 60 * 1000);
  if (!limited.ok) return tooMany(limited.retryAfterSec);

  const body = await request.json().catch(() => null);
  const parsed = validateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Enter a coupon code" },
      { status: 400 },
    );
  }

  try {
    const coupon = await findCouponByCode(parsed.data.code);
    if (!coupon) {
      return NextResponse.json(
        { error: "This coupon code is not valid." },
        { status: 404 },
      );
    }

    return NextResponse.json({ coupon });
  } catch (error) {
    console.error("Coupon lookup failed:", error);
    return NextResponse.json(
      { error: "Could not check this coupon. Please try again." },
      { status: 500 },
    );
  }
}
