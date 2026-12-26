import { useEffect, useState } from "react";

const API_URL = "http://localhost:8080/api/tasks";

const FALLBACK_TASKS = [
  {
    id: 1,
    title: "Design ER Diagram",
    description: "Finalize WorkSphere relational schema with core and HR tables",
    status: "DONE",
    priority: "HIGH",
    assignedTo: "Sukhbir Singh",
    dueDate: "2026-12-25",
  },
  {
    id: 2,
    title: "Build Spring Boot REST API",
    description: "Implement GET and POST /api/tasks endpoints with validation",
    status: "IN_PROGRESS",
    priority: "HIGH",
    assignedTo: "Sukhbir Singh",
    dueDate: "2026-12-27",
  },
  {
    id: 3,
    title: "Build React Kanban UI",
    description: "Create responsive login and role-based dashboard prototype",
    status: "TODO",
    priority: "MEDIUM",
    assignedTo: "Sukhbir Singh",
    dueDate: "2026-12-28",
  },
];

const NAV_BY_ROLE = {
  ADMIN: ["Dashboard", "Users & Roles", "Teams", "Projects", "Leave Req", "Resignations"],
  MANAGER: ["Dashboard", "My Team", "Projects", "Tasks", "Attendance", "Leave Req"],
  EMPLOYEE: ["Dashboard", "My Tasks", "Attendance", "Leave Req", "My Salary", "Resignation"],
};

const COLUMNS = [
  { key: "TODO", label: "To Do", badge: "bg-slate-200 text-slate-700" },
  { key: "IN_PROGRESS", label: "In Progress", badge: "bg-amber-100 text-amber-800" },
  { key: "DONE", label: "Done", badge: "bg-emerald-100 text-emerald-800" },
];

const PRIORITY_STYLE = {
  HIGH: "bg-rose-100 text-rose-700",
  MEDIUM: "bg-sky-100 text-sky-700",
  LOW: "bg-slate-100 text-slate-600",
};

