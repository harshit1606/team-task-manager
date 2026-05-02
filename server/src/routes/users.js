import { Router } from "express";
import { User } from "../models/User.js";
import { authenticate } from "../middleware/auth.js";
import { requireAdmin } from "../middleware/role.js";

const router = Router();

router.use(authenticate, requireAdmin);

/** List users for project member assignment (Admin only) */
router.get("/", async (_req, res) => {
  try {
    const users = await User.find().select("name email role").sort({ name: 1 });
    res.json(users);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Could not load users" });
  }
});

export default router;
