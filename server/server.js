import dotenv from "dotenv";
import express from "express";
import http from "http";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import rateLimit from "express-rate-limit";
import path from "path";
import { fileURLToPath } from "url";
import { Server } from "socket.io";
import connectDB from "./config/db.js";
import authRoutes from "./routes/authRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import conversationRoutes from "./routes/conversationRoutes.js";
import messageRoutes from "./routes/messageRoutes.js";
import notificationRoutes from "./routes/notificationRoutes.js";
import storyRoutes from "./routes/storyRoutes.js";
import { notFound, errorHandler } from "./middleware/errorMiddleware.js";
import registerSocketHandlers from "./socket/socketHandler.js";

dotenv.config();

const app = express();
const server = http.createServer(app);
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const defaultOrigins = [
  "http://localhost:5173",
  "http://127.0.0.1:5173",
  "https://rchat-5eb33.web.app",
  "https://rchat-5eb33.firebaseapp.com"
];
const configuredOrigins = (process.env.CLIENT_URL || defaultOrigins.join(","))
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

const isAllowedDevOrigin = (origin) => {
  if (!origin) return true;
  if (configuredOrigins.includes(origin)) return true;

  try {
    const url = new URL(origin);
    const isVitePort = url.port === "5173";
    const isLocalHost = ["localhost", "127.0.0.1"].includes(url.hostname);
    const isPrivateLan =
      url.hostname.startsWith("192.168.") ||
      url.hostname.startsWith("10.") ||
      /^172\.(1[6-9]|2\d|3[0-1])\./.test(url.hostname);

    return isVitePort && (isLocalHost || isPrivateLan);
  } catch {
    return false;
  }
};

const corsOptions = {
  origin(origin, callback) {
    if (isAllowedDevOrigin(origin)) return callback(null, true);
    return callback(new Error(`CORS blocked origin: ${origin}`));
  },
  credentials: true
};

app.use(helmet({ crossOriginResourcePolicy: { policy: "cross-origin" } }));
app.use(cors(corsOptions));
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true }));
app.use(morgan("dev"));
app.use(
  rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 500,
    standardHeaders: "draft-7",
    legacyHeaders: false
  })
);

app.use("/uploads", express.static(path.join(__dirname, process.env.UPLOAD_DIR || "uploads")));
app.get("/", (_req, res) => res.json({ ok: true, name: "Pulse Chat API", health: "/api/health" }));
app.get("/api/health", (_req, res) => res.json({ ok: true, name: "Pulse Chat API" }));
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/conversations", conversationRoutes);
app.use("/api/messages", messageRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/stories", storyRoutes);
app.use(notFound);
app.use(errorHandler);

const io = new Server(server, {
  cors: {
    origin(origin, callback) {
      if (isAllowedDevOrigin(origin)) return callback(null, true);
      return callback(new Error(`Socket CORS blocked origin: ${origin}`));
    },
    methods: ["GET", "POST", "PATCH", "DELETE"],
    credentials: true
  }
});

app.set("io", io);
registerSocketHandlers(io);

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  await connectDB();
  server.listen(PORT, () => {
    console.log(`Pulse Chat API running on port ${PORT}`);
  });
};

startServer();
