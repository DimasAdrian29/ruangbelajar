const { pool } = require("../config/database");

function toText(value, fallback = "") {
  const text = String(value ?? fallback ?? "").trim();
  return text || fallback || "";
}

function toNullableText(value) {
  const text = toText(value);
  return text || null;
}

function toPositiveInteger(value, fallback = 0) {
  const number = Number(value);
  return Number.isFinite(number) && number > 0 ? Math.round(number) : fallback;
}

function toIntegerOrNull(value) {
  const number = Number(value);
  return Number.isFinite(number) ? Math.round(number) : null;
}

function stringifyPayload(value) {
  return JSON.stringify(value && typeof value === "object" ? value : {});
}

function normalizeDate(value) {
  const text = toText(value);
  return /^\d{4}-\d{2}-\d{2}$/.test(text) ? text : null;
}

function normalizeAnswer(value) {
  return toText(value).slice(0, 10).toUpperCase() || null;
}

function getQuestionOptions(question) {
  const options = Array.isArray(question?.options) ? question.options : [];
  return [
    question?.pilihan_a ?? options[0] ?? null,
    question?.pilihan_b ?? options[1] ?? null,
    question?.pilihan_c ?? options[2] ?? null,
    question?.pilihan_d ?? options[3] ?? null
  ].map(toNullableText);
}

async function getUserIdByUsername(username) {
  const normalizedUsername = toText(username).toLowerCase();
  if (!normalizedUsername) return null;

  const [rows] = await pool.execute(
    "SELECT id FROM users WHERE username = ? LIMIT 1",
    [normalizedUsername]
  );

  return rows[0]?.id || null;
}

async function targetExists(tableName, idColumn, idValue) {
  const [rows] = await pool.query(
    `SELECT 1 FROM ?? WHERE ?? = ? LIMIT 1`,
    [tableName, idColumn, idValue]
  );

  return rows.length > 0;
}

function buildMateriContentRows(item) {
  const rows = [];
  const sections = Array.isArray(item.contentSections) ? item.contentSections : [];

  sections.forEach((section, index) => {
    const title = toNullableText(section?.title);
    const body = toNullableText(section?.body);
    const points = Array.isArray(section?.points)
      ? section.points.map(toText).filter(Boolean).join("\n")
      : "";
    const code = toNullableText(section?.code);

    rows.push({
      tipe: code ? "kode" : "teks",
      judul: title || `Bagian ${index + 1}`,
      isi: body || points || null,
      urutan: index + 1,
      fileUrl: null,
      kode: code,
      penjelasan: toNullableText(section?.exampleTitle || points)
    });
  });

  if (item.link) {
    rows.push({
      tipe: "link",
      judul: "Link Materi",
      isi: toNullableText(item.link),
      urutan: rows.length + 1,
      fileUrl: toNullableText(item.link),
      kode: null,
      penjelasan: toNullableText(item.sumber)
    });
  }

  if (item.fileData || item.fileName) {
    rows.push({
      tipe: "file",
      judul: toNullableText(item.fileName || item.sumber || "File Materi"),
      isi: toNullableText(item.fileTextContent || item.deskripsi),
      urutan: rows.length + 1,
      fileUrl: toNullableText(item.fileData),
      kode: null,
      penjelasan: toNullableText(item.fileType || item.sumber)
    });
  }

  if (!rows.length && (item.deskripsi || item.chatbotContext)) {
    rows.push({
      tipe: "teks",
      judul: "Ringkasan Materi",
      isi: toNullableText(item.chatbotContext || item.deskripsi),
      urutan: 1,
      fileUrl: null,
      kode: null,
      penjelasan: toNullableText(item.deskripsi)
    });
  }

  return rows;
}

