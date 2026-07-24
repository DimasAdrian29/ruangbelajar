CREATE TABLE IF NOT EXISTS roles (
  id_role TINYINT UNSIGNED NOT NULL AUTO_INCREMENT,
  nama_role VARCHAR(30) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id_role),
  UNIQUE KEY uq_roles_nama_role (nama_role)
);

INSERT INTO roles (id_role, nama_role)
VALUES
  (1, 'siswa'),
  (2, 'guru')
ON DUPLICATE KEY UPDATE
  nama_role = VALUES(nama_role),
  updated_at = CURRENT_TIMESTAMP;

CREATE TABLE IF NOT EXISTS users (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  role_id TINYINT UNSIGNED NULL,
  name VARCHAR(120) NOT NULL,
  username VARCHAR(60) NOT NULL,
  email VARCHAR(190) NULL,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('siswa', 'guru') NOT NULL,
  jurusan VARCHAR(20) NOT NULL,
  kelas VARCHAR(50) NOT NULL,
  kelas_handled TEXT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_users_username (username),
  UNIQUE KEY uq_users_email (email),
  KEY idx_users_role_id (role_id),
  CONSTRAINT fk_users_role
    FOREIGN KEY (role_id) REFERENCES roles(id_role)
    ON DELETE SET NULL
    ON UPDATE CASCADE
);

CREATE TABLE IF NOT EXISTS content_items (
  item_type ENUM('materi', 'tugas', 'quiz') NOT NULL,
  item_id VARCHAR(80) NOT NULL,
  title VARCHAR(190) NOT NULL,
  status VARCHAR(60) NULL,
  payload LONGTEXT NOT NULL,
  created_by INT UNSIGNED NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (item_type, item_id),
  KEY idx_content_items_type_updated (item_type, updated_at),
  KEY idx_content_items_created_by (created_by),
  CONSTRAINT fk_content_items_created_by
    FOREIGN KEY (created_by) REFERENCES users(id)
    ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS materi (
  id_materi VARCHAR(80) NOT NULL,
  id_user INT UNSIGNED NULL,
  judul VARCHAR(190) NOT NULL,
  deskripsi TEXT NULL,
  kategori VARCHAR(80) NULL,
  tingkat VARCHAR(50) NULL,
  konten LONGTEXT NULL,
  sumber VARCHAR(190) NULL,
  link TEXT NULL,
  file_name VARCHAR(255) NULL,
  file_type VARCHAR(120) NULL,
  file_size BIGINT UNSIGNED NOT NULL DEFAULT 0,
  payload LONGTEXT NOT NULL,
  tanggal_dibuat TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  tanggal_diperbarui TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id_materi),
  KEY idx_materi_user (id_user),
  CONSTRAINT fk_materi_user
    FOREIGN KEY (id_user) REFERENCES users(id)
    ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS konten_materi (
  id_konten INT UNSIGNED NOT NULL AUTO_INCREMENT,
  id_materi VARCHAR(80) NOT NULL,
  tipe_konten ENUM('teks', 'file', 'link', 'kode', 'gambar', 'video') NOT NULL DEFAULT 'teks',
  judul VARCHAR(190) NULL,
  isi LONGTEXT NULL,
  urutan INT UNSIGNED NOT NULL DEFAULT 1,
  file_url LONGTEXT NULL,
  kode_contoh LONGTEXT NULL,
  penjelasan TEXT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id_konten),
  KEY idx_konten_materi_materi (id_materi),
  CONSTRAINT fk_konten_materi_materi
    FOREIGN KEY (id_materi) REFERENCES materi(id_materi)
    ON DELETE CASCADE
    ON UPDATE CASCADE
);

