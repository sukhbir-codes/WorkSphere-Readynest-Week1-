import { useEffect, useState } from "react";
import { api } from "../api/client";
import { useAuth } from "../context/AuthContext";

const STATUS_BADGE = {
  PENDING: "bg-amber-50 text-amber-700",
  APPROVED: "bg-emerald-50 text-emerald-700",
  REJECTED: "bg-rose-50 text-rose-700",
};

export default function LeaveRequestsPage() {
  const { user } = useAuth();
  const canReview = user.role === "ADMIN" || user.role === "MANAGER";

  const [leaves, setLeaves] = useState([]);
  const [form, setForm] = useState({ startDate: "", endDate: "", reason: "" });
  const [error, setError] = useState("");

  useEffect(() => {
    api.getLeaves().then(setLeaves).catch((err) => setError(err.message));
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      const created = await api.submitLeave(form);
      setLeaves((prev) => [created, ...prev]);
      setForm({ startDate: "", endDate: "", reason: "" });
    } catch (err) {
      setError(err.message);
    }
  };

  const handleReview = async (id, status) => {
    const updated = await api.reviewLeave(id, status);
    setLeaves((prev) => prev.map((l) => (l.id === id ? updated : l)));
  };

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-slate-800">Leave Requests</h2>
      {error && <p className="text-sm text-rose-600 bg-rose-50 p-3 rounded-lg">{error}</p>}

      <form onSubmit={handleSubmit} className="bg-white p-4 rounded-xl border border-slate-200 grid grid-cols-1 md:grid-cols-4 gap-3">
        <input
          type="date"
          required
          value={form.startDate}
          onChange={(e) => setForm({ ...form, startDate: e.target.value })}
          className="border border-slate-300 rounded-lg px-3 py-2 text-sm"
        />
        <input
          type="date"
          required
          value={form.endDate}
          onChange={(e) => setForm({ ...form, endDate: e.target.value })}
          className="border border-slate-300 rounded-lg px-3 py-2 text-sm"
        />
        <input
          required
          placeholder="Reason"
          value={form.reason}
          onChange={(e) => setForm({ ...form, reason: e.target.value })}
          className="border border-slate-300 rounded-lg px-3 py-2 text-sm"
        />
        <button type="submit" className="bg-cyan-600 hover:bg-cyan-700 text-white px-4 py-2 rounded-lg text-sm font-semibold">
          Request Leave
        </button>
      </form>

      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-50 text-slate-600 text-xs uppercase">
            <tr>
              <th className="px-4 py-3">Member</th>
              <th className="px-4 py-3">Dates</th>
              <th className="px-4 py-3">Reason</th>
              <th className="px-4 py-3">Status</th>
              {canReview && <th className="px-4 py-3 text-right">Review</th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {leaves.map((l) => (
              <tr key={l.id}>
                <td className="px-4 py-3 font-medium text-slate-800">{l.memberName}</td>
                <td className="px-4 py-3 text-slate-600">{l.startDate} → {l.endDate}</td>
                <td className="px-4 py-3 text-slate-600">{l.reason}</td>
                <td className="px-4 py-3">
                  <span className={`text-xs font-semibold px-2 py-0.5 rounded ${STATUS_BADGE[l.status]}`}>
                    {l.status}
                  </span>
                </td>
                {canReview && (
                  <td className="px-4 py-3 text-right space-x-2">
                    {l.status === "PENDING" && (
                      <>
                        <button onClick={() => handleReview(l.id, "APPROVED")} className="text-xs text-emerald-600 font-semibold hover:underline">
                          Approve
                        </button>
                        <button onClick={() => handleReview(l.id, "REJECTED")} className="text-xs text-rose-600 font-semibold hover:underline">
                          Reject
                        </button>
                      </>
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