import express from "express";
import cors from "cors";
import { db } from "./connection.js";
import * as argon2 from "argon2";
import { rateLimit } from "express-rate-limit";
import type { ResultSetHeader, RowDataPacket } from "mysql2";
import { sessionMiddleware } from "./session.js";

const app = express();
const PORT = 3001;

// Allow the local Vite frontend to read API responses.
app.use(cors({
  origin: "http://localhost:5173",
  credentials: true,
}));

// Parse JSON sent in request bodies.
app.use(express.json());

// Load the session before any routes use it.
app.use(sessionMiddleware);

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

// Allow up to 10 registration attempts per IP every 15 minutes.
const registerLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: "Too many attempts. Please try again later." },
});

app.post("/api/auth/register", registerLimiter, async (req, res) => {
  const { username, email, password } = req.body ?? {};

  // Request data needs runtime checks, even in TypeScript.
  if (
    typeof username !== "string" ||
    typeof email !== "string" ||
    typeof password !== "string"
  ) {
    res.status(400).json({
      message: "Username, email, and password are required.",
    });
    return;
  }

  const cleanUsername = username.trim();
  const cleanEmail = email.trim().toLowerCase();

  if (cleanUsername.length < 3 || cleanUsername.length > 50) {
    res.status(400).json({
      message: "Username must contain 3–50 characters.",
    });
    return;
  }

  if (
    cleanEmail.length > 254 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)
  ) {
    res.status(400).json({ message: "Enter a valid email address." });
    return;
  }

  // Keep the password exactly as entered; don't trim it.
  if (password.length < 15 || password.length > 128) {
    res.status(400).json({
      message: "Password must contain 15–128 characters.",
    });
    return;
  }

  try {
    // Store a salted hash instead of the original password.
    const passwordHash = await argon2.hash(password, {
      type: argon2.argon2id,
      memoryCost: 19456,
      timeCost: 2,
      parallelism: 1,
    });

    // Placeholders keep submitted values separate from SQL commands.
    const [result] = await db.execute<ResultSetHeader>(
      "INSERT INTO users (username, email, password_hash) VALUES (?, ?, ?)",
      [cleanUsername, cleanEmail, passwordHash]
    );

    res.status(201).json({
      message: "Account created successfully.",
      user: {
        id: result.insertId,
        username: cleanUsername,
        email: cleanEmail,
      },
    });
  } catch (error) {
    // The UNIQUE constraints reject duplicate usernames or emails.
    if (
      error instanceof Error &&
      "code" in error &&
      error.code === "ER_DUP_ENTRY"
    ) {
      res.status(409).json({
        message: "That username or email is already registered.",
      });
      return;
    }

    console.error("Registration failed:", error);
    res.status(500).json({ message: "Unable to create account." });
  }
});

// Describe the database row returned by the login query.
interface LoginUser extends RowDataPacket {
  id: number;
  username: string;
  email: string;
  password_hash: string;
}

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  skipSuccessfulRequests: true,
  message: { message: "Too many attempts. Please try again later." },
});

// Check a hash even when an email doesn't exist, keeping the work similar.
const fallbackHash = await argon2.hash("unused-login-fallback-password", {
  type: argon2.argon2id,
  memoryCost: 19456,
  timeCost: 2,
  parallelism: 1,
});

app.post("/api/auth/login", loginLimiter, async (req, res) => {
  const { email, password } = req.body ?? {};

  if (
    typeof email !== "string" ||
    typeof password !== "string" ||
    email.trim().length === 0 ||
    email.trim().length > 254 ||
    password.length === 0 ||
    password.length > 128
  ) {
    res.status(400).json({ message: "Enter your email and password." });
    return;
  }

  const cleanEmail = email.trim().toLowerCase();

  try {
    const [users] = await db.execute<LoginUser[]>(
      "SELECT id, username, email, password_hash FROM users WHERE email = ? LIMIT 1",
      [cleanEmail]
    );

    const user = users[0];

    // Argon2 checks the submitted password against the stored hash.
    const passwordMatches = await argon2.verify(
      user?.password_hash ?? fallbackHash,
      password
    );

    if (!user || !passwordMatches) {
      res.status(401).json({ message: "Invalid email or password." });
      return;
    }

    // Return account details without exposing the password hash.
    // Generate a fresh session ID after verifying the password.
    await new Promise<void>((resolve, reject) => {
      req.session.regenerate((error) => {
        if (error) reject(error);
        else resolve();
      });
    });

    req.session.userId = user.id;

    // Confirm MySQL saved the session before reporting success.
    await new Promise<void>((resolve, reject) => {
      req.session.save((error) => {
        if (error) reject(error);
        else resolve();
      });
    });

    res.json({
      message: "Logged in successfully.",
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
      },
  });
  } catch (error) {
    console.error("Login failed:", error);
    res.status(500).json({ message: "Unable to log in." });
  }
});

app.get("/api/auth/me", async (req, res) => {
  const userId = req.session.userId;

  if (!userId) {
    res.status(401).json({ message: "You are not signed in." });
    return;
  }

  try {
    const [users] = await db.execute<RowDataPacket[]>(
      "SELECT id, username, email FROM users WHERE id = ? LIMIT 1",
      [userId]
    );

    if (!users[0]) {
      res.status(401).json({ message: "You are not signed in." });
      return;
    }

    res.json({ user: users[0] });
  } catch (error) {
    console.error("Session check failed:", error);
    res.status(500).json({ message: "Unable to check your session." });
  }
});

app.post("/api/auth/logout", (req, res) => {
  // Delete the current session from MySQL.
  req.session.destroy((error) => {
    if (error) {
      console.error("Logout failed:", error);
      res.status(500).json({ message: "Unable to log out." });
      return;
    }

    // Clear the cookie using the same settings as session.ts.
    res.clearCookie("park.sid", {
      path: "/",
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
    });

    res.json({ message: "Logged out successfully." });
  });
});

app.listen(PORT, () => {
  console.log(`API running at http://localhost:${PORT}`);
});