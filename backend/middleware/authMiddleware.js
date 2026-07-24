const { pool } = require("../config/database");
const { verifyToken } = require("../utils/auth-token");

function getBearerToken(req) {
  const header = String(req.get("authorization") || "");
  const match = header.match(/^Bearer\s+(.+)$/i);
  return match ? match[1].trim() : "";
}

function parseKelasHandled(row) {
  try {
    const parsed = JSON.parse(row.kelas_handled || "[]");
    return Array.isArray(parsed)
      ? parsed.map((item) => String(item || "").trim().toUpperCase()).filter(Boolean)
      : [];
  } catch {
    return [];
  }
}

function sanitizeAuthUser(row) {
  return {
    id: row.id,
    name: row.name,
    username: row.username,
    email: row.email || "",
    role: row.role,
    jurusan: row.jurusan || "",
    kelas: row.kelas || "",
    kelasHandled: parseKelasHandled(row),
    isDemo: false
  };
}

async function requireAuth(req, res, next) {
  try {
    const token = getBearerToken(req);
    if (!token) {
      return res.status(401).json({
        message: "Sesi login tidak ditemukan. Silakan login ulang."
      });
    }

    let decoded;
    try {
      decoded = verifyToken(token);
    } catch (error) {
      return res.status(401).json({
        message: error?.message || "Sesi login tidak valid. Silakan login ulang."
      });
    }

    const [rows] = await pool.execute(
      `SELECT id, name, username, email, role, jurusan, kelas, kelas_handled
       FROM users
       WHERE id = ?
       LIMIT 1`,
      [decoded.sub]
    );

    if (!rows.length) {
      return res.status(401).json({
        message: "Akun tidak ditemukan. Silakan login ulang."
      });
    }

    req.auth = decoded;
    req.user = sanitizeAuthUser(rows[0]);
    return next();
  } catch (error) {
    return next(error);
  }
}

function requireRole(...roles) {
  const allowedRoles = new Set(roles);

  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        message: "Sesi login tidak ditemukan. Silakan login ulang."
      });
    }

    if (!allowedRoles.has(req.user.role)) {
      return res.status(403).json({
        message: "Akses tidak diizinkan untuk role akun ini."
      });
    }

    return next();
  };
}

function isSameStudentKey(user, studentKey) {
  const normalizedKey = String(studentKey || "").trim().toLowerCase();
  const candidates = [
    user?.username,
    user?.email,
    user?.id
  ].map((value) => String(value || "").trim().toLowerCase()).filter(Boolean);

  return candidates.includes(normalizedKey);
}

function requireProgressReadAccess(req, res, next) {
  if (req.user?.role === "guru") return next();

  const studentKey = String(req.query?.studentKey || req.query?.student_key || "").trim();
  if (!studentKey || isSameStudentKey(req.user, studentKey)) return next();

  return res.status(403).json({
    message: "Siswa hanya boleh melihat progress miliknya sendiri."
  });
}

function requireProgressWriteAccess(req, res, next) {
  if (req.user?.role !== "siswa") {
    return res.status(403).json({
      message: "Progress hanya boleh disimpan oleh akun siswa."
    });
  }

  const studentKey = String(req.params?.studentKey || req.body?.studentKey || req.body?.student_key || "").trim();
  if (!isSameStudentKey(req.user, studentKey)) {
    return res.status(403).json({
      message: "Siswa hanya boleh menyimpan progress miliknya sendiri."
    });
  }

  return next();
}

module.exports = {
  requireAuth,
  requireProgressReadAccess,
  requireProgressWriteAccess,
  requireRole
};
