const fs = require("fs");
const path = require("path");
const mysql = require("mysql2/promise");
const dotenv = require("dotenv");

dotenv.config({ quiet: true });

function getRequiredDatabaseName() {
  const databaseName = String(process.env.DB_NAME || "codebuddy_app").trim();
  if (!/^[a-zA-Z0-9_$-]+$/.test(databaseName)) {
    throw new Error("DB_NAME hanya boleh berisi huruf, angka, underscore, tanda minus, atau dollar.");
  }
  return databaseName;
}

function quoteIdentifier(identifier) {
  return `\`${String(identifier).replace(/`/g, "``")}\``;
}

function shouldCreateDatabase() {
  return String(process.env.DB_CREATE_DATABASE || "true").trim().toLowerCase() !== "false";
}

function getSslConfig() {
  const value = String(process.env.DB_SSL || "").trim().toLowerCase();
  if (!["1", "true", "yes"].includes(value)) return undefined;
  return {
    rejectUnauthorized: String(process.env.DB_SSL_REJECT_UNAUTHORIZED || "false").trim().toLowerCase() === "true"
  };
}

async function run() {
  const schemaPath = path.resolve(__dirname, "..", "sql", "schema.sql");
  const schemaSql = fs.readFileSync(schemaPath, "utf8");
  const databaseName = getRequiredDatabaseName();
  const ssl = getSslConfig();
  const baseConfig = {
    host: process.env.DB_HOST || "localhost",
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER || "root",
    password: process.env.DB_PASSWORD || "",
    multipleStatements: true,
    ...(ssl ? { ssl } : {})
  };

  const connection = await mysql.createConnection(
    shouldCreateDatabase()
      ? baseConfig
      : { ...baseConfig, database: databaseName }
  );

  try {
    if (shouldCreateDatabase()) {
      await connection.query(
        `CREATE DATABASE IF NOT EXISTS ${quoteIdentifier(databaseName)}
         CHARACTER SET utf8mb4
         COLLATE utf8mb4_unicode_ci`
      );
      await connection.query(`USE ${quoteIdentifier(databaseName)}`);
    }

    await connection.query(schemaSql);
    console.log(`Database ${databaseName} dan tabel berhasil disiapkan.`);
  } finally {
    await connection.end();
  }
}

run().catch((error) => {
  console.error("Gagal menjalankan init database:", error?.message || error);
  process.exitCode = 1;
});
