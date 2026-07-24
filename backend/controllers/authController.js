const bcrypt = require("bcryptjs");
const { pool } = require("../config/database");
const { signToken } = require("../utils/auth-token");

const VALID_ROLES = new Set(["siswa", "guru"]);
const CLASS_GROUPS = {
  X: ["X.A", "X.B", "X.C"],
  XI: ["XI.A", "XI.B", "XI.C"],
  XII: ["XII.A", "XII.B", "XII.C"]
};
const GURU_CLASS_LIST = Object.values(CLASS_GROUPS).flat();
const GURU_ALL_CLASSES = GURU_CLASS_LIST.join(", ");

function normalizeUsername(username) {
  return String(username || "").trim().toLowerCase();
}

function normalizeRole(role) {
  return String(role || "").trim().toLowerCase();
}

function normalizeText(value) {
  return String(value || "").trim().replace(/\s+/g, " ").toLowerCase();
}

function normalizeKelas(kelas) {
  return String(kelas || "").trim().toUpperCase();
}

function parseKelasHandled(kelas) {
  const values = String(kelas || "")
    .split(",")
    .map((item) => item.trim().toUpperCase())
    .filter(Boolean)
    .flatMap((item) => CLASS_GROUPS[item] || [item]);

  return Array.from(new Set(values));
}

async function getRoleId(role) {
  const [rows] = await pool.execute(
    "SELECT id_role FROM roles WHERE nama_role = ? LIMIT 1",
    [role]
  );

  return rows[0]?.id_role || null;
}

function sanitizeUser(row) {
  if (!row) return null;

  let kelasHandled = [];
  try {
    const parsed = JSON.parse(row.kelas_handled || "[]");
    if (Array.isArray(parsed)) {
      kelasHandled = Array.from(new Set(
        parsed
          .map((item) => String(item || "").trim().toUpperCase())
          .filter(Boolean)
          .flatMap((item) => CLASS_GROUPS[item] || [item])
      ));
    }
  } catch {
    kelasHandled = parseKelasHandled(row.kelas);
  }

  return {
    id: row.id,
    name: row.name,
    username: row.username,
    email: row.email || "",
    role: row.role,
    jurusan: row.jurusan || "",
    kelas: row.kelas || "",
    kelasHandled,
    isDemo: false
  };
}

function createAuthToken(user) {
  return signToken({
    sub: user.id,
    username: user.username,
    role: user.role,
    jurusan: user.jurusan || "",
    kelas: user.kelas || ""
  });
}

function buildAuthResponse(message, row) {
  const user = sanitizeUser(row);
  return {
    message,
    user,
    token: createAuthToken(user)
  };
}

async function register(req, res, next) {
  try {
    const name = String(req.body?.name || "").trim();
    const username = normalizeUsername(req.body?.username);
    const password = String(req.body?.password || "");
    const jurusan = String(req.body?.jurusan || "").trim().toUpperCase();
    const role = normalizeRole(req.body?.role);
    const kelas = role === "guru"
      ? GURU_ALL_CLASSES
      : String(req.body?.kelas || "").trim().toUpperCase();

    if (!name || !username || !password || !jurusan || !VALID_ROLES.has(role) || (role === "siswa" && !kelas)) {
      return res.status(400).json({
        message: "Data register belum lengkap atau role tidak valid."
      });
    }

    const [existingUsers] = await pool.execute(
      "SELECT id FROM users WHERE username = ? LIMIT 1",
      [username]
    );

    if (existingUsers.length > 0) {
      return res.status(409).json({
        message: "Username sudah terdaftar. Silakan gunakan username lain."
      });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const kelasHandled = role === "guru" ? JSON.stringify(parseKelasHandled(kelas)) : null;
    const roleId = await getRoleId(role);

    const [result] = await pool.execute(
      `INSERT INTO users (role_id, name, username, email, password_hash, role, jurusan, kelas, kelas_handled)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [roleId, name, username, null, passwordHash, role, jurusan, kelas, kelasHandled]
    );

    const [createdRows] = await pool.execute(
      `SELECT id, name, username, email, role, jurusan, kelas, kelas_handled, created_at, updated_at
       FROM users
       WHERE id = ?
       LIMIT 1`,
      [result.insertId]
    );

    return res.status(201).json(buildAuthResponse("Registrasi berhasil.", createdRows[0]));
  } catch (error) {
    if (error?.code === "ER_DUP_ENTRY") {
      return res.status(409).json({
        message: "Username sudah terdaftar. Silakan gunakan username lain."
      });
    }

    return next(error);
  }
}

async function login(req, res, next) {
  try {
    const username = normalizeUsername(req.body?.username);
    const password = String(req.body?.password || "");
    const role = normalizeRole(req.body?.role);

    if (!username || !password || !VALID_ROLES.has(role)) {
      return res.status(400).json({
        message: "Username, password, dan role wajib diisi."
      });
    }

    const [rows] = await pool.execute(
      `SELECT id, name, username, email, password_hash, role, jurusan, kelas, kelas_handled, created_at, updated_at
       FROM users
       WHERE username = ? AND role = ?
       LIMIT 1`,
      [username, role]
    );

    if (!rows.length) {
      return res.status(401).json({
        message: "Username, password, atau role salah."
      });
    }

    const userRow = rows[0];
    const isPasswordValid = await bcrypt.compare(password, userRow.password_hash);

    if (!isPasswordValid) {
      return res.status(401).json({
        message: "Username, password, atau role salah."
      });
    }

    return res.status(200).json(buildAuthResponse("Login berhasil.", userRow));
  } catch (error) {
    return next(error);
  }
}

async function resetPassword(req, res, next) {
  try {
    const username = normalizeUsername(req.body?.username);
    const role = normalizeRole(req.body?.role);
    const name = normalizeText(req.body?.name);
    const jurusan = String(req.body?.jurusan || "").trim().toUpperCase();
    const kelas = normalizeKelas(req.body?.kelas);
    const newPassword = String(req.body?.newPassword || req.body?.password || "");

    if (!username || !VALID_ROLES.has(role) || !name || !jurusan || !newPassword || (role === "siswa" && !kelas)) {
      return res.status(400).json({
        message: "Data pemulihan belum lengkap."
      });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({
        message: "Password baru minimal 6 karakter."
      });
    }

    const [rows] = await pool.execute(
      `SELECT id, name, username, role, jurusan, kelas
       FROM users
       WHERE username = ? AND role = ?
       LIMIT 1`,
      [username, role]
    );

    const userRow = rows[0];
    const isIdentityValid = Boolean(
      userRow &&
      normalizeText(userRow.name) === name &&
      String(userRow.jurusan || "").trim().toUpperCase() === jurusan &&
      (role === "guru" || normalizeKelas(userRow.kelas) === kelas)
    );

    if (!isIdentityValid) {
      return res.status(404).json({
        message: "Data akun tidak cocok. Periksa kembali username, nama, jurusan, dan kelas."
      });
    }

    const passwordHash = await bcrypt.hash(newPassword, 10);
    await pool.execute(
      "UPDATE users SET password_hash = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?",
      [passwordHash, userRow.id]
    );

    return res.json({
      message: "Password berhasil diperbarui. Silakan login dengan password baru."
    });
  } catch (error) {
    return next(error);
  }
}

async function listUsers(req, res, next) {
  try {
    const [rows] = await pool.execute(
      `SELECT id, name, username, email, role, jurusan, kelas, kelas_handled, created_at, updated_at
       FROM users
       ORDER BY role, jurusan, kelas, name`
    );

    return res.json({
      users: rows.map(sanitizeUser)
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  register,
  login,
  resetPassword,
  listUsers
};
