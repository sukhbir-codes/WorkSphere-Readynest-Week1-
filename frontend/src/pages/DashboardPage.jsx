import { useEffect, useState } from "react";
import { api } from "../api/client";
import { useAuth } from "../context/AuthContext";
import TaskCard from "../components/TaskCard";
import TaskModal from "../components/TaskModal";

const COLUMNS = [
  { key: "TODO", title: "To Do" },
  { key: "IN_PROGRESS", title: "In Progress" },
  { key: "DONE", title: "Done" },
];

export default function DashboardPage() {
  const { user } = useAuth();
  const canManage = user.role === "ADMIN" || user.role === "MANAGER";

  const [tasks, setTasks] = useState([]);
  const [members, setMembers] = useState([]);
  const [projects, setProjects] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [error, setError] = useState("");

  const loadData = async () => {
    try {
      const [t, m, p] = await Promise.all([
        api.getTasks(),
        api.getMembers(),
        api.getProjects(),
      ]);
      setTasks(t);
      setMembers(m);
      setProjects(p);
    } catch (err) {
      setError(err.message);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleCreate = async (payload) => {
    const created = await api.createTask(payload);
    setTasks((prev) => [created, ...prev]);
  };

  const handleMove = async (id, status) => {
    const updated = await api.updateTaskStatus(id, status);
    setTasks((prev) => prev.map((t) => (t.id === id ? updated : t)));
  };

  const handleDelete = async (id) => {
    await api.deleteTask(id);
    setTasks((prev) => prev.filter((t) => t.id !== id));
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Dashboard</h2>
          <p className="text-sm text-slate-500">
            Welcome back, {user.name} ({user.role})
          </p>
        </div>
        {canManage && (
          <button
            onClick={() => setShowModal(true)}
            className="bg-cyan-600 hover:bg-cyan-700 text-white px-4 py-2 rounded-lg text-sm font-semibold"
          >
            + New Task
          </button>
        )}
      </div>

      {error && (
        <p className="text-sm text-rose-600 bg-rose-50 p-3 rounded-lg">
          {error}
        </p>
      )}

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
          <p className="text-xs text-slate-500">Total Tasks</p>
          <p className="text-2xl font-bold text-slate-800 mt-1">{tasks.length}</p>
        </div>
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
          <p className="text-xs text-slate-500">In Progress</p>
          <p className="text-2xl font-bold text-amber-600 mt-1">
            {tasks.filter((t) => t.status === "IN_PROGRESS").length}
          </p>
        </div>
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
          <p className="text-xs text-slate-500">Active Projects</p>
          <p className="text-2xl font-bold text-cyan-600 mt-1">{projects.length}</p>
        </div>
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
          <p className="text-xs text-slate-500">Team Members</p>
          <p className="text-2xl font-bold text-emerald-600 mt-1">{members.length}</p>
        </div>
      </div>

      {/* Kanban Task Board */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {COLUMNS.map((col) => {
          const colTasks = tasks.filter((t) => t.status === col.key);
          return (
            <div
              key={col.key}
              className="bg-slate-100 rounded-xl p-4 space-y-3 min-h-[300px]"
            >
              <div className="flex items-center justify-between">
                <h3 className="font-semibold text-sm text-slate-700">
                  {col.title}
                </h3>
                <span className="text-xs bg-slate-200 text-slate-600 px-2 py-0.5 rounded-full">
                  {colTasks.length}
                </span>
              </div>
              {colTasks.map((task) => (
                <TaskCard
                  key={task.id}
                  task={task}
                  canManage={canManage}
                  onMove={handleMove}
                  onDelete={handleDelete}
                />
              ))}
            </div>
          );
        })}
      </div>

      {showModal && (
        <TaskModal
          members={members}
          projects={projects}
          onClose={() => setShowModal(false)}
          onSave={handleCreate}
        />
      )}
    </div>
  );
}