import express from "express";
import {
  signupUser,
  loginUser,
  googleAuth,
  getMe,
} from "../controllers/authController.js";

const router = express.Router();

router.post("/signup", signupUser);
router.post("/login", loginUser);
router.post("/google", googleAuth);
router.get("/me", getMe);

export default router;
