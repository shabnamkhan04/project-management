import React, {
  createContext,
  useEffect,
  useState,
  useContext,
} from "react";
import { connectSocket, getSocket } from "../services/socket";

// 🧩 Create the Context
export const AuthContext = createContext();

// 🧠 Provider Component
export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [accessToken, setAccessToken] = useState(null);
  const [refreshToken, setRefreshToken] = useState(null);
  const [loading, setLoading] = useState(true);

  // 🧠 Restore session from localStorage on mount
  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    const storedAccessToken = localStorage.getItem("accessToken");
    const storedRefreshToken = localStorage.getItem("refreshToken");

    if (storedUser && storedAccessToken) {
      const parsedUser = JSON.parse(storedUser);
      setUser(parsedUser);
      setAccessToken(storedAccessToken);
      setRefreshToken(storedRefreshToken);
      connectSocket(storedAccessToken);
    }

    setLoading(false);
  }, []);

  // 🔌 Auto-manage socket connection
  useEffect(() => {
    if (user && accessToken) {
      connectSocket(accessToken);
    } else {
      const socket = getSocket();
      if (socket) socket.disconnect();
    }
  }, [user, accessToken]);

  // ✅ Login: save tokens + user + connect socket
  const login = ({ user, accessToken, refreshToken }) => {
    setUser(user);
    setAccessToken(accessToken);
    setRefreshToken(refreshToken);

    localStorage.setItem("user", JSON.stringify(user));
    localStorage.setItem("accessToken", accessToken);
    if (refreshToken)
      localStorage.setItem("refreshToken", refreshToken);

    connectSocket(accessToken);
  };

  // 🚪 Logout: clear all + disconnect socket
  const logout = () => {
    setUser(null);
    setAccessToken(null);
    setRefreshToken(null);

    localStorage.removeItem("user");
    localStorage.removeItem("accessToken");
    localStorage.removeItem("refreshToken");

    const socket = getSocket();
    if (socket) socket.disconnect();
  };

  // 🧭 Auth status
  const isAuthenticated = !!user && !!accessToken;

  return (
    <AuthContext.Provider
      value={{
        user,
        accessToken,
        refreshToken,
        isAuthenticated,
        loading,
        login,
        logout,
        setUser,
      }}
    >
      {!loading && children}
    </AuthContext.Provider>
  );
};

// ✅ Custom Hook for Easy Access (Fixes your "useAuth not found" error)
export const useAuth = () => useContext(AuthContext);