async function syncMateri(item, createdBy) {
  const payload = stringifyPayload(item);
  const contentText = Array.isArray(item.contentSections) && item.contentSections.length
    ? JSON.stringify(item.contentSections)
    : toNullableText(item.chatbotContext || item.fileTextContent || item.deskripsi);

  await pool.execute(
    `INSERT INTO materi (
       id_materi, id_user, judul, deskripsi, kategori, tingkat, konten,
       sumber, link, file_name, file_type, file_size, payload
     )
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
     ON DUPLICATE KEY UPDATE
       id_user = COALESCE(VALUES(id_user), id_user),
       judul = VALUES(judul),
       deskripsi = VALUES(deskripsi),
       kategori = VALUES(kategori),
       tingkat = VALUES(tingkat),
       konten = VALUES(konten),
       sumber = VALUES(sumber),
       link = VALUES(link),
       file_name = VALUES(file_name),
       file_type = VALUES(file_type),
       file_size = VALUES(file_size),
       payload = VALUES(payload),
       tanggal_diperbarui = CURRENT_TIMESTAMP`,
    [
      item.id,
      createdBy,
      item.judul,
      toNullableText(item.deskripsi),
      toNullableText(item.kategori || item.kurikulumKey || item.category),
      toNullableText(item.tingkat || item.kelas || item.level),
      contentText,
      toNullableText(item.sumber),
      toNullableText(item.link),
      toNullableText(item.fileName),
      toNullableText(item.fileType),
      toPositiveInteger(item.fileSize),
      payload
    ]
  );

  await pool.execute("DELETE FROM konten_materi WHERE id_materi = ?", [item.id]);

  const contentRows = buildMateriContentRows(item);
  for (const row of contentRows) {
    await pool.execute(
      `INSERT INTO konten_materi (
         id_materi, tipe_konten, judul, isi, urutan, file_url, kode_contoh, penjelasan
       )
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        item.id,
        row.tipe,
        row.judul,
        row.isi,
        row.urutan,
        row.fileUrl,
        row.kode,
        row.penjelasan
      ]
    );
  }
}

async function syncTugas(item, createdBy) {
  await pool.execute(
    `INSERT INTO tugas (
       id_tugas, id_user, judul, deskripsi, deadline_text, deadline_tanggal,
       deadline_jam, status, attachment_file_name, attachment_file_type,
       attachment_file_size, attachment_file_data, payload
     )
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
     ON DUPLICATE KEY UPDATE
       id_user = COALESCE(VALUES(id_user), id_user),
       judul = VALUES(judul),
       deskripsi = VALUES(deskripsi),
       deadline_text = VALUES(deadline_text),
       deadline_tanggal = VALUES(deadline_tanggal),
       deadline_jam = VALUES(deadline_jam),
       status = VALUES(status),
       attachment_file_name = VALUES(attachment_file_name),
       attachment_file_type = VALUES(attachment_file_type),
       attachment_file_size = VALUES(attachment_file_size),
       attachment_file_data = VALUES(attachment_file_data),
       payload = VALUES(payload),
       updated_at = CURRENT_TIMESTAMP`,
    [
      item.id,
      createdBy,
      item.judul,
      toNullableText(item.deskripsi),
      toNullableText(item.deadline),
      normalizeDate(item.deadlineTanggal),
      toNullableText(item.deadlineJam),
      toNullableText(item.status),
      toNullableText(item.attachmentFileName),
      toNullableText(item.attachmentFileType),
      toPositiveInteger(item.attachmentFileSize),
      toNullableText(item.attachmentFileData),
      stringifyPayload(item)
    ]
  );
}

async function syncQuiz(item, createdBy) {
  const questions = Array.isArray(item.questions) ? item.questions : [];

  await pool.execute(
    `INSERT INTO quiz (id_quiz, id_user, judul, deskripsi, jumlah_soal, status, payload)
     VALUES (?, ?, ?, ?, ?, ?, ?)
     ON DUPLICATE KEY UPDATE
       id_user = COALESCE(VALUES(id_user), id_user),
       judul = VALUES(judul),
       deskripsi = VALUES(deskripsi),
       jumlah_soal = VALUES(jumlah_soal),
       status = VALUES(status),
       payload = VALUES(payload),
       updated_at = CURRENT_TIMESTAMP`,
    [
      item.id,
      createdBy,
      item.judul,
      toNullableText(item.deskripsi),
      toPositiveInteger(item.jumlahSoal || questions.length),
      toNullableText(item.status),
      stringifyPayload(item)
    ]
  );

  await pool.execute("DELETE FROM quiz_questions WHERE id_quiz = ?", [item.id]);

  for (let index = 0; index < questions.length; index += 1) {
    const question = questions[index] || {};
    const [optionA, optionB, optionC, optionD] = getQuestionOptions(question);

    await pool.execute(
      `INSERT INTO quiz_questions (
         id_quiz, tipe_soal, pertanyaan, pilihan_a, pilihan_b,
         pilihan_c, pilihan_d, jawaban_benar, pembahasan, urutan
       )
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        item.id,
        toText(question.tipe_soal || question.type || "pilihan_ganda"),
        toText(question.question || question.pertanyaan || `Soal ${index + 1}`),
        optionA,
        optionB,
        optionC,
        optionD,
        normalizeAnswer(question.answer || question.jawaban_benar),
        toNullableText(question.pembahasan),
        index + 1
      ]
    );
  }
}

async function syncNormalizedContent(type, item, createdBy) {
  if (!item?.id) return;
  if (type === "materi") return syncMateri(item, createdBy);
  if (type === "tugas") return syncTugas(item, createdBy);
  if (type === "quiz") return syncQuiz(item, createdBy);
}

async function deleteNormalizedContent(type, id) {
  const tableByType = {
    materi: ["materi", "id_materi"],
    tugas: ["tugas", "id_tugas"],
    quiz: ["quiz", "id_quiz"]
  };
  const target = tableByType[type];
  if (!target) return;

  await pool.query("DELETE FROM ?? WHERE ?? = ?", [target[0], target[1], id]);
}

