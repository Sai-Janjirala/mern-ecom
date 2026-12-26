import mongoose from "mongoose";
import Order from "../models/Order.js";
import Cart from "../models/Cart.js";
import Product from "../models/product.js";

const PROMO_CODES = {
  VIBE10: 0.1,
  TECH15: 0.15,
  GENZ15: 0.15,
};

const FREE_SHIPPING_THRESHOLD = 2999;
const STANDARD_SHIPPING_INR = 99;
const EXPRESS_SHIPPING_INR = 249;

export const placeOrder = async (req, res) => {
  try {
    const {
      userId,
      address,
      paymentMethod = "COD",
      promoCode = "",
      shippingMethod = "standard",
    } = req.body;

    if (!userId || !address) {
      return res.status(400).json({ msg: "User and delivery address are required" });
    }

    const cart = await Cart.findOne({ userId }).populate("items.productId");
    const validCartItems = (cart?.items || []).filter((item) => item.productId);

    if (validCartItems.length === 0) {
      return res.status(400).json({ msg: "Your cart is empty" });
    }

    for (const item of validCartItems) {
      if (item.productId.stock < item.quantity) {
        return res.status(400).json({
          msg: `Only ${item.productId.stock} units of "${item.productId.title}" left in stock`,
        });
      }
    }

    const orderItems = validCartItems.map((item) => ({
      productId: item.productId._id,
      title: item.productId.title,
      image: item.productId.image,
      price: item.productId.price,
      quantity: item.quantity,
      variant: item.variant || "",
    }));

    const subtotal = orderItems.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0
    );

    const normalizedCode = promoCode.trim().toUpperCase();
    const discountRate = PROMO_CODES[normalizedCode] || 0;
    const discount = Math.round(subtotal * discountRate);

    const discountedSubtotal = Math.max(0, subtotal - discount);
    const shippingCost =
      shippingMethod === "express"
        ? EXPRESS_SHIPPING_INR
        : discountedSubtotal >= FREE_SHIPPING_THRESHOLD
        ? 0
        : STANDARD_SHIPPING_INR;

    const totalAmount = Math.round(discountedSubtotal + shippingCost);

    for (const item of validCartItems) {
      await Product.findByIdAndUpdate(item.productId._id, {
        $inc: { stock: -item.quantity },
      });
    }

    const order = await Order.create({
      userId,
      items: orderItems,
      address: {
        fullName: address.fullName,
        phone: address.phone,
        addressLine: address.addressLine,
        city: address.city,
        state: address.state,
        pincode: address.pincode,
      },
      subtotal,
      discount,
      shippingCost,
      totalAmount,
      promoCode: discountRate > 0 ? normalizedCode : "",
      paymentMethod: ["COD", "UPI", "CARD"].includes(paymentMethod)
        ? paymentMethod
        : "COD",
      paymentStatus: paymentMethod === "COD" ? "pending" : "paid",
      status: "placed",
    });

    await Cart.findOneAndDelete({ userId });

    res.status(201).json({ msg: "Order placed successfully", order });
  } catch (err) {
    res.status(500).json({ msg: err.message || "Internal Server error" });
  }
};

export const getOrderById = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(404).json({ msg: "Order not found" });
    }
    const order = await Order.findById(req.params.id).populate(
      "items.productId",
      "title image price category"
    );
    if (!order) {
      return res.status(404).json({ msg: "Order not found" });
    }
    res.status(200).json({ order });
  } catch (err) {
    res.status(500).json({ msg: "Server error" });
  }
};

export const getUserOrders = async (req, res) => {
  try {
    const { userId } = req.params;
    const orders = await Order.find({ userId })
      .sort({ createdAt: -1 })
      .populate("items.productId", "title image price");
    res.status(200).json({ orders });
  } catch (err) {
    res.status(500).json({ msg: "Server error" });
  }
};

export const getAllOrders = async (req, res) => {
  try {
    const orders = await Order.find({})
      .sort({ createdAt: -1 })
      .populate("userId", "name email");
    res.status(200).json({ orders });
  } catch (err) {
    res.status(500).json({ msg: "Server error" });
  }
};

export const updateOrderStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const allowed = ["placed", "confirmed", "shipped", "delivered", "cancelled"];
    if (!allowed.includes(status)) {
      return res.status(400).json({ msg: "Invalid order status" });
    }
    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );
    if (!order) {
      return res.status(404).json({ msg: "Order not found" });
    }
    res.status(200).json({ msg: "Order status updated", order });
  } catch (err) {
    res.status(500).json({ msg: "Server error" });
  }
};
