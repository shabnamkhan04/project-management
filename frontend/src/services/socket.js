import { io } from "socket.io-client";

let socket = null;

/**
 * 🔌 Connect Socket.IO with JWT authentication
 */
export const connectSocket = (token) => {
  // 🔁 Disconnect old socket before reconnecting
  if (socket) {
    console.warn("⚠️ Reconnecting socket...");
    socket.disconnect();
  }

  const API_BASE =
    (process.env.REACT_APP_API_URL || "http://localhost:5000").replace("/api", "");

  socket = io(API_BASE, {
    auth: { token },
    transports: ["websocket", "polling"],
    reconnection: true,
    reconnectionAttempts: Infinity,
    reconnectionDelay: 1000,
    autoConnect: true,
  });

  // 🧠 Handle connection events
  socket.on("connect", () => {
    console.log("🟢 Socket connected:", socket.id);
  });

  socket.on("disconnect", (reason) => {
    console.warn("🔴 Socket disconnected:", reason);
  });

  socket.on("connect_error", (err) => {
    console.error("💥 Socket connect error:", err.message);
  });

  socket.on("reconnect_attempt", () => {
    console.log("🔁 Reconnect attempt...");
    const newToken = localStorage.getItem("accessToken");
    if (newToken) socket.auth = { token: newToken };
  });

  socket.on("socket:welcome", (msg) => {
    console.log("📨 Server welcome:", msg);
  });

  return socket;
};

/**
 * 🧰 Get existing socket instance
 */
export const getSocket = () => {
  if (!socket) console.warn("⚠️ Socket not initialized yet!");
  return socket;
};

/**
 * 🔌 Disconnect socket manually
 */
export const disconnectSocket = () => {
  if (socket) {
    socket.disconnect();
    console.log("🔌 Socket manually disconnected");
    socket = null;
  }
};
