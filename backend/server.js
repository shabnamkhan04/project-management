// ✅ Load environment variables
import dotenv from "dotenv";
dotenv.config();

// ✅ Validate MONGO_URI
if (!process.env.MONGO_URI) {
  console.error("❌ ERROR: MONGO_URI is missing in your .env file");
  process.exit(1);
}

console.log("👉 Loaded MONGO_URI:", process.env.MONGO_URI);

// ✅ Import dependencies
import express from "express";
import cors from "cors";
import http from "http";

// ✅ Import local modules
import connectDB from "./config/db.js";
import { initSocket } from "./socket.js";

// ✅ Import routes
import reportRoutes from "./routes/reportRoutes.js";
import authRoutes from "./routes/auth.js";
import userRoutes from "./routes/users.js";
import projectRoutes from "./routes/projects.js";
import taskRoutes from "./routes/tasks.js";
import reviewRoutes from "./routes/reviews.js";
import transferRoutes from "./routes/transfers.js";
import searchRoutes from "./routes/search.js";
import transferRequestRoutes from "./routes/transferRequests.js";
import projectCommentRoutes from "./routes/projectComments.js";
import adlsRoutes from "./routes/adlsRoutes.js"; // ✅ NEW

// ✅ Initialize Express and server
const app = express();
const server = http.createServer(app);

// ✅ Connect MongoDB
connectDB();

// ✅ CORS setup
const allowedOrigins = [
  "http://localhost:3000",
  "http://localhost:5000",
  "http://localhost:5173",
];

app.use(
  cors({
    origin: function (origin, callback) {
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        callback(new Error("Not allowed by CORS"));
      }
    },
    credentials: true,
  })
);

// ✅ Parse JSON
app.use(express.json());

// ✅ Routes
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/projects", projectRoutes);
app.use("/api/tasks", taskRoutes);
app.use("/api/reviews", reviewRoutes);
app.use("/api/transfers", transferRoutes);
app.use("/api/search", searchRoutes);
app.use("/api/transfer-requests", transferRequestRoutes);
app.use("/api/reports", reportRoutes);
app.use("/api/projects", projectCommentRoutes);
app.use("/api/adls", adlsRoutes); // ✅ NEW

// ✅ Root route
app.get("/", (req, res) => {
  res.send("🚀 Project Management API Running Successfully!");
});

// ✅ Global Error Handler
app.use((err, req, res, next) => {
  console.error("💥 Server Error:", err);
  res.status(500).json({ message: "Server Error", error: err.message });
});

// ✅ Initialize Socket.io
initSocket(server);

// ✅ Start Server
const PORT = process.env.PORT || 5000;
server.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
