import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { CouponModel } from "@/lib/models/Coupon";
import { dbConnect } from "@/lib/mongodb";

export const runtime = "nodejs";

const OBJECT_ID = /^[a-f0-9]{24}$/i;

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  if (!(await getAdminSession())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  if (!OBJECT_ID.test(id)) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  try {
    await dbConnect();
    const deleted = await CouponModel.findByIdAndDelete(id);
    if (!deleted) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Delete coupon failed:", error);
    return NextResponse.json({ error: "Could not delete coupon." }, { status: 500 });
  }
}
