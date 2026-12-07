import express from "express";
import cors from "cors";
import { db } from "./connection.js";

const app = express();
const PORT = 3001;

// Allow the local Vite frontend to read API responses.
app.use(cors({
  origin: "http://localhost:5173",
}));

// Parse JSON sent in request bodies.
app.use(express.json());

// A simple endpoint for checking whether the API is running.
app.get("/api/health", (_req, res) => {
  res.json({
    status: "ok",
    message: "Algo Academy API is running",
  });
});
// Check login credentials and permission to read the users table.
app.get("/api/health/db", async (_req, res) => {
  try {
    await db.execute("SELECT id FROM users LIMIT 1");

    res.json({
      status: "ok",
      message: "Database connection is working",
    });
  } catch (error) {
    console.error("Database check failed:", error);

    res.status(503).json({
      status: "error",
      message: "Database connection failed",
    });
  }
});

app.listen(PORT, () => {
  console.log(`API running at http://localhost:${PORT}`);
});