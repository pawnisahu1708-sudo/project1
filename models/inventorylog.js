import mongoose from "mongoose";

const inventoryLogSchema = new mongoose.Schema({
  productId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Product",
    required: true
  },

  change: {
    type: Number,
    required: true
  },

  reason: {
    type: String,
    required: true
  },

  referenceId: mongoose.Schema.Types.ObjectId,

  actorId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User"
  }

}, { timestamps: true });

const InventoryLog = mongoose.model(
  "InventoryLog",
  inventoryLogSchema
);

export default InventoryLog;