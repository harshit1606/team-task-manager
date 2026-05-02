import { Router } from "express";
import { Task } from "../models/Task.js";
import { Project } from "../models/Project.js";
import { authenticate } from "../middleware/auth.js";

const router = Router();

router.use(authenticate);

/** Aggregated task stats across all projects the user can access */
router.get("/stats", async (req, res) => {
  try {
    const uid = req.user._id;
    let projectFilter;
    if (req.user.role === "Admin") {
      projectFilter = {};
    } else {
      projectFilter = {
        $or: [{ createdBy: uid }, { members: uid }],
      };
    }
    const projects = await Project.find(projectFilter).select("_id");
    const projectIds = projects.map((p) => p._id);
    if (projectIds.length === 0) {
      return res.json({
        totalTasks: 0,
        completedTasks: 0,
        pendingTasks: 0,
        overdueTasks: 0,
      });
    }
    const now = new Date();
    const tasks = await Task.find({ projectId: { $in: projectIds } });

    let completedTasks = 0;
    let overdueTasks = 0;
    for (const t of tasks) {
      if (t.status === "Done") completedTasks++;
      if (t.status !== "Done" && new Date(t.dueDate) < now) overdueTasks++;
    }
    const totalTasks = tasks.length;
    const pendingTasks = totalTasks - completedTasks;

    res.json({
      totalTasks,
      completedTasks,
      pendingTasks,
      overdueTasks,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Could not load dashboard stats" });
  }
});

/** Recent overdue tasks for dashboard highlights */
router.get("/overdue-tasks", async (req, res) => {
  try {
    const uid = req.user._id;
    let projectFilter;
    if (req.user.role === "Admin") {
      projectFilter = {};
    } else {
      projectFilter = {
        $or: [{ createdBy: uid }, { members: uid }],
      };
    }
    const projects = await Project.find(projectFilter).select("_id name");
    const projectIds = projects.map((p) => p._id);
    const projectMap = Object.fromEntries(
      projects.map((p) => [p._id.toString(), p.name])
    );
    if (projectIds.length === 0) {
      return res.json([]);
    }
    const now = new Date();
    const tasks = await Task.find({
      projectId: { $in: projectIds },
      status: { $ne: "Done" },
      dueDate: { $lt: now },
    })
      .populate("assignedTo", "name email")
      .sort({ dueDate: 1 })
      .limit(25)
      .lean();

    const enriched = tasks.map((t) => ({
      ...t,
      projectName: projectMap[t.projectId.toString()] || "",
    }));
    res.json(enriched);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Could not load overdue tasks" });
  }
});

export default router;
