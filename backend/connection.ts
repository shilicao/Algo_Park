import "dotenv/config";
import mysql from "mysql2/promise";

// Stop early if a required connection setting is missing.
function getSetting(name: string): string {
  const value = process.env[name];

  if (!value) {
    throw new Error(`Missing environment setting: ${name}`);
  }

  return value;
}

// Reuse database connections across API requests.
export const db = mysql.createPool({
  host: getSetting("DB_HOST"),
  port: Number(process.env.DB_PORT ?? 3306),
  user: getSetting("DB_USER"),
  password: getSetting("DB_PASSWORD"),
  database: getSetting("DB_NAME"),

  // Allow key retrieval only for local development.
  allowPublicKeyRetrieval:
    process.env.NODE_ENV !== "production" &&
    getSetting("DB_HOST") === "127.0.0.1",

  waitForConnections: true,
  connectionLimit: 5,
});

