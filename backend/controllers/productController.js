import mongoose from "mongoose";
import Product from "../models/product.js";

const normalizeProductPayload = (body) => {
  const payload = { ...body };
  if (payload.price !== undefined) payload.price = Number(payload.price);
  if (payload.compareAtPrice !== undefined && payload.compareAtPrice !== "") {
    payload.compareAtPrice = Number(payload.compareAtPrice);
  } else if (payload.compareAtPrice === "") {
    payload.compareAtPrice = null;
  }
  if (payload.stock !== undefined) payload.stock = Math.max(0, Number(payload.stock) || 0);
  if (typeof payload.variants === "string") {
    payload.variants = payload.variants
      .split(",")
      .map((v) => v.trim())
      .filter(Boolean);
  }
  return payload;
};

// Create a new product
export const createProduct = async (req, res) => {
  try {
    const payload = normalizeProductPayload(req.body);
    if (!payload.title || Number.isNaN(payload.price)) {
      return res.status(400).json({ msg: "Title and valid price are required" });
    }
    const newProduct = await Product.create(payload);
    res.status(201).json({ msg: "Product created successfully", product: newProduct });
  } catch (err) {
    res.status(500).json({ msg: err.message || "Server error" });
  }
};

// Get all products with search, category, sort, and inStock filtering
export const getProducts = async (req, res) => {
  try {
    const { search, category, sort, inStock, featured } = req.query;
    const filter = {};

    if (search && search.trim()) {
      const q = search.trim();
      filter.$or = [
        { title: { $regex: q, $options: "i" } },
        { description: { $regex: q, $options: "i" } },
        { category: { $regex: q, $options: "i" } },
      ];
    }

    if (category && category.trim() && category.toLowerCase() !== "all") {
      filter.category = { $regex: `^${category.trim()}$`, $options: "i" };
    }

    if (inStock === "true") {
      filter.stock = { $gt: 0 };
    }

    if (featured === "true") {
      filter.featured = true;
    }

    let sortQuery = { createdAt: -1 };
    if (sort === "price_asc") sortQuery = { price: 1 };
    else if (sort === "price_desc") sortQuery = { price: -1 };
    else if (sort === "rating") sortQuery = { rating: -1 };
    else if (sort === "featured") sortQuery = { featured: -1, createdAt: -1 };

    const [products, categories] = await Promise.all([
      Product.find(filter).sort(sortQuery),
      Product.distinct("category"),
    ]);

    res.status(200).json({
      msg: "Products fetched successfully",
      products,
      categories: categories.filter(Boolean).sort(),
    });
  } catch (err) {
    res.status(500).json({ msg: "Server error" });
  }
};

// Get single product + related products
export const getProductById = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(404).json({ msg: "Product not found" });
    }

    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ msg: "Product not found" });
    }

    const relatedProducts = await Product.find({
      _id: { $ne: product._id },
      ...(product.category ? { category: product.category } : {}),
    })
      .limit(4)
      .sort({ featured: -1, createdAt: -1 });

    res.status(200).json({
      msg: "Product fetched successfully",
      product,
      relatedProducts,
    });
  } catch (err) {
    res.status(500).json({ msg: "Server error" });
  }
};

// Update a product
export const updateProduct = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(404).json({ msg: "Product not found" });
    }
    const payload = normalizeProductPayload(req.body);
    const updatedProduct = await Product.findByIdAndUpdate(req.params.id, payload, {
      new: true,
    });
    if (!updatedProduct) {
      return res.status(404).json({ msg: "Product not found" });
    }
    res.status(200).json({
      msg: "Product updated successfully",
      product: updatedProduct,
      updatedProduct,
    });
  } catch (err) {
    res.status(500).json({ msg: err.message || "Server error" });
  }
};

// Delete a product
export const deleteProduct = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(404).json({ msg: "Product not found" });
    }
    const deleted = await Product.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ msg: "Product not found" });
    }
    res.status(200).json({ msg: "Product deleted successfully" });
  } catch (err) {
    res.status(500).json({ msg: "Server error" });
  }
};
