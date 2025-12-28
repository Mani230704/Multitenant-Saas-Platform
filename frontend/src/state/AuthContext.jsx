import React from "react";
import { useTenant } from "./TenantContext.jsx";


const AuthContext = React.createContext(null);

export function AuthProvider({ children }) {
  const { api } = useTenant();
  const [token, setToken] = React.useState(localStorage.getItem("token") || "");
  const [user, setUser] = React.useState(() => {
    const raw = localStorage.getItem("user");
    return raw ? JSON.parse(raw) : null;
  });

  React.useEffect(() => {
    if (token) localStorage.setItem("token", token);
    else localStorage.removeItem("token");
  }, [token]);

  React.useEffect(() => {
    if (user) localStorage.setItem("user", JSON.stringify(user));
    else localStorage.removeItem("user");
  }, [user]);

  // attach token to API
  React.useEffect(() => {
    const id = api.interceptors.request.use((config) => {
      if (token) config.headers.Authorization = `Bearer ${token}`;
      return config;
    });
    return () => api.interceptors.request.eject(id);
  }, [api, token]);

  function logout() {
    setToken("");
    setUser(null);
  }

  async function login(email, password) {
    const { data } = await api.post("/api/auth/login", { email, password });
    setToken(data.token);
    setUser(data.user);
    return data.user;
  }

  async function register(payload) {
    const { data } = await api.post("/api/auth/register", payload);
    setToken(data.token);
    setUser(data.user);
    return data.user;
  }

  const isAuthed = !!token;
  const isAdmin = user?.role === "admin";

  const value = { token, user, isAuthed, isAdmin, login, register, logout };
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = React.useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
