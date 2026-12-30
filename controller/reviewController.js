import Review from "../models/review.js";
import Order from "../models/order.js";

export const addReview = async (req, res) => {
  try {
    const { productId, orderId, rating, comment } = req.body;

    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      return res.status(400).json({
        message: "Rating must be between 1 and 5"
      });
    }

    const order = await Order.findOne({
      _id: orderId,
      customerId: req.user.id,
      status: "Delivered",
      "items.productId": productId
    });

    if (!order) {
      return res.status(403).json({
        message: "Only delivered purchases can be reviewed"
      });
    }

    const existingReview = await Review.findOne({
      customerId: req.user.id,
      productId,
      orderId
    });

    if (existingReview) {
      return res.status(409).json({
        message: "Review already exists"
      });
    }

    const review = await Review.create({
      customerId: req.user.id,
      productId,
      orderId,
      rating,
      comment
    });

    res.status(201).json({
      success: true,
      message: "Review submitted",
      review
    });

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};


export const getProductReviews = async (req, res) => {
  try {
    const reviews = await Review.find({
      productId: req.params.productId,
      moderationStatus: "Approved"
    }).populate("customerId", "name");

    res.status(200).json({
      success: true,
      reviews
    });

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};