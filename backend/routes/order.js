import express from "express";
import {
  placeOrder,
  getOrderById,
  getUserOrders,
  getAllOrders,
  updateOrderStatus,
} from "../controllers/orderController.js";
import { requireAdmin } from "../middleware/auth.js";

const router = express.Router();

router.post("/place", placeOrder);
router.get("/", requireAdmin, getAllOrders);
router.get("/user/:userId", getUserOrders);
router.get("/:id", getOrderById);
router.patch("/:id/status", requireAdmin, updateOrderStatus);

export default router;
