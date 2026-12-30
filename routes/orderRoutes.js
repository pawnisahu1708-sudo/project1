import express from "express";

import {
  checkout,
  getMyOrders,
  getOrderById,
  cancelOrder
} from "../controllers/orderController.js";

import { protect } from "../middlewares/authMiddleware.js";
import { authorizeRoles } from "../middlewares/roleMiddleware.js";

const router = express.Router();

router.use(protect, authorizeRoles("customer"));

router.post("/checkout", checkout);
router.get("/", getMyOrders);
router.get("/:id", getOrderById);
router.post("/:id/cancel", cancelOrder);

export default router;