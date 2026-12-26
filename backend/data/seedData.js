import bcrypt from "bcryptjs";
import Product from "../models/product.js";
import User from "../models/User.js";
import Address from "../models/Address.js";
import Order from "../models/Order.js";
import Cart from "../models/Cart.js";

const SAMPLE_PRODUCTS = [
  {
    title: "ProBook Air M4 14\" Ultrabook",
    description:
      "CNC-milled anodized aluminum unibody, 120Hz Liquid Retina display, 18-hour battery life, and fanless silent thermal architecture built for developers and creators.",
    price: 114999,
    compareAtPrice: 129999,
    category: "Laptops",
    badge: "Flagship",
    variants: ["16GB / 512GB · Space Grey", "24GB / 1TB · Silver"],
    rating: 5.0,
    reviewCount: 184,
    stock: 11,
    featured: true,
    image: "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=900&q=80",
  },
  {
    title: "VibePhone 16 Pro Titanium",
    description:
      "Grade-5 aerospace titanium frame, 48MP triple-lens ProRAW camera system, and edge-to-edge 120Hz LTPO OLED display with USB-C 10Gbps.",
    price: 89999,
    compareAtPrice: 99999,
    category: "Phones",
    badge: "Bestseller",
    variants: ["256GB · Natural Titanium", "512GB · Matte Black"],
    rating: 4.9,
    reviewCount: 242,
    stock: 15,
    featured: true,
    image: "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=900&q=80",
  },
  {
    title: "Aura Studio ANC Headphones",
    description:
      "Precision-tuned 40mm planar drivers, 45-hour battery life, hybrid adaptive noise cancellation, and plush acoustic memory-foam ear cushions.",
    price: 18999,
    compareAtPrice: 22999,
    category: "Audio",
    badge: "Bestseller",
    variants: ["Matte Black", "Brushed Silver"],
    rating: 4.9,
    reviewCount: 318,
    stock: 20,
    featured: true,
    image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=900&q=80",
  },
  {
    title: "Keychron Q1 Wireless Mechanical Keyboard",
    description:
      "Gasket-mounted CNC aluminum 75% mechanical keyboard with QMK/VIA programmability, hot-swappable tactile switches, and double-shot PBT keycaps.",
    price: 14999,
    compareAtPrice: 17499,
    category: "Keyboards",
    badge: "Popular",
    variants: ["Carbon Black · Tactile", "Shell White · Linear"],
    rating: 4.9,
    reviewCount: 164,
    stock: 14,
    featured: true,
    image: "https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=900&q=80",
  },
  {
    title: "Canvas Pro 11\" OLED Tablet",
    description:
      "5.1mm ultra-slim aluminum slate with 120Hz tandem OLED display and sub-2ms magnetic stylus support for illustration, notes, and media.",
    price: 64999,
    compareAtPrice: 72999,
    category: "Tablets",
    badge: "Creator Pick",
    variants: ["256GB Wi-Fi", "512GB 5G"],
    rating: 4.8,
    reviewCount: 93,
    stock: 12,
    featured: false,
    image: "https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?auto=format&fit=crop&w=900&q=80",
  },
  {
    title: "StudioBook Pro 16\" Creator Laptop",
    description:
      "16-core workstation silicon, factory-calibrated DCI-P3 mini-LED panel, SD UHS-II reader, and 100Wh all-day battery.",
    price: 159999,
    compareAtPrice: 174999,
    category: "Laptops",
    badge: "New",
    variants: ["32GB / 1TB · Obsidian"],
    rating: 4.9,
    reviewCount: 68,
    stock: 7,
    featured: false,
    image: "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&w=900&q=80",
  },
  {
    title: "Apex Titanium Smartwatch 45mm",
    description:
      "Sapphire crystal AMOLED display, dual-frequency GPS, ECG + SpO2 telemetry, and 7-day battery in a Grade-2 titanium case.",
    price: 24999,
    compareAtPrice: 29999,
    category: "Wearables",
    badge: "New",
    variants: ["45mm Graphite", "45mm Natural Titanium"],
    rating: 4.8,
    reviewCount: 129,
    stock: 16,
    featured: false,
    image: "https://images.unsplash.com/photo-1546868871-7041f2a55e12?auto=format&fit=crop&w=900&q=80",
  },
  {
    title: "Glyph Phone (2a) Minimal Edition",
    description:
      "Clean transparent-back engineering with signature rear LED notification glyph interface, 50MP OIS dual camera, and 5000mAh fast-charge battery.",
    price: 27999,
    compareAtPrice: 31999,
    category: "Phones",
    badge: "Trending",
    variants: ["128GB · Chalk", "256GB · Charcoal"],
    rating: 4.7,
    reviewCount: 205,
    stock: 22,
    featured: false,
    image: "https://images.unsplash.com/photo-1598327105666-5b89351aff97?auto=format&fit=crop&w=900&q=80",
  },
  {
    title: "Pulse Buds Pro Spatial Earbuds",
    description:
      "48dB hybrid ANC, LDAC lossless wireless audio, dual-device multipoint pairing, and wireless MagCharge pocket case.",
    price: 7499,
    compareAtPrice: 9999,
    category: "Audio",
    badge: "Drop",
    variants: ["Obsidian", "Pearl White"],
    rating: 4.8,
    reviewCount: 276,
    stock: 28,
    featured: false,
    image: "https://images.unsplash.com/photo-1590658268037-6bf12165a8df?auto=format&fit=crop&w=900&q=80",
  },
  {
    title: "Precision Wireless Mouse & Desk Mat",
    description:
      "8000 DPI MagSpeed electromagnetic scroll wheel, quiet tactile switches, and multi-device Bluetooth + USB-C receiver.",
    price: 6999,
    compareAtPrice: 8499,
    category: "Accessories",
    badge: "Desk Setup",
    variants: ["Graphite", "Pale Grey"],
    rating: 4.9,
    reviewCount: 151,
    stock: 25,
    featured: false,
    image: "https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?auto=format&fit=crop&w=900&q=80",
  },
  {
    title: "K2 Pro Low-Profile 75% Keyboard",
    description:
      "Slim anodized aluminum frame, low-profile optical switches, macOS & Windows dual layout, and 180-hour USB-C battery.",
    price: 9499,
    compareAtPrice: 11499,
    category: "Keyboards",
    badge: "",
    variants: ["Space Grey", "Warm Silver"],
    rating: 4.8,
    reviewCount: 94,
    stock: 13,
    featured: false,
    image: "https://images.unsplash.com/photo-1618384887929-16ec33fab9ef?auto=format&fit=crop&w=900&q=80",
  },
  {
    title: "GaN 100W 4-Port USB-C Fast Charger",
    description:
      "Pocket-sized Gallium Nitride power brick with triple USB-C PD 3.1 ports and 1 USB-A port to power laptops, tablets, and phones simultaneously.",
    price: 3499,
    compareAtPrice: 4499,
    category: "Accessories",
    badge: "Essential",
    variants: ["100W Matte Black", "100W Silver"],
    rating: 4.9,
    reviewCount: 192,
    stock: 34,
    featured: false,
    image: "https://images.unsplash.com/photo-1583863788434-e58a36330cf0?auto=format&fit=crop&w=900&q=80",
  },
];

