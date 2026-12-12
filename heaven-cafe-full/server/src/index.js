
import express from "express";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import rateLimit from "express-rate-limit";
import dotenv from "dotenv";
import path from "node:path";
import { fileURLToPath } from "node:url";

import authRoutes from "./routes/auth.js";
import publicRoutes from "./routes/public.js";
import customerRoutes from "./routes/customer.js";
import adminRoutes from "./routes/admin.js";

dotenv.config();

if (!process.env.JWT_SECRET) {
  throw new Error("JWT_SECRET is missing. Configure it in Render environment variables.");
}

const app = express();
const __dirname = path.dirname(fileURLToPath(import.meta.url));
app.set("trust proxy", 1);
// Security headers
app.use(
  helmet({
    crossOriginResourcePolicy: {
      policy: "cross-origin",
    },
  })
);

// CORS CONFIGURATION
const allowedOrigins = [
  "http://localhost:5173",
  "https://full-stack-cafe-management.vercel.app",
  "https://full-stack-cafe-management-del7hng7f.vercel.app",
  "https://full-stack-cafe-management-r8rukijra.vercel.app"
];

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests without an Origin header (such as health checks)
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }

      console.log("CORS blocked origin:", origin);
      return callback(null, false);
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

// Body parsing
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// Static uploaded images
app.use(
  "/uploads",
  express.static(path.resolve(__dirname, "../uploads"))
);

// API routes
app.use(
  "/api/auth",
  rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 100,
    standardHeaders: true,
    legacyHeaders: false,
  }),
  authRoutes
);

app.use("/api", publicRoutes);
app.use("/api/customer", customerRoutes);
app.use("/api/admin", adminRoutes);

// Health check
app.get("/api/health", (_req, res) => {
  res.json({
    status: "ok",
    service: "Heaven Cafe API",
  });
});

// Error handler
app.use((err, _req, res, _next) => {
  console.error(err);

  if (err.code === "LIMIT_FILE_SIZE") {
    return res.status(400).json({
      message: "Image must be 5MB or smaller.",
    });
  }

  if (err.message?.includes("Only JPG")) {
    return res.status(400).json({
      message: err.message,
    });
  }

  res.status(err.status || 500).json({
    message: err.status
      ? err.message
      : "Server error. Check the API terminal for details.",
  });
});

// Start server
const port = process.env.PORT || 5000;

app.listen(port, () => {
  console.log(`Heaven Cafe API running on port ${port}`);
});
