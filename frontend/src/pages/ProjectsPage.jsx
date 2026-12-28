import { useEffect, useState } from "react";
import { api } from "../api/client";
import { useAuth } from "../context/AuthContext";

export default function ProjectsPage() {
  const { user } = useAuth();
  const canCreate = user.role === "ADMIN" || user.role === "MANAGER";
  const isAdmin = user.role === "ADMIN";

  const [projects, setProjects] = useState([]);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    api.getProjects().then(setProjects).catch((err) => setError(err.message));
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      const created = await api.createProject({ name, description, ownerId: user.id });
      setProjects((prev) => [created, ...prev]);
      setName("");
      setDescription("");
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDelete = async (id) => {
    await api.deleteProject(id);
    setProjects((prev) => prev.filter((p) => p.id !== id));
  };

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-slate-800">Projects</h2>
      {error && <p className="text-sm text-rose-600 bg-rose-50 p-3 rounded-lg">{error}</p>}

      {canCreate && (
        <form onSubmit={handleCreate} className="bg-white p-4 rounded-xl border border-slate-200 flex flex-wrap gap-3">
          <input
            required
            placeholder="Project name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="border border-slate-300 rounded-lg px-3 py-2 text-sm flex-1 min-w-[200px]"
          />
          <input
            placeholder="Description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="border border-slate-300 rounded-lg px-3 py-2 text-sm flex-1 min-w-[200px]"
          />
          <button type="submit" className="bg-cyan-600 hover:bg-cyan-700 text-white px-4 py-2 rounded-lg text-sm font-semibold">
            + Create
          </button>
        </form>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {projects.map((p) => (
          <div key={p.id} className="bg-white rounded-xl p-5 border border-slate-200 shadow-sm space-y-2">
            <div className="flex items-start justify-between">
              <h3 className="font-bold text-slate-800">{p.name}</h3>
              <span className="text-[11px] font-semibold bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded">
                {p.status}
              </span>
            </div>
            {p.description && <p className="text-sm text-slate-500">{p.description}</p>}
            <div className="flex items-center justify-between pt-2 text-xs text-slate-500">
              <span>Owner: {p.ownerName || "Unassigned"}</span>
              {isAdmin && (
                <button onClick={() => handleDelete(p.id)} className="text-rose-600 hover:underline font-medium">
                  Delete
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}