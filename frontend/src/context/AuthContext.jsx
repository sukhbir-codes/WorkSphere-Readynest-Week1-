import { createContext, useContext, useEffect, useState } from "react";
import { api } from "../api/client";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem("ws_user");
    return saved ? JSON.parse(saved) : null;
  });

  useEffect(() => {
    const handleUnauthorized = () => setUser(null);
    window.addEventListener("ws:unauthorized", handleUnauthorized);
    return () => window.removeEventListener("ws:unauthorized", handleUnauthorized);
  }, []);

  const login = async (email, password) => {
    const data = await api.login({ email, password });
    localStorage.setItem("ws_token", data.token);
    const profile = {
      id: data.id,
      name: data.name,
      email: data.email,
      role: data.role,
      department: data.department,
    };
    localStorage.setItem("ws_user", JSON.stringify(profile));
    setUser(profile);
    return profile;
  };

  const logout = () => {
    localStorage.removeItem("ws_token");
    localStorage.removeItem("ws_user");
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}