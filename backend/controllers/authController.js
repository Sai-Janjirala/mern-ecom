import User from "../models/User.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

const generateToken = (user) => {
  return jwt.sign(
    { id: user._id, role: user.role || "user" },
    process.env.JWT_SECRET || "MYJWTSECRETKEY123",
    { expiresIn: "30d" }
  );
};

const formatUser = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  avatar: user.avatar || "",
  role: user.role || "user",
  authProvider: user.authProvider || "local",
});

// Signup User
export const signupUser = async (req, res) => {
  try {
    const name = req.body.name?.trim();
    const email = req.body.email?.trim().toLowerCase();
    const password = req.body.password;

    if (!name || !email || !password) {
      return res.status(400).json({ msg: "All fields are required" });
    }
    if (password.length < 6) {
      return res.status(400).json({ msg: "Password must be at least 6 characters" });
    }

    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ msg: "An account with this email already exists" });
    }

    const hashPassword = await bcrypt.hash(password, 10);
    const user = await User.create({
      name,
      email,
      password: hashPassword,
      authProvider: "local",
    });

    const token = generateToken(user);
    res.status(201).json({
      msg: "Account created successfully",
      token,
      user: formatUser(user),
    });
  } catch (err) {
    res.status(500).json({ msg: "Server error" });
  }
};

// Login User
export const loginUser = async (req, res) => {
  try {
    const email = req.body.email?.trim().toLowerCase();
    const password = req.body.password;

    if (!email || !password) {
      return res.status(400).json({ msg: "Email and password are required" });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ msg: "No account found with this email" });
    }

    if (user.authProvider === "google" && !user.password) {
      return res.status(400).json({
        msg: "This account uses Google Sign-In. Please continue with Google.",
      });
    }

    const match = await bcrypt.compare(password, user.password);
    if (!match) {
      return res.status(400).json({ msg: "Invalid password" });
    }

    const token = generateToken(user);
    res.status(200).json({
      msg: "Login successful",
      token,
      user: formatUser(user),
    });
  } catch (err) {
    res.status(500).json({ msg: "Server error" });
  }
};

// Google OAuth Sign-In (verifies Google ID token)
export const googleAuth = async (req, res) => {
  try {
    const { credential } = req.body;
    if (!credential) {
      return res.status(400).json({ msg: "Missing Google credential token" });
    }

    const verifyRes = await fetch(
      `https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(credential)}`
    );
    if (!verifyRes.ok) {
      return res.status(401).json({ msg: "Invalid Google token" });
    }

    const payload = await verifyRes.json();
    const expectedClientId = process.env.GOOGLE_CLIENT_ID?.trim();
    if (expectedClientId && payload.aud !== expectedClientId) {
      return res.status(401).json({ msg: "Google token audience mismatch" });
    }

    const email = payload.email?.toLowerCase();
    if (!email || payload.email_verified === "false") {
      return res.status(400).json({ msg: "Google email is not verified" });
    }

    let user = await User.findOne({ email });
    if (!user) {
      user = await User.create({
        name: payload.name || email.split("@")[0],
        email,
        avatar: payload.picture || "",
        authProvider: "google",
        googleId: payload.sub || "",
      });
    } else if (!user.avatar && payload.picture) {
      user.avatar = payload.picture;
      await user.save();
    }

    const token = generateToken(user);
    res.status(200).json({
      msg: "Google sign-in successful",
      token,
      user: formatUser(user),
    });
  } catch (err) {
    res.status(500).json({ msg: "Google authentication failed" });
  }
};

// Get current user profile from JWT
export const getMe = async (req, res) => {
  try {
    const authHeader = req.headers.authorization || "";
    const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7) : null;
    if (!token) {
      return res.status(401).json({ msg: "Unauthorized" });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET || "MYJWTSECRETKEY123");
    const user = await User.findById(decoded.id).select("-password");
    if (!user) {
      return res.status(404).json({ msg: "User not found" });
    }

    res.status(200).json({ user: formatUser(user) });
  } catch (err) {
    res.status(401).json({ msg: "Invalid or expired token" });
  }
};
