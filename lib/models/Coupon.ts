import mongoose, { Schema } from "mongoose";

export type CouponDoc = {
  _id: string;
  code: string;
  /** Flat discount in paise, taken off the order total. */
  discountPaise: number;
  createdAt: string;
};

const CouponSchema = new Schema(
  {
    code: {
      type: String,
      required: true,
      trim: true,
      uppercase: true,
      maxlength: 40,
    },
    discountPaise: {
      type: Number,
      required: true,
      min: 100,
      max: 100000 * 100,
    },
  },
  { timestamps: true },
);

// A code can only exist once, case-insensitively (values are stored uppercase).
CouponSchema.index({ code: 1 }, { unique: true });
CouponSchema.index({ createdAt: -1 });

if (mongoose.models.Coupon) {
  delete mongoose.models.Coupon;
}

export const CouponModel = mongoose.model("Coupon", CouponSchema);
