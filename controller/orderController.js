import Cart from "../models/cart.js";
import Product from "../models/product.js";
import Order from "../models/order.js";
import mongoose from "mongoose";

// CHECKOUT
export const checkout = async (req, res) => {
  try {
    const cart = await Cart.findOne({
      customerId: req.user.id
    });

    if (!cart || cart.items.length === 0) {
      return res.status(400).json({
        message: "Cart is empty"
      });
    }

    const orderItems = [];
    let subtotal = 0;

    for (const item of cart.items) {
      const product = await Product.findById(item.productId);

      if (!product || product.status !== "active") {
        return res.status(400).json({
          message: "Product unavailable"
        });
      }

      if (product.stock < item.quantity) {
        return res.status(400).json({
          message: `Insufficient stock for ${product.name}`
        });
      }

      const price = product.discountPrice ?? product.price;

      subtotal += price * item.quantity;

      orderItems.push({
        productId: product._id,
        sellerId: product.sellerId,
        productName: product.name,
        sku: product.sku,
        quantity: item.quantity,
        unitPrice: price
      });
    }
   
    // Reduce stock safely
    for (const item of cart.items) {
      const updatedProduct = await Product.findOneAndUpdate(
        {
          _id: item.productId,
          stock: { $gte: item.quantity },
          status: "active"
        },
        {
          $inc: { stock: -item.quantity }
        },
        { new: true }
      );

      if (!updatedProduct) {
        return res.status(409).json({
          message: "Stock changed. Please try again."
        });
      }
    }

    const order = await Order.create({
      customerId: req.user.id,
      orderNumber: "ORD-" + Date.now(),
      items: orderItems,
      subtotal,
      totalAmount: subtotal,
      status: "Confirmed"
    });

    await Cart.findOneAndUpdate(
      { customerId: req.user.id },
      { $set: { items: [], couponCode: null } }
    );

    res.status(201).json({
      success: true,
      message: "Order placed successfully",
      order
    });

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};


// GET MY ORDERS
export const getMyOrders = async (req, res) => {
  try {
    const orders = await Order.find({
      customerId: req.user.id
    }).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: orders.length,
      orders
    });

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};


// GET SINGLE ORDER
export const getOrderById = async (req, res) => {
  try {
    const order = await Order.findOne({
      _id: req.params.id,
      customerId: req.user.id
    });

    if (!order) {
      return res.status(404).json({
        message: "Order not found"
      });
    }

    res.status(200).json({
      success: true,
      order
    });

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};


// CANCEL ORDER
export const cancelOrder = async (req, res) => {
  try {
    const order = await Order.findOne({
      _id: req.params.id,
      customerId: req.user.id
    });

    if (!order) {
      return res.status(404).json({
        message: "Order not found"
      });
    }

    if (!["Pending", "Confirmed"].includes(order.status)) {
      return res.status(400).json({
        message: "Order cannot be cancelled now"
      });
    }

    for (const item of order.items) {
      await Product.findByIdAndUpdate(
        item.productId,
        { $inc: { stock: item.quantity } }
      );
    }

    order.status = "Cancelled";
    await order.save();

    res.status(200).json({
      success: true,
      message: "Order cancelled",
      order
    });

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};