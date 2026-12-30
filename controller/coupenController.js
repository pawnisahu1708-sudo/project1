import Coupon from "../models/coupon.js";
import Cart from "../models/cart.js";
import Product from "../models/product.js";

// ADMIN CREATE COUPON
export const createCoupon = async (req, res) => {
  try {
    const { code, type, value, minOrder, maxDiscount, expiresAt, usageLimit } = req.body;

    const coupon = await Coupon.create({
      code,
      type,
      value,
      minOrder,
      maxDiscount,
      expiresAt,
      usageLimit
    });

    res.status(201).json({
      success: true,
      message: "Coupon created",
      coupon
    });

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};


// APPLY COUPON
export const applyCoupon = async (req, res) => {
  try {
    const { code } = req.body;

    const coupon = await Coupon.findOne({
      code: code.toUpperCase(),
      active: true
    });

    if (!coupon) {
      return res.status(404).json({
        message: "Invalid coupon"
      });
    }

    if (coupon.expiresAt && coupon.expiresAt < new Date()) {
      return res.status(400).json({
        message: "Coupon expired"
      });
    }

    const cart = await Cart.findOne({
      customerId: req.user.id
    }).populate("items.productId");

    if (!cart || cart.items.length === 0) {
      return res.status(400).json({
        message: "Cart is empty"
      });
    }

    let subtotal = 0;

    for (const item of cart.items) {
      const product = item.productId;
      const price = product.discountPrice ?? product.price;
      subtotal += price * item.quantity;
    }

    if (subtotal < coupon.minOrder) {
      return res.status(400).json({
        message: "Minimum order amount not reached"
      });
    }

    let discount = coupon.type === "percentage"
      ? subtotal * coupon.value / 100 : coupon.value;

    if (coupon.maxDiscount) {
      discount = Math.min(discount, coupon.maxDiscount);
    }

    discount = Math.min(discount, subtotal);

    cart.couponCode = coupon.code;
    await cart.save();

    res.status(200).json({
      success: true,
      coupon: coupon.code,
      subtotal,
      discount,
      payableAmount: subtotal - discount
    });

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};


// REMOVE COUPON
export const removeCoupon = async (req, res) => {
  try {
    await Cart.findOneAndUpdate(
      { customerId: req.user.id },
      { $set: { couponCode: null } }
    );

    res.status(200).json({
      success: true,
      message: "Coupon removed"
    });

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};