async function syncMateriProgress(studentKey, itemId, userId, payload) {
  if (!(await targetExists("materi", "id_materi", itemId))) return;

  await pool.execute(
    `INSERT INTO student_materi_progress (
       id_user, id_materi, student_key, status, activity_count,
       viewed_at, last_viewed_at, last_activity_at, payload
     )
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
     ON DUPLICATE KEY UPDATE
       id_user = COALESCE(VALUES(id_user), id_user),
       status = VALUES(status),
       activity_count = VALUES(activity_count),
       viewed_at = VALUES(viewed_at),
       last_viewed_at = VALUES(last_viewed_at),
       last_activity_at = VALUES(last_activity_at),
       payload = VALUES(payload),
       updated_at = CURRENT_TIMESTAMP`,
    [
      userId,
      itemId,
      studentKey,
      toNullableText(payload.status),
      toPositiveInteger(payload.activityCount),
      toNullableText(payload.viewedAt || payload.readAt),
      toNullableText(payload.lastViewedAt),
      toNullableText(payload.lastActivityAt),
      stringifyPayload(payload)
    ]
  );
}

async function syncTugasSubmission(studentKey, itemId, userId, payload) {
  if (!(await targetExists("tugas", "id_tugas", itemId))) return;

  await pool.execute(
    `INSERT INTO tugas_submissions (
       id_user, id_tugas, student_key, status, comment, file_name,
       file_type, file_size, file_data, read_at, submitted_at,
       last_activity_at, nilai, catatan_guru, payload
     )
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
     ON DUPLICATE KEY UPDATE
       id_user = COALESCE(VALUES(id_user), id_user),
       status = VALUES(status),
       comment = VALUES(comment),
       file_name = VALUES(file_name),
       file_type = VALUES(file_type),
       file_size = VALUES(file_size),
       file_data = VALUES(file_data),
       read_at = VALUES(read_at),
       submitted_at = VALUES(submitted_at),
       last_activity_at = VALUES(last_activity_at),
       nilai = VALUES(nilai),
       catatan_guru = VALUES(catatan_guru),
       payload = VALUES(payload),
       updated_at = CURRENT_TIMESTAMP`,
    [
      userId,
      itemId,
      studentKey,
      toNullableText(payload.status),
      toNullableText(payload.comment),
      toNullableText(payload.fileName),
      toNullableText(payload.fileType),
      toPositiveInteger(payload.fileSize),
      toNullableText(payload.fileData),
      toNullableText(payload.readAt || payload.viewedAt),
      toNullableText(payload.submittedAt),
      toNullableText(payload.lastActivityAt),
      toIntegerOrNull(payload.nilai ?? payload.score),
      toNullableText(payload.catatanGuru || payload.catatan_guru),
      stringifyPayload(payload)
    ]
  );
}

async function syncQuizResult(studentKey, itemId, userId, payload) {
  if (!(await targetExists("quiz", "id_quiz", itemId))) return;

  await pool.execute(
    `INSERT INTO quiz_results (
       id_user, id_quiz, student_key, skor, correct_count, total_soal,
       attempts, status, started_at, opened_at, completed_at, payload
     )
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
     ON DUPLICATE KEY UPDATE
       id_user = COALESCE(VALUES(id_user), id_user),
       skor = VALUES(skor),
       correct_count = VALUES(correct_count),
       total_soal = VALUES(total_soal),
       attempts = VALUES(attempts),
       status = VALUES(status),
       started_at = VALUES(started_at),
       opened_at = VALUES(opened_at),
       completed_at = VALUES(completed_at),
       payload = VALUES(payload),
       updated_at = CURRENT_TIMESTAMP`,
    [
      userId,
      itemId,
      studentKey,
      toIntegerOrNull(payload.score ?? payload.skor),
      toPositiveInteger(payload.correct || payload.correctCount),
      toPositiveInteger(payload.total || payload.totalSoal),
      toPositiveInteger(payload.attempts),
      toNullableText(payload.status),
      toNullableText(payload.startedAt),
      toNullableText(payload.openedAt || payload.lastOpenedAt),
      toNullableText(payload.completedAt),
      stringifyPayload(payload)
    ]
  );
}

async function syncNormalizedProgress(type, studentKey, itemId, payload) {
  const username = payload.siswaUsername || payload.studentUsername || studentKey;
  const userId = await getUserIdByUsername(username);

  if (type === "materi") {
    return syncMateriProgress(studentKey, itemId, userId, payload);
  }

  if (type === "tugas") {
    return syncTugasSubmission(studentKey, itemId, userId, payload);
  }

  if (type === "quiz") {
    return syncQuizResult(studentKey, itemId, userId, payload);
  }
}

module.exports = {
  deleteNormalizedContent,
  syncNormalizedContent,
  syncNormalizedProgress
};
