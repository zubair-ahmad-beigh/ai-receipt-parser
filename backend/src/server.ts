import cors from "cors";
import express from "express";

import { initDb } from "./db";
import { apiRouter } from "./routes";
import { errorHandler } from "./middleware/errorHandler";
import { notFoundHandler } from "./middleware/notFoundHandler";

export function createServer() {
  const app = express();

  const corsOrigin = process.env.CORS_ORIGIN ?? "http://localhost:5173";
  const allowed = corsOrigin
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

  app.use(
    cors({
      origin(origin, cb) {
        // Allow non-browser clients (curl/postman) with no Origin header
        if (!origin) return cb(null, true);

        // In dev, Vite may change ports (5173 -> 5175, etc). Allow any localhost port.
        if (/^http:\/\/localhost:\d+$/.test(origin)) return cb(null, true);

        if (allowed.includes(origin)) return cb(null, true);
        return cb(new Error(`CORS blocked for origin: ${origin}`));
      },
      credentials: true,
    }),
  );

  app.use(express.json({ limit: "2mb" }));

  // Fire-and-forget init; requests will fail loudly if DB is unavailable.
  void initDb();

  app.get("/health", (_req, res) => res.json({ ok: true }));
  app.use("/api", apiRouter);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}