export const seedDatabase = async () => {
  try {
    let products = await Product.find({});
    const isLegacyCatalog =
      products.length > 0 &&
      products.every((p) => Number(p.price) < 2000) &&
      products.some((p) => ["Apparel", "Footwear"].includes(p.category));

    if (isLegacyCatalog) {
      await Promise.all([Cart.deleteMany({}), Order.deleteMany({}), Product.deleteMany({})]);
      products = await Product.insertMany(SAMPLE_PRODUCTS);
      console.log(`Migrated legacy catalog to ${products.length} tech products (INR).`);
    } else if (products.length === 0) {
      products = await Product.insertMany(SAMPLE_PRODUCTS);
      console.log(`Seeded ${products.length} tech products (INR).`);
    }

    const demoEmail = "demo@shopvibe.com";
    let demoUser = await User.findOne({ email: demoEmail });
    if (!demoUser) {
      const hashedPassword = await bcrypt.hash("Demo@123", 10);
      demoUser = await User.create({
        name: "Aarav Mehta",
        email: demoEmail,
        password: hashedPassword,
        authProvider: "local",
        role: "admin",
      });
      console.log("Seeded demo account: demo@shopvibe.com / Demo@123");
    } else if (demoUser.role !== "admin") {
      demoUser.role = "admin";
      await demoUser.save();
    }

    const addressCount = await Address.countDocuments({ userId: demoUser._id });
    if (addressCount === 0) {
      await Address.create({
        userId: demoUser._id,
        fullName: "Aarav Mehta",
        phone: "+91 98765 43210",
        addressLine: "14th Road, Khar West",
        city: "Mumbai",
        state: "Maharashtra",
        pincode: "400052",
        notes: "Leave with security if unavailable",
      });
    }

    const orderCount = await Order.countDocuments({ userId: demoUser._id });
    if (orderCount === 0 && products.length >= 3) {
      const p1 = products[2]; // Aura Studio ANC Headphones
      const p2 = products[9] || products[1]; // Precision Mouse
      const subtotal = p1.price + p2.price;
      await Order.create({
        userId: demoUser._id,
        items: [
          {
            productId: p1._id,
            title: p1.title,
            image: p1.image,
            price: p1.price,
            quantity: 1,
            variant: p1.variants?.[0] || "",
          },
          {
            productId: p2._id,
            title: p2.title,
            image: p2.image,
            price: p2.price,
            quantity: 1,
            variant: p2.variants?.[0] || "",
          },
        ],
        address: {
          fullName: "Aarav Mehta",
          phone: "+91 98765 43210",
          addressLine: "14th Road, Khar West",
          city: "Mumbai",
          state: "Maharashtra",
          pincode: "400052",
        },
        subtotal,
        discount: 0,
        shippingCost: 0,
        totalAmount: subtotal,
        paymentMethod: "UPI",
        paymentStatus: "paid",
        status: "shipped",
      });
    }
  } catch (err) {
    console.error("Seed error:", err.message);
  }
};
