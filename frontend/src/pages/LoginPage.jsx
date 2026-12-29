import { useState } from "react";
import { api } from "../api/client";
import { useAuth } from "../context/AuthContext";

export default function LoginPage() {
  const { login } = useAuth();
  const [mode, setMode] = useState("login"); // "login" | "register"
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("EMPLOYEE");
  const [department, setDepartment] = useState("Engineering");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setNotice("");
    setLoading(true);
    try {
      if (mode === "register") {
        await api.register({ name, email, password, role, department });
        setNotice(
          "Account submitted! An Admin must approve your account before you can sign in."
        );
        setMode("login");
        setPassword("");
      } else {
        await login(email, password);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const quickFill = (demoEmail, demoPass) => {
    setMode("login");
    setError("");
    setNotice("");
    setEmail(demoEmail);
    setPassword(demoPass);
  };

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4">
      <form
        onSubmit={handleSubmit}
        className="bg-slate-900 border border-slate-800 rounded-2xl p-8 w-full max-w-sm space-y-5 shadow-2xl"
      >
        <div>
          <h1 className="text-2xl font-bold text-cyan-400">WorkSphere</h1>
          <p className="text-sm text-slate-400 mt-1">
            {mode === "login" ? "Sign in to your workspace" : "Create a new account"}
          </p>
        </div>

        {/* Toggle Tabs */}
        <div className="grid grid-cols-2 bg-slate-950 p-1 rounded-lg border border-slate-800">
          <button
            type="button"
            onClick={() => {
              setMode("login");
              setError("");
              setNotice("");
            }}
            className={`py-1.5 text-xs font-semibold rounded-md transition ${
              mode === "login"
                ? "bg-cyan-500 text-slate-950"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => {
              setMode("register");
              setError("");
              setNotice("");
            }}
            className={`py-1.5 text-xs font-semibold rounded-md transition ${
              mode === "register"
                ? "bg-cyan-500 text-slate-950"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            Sign Up
          </button>
        </div>

        {error && (
          <p className="text-xs text-rose-400 bg-rose-950/60 border border-rose-800 p-2.5 rounded-lg">
            {error}
          </p>
        )}

        {notice && (
          <p className="text-xs text-emerald-300 bg-emerald-950/60 border border-emerald-800 p-2.5 rounded-lg">
            {notice}
          </p>
        )}

        <div className="space-y-3">
          {mode === "register" && (
            <input
              type="text"
              required
              placeholder="Full name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full bg-slate-950 border border-slate-700 text-slate-100 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:border-cyan-500"
            />
          )}

          <input
            type="email"
            required
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full bg-slate-950 border border-slate-700 text-slate-100 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:border-cyan-500"
          />

          <input
            type="password"
            required
            minLength={6}
            placeholder="Password (min 6 chars)"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full bg-slate-950 border border-slate-700 text-slate-100 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:border-cyan-500"
          />

          {mode === "register" && (
            <div className="grid grid-cols-2 gap-2">
              <select
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className="bg-slate-950 border border-slate-700 text-slate-100 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:border-cyan-500"
              >
                <option value="EMPLOYEE">Employee</option>
                <option value="MANAGER">Manager</option>
              </select>
              <input
                type="text"
                required
                placeholder="Department"
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                className="bg-slate-950 border border-slate-700 text-slate-100 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:border-cyan-500"
              />
            </div>
          )}
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-semibold py-2.5 rounded-lg text-sm transition disabled:opacity-60"
        >
          {loading
            ? mode === "login"
              ? "Signing in..."
              : "Creating account..."
            : mode === "login"
            ? "Sign In"
            : "Create Account"}
        </button>

        {/* One-click Demo Switcher */}
        <div className="pt-3 border-t border-slate-800 space-y-2">
          <p className="text-[11px] text-slate-500">Quick-fill demo account:</p>
          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => quickFill("admin@worksphere.io", "admin123")}
              className="text-[11px] py-1.5 rounded bg-slate-800 hover:bg-slate-700 text-cyan-300 font-medium"
            >
              Admin
            </button>
            <button
              type="button"
              onClick={() => quickFill("sukhbir@worksphere.io", "manager123")}
              className="text-[11px] py-1.5 rounded bg-slate-800 hover:bg-slate-700 text-cyan-300 font-medium"
            >
              Manager
            </button>
            <button
              type="button"
              onClick={() => quickFill("priya@worksphere.io", "employee123")}
              className="text-[11px] py-1.5 rounded bg-slate-800 hover:bg-slate-700 text-cyan-300 font-medium"
            >
              Employee
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}