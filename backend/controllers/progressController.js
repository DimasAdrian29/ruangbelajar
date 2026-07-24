const { pool } = require("../config/database");
const { syncNormalizedProgress } = require("../utils/normalized-sync");

const VALID_TYPES = new Set(["materi", "tugas", "quiz"]);

function getProgressType(req) {
  const type = String(req.params?.type || "").trim().toLowerCase();
  return VALID_TYPES.has(type) ? type : "";
}

function normalizeKey(value) {
  return String(value || "").trim().toLowerCase();
}

function normalizeItemId(value) {
  return String(value || "").trim();
}

function normalizePayload(req, type, itemId, studentKey) {
  const source = req.body?.progress && typeof req.body.progress === "object"
    ? req.body.progress
    : req.body?.payload && typeof req.body.payload === "object"
      ? req.body.payload
      : req.body && typeof req.body === "object"
        ? req.body
        : {};
  const student = req.body?.student && typeof req.body.student === "object" ? req.body.student : {};
  const authUser = req.user || {};

  return {
    ...source,
    ...(type === "materi" ? { materiId: source.materiId || itemId } : {}),
    ...(type === "tugas" ? { tugasId: source.tugasId || itemId } : {}),
    ...(type === "quiz" ? { quizId: source.quizId || itemId } : {}),
    siswaUsername: authUser.username || source.siswaUsername || student.username || studentKey,
    siswaName: authUser.name || source.siswaName || student.name || student.username || studentKey,
    siswaJurusan: authUser.jurusan || source.siswaJurusan || student.jurusan || "",
    siswaKelas: authUser.kelas || source.siswaKelas || student.kelas || ""
  };
}

function parsePayload(row) {
  try {
    const parsed = JSON.parse(row.payload || "{}");
    return {
      ...parsed,
      id: parsed.id || row.item_id
    };
  } catch {
    return {
      id: row.item_id,
      siswaUsername: row.student_username || row.student_key,
      siswaName: row.student_name || row.student_key
    };
  }
}

function rowsToProgressMap(rows) {
  return rows.reduce((accumulator, row) => {
    const studentKey = row.student_key;
    if (!accumulator[studentKey]) {
      accumulator[studentKey] = {};
    }
    accumulator[studentKey][row.item_id] = parsePayload(row);
    return accumulator;
  }, {});
}

async function listProgress(req, res, next) {
  try {
    const type = getProgressType(req);
    if (!type) {
      return res.status(400).json({ message: "Tipe progress tidak valid." });
    }

    const studentKey = normalizeKey(
      req.user?.role === "siswa"
        ? (req.query?.studentKey || req.query?.student_key || req.user?.username || req.user?.id || "")
        : (req.query?.studentKey || req.query?.student_key || "")
    );
    const params = [type];
    let studentFilter = "";

    if (studentKey) {
      studentFilter = " AND student_key = ?";
      params.push(studentKey);
    }

    const [rows] = await pool.execute(
      `SELECT progress_type, student_key, item_id, student_username, student_name, payload, created_at, updated_at
       FROM student_progress
       WHERE progress_type = ?${studentFilter}
       ORDER BY updated_at DESC, created_at DESC`,
      params
    );

    return res.json({
      progress: rowsToProgressMap(rows)
    });
  } catch (error) {
    return next(error);
  }
}

async function upsertProgress(req, res, next) {
  try {
    const type = getProgressType(req);
    const studentKey = normalizeKey(
      req.user?.role === "siswa"
        ? (req.params?.studentKey || req.body?.studentKey || req.body?.student_key || req.user?.username || req.user?.id || "")
        : (req.params?.studentKey || req.body?.studentKey || req.body?.student_key || "")
    );
    const itemId = normalizeItemId(req.params?.itemId || req.body?.itemId || req.body?.item_id || "");

    if (!type || !studentKey || !itemId) {
      return res.status(400).json({ message: "Tipe, siswa, dan item progress wajib diisi." });
    }

    const payload = normalizePayload(req, type, itemId, studentKey);
    const studentUsername = String(payload.siswaUsername || studentKey).trim();
    const studentName = String(payload.siswaName || studentUsername).trim();

    await pool.execute(
      `INSERT INTO student_progress (progress_type, student_key, item_id, student_username, student_name, payload)
       VALUES (?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE
         student_username = VALUES(student_username),
         student_name = VALUES(student_name),
         payload = VALUES(payload),
         updated_at = CURRENT_TIMESTAMP`,
      [type, studentKey, itemId, studentUsername, studentName, JSON.stringify(payload)]
    );
    await syncNormalizedProgress(type, studentKey, itemId, payload);

    return res.json({
      message: "Progress berhasil disimpan.",
      progress: payload
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  listProgress,
  upsertProgress
};
