import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { format } from "../utils/date";
import { api } from "../services/api";
import Layout from "../components/Layout";
import Spinner from "../components/Spinner";
import toast from "react-hot-toast";

function StatCard({ label, value, accent }) {
  return (
    <div
      className={`rounded-xl border bg-white p-5 shadow-sm ${accent}`}
    >
      <p className="text-sm font-medium text-slate-600">{label}</p>
      <p className="mt-2 text-3xl font-bold tabular-nums text-slate-900">{value}</p>
    </div>
  );
}

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [overdue, setOverdue] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const [s, o] = await Promise.all([
          api.get("/api/dashboard/stats"),
          api.get("/api/dashboard/overdue-tasks"),
        ]);
        if (!cancelled) {
          setStats(s.data);
          setOverdue(o.data);
        }
      } catch {
        if (!cancelled) toast.error("Could not load dashboard");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  if (loading || !stats) {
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
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Dashboard</h1>
        <p className="mt-1 text-slate-600">
          Overview of tasks across your projects.
        </p>

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard label="Total tasks" value={stats.totalTasks} accent="border-slate-200" />
          <StatCard
            label="Completed"
            value={stats.completedTasks}
            accent="border-emerald-200 bg-emerald-50/50"
          />
          <StatCard
            label="Pending"
            value={stats.pendingTasks}
            accent="border-amber-200 bg-amber-50/50"
          />
          <StatCard
            label="Overdue"
            value={stats.overdueTasks}
            accent="border-red-200 bg-red-50/50"
          />
        </div>

        <section className="mt-10">
          <h2 className="text-lg font-semibold text-slate-900">Overdue tasks</h2>
          <p className="text-sm text-slate-600">
            Open tasks past their due date (not completed).
          </p>
          {overdue.length === 0 ? (
            <p className="mt-4 rounded-lg border border-dashed border-slate-200 bg-white p-8 text-center text-slate-500">
              No overdue tasks. Great job staying on track.
            </p>
          ) : (
            <ul className="mt-4 space-y-3">
              {overdue.map((t) => (
                <li
                  key={t._id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-red-200 bg-red-50/80 px-4 py-3 shadow-sm"
                >
                  <div>
                    <p className="font-medium text-slate-900">{t.title}</p>
                    <p className="text-sm text-slate-600">
                      {t.projectName && (
                        <span className="mr-2 rounded bg-white/80 px-2 py-0.5 text-xs">
                          {t.projectName}
                        </span>
                      )}
                      Due {format(t.dueDate)}
                      {t.assignedTo?.name && (
                        <span className="ml-2">· {t.assignedTo.name}</span>
                      )}
                    </p>
                  </div>
                  <Link
                    to={`/projects/${String(t.projectId)}`}
                    className="text-sm font-medium text-brand-700 hover:underline"
                  >
                    Open project
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        <div className="mt-10">
          <Link
            to="/projects"
            className="inline-flex items-center rounded-lg bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white shadow hover:bg-brand-700"
          >
            Go to projects
          </Link>
        </div>
      </div>
    </Layout>
  );
}
