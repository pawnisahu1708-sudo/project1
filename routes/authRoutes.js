
import express from "express";

import {
  registerUser,
  loginUser,
  getProfile,
  updateProfile,
  changePassword
} from "../controllers/authController.js";

import { protect } from "../middlewares/authMiddleware.js";

const route = express.Router();

route.post("/register", registerUser);
route.post("/login", loginUser);

route .get("/profile", protect, getProfile);
route.put("/profile", protect, updateProfile);
route.put("/change-password", protect, changePassword);
import express from "express";

import {
  registerUser,
  loginUser,
  getProfile,
  updateProfile,
  changePassword
} from "../controllers/authController.js";

import { protect } from "../middlewares/authMiddleware.js";

import {
  registerSchema,
  loginSchema
} from "../validators/authValidator.js";

import { validate } from "../validators/validate.js";
import {
    registerUser,
    loginUser,
    getProfile,
    updateProfile,
    changePassword,
    refreshAccessToken,
    logoutUser
} from "../controllers/authController.js";
import {
    forgotPassword,
    resetPassword
} from "../controllers/authController.js";

const router = express.Router();

router.post("/register", validate(registerSchema), registerUser);

router.post("/login", validate(loginSchema), loginUser);

router.get("/profile", protect, getProfile);

router.put("/profile", protect, updateProfile);

router.put("/change-password", protect, changePassword);
router.post("/refresh-token", refreshAccessToken);
router.post("/logout", logoutUser);
router.post("/forgot-password", forgotPassword);
router.post("/reset-password/:token", resetPassword);

export default router;


