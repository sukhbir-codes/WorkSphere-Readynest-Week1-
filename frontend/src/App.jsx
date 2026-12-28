import { useState } from "react";
import { AuthProvider, useAuth } from "./context/AuthContext";
import Sidebar from "./components/Sidebar";
import LoginPage from "./pages/LoginPage";
import DashboardPage from "./pages/DashboardPage";
import TeamPage from "./pages/TeamPage";
import ProjectsPage from "./pages/ProjectsPage";
import LeaveRequestsPage from "./pages/LeaveRequestsPage";
import AuditLogsPage from "./pages/AuditLogsPage";

function Workspace() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState("dashboard");

  if (!user) return <LoginPage />;

  return (
    <div className="flex min-h-screen bg-slate-50">
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />
      <main className="flex-1 p-8 overflow-y-auto">
        {activeTab === "dashboard" && <DashboardPage />}
        {activeTab === "projects" && <ProjectsPage />}
        {activeTab === "team" && <TeamPage />}
        {activeTab === "leaves" && <LeaveRequestsPage />}
        {activeTab === "audit" && <AuditLogsPage />}
      </main>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <Workspace />
    </AuthProvider>
  );
}