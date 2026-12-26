import express from 'express';
import {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct
} from '../controllers/productController.js';
import { requireAdmin } from '../middleware/auth.js';

const router = express.Router();

// route to create a new product
router.post("/", requireAdmin, createProduct);

// route to get all products
router.get("/", getProducts);

// route to get single product
router.get("/:id", getProductById);

// route to update a product
router.put("/:id", requireAdmin, updateProduct);

// route to delete a product
router.delete("/:id", requireAdmin, deleteProduct);

export default router;
