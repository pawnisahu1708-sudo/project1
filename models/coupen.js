import mongoose from "mongoose";

const couponSchema = new mongoose.Schema({
  code: {
    type: String,
    required: true,
    unique: true,
    uppercase: true,
    trim: true
  },

  type: {
    type: String,
    enum: ["percentage", "fixed"],
    required: true
  },

  value: {
    type: Number,
    required: true,
    min: 1
  },

  minOrder: {
    type: Number,
    default: 0
  },

  maxDiscount: Number,

  expiresAt: Date,

  usageLimit: Number,

  active: {
    type: Boolean,
    default: true
  }

}, { timestamps: true });

const Coupon = mongoose.model("Coupon", couponSchema);

export default Coupon;