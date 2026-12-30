import mongoose from "mongoose";

const paymentSchema = new mongoose.Schema({
  orderId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Order",
    required: true
  },

  customerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true
  },

  amount: {
    type: Number,
    required: true
  },

  providerReference: {
    type: String,
    unique: true
  },

  status: {
    type: String,
    enum: ["Pending", "Successful", "Failed", "Refunded"],
    default: "Pending"
  },

  idempotencyKey: {
    type: String,
    unique: true
  },

  verifiedAt: Date

}, { timestamps: true });

const Payment = mongoose.model("Payment", paymentSchema);

export default Payment;