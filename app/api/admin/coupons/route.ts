import { NextResponse } from "next/server";
import { z } from "zod";
import { getAdminSession } from "@/lib/auth";
import { normalizeCouponCode } from "@/lib/coupons";
import { CouponModel } from "@/lib/models/Coupon";
import { dbConnect } from "@/lib/mongodb";

export const runtime = "nodejs";

const createCouponSchema = z.object({
  code: z
    .string()
    .trim()
    .min(3, "Coupon code must be at least 3 characters")
    .max(40, "Coupon code is too long")
    .regex(
      /^[A-Za-z0-9][A-Za-z0-9_-]*$/,
      "Use letters, numbers, hyphen or underscore only",
    ),
  /** Whole rupees, converted to paise before saving. */
  discount: z.coerce
    .number()
    .int("Discount must be a whole rupee amount")
    .min(1, "Discount must be at least ₹1")
    .max(100000, "Discount cannot be more than ₹1,00,000"),
});

function duplicateKey(error: unknown) {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    (error as { code?: unknown }).code === 11000
  );
}

export async function GET() {
  if (!(await getAdminSession())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    await dbConnect();
    const items = await CouponModel.find().sort({ createdAt: -1 }).lean();

    return NextResponse.json({
      items: items.map((item) => ({
        id: String(item._id),
        code: item.code,
        discountPaise: item.discountPaise,
        createdAt: item.createdAt,
      })),
    });
  } catch (error) {
    console.error("List coupons failed:", error);
    return NextResponse.json({ error: "Could not load coupons." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  if (!(await getAdminSession())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  const parsed = createCouponSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid coupon details" },
      { status: 400 },
    );
  }

  const code = normalizeCouponCode(parsed.data.code);
  const discountPaise = Math.round(parsed.data.discount * 100);

  try {
    await dbConnect();
    const item = await CouponModel.create({ code, discountPaise });

    return NextResponse.json(
      {
        item: {
          id: String(item._id),
          code: item.code,
          discountPaise: item.discountPaise,
          createdAt: item.createdAt,
        },
      },
      { status: 201 },
    );
  } catch (error) {
    if (duplicateKey(error)) {
      return NextResponse.json(
        { error: `Coupon ${code} already exists.` },
        { status: 409 },
      );
    }
    console.error("Create coupon failed:", error);
    return NextResponse.json({ error: "Could not create coupon." }, { status: 500 });
  }
}
