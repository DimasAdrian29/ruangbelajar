// Ringkasan dinamis untuk halaman materi, tugas, dan quiz guru/siswa.
(function() {
  const page = window.location.pathname.split("/").pop();
  const supportedPages = new Set([
    "materi.html",
    "materi-guru.html",
    "tugas.html",
    "tugas-guru.html",
    "quiz.html",
    "quiz-guru.html"
  ]);

  if (!supportedPages.has(page)) return;

  const STORAGE_KEYS = {
    materi: "codeai_guru_materi",
    tugas: "codeai_guru_tugas",
    quiz: "codeai_guru_quiz",
    submissions: "tugas_siswa_submissions",
    taskSubmissionsByUser: "tugas_siswa_submissions_by_user",
    materiProgress: "materi_siswa_progress",
    quizResults: "quiz_siswa_results"
  };

  const defaultMateriGuru = window.CodeBuddyDefaultMateriGuru || [
    { id: "materi-1", judul: "Dasar HTML Semantik", deskripsi: "Pengenalan struktur HTML semantik untuk layout yang rapi.", tanggal: "12 April 2026", sumber: "PDF Modul", link: "" },
    { id: "materi-2", judul: "CSS Flexbox untuk Layout", deskripsi: "Belajar menyusun layout fleksibel dengan CSS Flexbox.", tanggal: "09 April 2026", sumber: "Google Drive", link: "https://drive.google.com" },
    { id: "materi-3", judul: "JavaScript DOM Event", deskripsi: "Materi interaksi elemen HTML menggunakan event DOM.", tanggal: "15 April 2026", sumber: "Video + Modul", link: "" },
    { id: "materi-4", judul: "Intro Debugging Browser", deskripsi: "Pengantar debugging menggunakan browser developer tools.", tanggal: "16 April 2026", sumber: "Slide Presentasi", link: "" }
  ];

  const defaultTugasGuru = [
    { id: "tugas-1", judul: "Landing Page Responsive", deskripsi: "Buat landing page responsive menggunakan HTML dan CSS.", deadline: "20 April 2026, 23:59", deadlineTanggal: "2026-04-20", deadlineJam: "23:59", status: "Aktif", submissions: [] },
    { id: "tugas-2", judul: "Validasi Form JavaScript", deskripsi: "Implementasikan validasi input pada form interaktif.", deadline: "22 April 2026, 20:00", deadlineTanggal: "2026-04-22", deadlineJam: "20:00", status: "Draft", submissions: [] },
    { id: "tugas-3", judul: "Mini Project To-Do List", deskripsi: "Bangun to-do list sederhana dengan JavaScript.", deadline: "25 April 2026, 21:30", deadlineTanggal: "2026-04-25", deadlineJam: "21:30", status: "Terpublikasi", submissions: [] },
    { id: "tugas-4", judul: "Ringkasan Konsep Fetch API", deskripsi: "Tuliskan ringkasan konsep penggunaan fetch API.", deadline: "28 April 2026, 19:00", deadlineTanggal: "2026-04-28", deadlineJam: "19:00", status: "Aktif", submissions: [] }
  ];

  const defaultQuizGuru = [
    { id: "quiz-1", judul: "Quiz Dasar HTML", jumlahSoal: 10, status: "Aktif", questions: [{ question: "Apa fungsi tag <a>?" }] },
    { id: "quiz-2", judul: "Quiz CSS Layout", jumlahSoal: 12, status: "Revisi", questions: [{ question: "Property untuk mengaktifkan Flexbox?" }] },
    { id: "quiz-3", judul: "Quiz JavaScript DOM", jumlahSoal: 8, status: "Draft", questions: [{ question: "Method memilih elemen berdasarkan id?" }] },
    { id: "quiz-4", judul: "Quiz Logika Percabangan", jumlahSoal: 15, status: "Aktif", questions: [{ question: "Percabangan dasar di JavaScript menggunakan?" }] }
  ];

  function loadStoredItems(key, defaultItems) {
    try {
      const stored = window.localStorage.getItem(key);
      if (!stored) {
        window.localStorage.setItem(key, JSON.stringify(defaultItems));
        return Array.isArray(defaultItems) ? [...defaultItems] : { ...defaultItems };
      }
      return JSON.parse(stored);
    } catch {
      return Array.isArray(defaultItems) ? [...defaultItems] : { ...defaultItems };
    }
  }

  function normalizeRecord(value) {
    return value && typeof value === "object" && !Array.isArray(value) ? value : {};
  }

  function readCurrentUser() {
    try {
      return JSON.parse(localStorage.getItem("currentUser") || localStorage.getItem("loggedInUser") || "null");
    } catch {
      return null;
    }
  }

  function getStudentKey() {
    const user = readCurrentUser();
    return String(user?.username || user?.email || user?.id || "siswa-lokal").trim().toLowerCase();
  }

  function getStatCards() {
    return Array.from(document.querySelectorAll(".stats-grid .stat-card"));
  }

  function setCard(card, { label, value, meta }) {
    if (!card) return;
    const labelEl = card.querySelector("p");
    const valueEl = card.querySelector("h3");
    const metaEl = card.querySelector("span");
    if (labelEl) labelEl.textContent = label;
    if (valueEl) valueEl.textContent = value;
    if (metaEl) metaEl.textContent = meta;
  }

  function shortDate(dateValue) {
    if (!dateValue) return "-";
    const date = new Date(dateValue);
    if (Number.isNaN(date.getTime())) return dateValue;
    return new Intl.DateTimeFormat("id-ID", {
      day: "2-digit",
      month: "short"
    }).format(date);
  }

  function getDeadlineDate(item) {
    if (item.deadlineTanggal) {
      return new Date(`${item.deadlineTanggal}T${item.deadlineJam || "23:59"}`);
    }
    return new Date(8640000000000000);
  }

  function isPublishedItem(item) {
    const status = String(item?.status || "").trim().toLowerCase();
    return !["draft", "revisi", "arsip", "nonaktif"].includes(status);
  }

  function hasTaskActivity(progress) {
    return Boolean(progress?.readAt || progress?.viewedAt || progress?.submittedAt || progress?.status === "Sudah dibaca" || progress?.status === "Sudah dikumpulkan");
  }

  function hasTaskSubmission(progress) {
    return Boolean(progress?.submittedAt || progress?.fileName);
  }

  function hasQuizStarted(progress) {
    return Boolean(progress?.startedAt || progress?.openedAt || progress?.completedAt);
  }

  function hasQuizCompleted(progress) {
    return Boolean(progress?.completedAt || Number.isFinite(Number(progress?.score)));
  }

  function inferTopic(text) {
    const value = String(text || "").toLowerCase();
    if (value.includes("mysql")) return "MySQL";
    if (value.includes("database") || value.includes("basis data")) return "Database";
    if (value.includes("python")) return "Python";
    if (value.includes("php")) return "PHP";
    if (value.includes("java") && !value.includes("javascript")) return "Java";
    if (value.includes("pseudocode")) return "Pseudocode";
    if (value.includes("flowchart")) return "Flowchart";
    if (value.includes("algoritma") || value.includes("algorithm")) return "Algoritma";
    if (value.includes("dom")) return "DOM";
    if (value.includes("html")) return "HTML";
    if (value.includes("css") || value.includes("flexbox") || value.includes("grid") || value.includes("responsive")) return "CSS";
    if (value.includes("javascript") || value.includes("js")) return "JavaScript";
    if (value.includes("fetch") || value.includes("api")) return "API";
    if (value.includes("debug")) return "Debugging";
    if (value.includes("form")) return "Form";
    if (value.includes("logika") || value.includes("percabangan")) return "Logika";
    if (value.includes("quiz")) return "Quiz";

    const words = String(text || "").trim().split(/\s+/).filter(Boolean);
    return words.slice(0, 2).join(" ") || "-";
  }

  function getMostCommonTopic(items, accessor) {
    const counter = new Map();
    items.forEach((item) => {
      const topic = inferTopic(accessor(item));
      counter.set(topic, (counter.get(topic) || 0) + 1);
    });

    let winner = "-";
    let highest = 0;
    counter.forEach((count, topic) => {
      if (count > highest) {
        highest = count;
        winner = topic;
      }
    });
    return winner;
  }

  function getSourceCategory(item) {
    const source = String(item.sumber || "").toLowerCase();
    const link = String(item.link || "").toLowerCase();
    const combined = `${source} ${link}`;

    if (combined.includes("youtube") || combined.includes("youtu")) return "Video";
    if (combined.includes("drive")) return "Drive";
    if (combined.includes(".pdf") || combined.includes("pdf")) return "PDF";
    if (combined.includes(".ppt") || combined.includes("slide") || combined.includes("presentasi")) return "Slide";
    if (combined.includes(".doc") || combined.includes("dokumen")) return "Dokumen";
    if (combined.includes(".zip") || combined.includes(".rar") || combined.includes("arsip")) return "Arsip";
    if (combined.includes("modul")) return "Modul";
    if (link) return "Link";
    return item.sumber || "Materi";
  }

  function summarizeSources(items) {
    const categories = [...new Set(items.map(getSourceCategory))];
    return {
      count: categories.length,
      meta: categories.length ? categories.slice(0, 4).join(", ") : "Belum ada sumber belajar"
    };
  }

  function buildMateriStats(isGuru) {
    const items = loadStoredItems(STORAGE_KEYS.materi, defaultMateriGuru);
    const latest = items[0];
    const sources = summarizeSources(items);
    const topik = items.length ? getMostCommonTopic(items, (item) => item.judul) : "-";

    if (isGuru) {
      return [
        {
          label: "Total materi",
          value: String(items.length),
          meta: items.length ? `${items.length} materi siap dilihat siswa` : "Belum ada materi"
        },
        {
          label: "Sumber belajar",
          value: String(sources.count),
          meta: sources.meta
        },
        {
          label: "Topik aktif",
          value: topik,
          meta: latest ? `Terbaru: ${latest.judul}` : "Belum ada topik aktif"
        }
      ];
    }

    const progressByUser = normalizeRecord(loadStoredItems(STORAGE_KEYS.materiProgress, {}));
    const studentProgress = normalizeRecord(progressByUser[getStudentKey()]);
    const readCount = items.filter((item) => studentProgress[item.id]).length;
    const progressPercent = items.length ? Math.round((readCount / items.length) * 100) : 0;
    const nextMaterial = items.find((item) => !studentProgress[item.id]);

    return [
      {
        label: "Materi aktif",
        value: String(items.length),
        meta: items.length ? "Materi dari guru siap dipelajari" : "Belum ada materi tersedia"
      },
      {
        label: "Sudah dipelajari",
        value: String(readCount),
        meta: items.length ? `${readCount} dari ${items.length} materi sudah dibaca` : "Belum ada materi untuk dicatat"
      },
      {
        label: "Progress materi",
        value: `${progressPercent}%`,
        meta: progressPercent >= 100
          ? "Semua materi sudah dipelajari"
          : nextMaterial
            ? `Lanjutkan: ${nextMaterial.judul}`
            : "Buka materi untuk menaikkan progress"
      }
    ];
  }

  function buildTugasStats(isGuru) {
    const items = loadStoredItems(STORAGE_KEYS.tugas, defaultTugasGuru);
    const studentSubmissions = loadStoredItems(STORAGE_KEYS.submissions, {});
    const submissionsByUser = normalizeRecord(loadStoredItems(STORAGE_KEYS.taskSubmissionsByUser, {}));
    const currentStudentSubmissions = normalizeRecord(submissionsByUser[getStudentKey()] || studentSubmissions);
    const active = items.filter(isPublishedItem);
    const drafts = items.filter((item) => !isPublishedItem(item));
    const nearest = [...(active.length ? active : items)].sort((a, b) => getDeadlineDate(a) - getDeadlineDate(b))[0];
    const upcomingCount = active.filter((item) => {
      const diff = getDeadlineDate(item).getTime() - Date.now();
      return diff >= 0 && diff <= 7 * 24 * 60 * 60 * 1000;
    }).length;

    const totalGuruSubmissions = items.reduce((sum, item) => sum + (item.submissions?.length || 0), 0);
    const totalAllStudentSubmissions = Object.values(submissionsByUser).reduce((sum, taskMap) => {
      return sum + Object.keys(normalizeRecord(taskMap)).length;
    }, Object.keys(studentSubmissions || {}).length);
    const taskReadCount = active.filter((item) => hasTaskActivity(currentStudentSubmissions[item.id])).length;
    const totalCurrentStudentSubmissions = active.filter((item) => hasTaskSubmission(currentStudentSubmissions[item.id])).length;

    if (isGuru) {
      return [
        {
          label: "Tugas aktif",
          value: String(active.length),
          meta: drafts.length ? `${drafts.length} draft masih tersimpan` : "Semua tugas sudah dibagikan"
        },
        {
          label: "Deadline dekat",
          value: String(upcomingCount),
          meta: nearest ? `Terdekat: ${nearest.judul}` : "Tidak ada deadline terdekat"
        },
        {
          label: "Pengumpulan masuk",
          value: String(totalGuruSubmissions + totalAllStudentSubmissions),
          meta: active.length ? `Dari ${active.length} tugas yang aktif` : "Belum ada pengumpulan"
        }
      ];
    }

    return [
      {
        label: "Tugas aktif",
        value: String(active.length),
        meta: active.length ? `${active.length} tugas siap dikerjakan` : "Belum ada tugas aktif"
      },
      {
        label: "Deadline terdekat",
        value: nearest ? shortDate(getDeadlineDate(nearest)) : "-",
        meta: nearest ? nearest.judul : "Belum ada deadline"
      },
      {
        label: "Tugas dibaca",
        value: String(taskReadCount),
        meta: totalCurrentStudentSubmissions
          ? `${totalCurrentStudentSubmissions} tugas sudah dikumpulkan`
          : "Buka detail tugas untuk mencatat progres baca"
      }
    ];
  }

  function buildQuizStats(isGuru) {
    const items = loadStoredItems(STORAGE_KEYS.quiz, defaultQuizGuru);
    const active = items.filter(isPublishedItem);
    const drafts = items.filter((item) => !isPublishedItem(item));
    const visible = active.length ? active : items;
    const totalQuestions = visible.reduce((sum, item) => sum + Number(item.jumlahSoal || item.questions?.length || 0), 0);
    const latest = visible[0];
    const topic = visible.length ? getMostCommonTopic(visible, (item) => `${item.judul} ${item.questions?.[0]?.question || ""}`) : "-";
    const quizResultsByUser = normalizeRecord(loadStoredItems(STORAGE_KEYS.quizResults, {}));
    const currentQuizResults = normalizeRecord(quizResultsByUser[getStudentKey()]);
    const startedCount = active.filter((item) => hasQuizStarted(currentQuizResults[item.id])).length;
    const completedCount = active.filter((item) => hasQuizCompleted(currentQuizResults[item.id])).length;

    if (isGuru) {
      return [
        {
          label: "Quiz aktif",
          value: String(active.length),
          meta: drafts.length ? `${drafts.length} draft masih disimpan` : "Siap dibagikan ke siswa"
        },
        {
          label: "Bank soal",
          value: String(totalQuestions),
          meta: visible.length ? `Dari ${visible.length} quiz yang tersedia` : "Belum ada bank soal"
        },
        {
          label: "Fokus evaluasi",
          value: topic,
          meta: latest ? `Terbaru: ${latest.judul}` : "Belum ada fokus evaluasi"
        }
      ];
    }

    return [
      {
        label: "Quiz tersedia",
        value: String(active.length),
        meta: active.length ? `${active.length} latihan siap dikerjakan` : "Belum ada quiz aktif"
      },
      {
        label: "Total soal",
        value: String(totalQuestions),
        meta: visible.length ? `Dari ${visible.length} quiz yang tersedia` : "Belum ada soal latihan"
      },
      {
        label: "Status quiz",
        value: `${completedCount}/${active.length}`,
        meta: startedCount
          ? `${startedCount} quiz pernah dibuka`
          : (latest ? `Mulai dari "${latest.judul}"` : "Belum ada rekomendasi latihan")
      }
    ];
  }

  function buildStatsForPage() {
    switch (page) {
      case "materi.html":
        return buildMateriStats(false);
      case "materi-guru.html":
        return buildMateriStats(true);
      case "tugas.html":
        return buildTugasStats(false);
      case "tugas-guru.html":
        return buildTugasStats(true);
      case "quiz.html":
        return buildQuizStats(false);
      case "quiz-guru.html":
        return buildQuizStats(true);
      default:
        return [];
    }
  }

  function refresh() {
    const cards = getStatCards();
    if (cards.length < 3) return;

    const stats = buildStatsForPage();
    stats.forEach((item, index) => setCard(cards[index], item));
  }

  window.ContentPageStats = { refresh };
  refresh();

  if (page === "tugas.html" || page === "tugas-guru.html") {
    window.CodeBuddyProgressClient?.fetchProgress?.("tugas", { studentOnly: page === "tugas.html" })
      .then(refresh)
      .catch(() => {
        // Tetap gunakan data lokal ketika backend progress belum aktif.
      });
  }

  window.addEventListener("storage", (event) => {
    if (Object.values(STORAGE_KEYS).includes(event.key)) {
      refresh();
    }
  });
  window.addEventListener("codebuddy:progress-sync", refresh);
})();
