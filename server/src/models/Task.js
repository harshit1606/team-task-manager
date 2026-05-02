import mongoose from "mongoose";

export const TASK_STATUSES = ["Todo", "In Progress", "Done"];

const taskSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, default: "" },
    projectId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Project",
      required: true,
    },
    assignedTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    status: {
      type: String,
      enum: TASK_STATUSES,
      default: "Todo",
    },
    dueDate: { type: Date, required: true },
  },
  { timestamps: true }
);

export const Task = mongoose.model("Task", taskSchema);