export default function App() {
  const [user, setUser] = useState(null); // { email, role }
  const [email, setEmail] = useState("sukhbir@worksphere.io");
  const [password, setPassword] = useState("••••••••");
  const [selectedRole, setSelectedRole] = useState("MANAGER");

  const [tasks, setTasks] = useState([]);
  const [apiStatus, setApiStatus] = useState("loading"); // live | offline | loading
  const [showModal, setShowModal] = useState(false);
  const [newTask, setNewTask] = useState({
    title: "",
    description: "",
    status: "TODO",
    priority: "MEDIUM",
    assignedTo: "Sukhbir Singh",
    dueDate: "2026-12-29",
  });
  const [submitting, setSubmitting] = useState(false);

  // Fetch tasks from Spring Boot once logged in
  useEffect(() => {
    if (!user) return;
    let active = true;

    async function loadTasks() {
      try {
        const res = await fetch(API_URL);
        if (!res.ok) throw new Error("API error");
        const data = await res.json();
        if (active) {
          setTasks(data);
          setApiStatus("live");
        }
      } catch {
        if (active) {
          setTasks(FALLBACK_TASKS);
          setApiStatus("offline");
        }
      }
    }

    loadTasks();
    return () => {
      active = false;
    };
  }, [user]);

  function handleLogin(e) {
    e.preventDefault();
    setUser({ email: email.trim() || "user@worksphere.io", role: selectedRole });
  }

  async function handleCreateTask(e) {
    e.preventDefault();
    if (!newTask.title.trim()) return;
    setSubmitting(true);

    try {
      const res = await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newTask),
      });
      if (!res.ok) throw new Error("Failed to create task");
      const created = await res.json();
      setTasks((prev) => [...prev, created]);
      setApiStatus("live");
    } catch {
      // Fallback local add when backend is offline
      const localTask = { ...newTask, id: Date.now() };
      setTasks((prev) => [...prev, localTask]);
      setApiStatus("offline");
    } finally {
      setSubmitting(false);
      setShowModal(false);
      setNewTask({
        title: "",
        description: "",
        status: "TODO",
        priority: "MEDIUM",
        assignedTo: "Sukhbir Singh",
        dueDate: "2026-12-29",
      });
    }
  }
  async function handleMoveStatus(taskId, newStatus) {
    // Optimistically update UI first so it feels instant
    setTasks((prev) =>
      prev.map((t) => (t.id === taskId ? { ...t, status: newStatus } : t))
    );

    try {
      const res = await fetch(`${API_URL}/${taskId}/status`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });
      if (!res.ok) throw new Error("Failed to update status");
      setApiStatus("live");
    } catch {
      setApiStatus("offline");
    }
  }

  async function handleDeleteTask(taskId) {
    // Optimistically remove from UI
    setTasks((prev) => prev.filter((t) => t.id !== taskId));

    try {
      const res = await fetch(`${API_URL}/${taskId}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("Failed to delete task");
      setApiStatus("live");
    } catch {
      setApiStatus("offline");
    }
  }

  // 1. Login Page
  if (!user) {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl p-8 shadow-2xl">
          <div className="text-center mb-6">
            <h1 className="text-3xl font-bold tracking-tight text-white">WorkSphere</h1>
            <p className="text-slate-400 text-sm mt-1">
              Enterprise Project &amp; Task Management
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full rounded-lg bg-slate-950 border border-slate-700 px-3 py-2 text-sm text-white focus:outline-none focus:border-cyan-400"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full rounded-lg bg-slate-950 border border-slate-700 px-3 py-2 text-sm text-white focus:outline-none focus:border-cyan-400"
              />
            </div>

            <div>
              <span className="block text-xs font-medium text-slate-300 mb-2">
                Demo Role Preview (Week 1 Prototype)
              </span>
              <div className="grid grid-cols-3 gap-2">
                {["ADMIN", "MANAGER", "EMPLOYEE"].map((role) => (
                  <button
                    key={role}
                    type="button"
                    onClick={() => setSelectedRole(role)}
                    className={`py-2 rounded-lg text-xs font-semibold border transition cursor-pointer ${
                      selectedRole === role
                        ? "bg-cyan-500/20 border-cyan-400 text-cyan-300"
                        : "bg-slate-950 border-slate-700 text-slate-400 hover:border-slate-500"
                    }`}
                  >
                    {role}
                  </button>
                ))}
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-2.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-semibold text-sm transition cursor-pointer"
            >
              Sign In
            </button>
          </form>

          <div className="mt-4 pt-4 border-t border-slate-800">
            <button
              type="button"
              onClick={handleLogin}
              className="w-full py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium border border-slate-700 transition cursor-pointer"
            >
              Continue with Google (Firebase Auth Ready)
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Derived KPI counts
  const todoCount = tasks.filter((t) => t.status === "TODO").length;
  const inProgressCount = tasks.filter((t) => t.status === "IN_PROGRESS").length;
  const doneCount = tasks.filter((t) => t.status === "DONE").length;

  // 2. Role-Based Dashboard
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col md:flex-row">
      {/* Sidebar */}
      <aside className="w-full md:w-60 bg-slate-900 text-slate-200 p-5 flex flex-col justify-between shrink-0">
        <div>
          <div className="flex items-center justify-between mb-6">
            <h1 className="text-xl font-bold text-white tracking-tight">WorkSphere</h1>
            <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-cyan-500/20 text-cyan-300">
              {user.role}
            </span>
          </div>

          <nav className="space-y-1">
            {NAV_BY_ROLE[user.role].map((item, idx) => (
              <div
                key={item}
                className={`px-3 py-2 rounded-lg text-sm font-medium ${
                  idx === 0
                    ? "bg-slate-800 text-white"
                    : "text-slate-400 hover:bg-slate-800/60 hover:text-slate-200 cursor-pointer"
                }`}
              >
                {item}
              </div>
            ))}
          </nav>
        </div>

        <button
          onClick={() => setUser(null)}
          className="mt-6 w-full py-2 rounded-lg border border-slate-700 text-xs font-medium text-slate-300 hover:bg-slate-800 transition cursor-pointer"
        >
          Logout
        </button>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-6 md:p-8 overflow-auto">
        {/* Top Bar */}
        <header className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">
              {user.role === "ADMIN"
                ? "Admin Overview"
                : user.role === "MANAGER"
                ? "Manager Dashboard"
                : "My Workspace"}
            </h2>
            <p className="text-sm text-slate-500">{user.email}</p>
          </div>

          <div className="flex items-center gap-3">
            <span
              className={`text-xs font-medium px-2.5 py-1 rounded-full ${
                apiStatus === "live"
                  ? "bg-emerald-100 text-emerald-700"
                  : apiStatus === "offline"
                  ? "bg-amber-100 text-amber-800"
                  : "bg-slate-200 text-slate-600"
              }`}
            >
              {apiStatus === "live"
                ? "Spring Boot API: Live"
                : apiStatus === "offline"
                ? "Offline Preview Data"
                : "Connecting..."}
            </span>

            <button
              onClick={() => setShowModal(true)}
              className="px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-sm font-medium transition cursor-pointer"
            >
              + New Task
            </button>
          </div>
        </header>

        {/* KPI Cards */}
        <section className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
          <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs">
            <p className="text-xs font-medium text-slate-500 uppercase">To Do</p>
            <p className="text-3xl font-bold text-slate-900 mt-1">{todoCount}</p>
          </div>
          <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs">
            <p className="text-xs font-medium text-slate-500 uppercase">In Progress</p>
            <p className="text-3xl font-bold text-amber-600 mt-1">{inProgressCount}</p>
          </div>
          <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs">
            <p className="text-xs font-medium text-slate-500 uppercase">Completed</p>
            <p className="text-3xl font-bold text-emerald-600 mt-1">{doneCount}</p>
          </div>
        </section>

        {/* Kanban Board */}
        <section className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {COLUMNS.map((col) => {
            const colTasks = tasks.filter((t) => t.status === col.key);
            return (
              <div
                key={col.key}
                className="bg-slate-100 border border-slate-200 rounded-xl p-4"
              >
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-sm font-semibold text-slate-800">{col.label}</h3>
                  <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${col.badge}`}>
                    {colTasks.length}
                  </span>
                </div>

                <div className="space-y-3">
                  {colTasks.map((task) => (
                    <div
                      key={task.id}
                      className="bg-white border border-slate-200 rounded-lg p-4 shadow-xs"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <h4 className="text-sm font-semibold text-slate-900">{task.title}</h4>
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                            PRIORITY_STYLE[task.priority] || PRIORITY_STYLE.MEDIUM
                          }`}
                        >
                          {task.priority}
                        </span>
                      </div>
                      {task.description && (
                        <p className="text-xs text-slate-600 mt-1.5">{task.description}</p>
                      )}
                      <div className="flex items-center justify-between text-[11px] text-slate-500 mt-3 pt-2 border-t border-slate-100">
                        <span>{task.assignedTo}</span>
                        <span>{task.dueDate}</span>
                      </div>
                      <div className="flex items-center justify-between gap-2 mt-3 pt-2 border-t border-slate-100">
                        <div className="flex gap-1">
                          {task.status !== "TODO" && (
                            <button
                              onClick={() =>
                                handleMoveStatus(
                                  task.id,
                                  task.status === "DONE" ? "IN_PROGRESS" : "TODO"
                                )
                              }
                              className="text-[10px] font-medium px-2 py-1 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer"
                            >
                              ← Back
                            </button>
                          )}
                          {task.status !== "DONE" && (
                            <button
                              onClick={() =>
                                handleMoveStatus(
                                  task.id,
                                  task.status === "TODO" ? "IN_PROGRESS" : "DONE"
                                )
                              }
                              className="text-[10px] font-medium px-2 py-1 rounded bg-cyan-50 hover:bg-cyan-100 text-cyan-700 cursor-pointer"
                            >
                              Move →
                            </button>
                          )}
                        </div>
                        <button
                          onClick={() => handleDeleteTask(task.id)}
                          className="text-[10px] font-medium px-2 py-1 rounded text-rose-600 hover:bg-rose-50 cursor-pointer"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  ))}
                  {colTasks.length === 0 && (
                    <p className="text-xs text-slate-400 text-center py-6">No tasks</p>
                  )}
                </div>
              </div>
            );
          })}
        </section>
      </main>

      {/* New Task Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-slate-950/50 flex items-center justify-center p-4 z-50">
          <form
            onSubmit={handleCreateTask}
            className="w-full max-w-md bg-white rounded-2xl p-6 shadow-xl space-y-4"
          >
            <h3 className="text-lg font-bold text-slate-900">Create New Task</h3>

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Title</label>
              <input
                type="text"
                required
                value={newTask.title}
                onChange={(e) => setNewTask({ ...newTask, title: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:border-slate-900"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Description</label>
              <textarea
                rows={2}
                value={newTask.description}
                onChange={(e) => setNewTask({ ...newTask, description: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:border-slate-900"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Status</label>
                <select
                  value={newTask.status}
                  onChange={(e) => setNewTask({ ...newTask, status: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                >
                  <option value="TODO">TODO</option>
                  <option value="IN_PROGRESS">IN_PROGRESS</option>
                  <option value="DONE">DONE</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Priority</label>
                <select
                  value={newTask.priority}
                  onChange={(e) => setNewTask({ ...newTask, priority: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                >
                  <option value="LOW">LOW</option>
                  <option value="MEDIUM">MEDIUM</option>
                  <option value="HIGH">HIGH</option>
                </select>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="px-4 py-2 rounded-lg text-sm text-slate-600 hover:bg-slate-100 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-sm font-medium cursor-pointer"
              >
                {submitting ? "Saving..." : "Save Task"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}