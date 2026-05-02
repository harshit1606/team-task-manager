import mongoose from "mongoose";

/** User can access project if Admin, creator, or listed member */
export function canAccessProject(user, project) {
  if (!user || !project) return false;
  if (user.role === "Admin") return true;
  const uid = user._id ?? user.id;
  if (project.createdBy?.equals?.(uid)) return true;
  const members = project.members || [];
  return members.some((m) => m.equals(uid));
}

/** Assignee must be creator or a project member */
export function isValidAssignee(project, assigneeId) {
  const id =
    assigneeId instanceof mongoose.Types.ObjectId
      ? assigneeId
      : new mongoose.Types.ObjectId(String(assigneeId));
  if (project.createdBy.equals(id)) return true;
  return (project.members || []).some((m) => m.equals(id));
}
