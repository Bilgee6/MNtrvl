import { createContext, useContext, useState, useEffect } from "react";
import { api } from "../api";

const AuthCtx = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem("mt_token");
    const saved = localStorage.getItem("mt_user");
    if (token && saved) {
      try { setUser(JSON.parse(saved)); } catch { /* ignore */ }
    }
    setReady(true);
  }, []);

  function saveAuth(token, u) {
    localStorage.setItem("mt_token", token);
    localStorage.setItem("mt_user", JSON.stringify(u));
    setUser(u);
  }

  async function login(email, password) {
    const { token, user: u } = await api.login({ email, password });
    saveAuth(token, u);
    return u;
  }

  async function register(payload) {
    const { token, user: u } = await api.register(payload);
    saveAuth(token, u);
    return u;
  }

  function logout() {
    localStorage.removeItem("mt_token");
    localStorage.removeItem("mt_user");
    setUser(null);
  }

  return (
    <AuthCtx.Provider value={{ user, ready, login, register, logout }}>
      {children}
    </AuthCtx.Provider>
  );
}

export function useAuth() {
  return useContext(AuthCtx);
}
