import { useAuth } from "../context/AuthContext";

const NAV_ITEMS = [
  { id: "dashboard", label: "DashBoard", roles: ["ADMIN", "MANAGER", "EMPLOYEE"] },
  { id: "projects", label: "Projects", roles: ["ADMIN", "MANAGER", "EMPLOYEE"] },
  { id: "team", label: "My Team", roles: ["ADMIN", "MANAGER"] },
  { id: "leaves", label: "Leave Requests", roles: ["ADMIN", "MANAGER", "EMPLOYEE"] },
  { id: "audit", label: "Audit Logs", roles: ["ADMIN"] },
];

export default function Sidebar({ activeTab, setActiveTab }) {
  const { user, logout } = useAuth();
  const visible = NAV_ITEMS.filter((item) => item.roles.includes(user.role));

  return (
    <aside className="w-60 bg-slate-900 text-slate-100 flex flex-col min-h-screen p-4">
      <div className="mb-8 px-2">
        <h1 className="text-xl font-bold tracking-tight text-cyan-400">WorkSphere</h1>
        <p className="text-xs text-slate-400 mt-1">{user.role} Workspace</p>
      </div>

      <nav className="flex-1 space-y-1">
        {visible.map((item) => (
          <button
            key={item.id}
            onClick={() => setActiveTab(item.id)}
            className={`w-full text-left px-3 py-2 rounded-lg text-sm font-medium transition ${
              activeTab === item.id
                ? "bg-cyan-500/20 text-cyan-300"
                : "text-slate-300 hover:bg-slate-800"
            }`}
          >
            {item.label}
          </button>
        ))}
      </nav>

      <div className="border-t border-slate-800 pt-4 mt-4 px-2">
        <p className="text-sm font-medium truncate">{user.name}</p>
        <p className="text-xs text-slate-400 truncate mb-3">{user.email}</p>
        <button
          onClick={logout}
          className="w-full py-2 text-xs font-semibold rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 transition"
        >
          Sign Out
        </button>
      </div>
    </aside>
  );
}