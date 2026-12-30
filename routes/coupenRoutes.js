import express from "express";

import {
  createCoupon,
  applyCoupon,
  removeCoupon
} from "../controllers/couponController.js";

import { protect } from "../middlewares/authMiddleware.js";
import { authorizeRoles } from "../middlewares/roleMiddleware.js";

const router = express.Router();

router.post(
  "/",
  protect,
  authorizeRoles("admin"),
  createCoupon
);

router.post(
  "/apply",
  protect,
  authorizeRoles("customer"),
  applyCoupon
);

router.delete(
  "/remove",
  protect,
  authorizeRoles("customer"),
  removeCoupon
);

export default router;