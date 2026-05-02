import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { api } from "../services/api";
import { toInputDate } from "../utils/date";

export default function TaskModal({
  open,
  onClose,
  projectId,
  task,
  assignees,
  onSaved,
  onDeleted,
}) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [assignedTo, setAssignedTo] = useState("");
  const [status, setStatus] = useState("Todo");
  const [dueDate, setDueDate] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!open) return;
    if (task) {
      setTitle(task.title);
      setDescription(task.description || "");
      setAssignedTo(task.assignedTo?._id || task.assignedTo || "");
      setStatus(task.status);
      setDueDate(toInputDate(task.dueDate));
    } else {
      setTitle("");
      setDescription("");
      setAssignedTo(assignees[0]?._id ? String(assignees[0]._id) : "");
      setStatus("Todo");
      const d = new Date();
      d.setDate(d.getDate() + 7);
      setDueDate(toInputDate(d.toISOString()));
    }
  }, [open, task, assignees]);

  if (!open) return null;

  async function submit(ev) {
    ev.preventDefault();
    if (!title.trim()) {
      toast.error("Title is required");
      return;
    }
    if (!assignedTo) {
      toast.error("Assignee is required");
      return;
    }
    setSubmitting(true);
    try {
      const body = {
        title: title.trim(),
        description,
        assignedTo,
        status,
        dueDate: new Date(dueDate).toISOString(),
      };
      if (task) {
        await api.put(`/api/tasks/${task._id}`, body);
        toast.success("Task updated");
      } else {
        await api.post("/api/tasks", {
          ...body,
          projectId,
        });
        toast.success("Task created");
      }
      onSaved();
      onClose();
    } catch (err) {
      toast.error(err.response?.data?.message || "Save failed");
    } finally {
      setSubmitting(false);
    }
  }

  async function remove() {
    if (!task || !window.confirm("Delete this task?")) return;
    setSubmitting(true);
    try {
      await api.delete(`/api/tasks/${task._id}`);
      toast.success("Task deleted");
      onDeleted();
      onClose();
    } catch (err) {
      toast.error(err.response?.data?.message || "Delete failed");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-xl bg-white p-6 shadow-xl">
        <h2 className="text-lg font-semibold text-slate-900">
          {task ? "Edit task" : "New task"}
        </h2>
        <form onSubmit={submit} className="mt-4 space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700">Title</label>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700">Description</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700">Assignee</label>
            <select
              value={assignedTo}
              onChange={(e) => setAssignedTo(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
              required
            >
              {assignees.map((u) => (
                <option key={u._id} value={u._id}>
                  {u.name} ({u.email})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700">Status</label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
            >
              <option>Todo</option>
              <option>In Progress</option>
              <option>Done</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700">Due date</label>
            <input
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
              required
            />
          </div>
          <div className="flex flex-wrap justify-between gap-2 pt-2">
            {task && (
              <button
                type="button"
                onClick={remove}
                disabled={submitting}
                className="rounded-lg border border-red-200 px-4 py-2 text-sm text-red-700 hover:bg-red-50"
              >
                Delete
              </button>
            )}
            <div className="ml-auto flex gap-2">
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg border border-slate-200 px-4 py-2 text-sm"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="rounded-lg bg-brand-600 px-4 py-2 text-sm font-medium text-white disabled:opacity-60"
              >
                {submitting ? "Saving…" : "Save"}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
