import { Router } from "express";
import { Task } from "../models/Task.js";
import { Project } from "../models/Project.js";
import { authenticate } from "../middleware/auth.js";
import {
  taskCreateRules,
  taskIdRules,
  tasksQueryRules,
  handleValidation,
} from "../validators/index.js";
import { canAccessProject, isValidAssignee } from "../utils/projectAccess.js";

const router = Router();

router.use(authenticate);

router.get("/", tasksQueryRules, handleValidation, async (req, res) => {
  try {
    const project = await Project.findById(req.query.projectId);
    if (!project) {
      return res.status(404).json({ message: "Project not found" });
    }
    if (!canAccessProject(req.user, project)) {
      return res.status(403).json({ message: "Access denied" });
    }
    const tasks = await Task.find({ projectId: project._id })
      .populate("assignedTo", "name email")
      .sort({ dueDate: 1 });
    res.json(tasks);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Could not load tasks" });
  }
});

router.post("/", taskCreateRules, handleValidation, async (req, res) => {
  try {
    const { title, description, projectId, assignedTo, status, dueDate } = req.body;
    const project = await Project.findById(projectId);
    if (!project) {
      return res.status(404).json({ message: "Project not found" });
    }
    if (!canAccessProject(req.user, project)) {
      return res.status(403).json({ message: "Access denied" });
    }
    if (!isValidAssignee(project, assignedTo)) {
      return res.status(400).json({
        message: "Assignee must be the project creator or a project member",
      });
    }
    const task = await Task.create({
      title,
      description: description ?? "",
      projectId,
      assignedTo,
      status: status || "Todo",
      dueDate: new Date(dueDate),
    });
    const populated = await Task.findById(task._id).populate(
      "assignedTo",
      "name email"
    );
    res.status(201).json(populated);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Could not create task" });
  }
});

router.put("/:id", taskIdRules, handleValidation, async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) {
      return res.status(404).json({ message: "Task not found" });
    }
    const project = await Project.findById(task.projectId);
    if (!project || !canAccessProject(req.user, project)) {
      return res.status(403).json({ message: "Access denied" });
    }
    const { title, description, assignedTo, status, dueDate } = req.body;
    if (title !== undefined) task.title = title;
    if (description !== undefined) task.description = description;
    if (status !== undefined) task.status = status;
    if (dueDate !== undefined) task.dueDate = new Date(dueDate);
    if (assignedTo !== undefined) {
      if (!isValidAssignee(project, assignedTo)) {
        return res.status(400).json({
          message: "Assignee must be the project creator or a project member",
        });
      }
      task.assignedTo = assignedTo;
    }
    await task.save();
    const populated = await Task.findById(task._id).populate(
      "assignedTo",
      "name email"
    );
    res.json(populated);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Could not update task" });
  }
});

router.delete("/:id", taskIdRules, handleValidation, async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) {
      return res.status(404).json({ message: "Task not found" });
    }
    const project = await Project.findById(task.projectId);
    if (!project || !canAccessProject(req.user, project)) {
      return res.status(403).json({ message: "Access denied" });
    }
    await task.deleteOne();
    res.json({ message: "Task deleted" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Could not delete task" });
  }
});

export default router;
