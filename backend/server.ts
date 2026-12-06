import express from "express";
import cors from "cors";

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

app.listen(PORT, () => {
  console.log(`API running at http://localhost:${PORT}`);
});