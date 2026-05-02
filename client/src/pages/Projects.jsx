import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import { api } from "../services/api";
import { useAuth } from "../context/AuthContext";
import Layout from "../components/Layout";
import Spinner from "../components/Spinner";

function ProjectFormModal({ open, onClose, onSaved, allUsers, initial }) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [memberIds, setMemberIds] = useState([]);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (open) {
      setName(initial?.name || "");
      setDescription(initial?.description || "");
      setMemberIds(
        initial?.members?.map((m) => (typeof m === "object" ? m._id || m.id : m)) || []
      );
    }
  }, [open, initial]);

  if (!open) return null;

  function toggleMember(id) {
    const s = String(id);
    setMemberIds((prev) =>
      prev.map(String).includes(s) ? prev.filter((x) => String(x) !== s) : [...prev, id]
    );
  }

  async function submit(ev) {
    ev.preventDefault();
    if (!name.trim()) {
      toast.error("Project name is required");
      return;
    }
    setSubmitting(true);
    try {
      if (initial) {
        await api.put(`/api/projects/${initial._id}`, {
          name: name.trim(),
          description,
          memberIds,
        });
        toast.success("Project updated");
      } else {
        await api.post("/api/projects", {
          name: name.trim(),
          description,
          memberIds,
        });
        toast.success("Project created");
      }
      onSaved();
      onClose();
    } catch (err) {
      toast.error(err.response?.data?.message || "Request failed");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-xl bg-white p-6 shadow-xl">
        <h2 className="text-lg font-semibold text-slate-900">
          {initial ? "Edit project" : "New project"}
        </h2>
        <form onSubmit={submit} className="mt-4 space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700">Name</label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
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
            <p className="text-sm font-medium text-slate-700">Team members</p>
            <p className="text-xs text-slate-500">Creator is always included implicitly.</p>
            <ul className="mt-2 max-h-40 space-y-1 overflow-y-auto rounded-lg border border-slate-200 p-2">
              {allUsers.map((u) => (
                <li key={u._id}>
                  <label className="flex cursor-pointer items-center gap-2 text-sm">
                    <input
                      type="checkbox"
                      checked={memberIds.map(String).includes(String(u._id))}
                      onChange={() => toggleMember(u._id)}
                    />
                    <span>{u.name}</span>
                    <span className="text-slate-500">{u.email}</span>
                  </label>
                </li>
              ))}
            </ul>
          </div>
          <div className="flex justify-end gap-2 pt-2">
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
        </form>
      </div>
    </div>
  );
}

export default function Projects() {
  const { isAdmin } = useAuth();
  const [projects, setProjects] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);

  async function load() {
    const { data } = await api.get("/api/projects");
    setProjects(data);
  }

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        await load();
        if (isAdmin) {
          const { data } = await api.get("/api/users");
          if (!cancelled) setUsers(data);
        }
      } catch {
        if (!cancelled) toast.error("Could not load projects");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [isAdmin]);

  async function removeProject(p) {
    if (!window.confirm(`Delete project "${p.name}" and all its tasks?`)) return;
    try {
      await api.delete(`/api/projects/${p._id}`);
      toast.success("Project deleted");
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || "Delete failed");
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

  return (
    <Layout>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Projects</h1>
          <p className="mt-1 text-slate-600">Projects you belong to or manage.</p>
        </div>
        {isAdmin && (
          <button
            type="button"
            onClick={() => {
              setEditing(null);
              setModalOpen(true);
            }}
            className="rounded-lg bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white shadow hover:bg-brand-700"
          >
            New project
          </button>
        )}
      </div>

      <ul className="mt-8 grid gap-4 sm:grid-cols-2">
        {projects.map((p) => (
          <li
            key={p._id}
            className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-brand-200 hover:shadow-md"
          >
            <div className="flex items-start justify-between gap-2">
              <Link to={`/projects/${p._id}`} className="group block flex-1">
                <h2 className="font-semibold text-slate-900 group-hover:text-brand-700">
                  {p.name}
                </h2>
                <p className="mt-1 line-clamp-2 text-sm text-slate-600">
                  {p.description || "No description"}
                </p>
                <p className="mt-2 text-xs text-slate-500">
                  {(p.members?.length || 0) + 1} team · Updated{" "}
                  {new Date(p.updatedAt).toLocaleDateString()}
                </p>
              </Link>
              {isAdmin && (
                <div className="flex shrink-0 gap-1">
                  <button
                    type="button"
                    onClick={() => {
                      setEditing(p);
                      setModalOpen(true);
                    }}
                    className="rounded-lg px-2 py-1 text-xs text-brand-600 hover:bg-brand-50"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => removeProject(p)}
                    className="rounded-lg px-2 py-1 text-xs text-red-600 hover:bg-red-50"
                  >
                    Delete
                  </button>
                </div>
              )}
            </div>
          </li>
        ))}
      </ul>

      {projects.length === 0 && (
        <p className="mt-8 rounded-lg border border-dashed border-slate-200 bg-white p-12 text-center text-slate-500">
          {isAdmin
            ? "No projects yet. Create one to get started."
            : "You’re not on any project yet. Ask an admin to add you."}
        </p>
      )}

      {isAdmin && (
        <ProjectFormModal
          open={modalOpen}
          onClose={() => setModalOpen(false)}
          onSaved={load}
          allUsers={users.filter((u) => u.role === "Member" || u.role === "Admin")}
          initial={editing}
        />
      )}
    </Layout>
  );
}
