import express from "express";
import {
  addToCart,
  getCart,
  removeFromCart,
  updateQuantity,
  mergeCart,
} from "../controllers/cartController.js";

const router = express.Router();

router.post("/add", addToCart);
router.post("/merge", mergeCart);
router.get("/:userId", getCart);
router.post("/remove", removeFromCart);
router.post("/update", updateQuantity);

export default router;
