const BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:8080/api";

export function getToken() {
  return localStorage.getItem("ws_token");
}

async function request(path, options = {}) {
  const token = getToken();
  const headers = {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };

  const res = await fetch(`${BASE_URL}${path}`, { ...options, headers });

  if (res.status === 401 && path !== "/auth/login") {
    localStorage.removeItem("ws_token");
    localStorage.removeItem("ws_user");
    window.dispatchEvent(new Event("ws:unauthorized"));
  }

  if (res.status === 204) return null;

  const data = await res.json().catch(() => null);
  if (!res.ok) {
    throw new Error(data?.message || `Request failed (${res.status})`);
  }
  return data;
}

export const api = {

  login: (body) => request("/auth/login", { method: "POST", body: JSON.stringify(body) }),
  register: (body) => request("/auth/register", { method: "POST", body: JSON.stringify(body) }),


  getMembers: () => request("/members"),
  createMember: (body) => request("/members", { method: "POST", body: JSON.stringify(body) }),
  deactivateMember: (id) => request(`/members/${id}`, { method: "DELETE" }),


  getProjects: () => request("/projects"),
  createProject: (body) => request("/projects", { method: "POST", body: JSON.stringify(body) }),
  deleteProject: (id) => request(`/projects/${id}`, { method: "DELETE" }),


  getTasks: () => request("/tasks"),
  createTask: (body) => request("/tasks", { method: "POST", body: JSON.stringify(body) }),
  updateTaskStatus: (id, status) =>
    request(`/tasks/${id}/status`, { method: "PATCH", body: JSON.stringify({ status }) }),
  deleteTask: (id) => request(`/tasks/${id}`, { method: "DELETE" }),


  getLeaves: () => request("/leaves"),
  submitLeave: (body) => request("/leaves", { method: "POST", body: JSON.stringify(body) }),
  reviewLeave: (id, status) =>
    request(`/leaves/${id}/status`, { method: "PATCH", body: JSON.stringify({ status }) }),

  getPendingMembers: () => request("/members/pending"),
  reviewMemberApproval: (id, status) =>
    request(`/members/${id}/approval`, { method: "PATCH", body: JSON.stringify({ status }) }),

  assignManager: (id, managerId) =>
    request(
      managerId != null
        ? `/members/${id}/manager?managerId=${managerId}`
        : `/members/${id}/manager`,
      { method: "PATCH" }
    ),
  
  getAuditLogs: () => request("/audit-logs"),
};