import Product from "../models/product.js";
import Category from "../models/category.js";

// ADD PRODUCT - SELLER
export const addProduct = async (req, res) => {
  try {
    const {
      categoryId,
      name,
      description,
      sku,
      price,
      discountPrice,
      stock
    } = req.body;

    const category = await Category.findById(categoryId);

    if (!category || category.status !== "active") {
      return res.status(400).json({
        message: "Invalid category"
      });
    }

    const product = await Product.create({
      sellerId: req.user.id,
      categoryId,
      name,
      description,
      sku,
      price,
      discountPrice,
      stock
    });

    res.status(201).json({
      success: true,
      message: "Product added successfully",
      product
    });

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};


// GET ALL PRODUCTS
export const getProducts = async (req, res) => {
  try {
    const { search, category, minPrice, maxPrice } = req.query;

    let filter = { status: "active" };

    if (search) {
      filter.name = { $regex: search, $options: "i" };
    }

    if (category) {
      filter.categoryId = category;
    }

    if (minPrice || maxPrice) {
      filter.price = {};

      if (minPrice) filter.price.$gte = Number(minPrice);
      if (maxPrice) filter.price.$lte = Number(maxPrice);
    }

    const products = await Product.find(filter)
      .populate("categoryId", "name")
      .populate("sellerId", "name");

    res.status(200).json({
      success: true,
      count: products.length,
      products
    });

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};


// DELETE PRODUCT - SELLER
export const deleteProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({
        message: "Product not found"
      });
    }

    if (
      product.sellerId.toString() !== req.user.id &&
      req.user.role !== "admin"
    ) {
      return res.status(403).json({
        message: "Not authorized"
      });
    }

    await product.deleteOne();

    res.status(200).json({
      success: true,
      message: "Product deleted successfully"
    });

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};
export const updateProduct = async (req, res) => {
    try {
        const { id } = req.params;

        const product = await Product.findById(id);

        if (!product) {
            return res.status(404).json({
                success: false,
                message: "Product not found"
            });
        }

        // Seller can update only their own product
        if (
            req.user.role !== "admin" &&
            product.sellerId.toString() !== req.user.id
        ) {
            return res.status(403).json({
                success: false,
                message: "Not authorized to update this product"
            });
        }

        const allowedFields = [
            "name",
            "description",
            "price",
            "discountPrice",
            "stock",
            "categoryId",
            "status"
        ];

        allowedFields.forEach((field) => {
            if (req.body[field] !== undefined) {
                product[field] = req.body[field];
            }
        });

        await product.save();

        return res.status(200).json({
            success: true,
            message: "Product updated successfully",
            product
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};