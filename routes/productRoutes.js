import express from "express";

import {
  addProduct,
  getProducts,
  deleteProduct
} from "../controllers/productController.js";

import {
  createCategory,
  getCategories
} from "../controllers/categoryController.js";

import { protect } from "../middlewares/authMiddleware.js";
import { authorizeRoles } from "../middlewares/roleMiddleware.js";
import { productSchema } from "../validators/productValidator.js";
import { validate } from "../validators/validate.js";
import {
    addProduct,
    getProducts,
    deleteProduct,
    updateProduct
} from "../controllers/productController.js";

const router = express.Router();

router.get("/", getProducts);

router.post(
  "/",
  protect,
  authorizeRoles("seller", "admin"),
  addProduct
);

router.delete(
  "/:id",
  protect,
  authorizeRoles("seller", "admin"),
  deleteProduct
);

router.get("/categories", getCategories);

router.post(
  "/categories",
  protect,
  authorizeRoles("admin"),
  createCategory
);
router.post(
  "/",
  protect,
  authorizeRoles("seller", "admin"),
  validate(productSchema),
  addProduct
);
ngfhjj
router.put(
    "/:id",
    protect,
    authorizeRoles("seller", "admin"),
    updateProduct
);

export default router;