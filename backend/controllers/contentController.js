const { pool } = require("../config/database");
const {
  deleteNormalizedContent,
  syncNormalizedContent
} = require("../utils/normalized-sync");

const VALID_TYPES = new Set(["materi", "tugas", "quiz"]);

function getContentType(req) {
  const type = String(req.params?.type || "").trim().toLowerCase();
  return VALID_TYPES.has(type) ? type : "";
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
      judul: row.title || "Konten"
    };
  }
}

function normalizeContentItem(type, rawItem, fallbackId) {
  const item = rawItem && typeof rawItem === "object" ? rawItem : {};
  const id = String(item.id || fallbackId || `${type}-${Date.now()}`).trim();
  const judul = String(item.judul || item.title || "Konten baru").trim();
  const status = item.status ? String(item.status).trim() : null;

  return {
    ...item,
    id,
    judul,
    status: status || item.status || undefined
  };
}

function getRequestItem(req) {
  return req.body?.item && typeof req.body.item === "object" ? req.body.item : req.body;
}

function mergeTaskAttachmentPayload(item, existingPayload) {
  if (
    !item ||
    !existingPayload ||
    item.attachmentFileData ||
    !item.attachmentFileName ||
    !existingPayload.attachmentFileData
  ) {
    return item;
  }

  return {
    ...item,
    attachmentFileData: existingPayload.attachmentFileData,
    attachmentFileType: item.attachmentFileType || existingPayload.attachmentFileType || "",
    attachmentFileSize: Number(item.attachmentFileSize) || Number(existingPayload.attachmentFileSize) || 0
  };
}

async function preserveExistingPayloadFields(type, item) {
  if (type !== "tugas" || !item?.id) return item;

  const [rows] = await pool.execute(
    "SELECT payload FROM content_items WHERE item_type = ? AND item_id = ? LIMIT 1",
    [type, item.id]
  );

  if (!rows.length) return item;

  try {
    return mergeTaskAttachmentPayload(item, JSON.parse(rows[0].payload || "{}"));
  } catch {
    return item;
  }
}

async function listContent(req, res, next) {
  try {
    const type = getContentType(req);
    if (!type) {
      return res.status(400).json({ message: "Tipe konten tidak valid." });
    }

    const [rows] = await pool.execute(
      `SELECT item_id, title, status, payload, created_at, updated_at
       FROM content_items
       WHERE item_type = ?
       ORDER BY updated_at DESC, created_at DESC`,
      [type]
    );

    return res.json({
      items: rows.map(parsePayload)
    });
  } catch (error) {
    return next(error);
  }
}

async function upsertContent(req, res, next) {
  try {
    const type = getContentType(req);
    if (!type) {
      return res.status(400).json({ message: "Tipe konten tidak valid." });
    }

    let item = normalizeContentItem(type, getRequestItem(req), req.params?.id);
    if (!item.id || !item.judul) {
      return res.status(400).json({ message: "ID dan judul konten wajib diisi." });
    }

    item = await preserveExistingPayloadFields(type, item);

    const createdBy = Number(req.user?.id || req.body?.createdBy || req.body?.created_by || 0) || null;
    const payload = JSON.stringify(item);

    await pool.execute(
      `INSERT INTO content_items (item_type, item_id, title, status, payload, created_by)
       VALUES (?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE
         title = VALUES(title),
         status = VALUES(status),
         payload = VALUES(payload),
         created_by = COALESCE(VALUES(created_by), created_by),
         updated_at = CURRENT_TIMESTAMP`,
      [type, item.id, item.judul, item.status || null, payload, createdBy]
    );
    await syncNormalizedContent(type, item, createdBy);

    return res.json({
      message: "Konten berhasil disimpan.",
      item
    });
  } catch (error) {
    return next(error);
  }
}

async function deleteContent(req, res, next) {
  try {
    const type = getContentType(req);
    const id = String(req.params?.id || "").trim();

    if (!type || !id) {
      return res.status(400).json({ message: "Tipe dan ID konten wajib diisi." });
    }

    await deleteNormalizedContent(type, id);
    await pool.execute(
      "DELETE FROM content_items WHERE item_type = ? AND item_id = ?",
      [type, id]
    );

    return res.json({
      message: "Konten berhasil dihapus."
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  listContent,
  upsertContent,
  deleteContent
};
