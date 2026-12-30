import Cart from "../models/cart.js";
import Product from "../models/product.js";

// ADD TO CART
export const addToCart = async (req, res) => {
  try {
    const { productId, quantity } = req.body;

    if (!quantity || quantity < 1) {
      return res.status(400).json({
        message: "Invalid quantity"
      });
    }

    const product = await Product.findById(productId);

    if (!product || product.status !== "active") {
      return res.status(404).json({
        message: "Product not available"
      });
    }

    if (product.stock < quantity) {
      return res.status(400).json({
        message: "Insufficient stock"
      });
    }

    let cart = await Cart.findOne({
      customerId: req.user.id
    });

    if (!cart) {
      cart = await Cart.create({
        customerId: req.user.id,
        items: [{ productId, quantity }]
      });
    } else {
      const existingItem = cart.items.find(
        item => item.productId.toString() === productId
      );

      if (existingItem) {
        if (product.stock < existingItem.quantity + quantity) {
          return res.status(400).json({
            message: "Insufficient stock"
          });
        }

        existingItem.quantity += quantity;
      } else {
        cart.items.push({ productId, quantity });
      }

      await cart.save();
    }

    res.status(200).json({
      success: true,
      message: "Product added to cart",
      cart
    });

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};


// GET CART
export const getCart = async (req, res) => {
  try {
    const cart = await Cart.findOne({
      customerId: req.user.id
    }).populate("items.productId");

    if (!cart) {
      return res.status(200).json({
        success: true,
        items: [],
        subtotal: 0
      });
    }

    let subtotal = 0;

    cart.items.forEach(item => {
      const product = item.productId;

      if (product) {
        const price = product.discountPrice ?? product.price;
        subtotal += price * item.quantity;
      }
    });

    res.status(200).json({
      success: true,
      cart,
      subtotal
    });

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};


// UPDATE CART ITEM QUANTITY
export const updateCartItem = async (req, res) => {
  try {
    const { quantity } = req.body;

    if (!Number.isInteger(quantity) || quantity < 1) {
      return res.status(400).json({
        message: "Quantity must be a positive integer"
      });
    }

    const cart = await Cart.findOne({
      customerId: req.user.id
    });

    if (!cart) {
      return res.status(404).json({
        message: "Cart not found"
      });
    }

    const item = cart.items.id(req.params.itemId);

    if (!item) {
      return res.status(404).json({
        message: "Cart item not found"
      });
    }

    const product = await Product.findById(item.productId);

    if (!product || product.stock < quantity) {
      return res.status(400).json({
        message: "Product unavailable or insufficient stock"
      });
    }

    item.quantity = quantity;

    await cart.save();

    res.status(200).json({
      success: true,
      message: "Cart updated",
      cart
    });

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};


// REMOVE CART ITEM
export const removeCartItem = async (req, res) => {
  try {
    const cart = await Cart.findOne({
      customerId: req.user.id
    });

    if (!cart) {
      return res.status(404).json({
        message: "Cart not found"
      });
    }

    const item = cart.items.id(req.params.itemId);

    if (!item) {
      return res.status(404).json({
        message: "Item not found"
      });
    }

    item.deleteOne();

    await cart.save();

    res.status(200).json({
      success: true,
      message: "Item removed from cart"
    });

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};


// CLEAR CART
export const clearCart = async (req, res) => {
  try {
    await Cart.findOneAndUpdate(
      { customerId: req.user.id },
      { $set: { items: [], couponCode: null } }
    );

    res.status(200).json({
      success: true,
      message: "Cart cleared"
    });

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};