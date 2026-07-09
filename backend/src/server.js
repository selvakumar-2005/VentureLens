import cors from "cors";
import dotenv from "dotenv";
import express from "express";
import { createToken, hashPassword, readToken, verifyPassword } from "./services/authService.js";
import { closeStore, createUser, findReportById, findUserByEmail, findUserById, initStore, listReports, saveReport, storeMode } from "./services/dataStore.js";
import { analyzeIdea } from "./services/validationEngine.js";
import { streamValidationReport } from "./services/reportService.js";

dotenv.config();

const app = express();
const port = process.env.PORT || 5000;
const allowedOrigins = new Set([
  "http://localhost:5173",
  "http://127.0.0.1:5173",
  "http://localhost:4173",
  "http://127.0.0.1:4173",
  ...(process.env.FRONTEND_URL ? process.env.FRONTEND_URL.split(",").map((origin) => origin.trim()) : [])
]);

app.use(cors({
  origin(origin, callback) {
    if (!origin || !process.env.FRONTEND_URL || allowedOrigins.has(origin)) {
      callback(null, true);
      return;
    }
    callback(new Error("Not allowed by CORS"));
  }
}));
app.use(express.json({ limit: "1mb" }));

app.get("/", (_req, res) => {
  res.json({
    name: "VentureLens API",
    status: "online",
    storage: storeMode(),
    endpoints: ["/api/health", "/api/auth/signup", "/api/auth/login", "/api/analyze", "/api/reports", "/api/report/:id"]
  });
});

app.get("/api/health", (_req, res) => {
  res.json({ ok: true, service: "venturelens-api", storage: storeMode() });
});

app.post("/api/auth/signup", async (req, res, next) => {
  try {
    const { name, email, password } = req.body || {};
    if (!name || !email || !password) {
      const error = new Error("Name, email, and password are required.");
      error.status = 400;
      throw error;
    }
    if (String(password).length < 6) {
      const error = new Error("Password must be at least 6 characters.");
      error.status = 400;
      throw error;
    }

    const existingUser = await findUserByEmail(email);
    if (existingUser) {
      const error = new Error("An account already exists with this email.");
      error.status = 409;
      throw error;
    }

    const user = await createUser({
      name,
      email,
      passwordHash: hashPassword(password)
    });
    const token = createToken(user);
    res.status(201).json({ token, user: publicUser(user) });
  } catch (error) {
    next(error);
  }
});

app.post("/api/auth/login", async (req, res, next) => {
  try {
    const { email, password } = req.body || {};
    const user = await findUserByEmail(email);
    if (!user || !verifyPassword(password, user.passwordHash)) {
      const error = new Error("Invalid email or password.");
      error.status = 401;
      throw error;
    }

    const token = createToken(user);
    res.json({ token, user: publicUser(user) });
  } catch (error) {
    next(error);
  }
});

app.get("/api/auth/me", requireAuth, async (req, res) => {
  res.json({ user: publicUser(req.user) });
});

app.post("/api/analyze", optionalAuth, async (req, res, next) => {
  try {
    const result = analyzeIdea(req.body?.idea);
    if (req.user) await saveReport(req.user.id, result);
    res.status(201).json(result);
  } catch (error) {
    next(error);
  }
});

app.get("/api/reports", requireAuth, async (req, res, next) => {
  try {
    const reports = await listReports(req.user.id);
    res.json({ reports });
  } catch (error) {
    next(error);
  }
});

app.get("/api/reports/:id", requireAuth, async (req, res, next) => {
  try {
    const report = await findReportById(req.params.id, req.user.id);
    if (!report) {
      res.status(404).json({ message: "Report not found." });
      return;
    }
    res.json(report);
  } catch (error) {
    next(error);
  }
});

app.get("/api/report/:id", optionalAuth, async (req, res, next) => {
  const result = await findReportById(req.params.id, req.user?.id);
  if (!result) {
    res.status(404).json({ message: "Report not found. Sign in and generate the analysis again, then download." });
    return;
  }
  streamValidationReport(result, res);
});

async function optionalAuth(req, _res, next) {
  try {
    const token = req.headers.authorization?.replace("Bearer ", "");
    const payload = readToken(token);
    if (payload) req.user = await findUserById(payload.id);
    next();
  } catch (error) {
    next(error);
  }
}

async function requireAuth(req, res, next) {
  await optionalAuth(req, res, () => {
    if (!req.user) {
      res.status(401).json({ message: "Please log in to continue." });
      return;
    }
    next();
  });
}

function publicUser(user) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    createdAt: user.createdAt
  };
}

app.use((error, _req, res, _next) => {
  const status = error.status || 500;
  res.status(status).json({
    message: status === 500 ? "Something went wrong while analyzing the idea." : error.message
  });
});

const storeInfo = await initStore();
const server = app.listen(port, () => {
  if (process.env.NODE_ENV !== "test") {
    console.log(`VentureLens API running on port ${port} with ${storeInfo.mode} storage`);
  }
});

process.on("SIGTERM", () => {
  server.close(async () => {
    await closeStore();
    process.exit(0);
  });
});
