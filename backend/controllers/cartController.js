import Cart from "../models/Cart.js";
import Product from "../models/product.js";

const populateAndCleanCart = async (cart) => {
  if (!cart) return null;
  await cart.populate("items.productId", "title price compareAtPrice image category stock variants");
  const validItems = cart.items.filter((item) => item.productId !== null);
  if (validItems.length !== cart.items.length) {
    cart.items = validItems.map((i) => ({
      productId: i.productId._id,
      quantity: i.quantity,
      variant: i.variant || "",
    }));
    await cart.save();
    await cart.populate("items.productId", "title price compareAtPrice image category stock variants");
  }
  return cart;
};

// Add item to cart
export const addToCart = async (req, res) => {
  const { userId, productId, quantity = 1, variant = "" } = req.body;
  try {
    if (!userId || !productId) {
      return res.status(400).json({ message: "userId and productId are required" });
    }

    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }
    if (product.stock <= 0) {
      return res.status(400).json({ message: "Product is currently out of stock" });
    }

    let cart = await Cart.findOne({ userId });
    const qtyToAdd = Math.max(1, Number(quantity) || 1);

    if (!cart) {
      const clampedQty = Math.min(qtyToAdd, product.stock);
      cart = new Cart({ userId, items: [{ productId, quantity: clampedQty, variant }] });
    } else {
      const item = cart.items.find(
        (i) => i.productId.toString() === productId && (i.variant || "") === (variant || "")
      );
      if (item) {
        item.quantity = Math.min(item.quantity + qtyToAdd, product.stock);
      } else {
        cart.items.push({
          productId,
          quantity: Math.min(qtyToAdd, product.stock),
          variant,
        });
      }
    }

    await cart.save();
    await populateAndCleanCart(cart);
    res.status(200).json({ message: "Item added to cart", cart });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Merge guest cart items on login
export const mergeCart = async (req, res) => {
  const { userId, items = [] } = req.body;
  try {
    if (!userId) return res.status(400).json({ message: "userId is required" });

    let cart = await Cart.findOne({ userId });
    if (!cart) {
      cart = new Cart({ userId, items: [] });
    }

    for (const guestItem of items) {
      const product = await Product.findById(guestItem.productId);
      if (!product || product.stock <= 0) continue;
      const variant = guestItem.variant || "";
      const qty = Math.max(1, Number(guestItem.quantity) || 1);
      const existing = cart.items.find(
        (i) => i.productId.toString() === product._id.toString() && (i.variant || "") === variant
      );
      if (existing) {
        existing.quantity = Math.min(existing.quantity + qty, product.stock);
      } else {
        cart.items.push({
          productId: product._id,
          quantity: Math.min(qty, product.stock),
          variant,
        });
      }
    }

    await cart.save();
    await populateAndCleanCart(cart);
    res.status(200).json({ message: "Cart merged", cart });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Remove item from cart
export const removeFromCart = async (req, res) => {
  const { userId, productId, variant } = req.body;
  try {
    const cart = await Cart.findOne({ userId });
    if (!cart) {
      return res.status(200).json({ message: "Cart is empty", cart: { userId, items: [] } });
    }
    cart.items = cart.items.filter((i) => {
      if (i.productId.toString() !== productId) return true;
      if (variant !== undefined) return (i.variant || "") !== (variant || "");
      return false;
    });
    await cart.save();
    await populateAndCleanCart(cart);
    res.status(200).json({ message: "Item removed from cart", cart });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Update item quantity in cart
export const updateQuantity = async (req, res) => {
  try {
    const { userId, productId, quantity, variant } = req.body;
    const cart = await Cart.findOne({ userId });
    if (!cart) {
      return res.status(404).json({ message: "Cart not found" });
    }
    const item = cart.items.find((i) => {
      if (i.productId.toString() !== productId) return false;
      if (variant !== undefined) return (i.variant || "") === (variant || "");
      return true;
    });
    if (!item) {
      return res.status(404).json({ message: "Item not found in cart" });
    }

    const nextQty = Number(quantity);
    if (nextQty <= 0) {
      cart.items = cart.items.filter((i) => i !== item);
    } else {
      const product = await Product.findById(productId);
      const maxStock = product ? Math.max(1, product.stock) : nextQty;
      item.quantity = Math.min(nextQty, maxStock);
    }

    await cart.save();
    await populateAndCleanCart(cart);
    res.status(200).json({ message: "Item quantity updated in cart", cart });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get cart by userID (returns empty cart cleanly instead of 404)
export const getCart = async (req, res) => {
  try {
    const { userId } = req.params;
    const cart = await Cart.findOne({ userId });
    if (!cart) {
      return res.status(200).json({
        message: "Cart fetched successfully",
        cart: { userId, items: [] },
      });
    }
    await populateAndCleanCart(cart);
    res.status(200).json({ message: "Cart fetched successfully", cart });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
