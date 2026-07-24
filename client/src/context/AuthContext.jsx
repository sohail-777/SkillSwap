import { createContext, useContext, useState, useEffect, useCallback } from "react";
import api from "../services/api";
import { getSocket, disconnectSocket } from "../services/socket";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const stored = localStorage.getItem("skillswap_user");
    return stored ? JSON.parse(stored) : null;
  });
  const [loading, setLoading] = useState(true);

  const persist = (userData, token) => {
    if (userData) localStorage.setItem("skillswap_user", JSON.stringify(userData));
    if (token) localStorage.setItem("skillswap_token", token);
    setUser(userData);
  };

  const refreshMe = useCallback(async () => {
    try {
      const { data } = await api.get("/auth/me");
      persist(data.user);
      return data.user;
    } catch {
      return null;
    }
  }, []);

  useEffect(() => {
    const token = localStorage.getItem("skillswap_token");
    if (token) {
      refreshMe().finally(() => setLoading(false));
      const socket = getSocket();
      const stored = localStorage.getItem("skillswap_user");
      if (stored) {
        const u = JSON.parse(stored);
        socket.emit("user:online", u._id);
      }
    } else {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const login = async (email, password) => {
    const { data } = await api.post("/auth/login", { email, password });
    persist(data.user, data.token);
    getSocket().emit("user:online", data.user._id);
    return data.user;
  };

  const register = async (payload) => {
    const { data } = await api.post("/auth/register", payload);
    persist(data.user, data.token);
    getSocket().emit("user:online", data.user._id);
    return data.user;
  };

  const logout = () => {
    localStorage.removeItem("skillswap_token");
    localStorage.removeItem("skillswap_user");
    disconnectSocket();
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, setUser: persist, loading, login, register, logout, refreshMe }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
