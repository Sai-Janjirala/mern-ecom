import jwt from "jsonwebtoken";

export const requireAdmin = (req, res, next) => {
  const authHeader = req.headers.authorization || "";
  const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7) : null;

  if (!token) {
    return res.status(401).json({ msg: "Sign in required for admin access" });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || "MYJWTSECRETKEY123");
    if (decoded.role !== "admin") {
      return res.status(403).json({ msg: "Admin access required" });
    }
    req.user = decoded;
    return next();
  } catch {
    return res.status(401).json({ msg: "Invalid or expired session. Please sign in again." });
  }
};
