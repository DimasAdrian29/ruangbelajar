const mysql = require("mysql2/promise");
const dotenv = require("dotenv");

dotenv.config({ quiet: true });

function getSslConfig() {
  const value = String(process.env.DB_SSL || "").trim().toLowerCase();
  if (!["1", "true", "yes"].includes(value)) return undefined;
  return {
    rejectUnauthorized: String(process.env.DB_SSL_REJECT_UNAUTHORIZED || "false").trim().toLowerCase() === "true"
  };
}

const ssl = getSslConfig();

const pool = mysql.createPool({
  host: process.env.DB_HOST || "localhost",
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "",
  database: process.env.DB_NAME || "codebuddy_app",
  ...(ssl ? { ssl } : {}),
  waitForConnections: true,
  connectionLimit: Number(process.env.DB_CONNECTION_LIMIT || 10),
  queueLimit: 0
});

async function checkDatabaseConnection() {
  const connection = await pool.getConnection();
  try {
    await connection.ping();
  } finally {
    connection.release();
  }
}

module.exports = {
  pool,
  checkDatabaseConnection
};
