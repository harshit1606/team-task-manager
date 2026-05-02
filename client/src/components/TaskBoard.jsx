import { format } from "../utils/date";

const COLUMNS = [
  { status: "Todo", label: "To do", border: "border-slate-200", bg: "bg-slate-50/80" },
  { status: "In Progress", label: "In progress", border: "border-amber-200", bg: "bg-amber-50/50" },
  { status: "Done", label: "Done", border: "border-emerald-200", bg: "bg-emerald-50/50" },
];

function isOverdue(task) {
  if (task.status === "Done") return false;
  return new Date(task.dueDate) < new Date();
}

export default function TaskBoard({ tasks, onSelect, onStatusChange }) {
  const byStatus = COLUMNS.reduce((acc, col) => {
    acc[col.status] = tasks.filter((t) => t.status === col.status);
    return acc;
  }, {});

  return (
    <div className="grid gap-4 lg:grid-cols-3">
      {COLUMNS.map((col) => (
        <div
          key={col.status}
          className={`rounded-xl border-2 ${col.border} ${col.bg} p-3 min-h-[200px]`}
        >
          <h3 className="mb-3 text-sm font-semibold uppercase tracking-wide text-slate-600">
            {col.label}
            <span className="ml-2 font-normal text-slate-400">
              ({byStatus[col.status]?.length || 0})
            </span>
          </h3>
          <ul className="space-y-2">
            {(byStatus[col.status] || []).map((task) => {
              const overdue = isOverdue(task);
              return (
                <li key={task._id}>
                  <button
                    type="button"
                    onClick={() => onSelect(task)}
                    className={`w-full rounded-lg border px-3 py-2.5 text-left text-sm shadow-sm transition hover:shadow ${
                      overdue
                        ? "border-red-300 bg-red-50 ring-1 ring-red-200"
                        : "border-slate-200 bg-white hover:border-brand-200"
                    }`}
                  >
                    <span className="font-medium text-slate-900">{task.title}</span>
                    <span
                      className={`mt-1 block text-xs ${
                        overdue ? "font-medium text-red-700" : "text-slate-500"
                      }`}
                    >
                      Due {format(task.dueDate)}
                      {overdue && " · Overdue"}
                    </span>
                    {task.assignedTo?.name && (
                      <span className="mt-1 block text-xs text-slate-600">
                        {task.assignedTo.name}
                      </span>
                    )}
                  </button>
                  <div className="mt-1 flex flex-wrap gap-1">
                    {COLUMNS.filter((c) => c.status !== task.status).map((c) => (
                      <button
                        key={c.status}
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onStatusChange(task, c.status);
                        }}
                        className="rounded bg-white px-2 py-0.5 text-[10px] font-medium text-brand-600 ring-1 ring-slate-200 hover:bg-brand-50"
                      >
                        → {c.label}
                      </button>
                    ))}
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </div>
  );
}
