import express from "express";

import {
  createPayment,
  verifyPayment,
  paymentHistory
} from "../controllers/paymentController.js";

import { protect } from "../middlewares/authMiddleware.js";
import { authorizeRoles } from "../middlewares/roleMiddleware.js";

const router = express.Router();

router.use(protect, authorizeRoles("customer"));

router.post("/create", createPayment);
router.post("/:id/verify", verifyPayment);
router.get("/history", paymentHistory);

export default router;