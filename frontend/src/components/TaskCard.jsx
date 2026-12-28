const PRIORITY_STYLE = {
  HIGH: "bg-rose-100 text-rose-700",
  MEDIUM: "bg-amber-100 text-amber-700",
  LOW: "bg-emerald-100 text-emerald-700",
};

export default function TaskCard({ task, canManage, onMove, onDelete }) {
  return (
    <div className="bg-white rounded-xl p-4 shadow-sm border border-slate-200 space-y-2">
      <div className="flex items-start justify-between gap-2">
        <h4 className="font-semibold text-slate-800 text-sm">{task.title}</h4>
        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${PRIORITY_STYLE[task.priority]}`}>
          {task.priority}
        </span>
      </div>

      {task.description && <p className="text-xs text-slate-500">{task.description}</p>}

      <div className="flex flex-wrap gap-2 text-[11px] text-slate-500 pt-1">
        {task.projectName && (
          <span className="bg-slate-100 px-2 py-0.5 rounded">{task.projectName}</span>
        )}
        {task.assignedToName && <span>Assignee: {task.assignedToName}</span>}
        {task.dueDate && <span>Due: {task.dueDate}</span>}
      </div>

      <div className="flex items-center justify-between pt-2 border-t border-slate-100">
        <select
          value={task.status}
          onChange={(e) => onMove(task.id, e.target.value)}
          className="text-xs border border-slate-200 rounded px-2 py-1 bg-slate-50"
        >
          <option value="TODO">To Do</option>
          <option value="IN_PROGRESS">In Progress</option>
          <option value="DONE">Done</option>
        </select>

        {canManage && (
          <button
            onClick={() => onDelete(task.id)}
            className="text-xs text-rose-600 hover:underline font-medium"
          >
            Delete
          </button>
        )}
      </div>
    </div>
  );
}