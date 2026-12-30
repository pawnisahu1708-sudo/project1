import express from "express";

import {
  addToCart,
  getCart,
  updateCartItem,
  removeCartItem,
  clearCart
} from "../controllers/cartController.js";

import { protect } from "../middlewares/authMiddleware.js";
import { authorizeRoles } from "../middlewares/roleMiddleware.js";
import {
  addToCartSchema,
  updateCartSchema
} from "../validators/cartValidator.js";

import { validate } from "../validators/validate.js";

const router = express.Router();

router.use(protect, authorizeRoles("customer"));

router.post("/items", addToCart);
router.get("/", getCart);
router.patch("/items/:itemId", updateCartItem);
router.delete("/items/:itemId", removeCartItem);
router.delete("/", clearCart);
router.post("/items", validate(addToCartSchema), addToCart);

router.patch(
  "/items/:itemId",
  validate(updateCartSchema),
  updateCartItem
);

export default router;