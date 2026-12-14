import { NextResponse } from "next/server";
import { z } from "zod";
import { resolveBookingForService } from "@/lib/checkout";
import { applyCouponDiscount } from "@/lib/coupons";
import { findCouponByCode } from "@/lib/coupons-db";
import {
  calculateNameChangeLineQuote,
  NAME_CHANGE_CHARS_PER_LINE,
} from "@/lib/name-change-pricing";
import { calculatePricing, nameChangeGstRate } from "@/lib/pricing";
import { clientIp, rateLimit, tooMany } from "@/lib/rate-limit";
import { getRazorpayClient, RAZORPAY_CURRENCY } from "@/lib/razorpay";

export const runtime = "nodejs";

const createOrderSchema = z.object({
  name: z.string().trim().min(2, "Enter your name").max(80, "Name is too long"),
  email: z.string().trim().email("Enter a valid email").max(160),
  phone: z
    .string()
    .trim()
    .transform((value) => value.replace(/\D/g, "").slice(-10))
    .refine((value) => /^[6-9]\d{9}$/.test(value), "Enter a valid 10-digit mobile number"),
  /** Online payment is only offered for the name-change flow. */
  service: z.literal("name-change").optional(),
  city: z.string().trim().min(1, "Select a city").max(200),
  papers: z
    .array(z.string().trim().min(1).max(120))
    .min(1, "Select at least one newspaper")
    .max(12),
  purpose: z.string().trim().max(160).optional(),
  /** Name-change ad matter (for the booking record). */
  content: z.string().trim().max(1500).optional(),
  /** Optional coupon code; the amount is still decided on the server. */
  coupon: z.string().trim().max(40).optional(),
});

function note(value: string | undefined, max = 250) {
  return value ? value.slice(0, max) : undefined;
}

export async function POST(request: Request) {
  const limited = rateLimit(`create-order:${clientIp(request)}`, 12, 15 * 60 * 1000);
  if (!limited.ok) return tooMany(limited.retryAfterSec);

  try {
    const body = await request.json().catch(() => null);
    const parsed = createOrderSchema.safeParse(body);
    if (!parsed.success) {
      const firstIssue = parsed.error.issues[0];
      return NextResponse.json(
        { error: firstIssue?.message ?? "Invalid checkout details" },
        { status: 400 },
      );
    }

    const {
      name,
      email,
      phone,
      service,
      city,
      papers,
      purpose,
      content,
      coupon: couponCode,
    } = parsed.data;

    // Amount is derived from the selected package on the server, never sent by the client.
    const booking = resolveBookingForService(service, city, papers);
    if (!booking) {
      return NextResponse.json(
        {
          error:
            "The rate for this newspaper selection is not available online. Please contact the desk.",
        },
        { status: 400 },
      );
    }

    if (booking.service !== "name-change") {
      return NextResponse.json(
        { error: "Online payment is only available for name-change ads." },
        { status: 400 },
      );
    }

    if (!content || content.length < 10) {
      return NextResponse.json(
        { error: "Please compose the ad wording." },
        { status: 400 },
      );
    }

    // The selected package's included lines and per-extra-line rate are used,
    // falling back to 5 lines / 20% of base. Same width and maths as the
    // preview shown to the customer.
    const lineQuote = calculateNameChangeLineQuote(booking.rate, content ?? "", {
      baseLines: booking.baseLines,
      extraLineRate: booking.extraLineRate,
      charsPerLine: NAME_CHANGE_CHARS_PER_LINE,
    });
    const adRate = lineQuote.rate;

    // Coupons are managed in the admin panel. The server reads the code from
    // MongoDB and applies a flat rupee discount off the order total; an unknown
    // or deleted code is rejected instead of silently charging the full amount.
    const coupon = couponCode ? await findCouponByCode(couponCode) : null;
    if (couponCode && !coupon) {
      return NextResponse.json(
        { error: "This coupon code is not valid." },
        { status: 400 },
      );
    }

    // Name-change ads carry 5% GST in every edition.
    const basePricing = calculatePricing(adRate, {
      gstRate: nameChangeGstRate(booking.city),
    });
    const pricing = coupon ? applyCouponDiscount(basePricing, coupon) : basePricing;
    const { client, keyId } = getRazorpayClient();
    const receipt = `ad2_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;

    const order = await client.orders.create({
      amount: pricing.totalPaise,
      currency: RAZORPAY_CURRENCY,
      receipt,
      notes: {
        name: note(name, 80) ?? "",
        email: note(email, 160) ?? "",
        phone: note(phone, 20) ?? "",
        service: booking.service,
        city: note(booking.city, 80) ?? "",
        papers: note(booking.label) ?? "",
        package: note(booking.unit, 40) ?? "",
        package_rate: String(booking.rate),
        base_rate: String(adRate),
        extra_lines: String(lineQuote.extraLines),
        extra_line_rate: String(lineQuote.extraLineRate),
        extra_line_amount: String(lineQuote.extraLineAmount),
        gst_rate: String(pricing.gstRate),
        ...(coupon
          ? {
              coupon: coupon.code,
              coupon_discount: String(pricing.discountPaise ?? 0),
            }
          : {}),
        ...(purpose ? { purpose: note(purpose, 160) ?? "" } : {}),
      },
    });

    return NextResponse.json({
      orderId: order.id,
      amount: Number(order.amount),
      currency: order.currency,
      keyId,
      lineQuote,
      coupon: coupon?.code ?? null,
      pricing: {
        basePaise: pricing.basePaise,
        gstPaise: pricing.gstPaise,
        gstRate: pricing.gstRate,
        conveniencePaise: pricing.conveniencePaise,
        discountPaise: pricing.discountPaise ?? 0,
        totalPaise: pricing.totalPaise,
      },
    });
  } catch (error) {
    console.error("Razorpay order creation failed:", error);
    return NextResponse.json(
      { error: "Could not start payment. Please try again." },
      { status: 500 },
    );
  }
}
