import { Router } from "express";
import mongoose from "mongoose";
import { Project } from "../models/Project.js";
import { Task } from "../models/Task.js";
import { User } from "../models/User.js";
import { authenticate } from "../middleware/auth.js";
import { requireAdmin } from "../middleware/role.js";
import {
  projectCreateRules,
  projectIdRules,
  handleValidation,
} from "../validators/index.js";
import { canAccessProject } from "../utils/projectAccess.js";

const router = Router();

router.use(authenticate);

// User-specific: projects created by user, or where user is member; Admin sees all
router.get("/", async (req, res) => {
  try {
    const uid = req.user._id;
    let filter;
    if (req.user.role === "Admin") {
      filter = {};
    } else {
      filter = {
        $or: [{ createdBy: uid }, { members: uid }],
      };
    }
    const projects = await Project.find(filter)
      .populate("createdBy", "name email")
      .populate("members", "name email role")
      .sort({ updatedAt: -1 });
    res.json(projects);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Could not load projects" });
  }
});

router.get("/:id", projectIdRules, handleValidation, async (req, res) => {
  try {
    const project = await Project.findById(req.params.id)
      .populate("createdBy", "name email")
      .populate("members", "name email role");
    if (!project) {
      return res.status(404).json({ message: "Project not found" });
    }
    if (!canAccessProject(req.user, project)) {
      return res.status(403).json({ message: "Access denied" });
    }
    res.json(project);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Could not load project" });
  }
});

router.post(
  "/",
  requireAdmin,
  projectCreateRules,
  handleValidation,
  async (req, res) => {
    try {
      const { name, description, memberIds = [] } = req.body;
      const ids = [...new Set(memberIds.map(String))].filter((id) =>
        mongoose.Types.ObjectId.isValid(id)
      );
      if (ids.length) {
        const count = await User.countDocuments({ _id: { $in: ids } });
        if (count !== ids.length) {
          return res.status(400).json({ message: "One or more member ids are invalid" });
        }
      }
      const project = await Project.create({
        name,
        description: description ?? "",
        createdBy: req.user._id,
        members: ids,
      });
      const populated = await Project.findById(project._id)
        .populate("createdBy", "name email")
        .populate("members", "name email role");
      res.status(201).json(populated);
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: "Could not create project" });
    }
  }
);

router.put(
  "/:id",
  requireAdmin,
  projectIdRules,
  handleValidation,
  async (req, res) => {
    try {
      const project = await Project.findById(req.params.id);
      if (!project) {
        return res.status(404).json({ message: "Project not found" });
      }
      const { name, description, memberIds } = req.body;
      if (name !== undefined) project.name = name;
      if (description !== undefined) project.description = description;
      if (memberIds !== undefined) {
        const ids = [...new Set(memberIds.map(String))].filter((id) =>
          mongoose.Types.ObjectId.isValid(id)
        );
        if (ids.length) {
          const count = await User.countDocuments({ _id: { $in: ids } });
          if (count !== ids.length) {
            return res.status(400).json({ message: "One or more member ids are invalid" });
          }
        }
        project.members = ids;
      }
      await project.save();
      const populated = await Project.findById(project._id)
        .populate("createdBy", "name email")
        .populate("members", "name email role");
      res.json(populated);
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: "Could not update project" });
    }
  }
);

router.delete(
  "/:id",
  requireAdmin,
  projectIdRules,
  handleValidation,
  async (req, res) => {
    try {
      const project = await Project.findById(req.params.id);
      if (!project) {
        return res.status(404).json({ message: "Project not found" });
      }
      await Task.deleteMany({ projectId: project._id });
      await project.deleteOne();
      res.json({ message: "Project deleted" });
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: "Could not delete project" });
    }
  }
);

export default router;
