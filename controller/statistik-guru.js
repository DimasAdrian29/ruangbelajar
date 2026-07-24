// Statistik dashboard guru yang mengikuti isi web dan progress siswa.
(function() {
  if (!window.location.pathname.endsWith("dashboard-guru.html")) return;

  const STORAGE_KEYS = {
    materi: "codeai_guru_materi",
    tugas: "codeai_guru_tugas",
    quiz: "codeai_guru_quiz",
    users: "users",
    materiProgress: "materi_siswa_progress",
    tugasProgress: "tugas_siswa_submissions_by_user",
    quizProgress: "quiz_siswa_results"
  };

  const defaultMateriGuru = window.CodeBuddyDefaultMateriGuru || [
    { id: "materi-1", judul: "Dasar HTML Semantik", status: "Aktif" },
    { id: "materi-2", judul: "CSS Flexbox untuk Layout", status: "Aktif" },
    { id: "materi-3", judul: "JavaScript DOM Event", status: "Aktif" },
    { id: "materi-4", judul: "Intro Debugging Browser", status: "Aktif" }
  ];

  const defaultTugasGuru = [
    { id: "tugas-1", judul: "Landing Page Responsive", status: "Aktif" },
    { id: "tugas-2", judul: "Validasi Form JavaScript", status: "Draft" },
    { id: "tugas-3", judul: "Mini Project To-Do List", status: "Terpublikasi" },
    { id: "tugas-4", judul: "Ringkasan Konsep Fetch API", status: "Aktif" }
  ];

  const defaultQuizGuru = [
    { id: "quiz-1", judul: "Quiz Dasar HTML", jumlahSoal: 10, status: "Aktif" },
    { id: "quiz-2", judul: "Quiz CSS Layout", jumlahSoal: 12, status: "Revisi" },
    { id: "quiz-3", judul: "Quiz JavaScript DOM", jumlahSoal: 8, status: "Draft" },
    { id: "quiz-4", judul: "Quiz Logika Percabangan", jumlahSoal: 15, status: "Aktif" }
  ];

  const classGroups = {
    X: ["X.A", "X.B", "X.C"],
    XI: ["XI.A", "XI.B", "XI.C"],
    XII: ["XII.A", "XII.B", "XII.C"]
  };

  const classOrder = Object.fromEntries(Object.values(classGroups).flat().map((kelas, index) => [kelas, index]));
  const jurusanLabelMap = {
    RPL: "Rekayasa Perangkat Lunak",
    TKJ: "Teknik Komputer Jaringan",
    MM: "Multimedia",
    AKL: "Akuntansi",
    OTKP: "Otomatisasi Tata Kelola Perkantoran"
  };

  function readJson(key, fallback) {
    try {
      const parsed = JSON.parse(window.localStorage.getItem(key) || "null");
      return parsed === null ? fallback : parsed;
    } catch {
      return fallback;
    }
  }

  function writeDefaultItems(key, defaultItems) {
    try {
      window.localStorage.setItem(key, JSON.stringify(defaultItems));
    } catch {
      // LocalStorage bisa penuh atau ditolak browser; fallback tetap dipakai di memori.
    }
  }

  function loadStoredItems(key, defaultItems) {
    const parsed = readJson(key, null);
    if (!Array.isArray(parsed)) {
      writeDefaultItems(key, defaultItems);
      return [...defaultItems];
    }
    return parsed;
  }

  function loadRecord(key) {
    const parsed = readJson(key, {});
    return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed : {};
  }

  function getStoredUser() {
    return readJson("currentUser", null) || readJson("loggedInUser", null);
  }

  function normalizeClassLabel(value) {
    return String(value || "").trim().toUpperCase();
  }

  function expandClassLabel(value) {
    const normalizedValue = normalizeClassLabel(value);
    if (!normalizedValue) return [];
    return classGroups[normalizedValue] || [normalizedValue];
  }

  function getHandledClasses(user) {
    if (!user) return [];

    const rawClasses = Array.isArray(user.kelasHandled) && user.kelasHandled.length
      ? user.kelasHandled
      : String(user.kelas || "")
          .split(",")
          .map((item) => item.trim())
          .filter(Boolean);

    return [...new Set(rawClasses.flatMap(expandClassLabel))];
  }

  function classMatchesTeacher(studentClass, handledClasses) {
    const normalizedClass = normalizeClassLabel(studentClass);
    if (!handledClasses.length) return true;
    if (handledClasses.includes(normalizedClass)) return true;
    return expandClassLabel(normalizedClass).some((item) => handledClasses.includes(item));
  }

  function getStudentKey(user = {}) {
    return String(user.username || user.email || user.id || user.studentKey || "").trim().toLowerCase();
  }

  function isDemoUser(user) {
    return user?.isDemo === true || String(user?.email || "").endsWith("@codebuddy.demo");
  }

  function compareStudents(left, right) {
    const classGap = (classOrder[normalizeClassLabel(left.kelas)] ?? 999) - (classOrder[normalizeClassLabel(right.kelas)] ?? 999);
    if (classGap !== 0) return classGap;
    return String(left.name || left.username || "").localeCompare(String(right.name || right.username || ""), "id");
  }

  function studentMatchesTeacher(student, teacher, handledClasses) {
    if (!student || student.role !== "siswa") return false;
    if (teacher?.jurusan && student.jurusan && student.jurusan !== teacher.jurusan) return false;
    return classMatchesTeacher(student.kelas, handledClasses);
  }

  function readUsers() {
    const users = readJson(STORAGE_KEYS.users, []);
    return Array.isArray(users) ? users : [];
  }

  function collectStudentsFromProgress(progressMaps) {
    const studentsByKey = new Map();

    progressMaps.forEach((progressMap) => {
      Object.entries(progressMap).forEach(([studentKey, itemMap]) => {
        if (!itemMap || typeof itemMap !== "object" || Array.isArray(itemMap)) return;

        const firstProgress = Object.values(itemMap).find((item) => item && typeof item === "object");
        const key = String(studentKey || firstProgress?.siswaUsername || "").trim().toLowerCase();
        if (!key || studentsByKey.has(key)) return;

        studentsByKey.set(key, {
          role: "siswa",
          username: firstProgress?.siswaUsername || key,
          name: firstProgress?.siswaName || firstProgress?.studentName || key,
          jurusan: firstProgress?.siswaJurusan || firstProgress?.jurusan || "",
          kelas: firstProgress?.siswaKelas || firstProgress?.kelas || "",
          fromProgress: true
        });
      });
    });

    return [...studentsByKey.values()];
  }

  function getRelevantStudents(teacher, progressMaps) {
    const handledClasses = getHandledClasses(teacher);
    const progressStudents = collectStudentsFromProgress(progressMaps);
    const usersByKey = new Map();

    [...readUsers(), ...progressStudents].forEach((user) => {
      const key = getStudentKey(user);
      if (!key) return;
      usersByKey.set(key, {
        ...(usersByKey.get(key) || {}),
        ...user
      });
    });

    const matchingStudents = [...usersByKey.values()]
      .filter((user) => studentMatchesTeacher(user, teacher, handledClasses));

    const realStudents = matchingStudents.filter((user) => !isDemoUser(user));
    if (teacher && !isDemoUser(teacher)) {
      return realStudents.sort(compareStudents);
    }

    return (realStudents.length ? realStudents : matchingStudents).sort(compareStudents);
  }

  function isActiveItem(item) {
    const status = String(item?.status || "").trim().toLowerCase();
    return !["draft", "revisi", "arsip", "nonaktif"].includes(status);
  }

  function hasProgress(type, progress) {
    if (!progress || typeof progress !== "object") return false;
    if (type === "materi") return Boolean(progress.status || progress.viewedAt || progress.lastViewedAt || progress.lastActivityAt);
    if (type === "tugas") {
      return Boolean(
        progress.readAt ||
        progress.viewedAt ||
        progress.submittedAt ||
        progress.fileName ||
        progress.status === "Sudah dibaca" ||
        progress.status === "Sudah dikumpulkan"
      );
    }
    if (type === "quiz") return Number.isFinite(Number(progress.score)) || Boolean(progress.startedAt || progress.openedAt || progress.completedAt);
    return false;
  }

  function countCompletedProgress(type, items, progressMap, students) {
    if (!items.length || !students.length) return 0;

    return students.reduce((total, student) => {
      const studentKey = getStudentKey(student);
      const studentProgress = progressMap[studentKey] || {};
      const completedForStudent = items.filter((item) => hasProgress(type, studentProgress[item.id])).length;
      return total + completedForStudent;
    }, 0);
  }

  function clampPercent(value) {
    return Math.max(0, Math.min(100, Math.round(Number(value) || 0)));
  }

  function setText(id, value) {
    const element = document.getElementById(id);
    if (element) element.textContent = value;
  }

  function setHtml(id, value) {
    const element = document.getElementById(id);
    if (element) element.innerHTML = value;
  }

  function getClassProgressMessage(summary) {
    if (!summary.studentCount) {
      return "Belum ada siswa yang terhubung ke kelas guru ini.";
    }

    if (!summary.totalItems) {
      return "Tambahkan materi, tugas, atau quiz agar progress kelas bisa dihitung.";
    }

    if (!summary.completedTotal) {
      return "Belum ada progress siswa tercatat. Minta siswa membuka materi, mengumpulkan tugas, atau mengerjakan quiz.";
    }

    if (summary.percent >= 75) {
      return `Aktivitas kelas stabil. ${summary.completedTotal} dari ${summary.expectedTotal} progress siswa sudah tercatat.`;
    }

    if (summary.percent >= 40) {
      return `Sebagian siswa sudah aktif. ${summary.completedTotal} dari ${summary.expectedTotal} progress sudah masuk.`;
    }

    return `Progress mulai masuk. ${summary.completedTotal} dari ${summary.expectedTotal} aktivitas belajar sudah tercatat.`;
  }

  function getProgressStatus(percent, studentCount, totalItems) {
    if (!studentCount || !totalItems) return "Belum aktif";
    if (percent >= 75) return "Aktif";
    if (percent >= 40) return "Berjalan";
    if (percent > 0) return "Mulai";
    return "Belum aktif";
  }

  function renderTeacherOverview(students, teacher) {
    const overviewTitle = document.getElementById("teacherOverviewTitle");
    const studentTotal = document.getElementById("teacherStudentTotal");
    const studentMeta = document.getElementById("teacherStudentMeta");
    const classGrid = document.getElementById("teacherClassGrid");
    const studentPreviewList = document.getElementById("teacherStudentPreviewList");
    const classTotalChip = document.getElementById("teacherClassTotalChip");

    if (!classGrid || !studentPreviewList || !studentTotal || !studentMeta) return;

    const handledClasses = getHandledClasses(teacher);
    const allClasses = handledClasses.length
      ? handledClasses
      : [...new Set(students.map((siswa) => normalizeClassLabel(siswa.kelas)).filter(Boolean))];
    const sortedClasses = allClasses.sort((left, right) => {
      const classGap = (classOrder[left] ?? 999) - (classOrder[right] ?? 999);
      if (classGap !== 0) return classGap;
      return String(left).localeCompare(String(right), "id");
    });

    if (overviewTitle) {
      overviewTitle.textContent = `Sebaran siswa ${jurusanLabelMap[teacher?.jurusan] || teacher?.jurusan || "jurusan Anda"}`;
    }

    studentTotal.textContent = `${students.length} siswa`;
    studentMeta.textContent = sortedClasses.length
      ? `Tersebar di ${sortedClasses.length} subkelas yang terhubung ke akun guru.`
      : "Belum ada subkelas yang terhubung ke akun guru.";
    if (classTotalChip) classTotalChip.innerHTML = `<i class="fa-solid fa-layer-group"></i> ${sortedClasses.length} kelas`;

    if (!students.length) {
      classGrid.innerHTML = `
        <div class="teacher-empty-state">
          <i class="fa-solid fa-user-group"></i>
          <strong>Belum ada siswa di kelas ini</strong>
          <p>Data siswa akan muncul setelah siswa mendaftar dengan jurusan dan kelas yang sesuai.</p>
        </div>
      `;
      studentPreviewList.innerHTML = "";
      return;
    }

    classGrid.innerHTML = sortedClasses.map((kelas) => {
      const total = students.filter((siswa) => normalizeClassLabel(siswa.kelas) === kelas).length;
      const percentage = students.length ? Math.round((total / students.length) * 100) : 0;
      return `
        <article class="teacher-class-card">
          <div>
            <span>Kelas</span>
            <strong>${kelas}</strong>
          </div>
          <p>${total} siswa</p>
          <div class="teacher-class-track"><span style="width: ${percentage}%;"></span></div>
        </article>
      `;
    }).join("");

    studentPreviewList.innerHTML = students.slice(0, 5).map((siswa) => `
      <article class="teacher-student-item">
        <div class="teacher-student-avatar">${String(siswa.name || siswa.username || "-").trim().charAt(0).toUpperCase() || "-"}</div>
        <div>
          <strong>${siswa.name || siswa.username || "-"}</strong>
          <p>${siswa.username || "-"} | ${jurusanLabelMap[siswa.jurusan] || siswa.jurusan || "-"} | Kelas ${siswa.kelas || "-"}</p>
        </div>
        <span class="status-badge info">${siswa.kelas || "-"}</span>
      </article>
    `).join("");
  }

  function renderStats() {
    const teacher = getStoredUser();
    const materi = loadStoredItems(STORAGE_KEYS.materi, defaultMateriGuru);
    const tugas = loadStoredItems(STORAGE_KEYS.tugas, defaultTugasGuru);
    const quiz = loadStoredItems(STORAGE_KEYS.quiz, defaultQuizGuru);
    const materiProgress = loadRecord(STORAGE_KEYS.materiProgress);
    const tugasProgress = loadRecord(STORAGE_KEYS.tugasProgress);
    const quizProgress = loadRecord(STORAGE_KEYS.quizProgress);
    const students = getRelevantStudents(teacher, [materiProgress, tugasProgress, quizProgress]);

    const completedMateri = countCompletedProgress("materi", materi, materiProgress, students);
    const completedTugas = countCompletedProgress("tugas", tugas, tugasProgress, students);
    const completedQuiz = countCompletedProgress("quiz", quiz, quizProgress, students);
    const completedTotal = completedMateri + completedTugas + completedQuiz;
    const totalItems = materi.length + tugas.length + quiz.length;
    const expectedTotal = students.length * totalItems;
    const percent = clampPercent(expectedTotal ? (completedTotal / expectedTotal) * 100 : 0);
    const status = getProgressStatus(percent, students.length, totalItems);
    const activeTugas = tugas.filter(isActiveItem).length;
    const activeQuiz = quiz.filter(isActiveItem).length;

    setText("teacherTotalMateriStat", String(materi.length));
    setText("teacherTotalTugasStat", String(tugas.length));
    setText("teacherTotalQuizStat", String(quiz.length));
    setText("teacherTotalStudentStat", String(students.length));
    setText("teacherTotalMateriMeta", materi.length ? "Materi aktif di web" : "Belum ada materi");
    setText("teacherTotalTugasMeta", activeTugas ? `${activeTugas} tugas aktif` : "Belum ada tugas aktif");
    setText("teacherTotalQuizMeta", activeQuiz ? `${activeQuiz} quiz aktif` : "Belum ada quiz aktif");
    setText("teacherTotalStudentMetaStat", students.length ? "Siswa sesuai kelas guru" : "Belum ada siswa");
    setText("teacherSidebarClassTitle", `Monitoring ${teacher?.jurusan || "Kelas"}`);

    setText("teacherProgressMateriCount", String(materi.length));
    setText("teacherProgressTugasCount", String(tugas.length));
    setText("teacherProgressQuizCount", String(quiz.length));
    setText("teacherClassProgressPercent", `${percent}%`);
    setText("teacherClassProgressStatus", status);
    setText("teacherClassProgressMessage", getClassProgressMessage({
      studentCount: students.length,
      totalItems,
      completedTotal,
      expectedTotal,
      percent
    }));

    const progressRing = document.getElementById("teacherClassProgressRing");
    if (progressRing) progressRing.style.setProperty("--progress", String(percent));

    const sidebarFill = document.getElementById("teacherSidebarProgressFill");
    if (sidebarFill) sidebarFill.style.width = `${percent}%`;
    setText("teacherSidebarProgressText", `${percent}% aktivitas kelas terpantau`);

    renderTeacherOverview(students, teacher);
  }

  async function refreshStatsFromServer() {
    try {
      await Promise.all([
        window.CodeBuddyAuthClient?.fetchUsers?.().catch(() => null),
        window.CodeBuddyContentClient?.fetchAll?.(["materi", "tugas", "quiz"]).catch(() => null),
        window.CodeBuddyProgressClient?.fetchAll?.(["materi", "tugas", "quiz"]).catch(() => null)
      ]);
      renderStats();
    } catch {
      renderStats();
    }
  }

  renderStats();
  refreshStatsFromServer();

  document.addEventListener("DOMContentLoaded", renderStats);
  window.addEventListener("codebuddy:content-sync", renderStats);
  window.addEventListener("codebuddy:progress-sync", renderStats);
  window.addEventListener("storage", (event) => {
    if (!event.key || Object.values(STORAGE_KEYS).includes(event.key) || event.key === "currentUser" || event.key === "loggedInUser") {
      renderStats();
    }
  });
})();
