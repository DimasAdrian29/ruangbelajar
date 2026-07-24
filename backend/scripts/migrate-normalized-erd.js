const fs = require("fs");
const path = require("path");
const mysql = require("mysql2/promise");
const dotenv = require("dotenv");
const { pool } = require("../config/database");
const {
  syncNormalizedContent,
  syncNormalizedProgress
} = require("../utils/normalized-sync");

dotenv.config({ quiet: true });

function getSslConfig() {
  const value = String(process.env.DB_SSL || "").trim().toLowerCase();
  if (!["1", "true", "yes"].includes(value)) return undefined;
  return {
    rejectUnauthorized: String(process.env.DB_SSL_REJECT_UNAUTHORIZED || "false").trim().toLowerCase() === "true"
  };
}

function getDatabaseName() {
  return String(process.env.DB_NAME || "codebuddy_app").trim();
}

async function columnExists(connection, tableName, columnName) {
  const [rows] = await connection.query(
    `SELECT COUNT(*) AS total
     FROM INFORMATION_SCHEMA.COLUMNS
     WHERE TABLE_SCHEMA = DATABASE()
       AND TABLE_NAME = ?
       AND COLUMN_NAME = ?`,
    [tableName, columnName]
  );
  return Number(rows[0]?.total || 0) > 0;
}

async function indexExists(connection, tableName, indexName) {
  const [rows] = await connection.query(
    `SELECT COUNT(*) AS total
     FROM INFORMATION_SCHEMA.STATISTICS
     WHERE TABLE_SCHEMA = DATABASE()
       AND TABLE_NAME = ?
       AND INDEX_NAME = ?`,
    [tableName, indexName]
  );
  return Number(rows[0]?.total || 0) > 0;
}

async function constraintExists(connection, tableName, constraintName) {
  const [rows] = await connection.query(
    `SELECT COUNT(*) AS total
     FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
     WHERE TABLE_SCHEMA = DATABASE()
       AND TABLE_NAME = ?
       AND CONSTRAINT_NAME = ?`,
    [tableName, constraintName]
  );
  return Number(rows[0]?.total || 0) > 0;
}

async function ensureColumn(connection, tableName, columnName, alterSql) {
  if (await columnExists(connection, tableName, columnName)) return false;
  await connection.query(alterSql);
  return true;
}

async function ensureIndex(connection, tableName, indexName, alterSql) {
  if (await indexExists(connection, tableName, indexName)) return false;
  await connection.query(alterSql);
  return true;
}

async function ensureConstraint(connection, tableName, constraintName, alterSql) {
  if (await constraintExists(connection, tableName, constraintName)) return false;
  await connection.query(alterSql);
  return true;
}

function parsePayload(row) {
  try {
    return JSON.parse(row.payload || "{}");
  } catch {
    return {};
  }
}

function normalizeContentRow(row) {
  const payload = parsePayload(row);
  return {
    ...payload,
    id: payload.id || row.item_id,
    judul: payload.judul || payload.title || row.title || "Konten",
    status: payload.status || row.status || undefined
  };
}

