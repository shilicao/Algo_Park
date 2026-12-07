import session from "express-session";
import createMySQLStore from "express-mysql-session";
import { db } from "./connection.js";

// Tell TypeScript what we store in each session.
declare module "express-session" {
  interface SessionData {
    userId?: number;
  }
}

const secret = process.env.SESSION_SECRET;

if (!secret || secret.length < 32) {
  throw new Error("SESSION_SECRET must contain at least 32 characters.");
}

const MySQLStore = createMySQLStore(session);

// Reuse the existing pool. The sessions table was created in Workbench.
const store = new MySQLStore(
  { createDatabaseTable: false },
  db.pool
);

export const sessionMiddleware = session({
  name: "park.sid",
  secret,
  store,
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: 24 * 60 * 60 * 1000, // 24 hours
  },
});