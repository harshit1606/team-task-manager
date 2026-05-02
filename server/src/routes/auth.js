import { Router } from "express";
import bcrypt from "bcryptjs";
import { User } from "../models/User.js";
import { signToken } from "../utils/token.js";
import {
  signupRules,
  loginRules,
  handleValidation,
} from "../validators/index.js";

const router = Router();

router.post(
  "/signup",
  signupRules,
  handleValidation,
  async (req, res) => {
    try {
      const { name, email, password } = req.body;
      const existing = await User.findOne({ email });
      if (existing) {
        return res.status(409).json({ message: "Email already registered" });
      }
      const hashed = await bcrypt.hash(password, 12);
      const user = await User.create({
        name,
        email,
        password: hashed,
        role: "Member",
      });
      const token = signToken({ sub: user._id.toString() });
      res.status(201).json({
        token,
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
        },
      });
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: "Could not create account" });
    }
  }
);

router.post("/login", loginRules, handleValidation, async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email }).select("+password");
    if (!user) {
      return res.status(401).json({ message: "Invalid email or password" });
    }
    const ok = await bcrypt.compare(password, user.password);
    if (!ok) {
      return res.status(401).json({ message: "Invalid email or password" });
    }
    const token = signToken({ sub: user._id.toString() });
    res.json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Could not sign in" });
  }
});

export default router;
