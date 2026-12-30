import { useEffect, useState } from "react";
import { api } from "../api/client";
import { useAuth } from "../context/AuthContext";

export default function TeamPage() {
  const { user } = useAuth();
  const isAdmin = user.role === "ADMIN";
  const canAdd = isAdmin || user.role === "MANAGER";

  const [members, setMembers] = useState([]);
  const [pending, setPending] = useState([]);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    role: "EMPLOYEE",
    department: "Engineering",
  });
  const managers = members.filter((m) => m.role === "MANAGER");
  useEffect(() => {
    api.getMembers().then(setMembers).catch((err) => setError(err.message));
    if (canAdd) {
      api.getPendingMembers().then(setPending).catch((err) => setError(err.message));
    }
  }, [canAdd]);

  const handleCreate = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    try {
      const created = await api.createMember(form);
      setMembers((prev) =>
        [...prev, created].sort((a, b) => a.name.localeCompare(b.name))
      );
      setSuccess(`Added ${created.name} (${created.role})`);
      setForm({
        name: "",
        email: "",
        password: "",
        role: "EMPLOYEE",
        department: "Engineering",
      });
    } catch (err) {
      setError(err.message);
    }
  };

  const handleApproval = async (id, status) => {
    setError("");
    setSuccess("");
    try {
      const updated = await api.reviewMemberApproval(id, status);
      setPending((prev) => prev.filter((m) => m.id !== id));
      if (status === "APPROVED") {
        setMembers((prev) =>
          [...prev, updated].sort((a, b) => a.name.localeCompare(b.name))
        );
        setSuccess(`Approved ${updated.name} (${updated.role})`);
      } else {
        setSuccess(`Rejected registration for ${updated.name}`);
      }
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDeactivate = async (id) => {
    setError("");
    setSuccess("");
    try {
      await api.deactivateMember(id);
      setMembers((prev) => prev.filter((m) => m.id !== id));
    } catch (err) {
      setError(err.message);
    }
  };

  const handleAssignManager = async (memberId, managerId) => {
    setError("");
    setSuccess("");
    try {
      const updated = await api.assignManager(
        memberId,
        managerId ? Number(managerId) : null
      );
      setMembers((prev) =>
        prev.map((m) => (m.id === updated.id ? updated : m))
      );
      setSuccess(`Updated manager for ${updated.name}`);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-slate-800">My Team</h2>
      {error && (
        <p className="text-sm text-rose-600 bg-rose-50 p-3 rounded-lg">
          {error}
        </p>
      )}
      {success && (
        <p className="text-sm text-emerald-700 bg-emerald-50 p-3 rounded-lg">
          {success}
        </p>
      )}

      {canAdd && (
        <form
          onSubmit={handleCreate}
          className={`bg-white p-4 rounded-xl border border-slate-200 grid grid-cols-1 ${
            isAdmin ? "md:grid-cols-6" : "md:grid-cols-5"
          } gap-3 shadow-sm`}
        >
          <input
            required
            placeholder="Full name"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="border border-slate-300 rounded-lg px-3 py-2 text-sm"
          />
          <input
            required
            type="email"
            placeholder="Email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            className="border border-slate-300 rounded-lg px-3 py-2 text-sm"
          />
          <input
            required
            type="password"
            minLength={6}
            placeholder="Password (min 6)"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            className="border border-slate-300 rounded-lg px-3 py-2 text-sm"
          />
          {isAdmin && (
                  <td className="px-4 py-3 text-right space-x-3">
                    {m.role === "EMPLOYEE" && (
                      <select
                        value={m.managerId ?? ""}
                        onChange={(e) => handleAssignManager(m.id, e.target.value)}
                        className="border border-slate-300 rounded px-2 py-1 text-xs"
                      >
                        <option value="">No Manager</option>
                        {managers.map((mgr) => (
                          <option key={mgr.id} value={mgr.id}>
                            {mgr.name}
                          </option>
                        ))}
                      </select>
                    )}
                    {m.id !== user.id && (
                      <button
                        onClick={() => handleDeactivate(m.id)}
                        className="text-xs text-rose-600 hover:underline font-medium"
                      >
                        Deactivate
                      </button>
                    )}
                  </td>
                )}
          <input
            required
            placeholder="Department"
            value={form.department}
            onChange={(e) => setForm({ ...form, department: e.target.value })}
            className="border border-slate-300 rounded-lg px-3 py-2 text-sm"
          />
          <button
            type="submit"
            className="bg-cyan-600 hover:bg-cyan-700 text-white px-4 py-2 rounded-lg text-sm font-semibold"
          >
            + Add Member
          </button>
        </form>
      )}

      {canAdd && pending.length > 0 && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 space-y-3">
          <h3 className="text-sm font-bold text-amber-800">
            Pending Account Approvals ({pending.length})
          </h3>
          <div className="divide-y divide-amber-200">
            {pending.map((m) => (
              <div
                key={m.id}
                className="flex items-center justify-between py-2 text-sm"
              >
                <div>
                  <span className="font-semibold text-slate-800">{m.name}</span>{" "}
                  <span className="text-slate-600">({m.email})</span>
                  <span className="ml-2 text-xs font-semibold px-2 py-0.5 rounded bg-amber-100 text-amber-800">
                    {m.role} • {m.department}
                  </span>
                </div>
                <div className="space-x-3">
                  <button
                    onClick={() => handleApproval(m.id, "APPROVED")}
                    className="text-xs font-semibold text-emerald-700 hover:underline"
                  >
                    Approve
                  </button>
                  <button
                    onClick={() => handleApproval(m.id, "REJECTED")}
                    className="text-xs font-semibold text-rose-700 hover:underline"
                  >
                    Reject
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-50 text-slate-600 text-xs uppercase">
            <tr>
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Email</th>
              <th className="px-4 py-3">Role</th>
              <th className="px-4 py-3">Department</th>
              {isAdmin && <th className="px-4 py-3 text-right">Actions</th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {members.map((m) => (
              <tr key={m.id}>
                <td className="px-4 py-3 font-medium text-slate-800">{m.name}</td>
                <td className="px-4 py-3 text-slate-500">{m.email}</td>
                <td className="px-4 py-3">
                  <span className="text-xs font-semibold px-2 py-0.5 rounded bg-cyan-50 text-cyan-700">
                    {m.role}
                  </span>
                </td>
                <td className="px-4 py-3 text-slate-600">{m.department}</td>
                {isAdmin && (
                  <td className="px-4 py-3 text-right">
                    {m.id !== user.id && (
                      <button
                        onClick={() => handleDeactivate(m.id)}
                        className="text-xs text-rose-600 hover:underline font-medium"
                      >
                        Deactivate
                      </button>
                    )}
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}