async function ensureLegacyRelations(connection) {
  await connection.query(
    `UPDATE users u
     LEFT JOIN roles r
       ON r.nama_role = u.role
     SET u.role_id = r.id_role
     WHERE u.role_id IS NULL`
  );

  await ensureIndex(
    connection,
    "users",
    "idx_users_role_id",
    "ALTER TABLE users ADD KEY idx_users_role_id (role_id)"
  );

  await ensureConstraint(
    connection,
    "users",
    "fk_users_role",
    `ALTER TABLE users
     ADD CONSTRAINT fk_users_role
     FOREIGN KEY (role_id) REFERENCES roles(id_role)
     ON DELETE SET NULL
     ON UPDATE CASCADE`
  );

  await connection.query(
    `UPDATE content_items ci
     LEFT JOIN users u
       ON u.id = ci.created_by
     SET ci.created_by = NULL
     WHERE ci.created_by IS NOT NULL
       AND u.id IS NULL`
  );

  await ensureConstraint(
    connection,
    "content_items",
    "fk_content_items_created_by",
    `ALTER TABLE content_items
     ADD CONSTRAINT fk_content_items_created_by
     FOREIGN KEY (created_by) REFERENCES users(id)
     ON DELETE SET NULL`
  );

  await ensureIndex(
    connection,
    "student_progress",
    "idx_student_progress_student_username",
    "ALTER TABLE student_progress ADD KEY idx_student_progress_student_username (student_username)"
  );

  await connection.query(
    `UPDATE student_progress sp
     LEFT JOIN users u
       ON u.username = sp.student_username
     SET sp.student_username = NULL
     WHERE sp.student_username IS NOT NULL
       AND u.id IS NULL`
  );

  await connection.query(
    `DELETE sp
     FROM student_progress sp
     LEFT JOIN content_items ci
       ON ci.item_type = sp.progress_type
      AND ci.item_id = sp.item_id
     WHERE ci.item_id IS NULL
       AND (
         LOWER(sp.student_key) LIKE '%test%'
         OR LOWER(sp.item_id) LIKE '%test%'
         OR LOWER(COALESCE(sp.student_username, '')) LIKE '%test%'
       )`
  );

  const [orphanProgress] = await connection.query(
    `SELECT COUNT(*) AS total
     FROM student_progress sp
     LEFT JOIN content_items ci
       ON ci.item_type = sp.progress_type
      AND ci.item_id = sp.item_id
     WHERE ci.item_id IS NULL`
  );

  if (Number(orphanProgress[0]?.total || 0) > 0) {
    throw new Error("Masih ada student_progress tanpa content_items induk. Perbaiki data orphan sebelum menambah FK.");
  }

  await ensureConstraint(
    connection,
    "student_progress",
    "fk_student_progress_student_username",
    `ALTER TABLE student_progress
     ADD CONSTRAINT fk_student_progress_student_username
     FOREIGN KEY (student_username) REFERENCES users(username)
     ON DELETE SET NULL
     ON UPDATE CASCADE`
  );

  await ensureConstraint(
    connection,
    "student_progress",
    "fk_student_progress_content_item",
    `ALTER TABLE student_progress
     ADD CONSTRAINT fk_student_progress_content_item
     FOREIGN KEY (progress_type, item_id) REFERENCES content_items(item_type, item_id)
     ON DELETE CASCADE
     ON UPDATE CASCADE`
  );
}

async function migrateExistingContent() {
  const [contentRows] = await pool.execute(
    `SELECT item_type, item_id, title, status, payload, created_by
     FROM content_items
     ORDER BY item_type, item_id`
  );

  for (const row of contentRows) {
    await syncNormalizedContent(row.item_type, normalizeContentRow(row), row.created_by || null);
  }

  return contentRows.length;
}

async function migrateExistingProgress() {
  const [progressRows] = await pool.execute(
    `SELECT progress_type, student_key, item_id, payload
     FROM student_progress
     ORDER BY progress_type, student_key, item_id`
  );

  for (const row of progressRows) {
    await syncNormalizedProgress(
      row.progress_type,
      row.student_key,
      row.item_id,
      parsePayload(row)
    );
  }

  return progressRows.length;
}

async function run() {
  const schemaPath = path.resolve(__dirname, "..", "sql", "schema.sql");
  const schemaSql = fs.readFileSync(schemaPath, "utf8");
  const databaseName = getDatabaseName();
  const ssl = getSslConfig();
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST || "localhost",
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER || "root",
    password: process.env.DB_PASSWORD || "",
    database: databaseName,
    multipleStatements: true,
    ...(ssl ? { ssl } : {})
  });

  try {
    await connection.query(schemaSql);
    await ensureColumn(
      connection,
      "users",
      "role_id",
      "ALTER TABLE users ADD COLUMN role_id TINYINT UNSIGNED NULL AFTER id"
    );
    await ensureLegacyRelations(connection);
  } finally {
    await connection.end();
  }

  const migratedContentCount = await migrateExistingContent();
  const migratedProgressCount = await migrateExistingProgress();

  console.log(`Tabel ERD lengkap berhasil disiapkan di database ${databaseName}.`);
  console.log(`Konten lama disinkronkan: ${migratedContentCount}`);
  console.log(`Progress lama disinkronkan: ${migratedProgressCount}`);
}

run()
  .catch((error) => {
    console.error("Gagal migrasi ERD:", error?.message || error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await pool.end();
  });