CREATE TABLE IF NOT EXISTS tugas (
  id_tugas VARCHAR(80) NOT NULL,
  id_user INT UNSIGNED NULL,
  judul VARCHAR(190) NOT NULL,
  deskripsi TEXT NULL,
  deadline_text VARCHAR(120) NULL,
  deadline_tanggal DATE NULL,
  deadline_jam VARCHAR(10) NULL,
  status VARCHAR(60) NULL,
  attachment_file_name VARCHAR(255) NULL,
  attachment_file_type VARCHAR(120) NULL,
  attachment_file_size BIGINT UNSIGNED NOT NULL DEFAULT 0,
  attachment_file_data LONGTEXT NULL,
  payload LONGTEXT NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id_tugas),
  KEY idx_tugas_user (id_user),
  CONSTRAINT fk_tugas_user
    FOREIGN KEY (id_user) REFERENCES users(id)
    ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS quiz (
  id_quiz VARCHAR(80) NOT NULL,
  id_user INT UNSIGNED NULL,
  judul VARCHAR(190) NOT NULL,
  deskripsi TEXT NULL,
  jumlah_soal INT UNSIGNED NOT NULL DEFAULT 0,
  status VARCHAR(60) NULL,
  payload LONGTEXT NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id_quiz),
  KEY idx_quiz_user (id_user),
  CONSTRAINT fk_quiz_user
    FOREIGN KEY (id_user) REFERENCES users(id)
    ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS quiz_questions (
  id_soal INT UNSIGNED NOT NULL AUTO_INCREMENT,
  id_quiz VARCHAR(80) NOT NULL,
  tipe_soal VARCHAR(40) NOT NULL DEFAULT 'pilihan_ganda',
  pertanyaan TEXT NOT NULL,
  pilihan_a TEXT NULL,
  pilihan_b TEXT NULL,
  pilihan_c TEXT NULL,
  pilihan_d TEXT NULL,
  jawaban_benar VARCHAR(10) NULL,
  pembahasan TEXT NULL,
  urutan INT UNSIGNED NOT NULL DEFAULT 1,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id_soal),
  KEY idx_quiz_questions_quiz (id_quiz),
  CONSTRAINT fk_quiz_questions_quiz
    FOREIGN KEY (id_quiz) REFERENCES quiz(id_quiz)
    ON DELETE CASCADE
    ON UPDATE CASCADE
);

CREATE TABLE IF NOT EXISTS student_progress (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  progress_type ENUM('materi', 'tugas', 'quiz') NOT NULL,
  student_key VARCHAR(190) NOT NULL,
  item_id VARCHAR(80) NOT NULL,
  student_username VARCHAR(60) NULL,
  student_name VARCHAR(120) NULL,
  payload LONGTEXT NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_student_progress (progress_type, student_key, item_id),
  KEY idx_student_progress_type_item (progress_type, item_id),
  KEY idx_student_progress_student (student_key),
  KEY idx_student_progress_student_username (student_username),
  CONSTRAINT fk_student_progress_student_username
    FOREIGN KEY (student_username) REFERENCES users(username)
    ON DELETE SET NULL
    ON UPDATE CASCADE,
  CONSTRAINT fk_student_progress_content_item
    FOREIGN KEY (progress_type, item_id) REFERENCES content_items(item_type, item_id)
    ON DELETE CASCADE
    ON UPDATE CASCADE
);

CREATE TABLE IF NOT EXISTS student_materi_progress (
  id_progress INT UNSIGNED NOT NULL AUTO_INCREMENT,
  id_user INT UNSIGNED NULL,
  id_materi VARCHAR(80) NOT NULL,
  student_key VARCHAR(190) NOT NULL,
  status VARCHAR(60) NULL,
  activity_count INT UNSIGNED NOT NULL DEFAULT 0,
  viewed_at VARCHAR(80) NULL,
  last_viewed_at VARCHAR(80) NULL,
  last_activity_at VARCHAR(80) NULL,
  payload LONGTEXT NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id_progress),
  UNIQUE KEY uq_student_materi_progress (student_key, id_materi),
  KEY idx_student_materi_progress_user (id_user),
  KEY idx_student_materi_progress_materi (id_materi),
  CONSTRAINT fk_student_materi_progress_user
    FOREIGN KEY (id_user) REFERENCES users(id)
    ON DELETE SET NULL,
  CONSTRAINT fk_student_materi_progress_materi
    FOREIGN KEY (id_materi) REFERENCES materi(id_materi)
    ON DELETE CASCADE
    ON UPDATE CASCADE
);

