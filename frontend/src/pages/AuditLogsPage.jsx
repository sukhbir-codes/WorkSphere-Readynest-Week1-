import { useEffect, useState } from "react";
import { api } from "../api/client";

export default function AuditLogsPage() {
  const [logs, setLogs] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    api.getAuditLogs().then(setLogs).catch((err) => setError(err.message));
  }, []);

  return (
    <div className="space-y-5">
      <h2 className="text-2xl font-bold text-slate-800">Audit Logs</h2>
      {error && <p className="text-sm text-rose-600 bg-rose-50 p-3 rounded-lg">{error}</p>}

      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-50 text-slate-600 text-xs uppercase">
            <tr>
              <th className="px-4 py-3">Time</th>
              <th className="px-4 py-3">Actor</th>
              <th className="px-4 py-3">Action</th>
              <th className="px-4 py-3">Entity</th>
              <th className="px-4 py-3">Details</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {logs.map((log) => (
              <tr key={log.id}>
                <td className="px-4 py-2.5 text-xs text-slate-500">
                  {new Date(log.createdAt).toLocaleString()}
                </td>
                <td className="px-4 py-2.5 font-medium text-slate-800">{log.actorEmail}</td>
                <td className="px-4 py-2.5">
                  <span className="text-xs font-semibold bg-slate-100 px-2 py-0.5 rounded">{log.action}</span>
                </td>
                <td className="px-4 py-2.5 text-slate-600">{log.entityType} #{log.entityId}</td>
                <td className="px-4 py-2.5 text-slate-600">{log.details}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}