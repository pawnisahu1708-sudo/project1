import Payment from "../models/payment.js";
import Order from "../models/order.js";
import crypto from "crypto";

// CREATE MOCK PAYMENT
export const createPayment = async (req, res) => {
  try {
    const { orderId } = req.body;

    const order = await Order.findOne({
      _id: orderId,
      customerId: req.user.id
    });

    if (!order) {
      return res.status(404).json({
        message: "Order not found"
      });
    }

    if (order.status === "Cancelled") {
      return res.status(400).json({
        message: "Cancelled order cannot be paid"
      });
    }

    const payment = await Payment.create({
      orderId: order._id,
      customerId: req.user.id,
      amount: order.totalAmount,
      providerReference: "MOCK-" + crypto.randomUUID(),
      idempotencyKey: crypto.randomUUID(),
      status: "Pending"
    });

    res.status(201).json({
      success: true,
      message: "Payment created",
      payment
    });

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};


// VERIFY MOCK PAYMENT
export const verifyPayment = async (req, res) => {
  try {
    const payment = await Payment.findOne({
      _id: req.params.id,
      customerId: req.user.id
    });

    if (!payment) {
      return res.status(404).json({
        message: "Payment not found"
      });
    }

    if (payment.status === "Successful") {
      return res.status(200).json({
        message: "Payment already verified"
      });
    }

    if (payment.status !== "Pending") {
      return res.status(400).json({
        message: "Payment cannot be verified"
      });
    }

    payment.status = "Successful";
    payment.verifiedAt = new Date();

    await payment.save();

    const order = await Order.findById(payment.orderId);

    if (order && order.status === "Confirmed") {
      order.status = "Processing";
      await order.save();
    }

    res.status(200).json({
      success: true,
      message: "Mock payment successful",
      payment
    });

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};


// PAYMENT HISTORY
export const paymentHistory = async (req, res) => {
  try {
    const payments = await Payment.find({
      customerId: req.user.id
    }).populate("orderId");

    res.status(200).json({
      success: true,
      payments
    });

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};