CREATE TABLE IF NOT EXISTS tugas_submissions (
  id_submission INT UNSIGNED NOT NULL AUTO_INCREMENT,
  id_user INT UNSIGNED NULL,
  id_tugas VARCHAR(80) NOT NULL,
  student_key VARCHAR(190) NOT NULL,
  status VARCHAR(60) NULL,
  comment TEXT NULL,
  file_name VARCHAR(255) NULL,
  file_type VARCHAR(120) NULL,
  file_size BIGINT UNSIGNED NOT NULL DEFAULT 0,
  file_data LONGTEXT NULL,
  read_at VARCHAR(80) NULL,
  submitted_at VARCHAR(80) NULL,
  last_activity_at VARCHAR(80) NULL,
  nilai INT NULL,
  catatan_guru TEXT NULL,
  payload LONGTEXT NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id_submission),
  UNIQUE KEY uq_tugas_submissions (student_key, id_tugas),
  KEY idx_tugas_submissions_user (id_user),
  KEY idx_tugas_submissions_tugas (id_tugas),
  CONSTRAINT fk_tugas_submissions_user
    FOREIGN KEY (id_user) REFERENCES users(id)
    ON DELETE SET NULL,
  CONSTRAINT fk_tugas_submissions_tugas
    FOREIGN KEY (id_tugas) REFERENCES tugas(id_tugas)
    ON DELETE CASCADE
    ON UPDATE CASCADE
);

CREATE TABLE IF NOT EXISTS quiz_results (
  id_result INT UNSIGNED NOT NULL AUTO_INCREMENT,
  id_user INT UNSIGNED NULL,
  id_quiz VARCHAR(80) NOT NULL,
  student_key VARCHAR(190) NOT NULL,
  skor INT NULL,
  correct_count INT UNSIGNED NOT NULL DEFAULT 0,
  total_soal INT UNSIGNED NOT NULL DEFAULT 0,
  attempts INT UNSIGNED NOT NULL DEFAULT 0,
  status VARCHAR(60) NULL,
  started_at VARCHAR(80) NULL,
  opened_at VARCHAR(80) NULL,
  completed_at VARCHAR(80) NULL,
  payload LONGTEXT NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id_result),
  UNIQUE KEY uq_quiz_results (student_key, id_quiz),
  KEY idx_quiz_results_user (id_user),
  KEY idx_quiz_results_quiz (id_quiz),
  CONSTRAINT fk_quiz_results_user
    FOREIGN KEY (id_user) REFERENCES users(id)
    ON DELETE SET NULL,
  CONSTRAINT fk_quiz_results_quiz
    FOREIGN KEY (id_quiz) REFERENCES quiz(id_quiz)
    ON DELETE CASCADE
    ON UPDATE CASCADE
);

CREATE TABLE IF NOT EXISTS chat_history (
  id_chat INT UNSIGNED NOT NULL AUTO_INCREMENT,
  id_user INT UNSIGNED NULL,
  id_materi VARCHAR(80) NULL,
  session_type VARCHAR(40) NOT NULL DEFAULT 'chatbot',
  pesan_user TEXT NOT NULL,
  pesan_bot TEXT NULL,
  sumber_referensi TEXT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id_chat),
  KEY idx_chat_history_user (id_user),
  KEY idx_chat_history_materi (id_materi),
  CONSTRAINT fk_chat_history_user
    FOREIGN KEY (id_user) REFERENCES users(id)
    ON DELETE SET NULL,
  CONSTRAINT fk_chat_history_materi
    FOREIGN KEY (id_materi) REFERENCES materi(id_materi)
    ON DELETE SET NULL
    ON UPDATE CASCADE
);
