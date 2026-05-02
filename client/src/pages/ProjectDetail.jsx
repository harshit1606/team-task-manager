import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import toast from "react-hot-toast";
import { api } from "../services/api";
import Layout from "../components/Layout";
import Spinner from "../components/Spinner";
import TaskBoard from "../components/TaskBoard";
import TaskModal from "../components/TaskModal";
import { format } from "../utils/date";

export default function ProjectDetail() {
  const { id } = useParams();
  const [project, setProject] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filter, setFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedTask, setSelectedTask] = useState(null);

  const loadProject = useCallback(async () => {
    const { data } = await api.get(`/api/projects/${id}`);
    setProject(data);
  }, [id]);

  const loadTasks = useCallback(async () => {
    const { data } = await api.get("/api/tasks", { params: { projectId: id } });
    setTasks(data);
  }, [id]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        setError(null);
        await Promise.all([loadProject(), loadTasks()]);
      } catch (err) {
        if (!cancelled) {
          const msg = err.response?.data?.message || "Could not load project";
          setError(msg);
          toast.error(msg);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [loadProject, loadTasks]);

  const assignees = useMemo(() => {
    if (!project) return [];
    const creator = project.createdBy;
    const members = project.members || [];
    const list = [];
    const seen = new Set();
    if (creator) {
      const cid = creator._id || creator;
      seen.add(String(cid));
      list.push(
        typeof creator === "object"
          ? creator
          : { _id: cid, name: "Creator", email: "" }
      );
    }
    for (const m of members) {
      const mid = m._id || m;
      if (seen.has(String(mid))) continue;
      seen.add(String(mid));
      list.push(typeof m === "object" ? m : { _id: mid });
    }
    return list;
  }, [project]);

  const filteredTasks = useMemo(() => {
    let t = tasks;
    const q = filter.trim().toLowerCase();
    if (q) {
      t = t.filter(
        (x) =>
          x.title.toLowerCase().includes(q) ||
          (x.description && x.description.toLowerCase().includes(q))
      );
    }
    if (statusFilter) {
      t = t.filter((x) => x.status === statusFilter);
    }
    return t;
  }, [tasks, filter, statusFilter]);

  async function handleStatusChange(task, newStatus) {
    try {
      await api.put(`/api/tasks/${task._id}`, { status: newStatus });
      toast.success("Status updated");
      loadTasks();
    } catch (err) {
      toast.error(err.response?.data?.message || "Update failed");
    }
  }

  if (loading) {
    return (
      <Layout>
        <div className="flex justify-center py-16">
          <Spinner />
        </div>
      </Layout>
    );
  }

  if (error || !project) {
    return (
      <Layout>
        <p className="text-red-600">{error || "Project not found."}</p>
        <Link to="/projects" className="mt-4 inline-block text-brand-600 hover:underline">
          Back to projects
        </Link>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="mb-6">
        <Link to="/projects" className="text-sm font-medium text-brand-600 hover:underline">
          ← Projects
        </Link>
      </div>

      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">{project.name}</h1>
          <p className="mt-2 max-w-2xl text-slate-600">
            {project.description || "No description"}
          </p>
          <div className="mt-3 flex flex-wrap gap-2 text-sm text-slate-600">
            <span className="rounded-full bg-slate-100 px-3 py-1">
              Owner: {project.createdBy?.name || "—"}
            </span>
            {(project.members || []).map((m) => (
              <span key={m._id} className="rounded-full bg-brand-50 px-3 py-1 text-brand-800">
                {m.name}
              </span>
            ))}
          </div>
        </div>
        <button
          type="button"
          onClick={() => {
            setSelectedTask(null);
            setModalOpen(true);
          }}
          disabled={assignees.length === 0}
          className="rounded-lg bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white shadow hover:bg-brand-700 disabled:opacity-50"
        >
          Add task
        </button>
      </div>

      <div className="mt-8 flex flex-wrap items-end gap-4 border-b border-slate-200 pb-4">
        <div className="flex-1 min-w-[200px]">
          <label className="block text-xs font-medium text-slate-500">Search tasks</label>
          <input
            type="search"
            placeholder="Title or description…"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-500">Status filter</label>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="mt-1 rounded-lg border border-slate-300 px-3 py-2 text-sm"
          >
            <option value="">All</option>
            <option>Todo</option>
            <option>In Progress</option>
            <option>Done</option>
          </select>
        </div>
      </div>

      <section className="mt-6">
        <h2 className="text-lg font-semibold text-slate-900">Kanban board</h2>
        <p className="text-sm text-slate-600">
          Drag-free columns with quick status moves. Click a card to edit.
        </p>
        <div className="mt-4">
          <TaskBoard
            tasks={filteredTasks}
            onSelect={(t) => {
              setSelectedTask(t);
              setModalOpen(true);
            }}
            onStatusChange={handleStatusChange}
          />
        </div>
      </section>

      <section className="mt-10">
        <h2 className="text-lg font-semibold text-slate-900">Task list</h2>
        <div className="mt-3 overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
          <table className="min-w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50">
              <tr>
                <th className="px-4 py-3 font-medium text-slate-700">Title</th>
                <th className="px-4 py-3 font-medium text-slate-700">Assignee</th>
                <th className="px-4 py-3 font-medium text-slate-700">Status</th>
                <th className="px-4 py-3 font-medium text-slate-700">Due</th>
              </tr>
            </thead>
            <tbody>
              {filteredTasks.map((t) => {
                const overdue = t.status !== "Done" && new Date(t.dueDate) < new Date();
                return (
                  <tr
                    key={t._id}
                    className={`border-b border-slate-100 ${
                      overdue ? "bg-red-50/80" : ""
                    }`}
                  >
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedTask(t);
                          setModalOpen(true);
                        }}
                        className="font-medium text-brand-700 hover:underline text-left"
                      >
                        {t.title}
                      </button>
                    </td>
                    <td className="px-4 py-3 text-slate-600">{t.assignedTo?.name || "—"}</td>
                    <td className="px-4 py-3">{t.status}</td>
                    <td className={`px-4 py-3 ${overdue ? "font-semibold text-red-700" : ""}`}>
                      {format(t.dueDate)}
                      {overdue && " (overdue)"}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {filteredTasks.length === 0 && (
            <p className="p-8 text-center text-slate-500">No tasks match your filters.</p>
          )}
        </div>
      </section>

      <TaskModal
        open={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setSelectedTask(null);
        }}
        projectId={id}
        task={selectedTask}
        assignees={assignees}
        onSaved={() => {
          loadTasks();
          loadProject();
        }}
        onDeleted={() => {
          loadTasks();
        }}
      />
    </Layout>
  );
}
