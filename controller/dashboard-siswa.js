// Sinkronisasi konten guru ke dashboard siswa.
(function() {
  if (!window.location.pathname.endsWith("dashboard-siswa.html")) return;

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
    { id: "materi-1", judul: "Dasar HTML Semantik", deskripsi: "Pengenalan struktur HTML semantik untuk layout yang rapi.", tanggal: "12 April 2026", sumber: "PDF Modul", link: "", dibuatPada: "2026-04-12T08:00:00" },
    { id: "materi-2", judul: "CSS Flexbox untuk Layout", deskripsi: "Belajar menyusun layout fleksibel dengan CSS Flexbox.", tanggal: "09 April 2026", sumber: "Google Drive", link: "https://drive.google.com", dibuatPada: "2026-04-09T08:00:00" },
    { id: "materi-3", judul: "JavaScript DOM Event", deskripsi: "Materi interaksi elemen HTML menggunakan event DOM.", tanggal: "15 April 2026", sumber: "Video + Modul", link: "", dibuatPada: "2026-04-15T08:00:00" },
    { id: "materi-4", judul: "Intro Debugging Browser", deskripsi: "Pengantar debugging menggunakan browser developer tools.", tanggal: "16 April 2026", sumber: "Slide Presentasi", link: "", dibuatPada: "2026-04-16T08:00:00" }
  ];

  const defaultTugasGuru = [
    { id: "tugas-1", judul: "Landing Page Responsive", deskripsi: "Buat landing page responsive menggunakan HTML dan CSS.", deadline: "20 April 2026, 23:59", deadlineTanggal: "2026-04-20", deadlineJam: "23:59", status: "Aktif", dibuatPada: "2026-04-18T09:00:00" },
    { id: "tugas-2", judul: "Validasi Form JavaScript", deskripsi: "Implementasikan validasi input pada form interaktif.", deadline: "22 April 2026, 20:00", deadlineTanggal: "2026-04-22", deadlineJam: "20:00", status: "Draft", dibuatPada: "2026-04-17T09:00:00" },
    { id: "tugas-3", judul: "Mini Project To-Do List", deskripsi: "Bangun to-do list sederhana dengan JavaScript.", deadline: "25 April 2026, 21:30", deadlineTanggal: "2026-04-25", deadlineJam: "21:30", status: "Terpublikasi", dibuatPada: "2026-04-16T09:00:00" },
    { id: "tugas-4", judul: "Ringkasan Konsep Fetch API", deskripsi: "Tuliskan ringkasan konsep penggunaan fetch API.", deadline: "28 April 2026, 19:00", deadlineTanggal: "2026-04-28", deadlineJam: "19:00", status: "Aktif", dibuatPada: "2026-04-15T09:00:00" }
  ];

  const defaultQuizGuru = [
    { id: "quiz-1", judul: "Quiz Dasar HTML", jumlahSoal: 10, status: "Aktif", questions: [{ question: "Apa fungsi tag <a>?", options: ["Link", "Gambar", "Judul", "Form"], answer: "A" }], dibuatPada: "2026-04-18T10:00:00" },
    { id: "quiz-2", judul: "Quiz CSS Layout", jumlahSoal: 12, status: "Revisi", questions: [{ question: "Property untuk mengaktifkan Flexbox?", options: ["display:flex", "position:flex", "layout:flex", "grid:flex"], answer: "A" }], dibuatPada: "2026-04-17T10:00:00" },
    { id: "quiz-3", judul: "Quiz JavaScript DOM", jumlahSoal: 8, status: "Draft", questions: [{ question: "Method memilih elemen berdasarkan id?", options: ["querySelector", "getElementById", "getElementsByTagName", "findElement"], answer: "B" }], dibuatPada: "2026-04-16T10:00:00" },
    { id: "quiz-4", judul: "Quiz Logika Percabangan", jumlahSoal: 15, status: "Aktif", questions: [{ question: "Percabangan dasar di JavaScript menggunakan?", options: ["loop", "array", "if else", "object"], answer: "C" }], dibuatPada: "2026-04-15T10:00:00" }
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

  function getUserProgressMap(key) {
    const allProgress = normalizeRecord(loadStoredItems(key, {}));
    return normalizeRecord(allProgress[getStudentKey()]);
  }

  function getPercent(done, total) {
    return total ? Math.round((done / total) * 100) : 0;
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

  function hasQuizCompletion(progress) {
    return Boolean(progress?.completedAt || Number.isFinite(Number(progress?.score)));
  }

  function getAveragePercent(values) {
    const numericValues = values.filter((value) => Number.isFinite(value));
    if (!numericValues.length) return 0;
    return Math.round(numericValues.reduce((total, value) => total + value, 0) / numericValues.length);
  }

  function escapeHtml(value) {
    return String(value || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function getActivityIcon(color) {
    const iconMap = {
      blue: "fa-book-open",
      violet: "fa-file-arrow-up",
      cyan: "fa-circle-question",
      sunset: "fa-bolt"
    };

    return iconMap[color] || "fa-check";
  }

  function getCourseVisual(item, index, progressOverride = null) {
    const title = String(item.title || "").toLowerCase();
    const progress = Number.isFinite(progressOverride) ? progressOverride : null;

    if (title.includes("html")) {
      return { theme: "html", icon: "fa-brands fa-html5", progress: progress ?? 75 };
    }
    if (title.includes("css") || title.includes("responsive") || title.includes("flexbox")) {
      return { theme: "css", icon: "fa-brands fa-css3-alt", progress: progress ?? 40 };
    }
    if (title.includes("java") || title.includes("dom")) {
      return { theme: "js", icon: "fa-brands fa-js", progress: progress ?? 20 };
    }
    if (title.includes("react")) {
      return { theme: "react", icon: "fa-brands fa-react", progress: progress ?? 10 };
    }
    if (title.includes("sql") || title.includes("database")) {
      return { theme: "sql", icon: "fa-solid fa-database", progress: progress ?? 0 };
    }

    const fallback = [
      { theme: "html", icon: "fa-solid fa-book-open", progress: progress ?? 65 },
      { theme: "css", icon: "fa-solid fa-file-lines", progress: progress ?? 45 },
      { theme: "js", icon: "fa-solid fa-circle-question", progress: progress ?? 25 }
    ];
    return fallback[index % fallback.length];
  }

  function formatDateTime(dateValue, includeTime = false) {
    if (!dateValue) return "-";
    const date = new Date(dateValue);
    if (Number.isNaN(date.getTime())) return dateValue;

    return new Intl.DateTimeFormat("id-ID", {
      day: "2-digit",
      month: "long",
      year: "numeric",
      ...(includeTime ? { hour: "2-digit", minute: "2-digit" } : {})
    }).format(date);
  }

  function getTaskDeadlineDate(task) {
    if (task.deadlineTanggal) {
      return new Date(`${task.deadlineTanggal}T${task.deadlineJam || "23:59"}`);
    }
    return new Date(8640000000000000);
  }

  function renderDashboard() {
    const materiItems = loadStoredItems(STORAGE_KEYS.materi, defaultMateriGuru);
    const tugasItems = loadStoredItems(STORAGE_KEYS.tugas, defaultTugasGuru);
    const quizItems = loadStoredItems(STORAGE_KEYS.quiz, defaultQuizGuru);
    const legacySubmissions = normalizeRecord(loadStoredItems(STORAGE_KEYS.submissions, {}));
    const taskSubmissionsByUser = normalizeRecord(loadStoredItems(STORAGE_KEYS.taskSubmissionsByUser, {}));
    const materialProgress = getUserProgressMap(STORAGE_KEYS.materiProgress);
    const taskSubmissions = normalizeRecord(taskSubmissionsByUser[getStudentKey()] || legacySubmissions);
    const quizResults = getUserProgressMap(STORAGE_KEYS.quizResults);
    const materialActivityItems = Object.values(materialProgress)
      .flatMap((progressItem) => {
        const activityLog = Array.isArray(progressItem?.activityLog) ? progressItem.activityLog : [];
        return activityLog.map((activity) => ({
          color: activity.type === "ai" ? "cyan" : "blue",
          title: `${activity.label || "Aktivitas materi"} "${progressItem.judul || "Materi"}"`,
          time: activity.recordedAt ? formatDateTime(activity.recordedAt, true) : activity.timestamp || "Baru saja",
          recordedAt: activity.recordedAt || ""
        }));
      })
      .sort((left, right) => new Date(right.recordedAt || 0) - new Date(left.recordedAt || 0));

    const activeTugas = tugasItems.filter(isPublishedItem);
    const activeQuiz = quizItems.filter(isPublishedItem);
    const nearestTask = [...(activeTugas.length ? activeTugas : tugasItems)].sort((a, b) => getTaskDeadlineDate(a) - getTaskDeadlineDate(b))[0];
    const latestMateri = materiItems[0] || null;
    const latestQuiz = (activeQuiz[0] || quizItems[0]) || null;
    const readMateriCount = materiItems.filter((item) => materialProgress[item.id]).length;
    const taskReadCount = activeTugas.filter((item) => hasTaskActivity(taskSubmissions[item.id])).length;
    const submittedCount = activeTugas.filter((item) => hasTaskSubmission(taskSubmissions[item.id])).length;
    const quizDoneCount = activeQuiz.filter((item) => hasQuizCompletion(quizResults[item.id])).length;
    const quizStartedCount = activeQuiz.filter((item) => quizResults[item.id]?.startedAt || quizResults[item.id]?.openedAt).length;
    const materiPercent = getPercent(readMateriCount, materiItems.length);
    const tugasPercent = getPercent(taskReadCount, activeTugas.length);
    const quizPercent = getPercent(quizDoneCount, activeQuiz.length);
    const overallProgress = getAveragePercent([
      materiItems.length ? materiPercent : null,
      activeTugas.length ? tugasPercent : null,
      activeQuiz.length ? quizPercent : null
    ]);

    const deadlineTitle = document.getElementById("dashboardDeadlineTitle");
    const deadlineCopy = document.getElementById("dashboardDeadlineCopy");
    const deadlineLink = document.getElementById("dashboardDeadlineLink");

    if (nearestTask && deadlineTitle && deadlineCopy && deadlineLink) {
      deadlineTitle.textContent = nearestTask.judul || "Tugas terbaru";
      deadlineCopy.textContent = `Kumpulkan sebelum ${nearestTask.deadline || "-"} agar progress kamu tetap aman.`;
      deadlineLink.href = "tugas.html";
      deadlineLink.textContent = "Buka Tugas";
    }

    const latihanEyebrow = document.getElementById("dashboardLatihanEyebrow");
    const latihanTitle = document.getElementById("dashboardLatihanTitle");
    const latihanCopy = document.getElementById("dashboardLatihanCopy");
    const latihanLink = document.getElementById("dashboardLatihanLink");

    if (latestQuiz && latihanEyebrow && latihanTitle && latihanCopy && latihanLink) {
      latihanEyebrow.textContent = "Latihan Terbaru";
      latihanTitle.textContent = latestQuiz.judul || "Quiz terbaru";
      latihanCopy.textContent = `${latestQuiz.jumlahSoal || latestQuiz.questions?.length || 1} soal siap dikerjakan. Mulai latihan terbaru dari guru untuk mengukur pemahamanmu.`;
      latihanLink.href = "quiz.html";
      latihanLink.textContent = "Mulai Quiz";
    } else if (latestMateri && latihanEyebrow && latihanTitle && latihanCopy && latihanLink) {
      latihanEyebrow.textContent = "Materi Terbaru";
      latihanTitle.textContent = latestMateri.judul || "Materi terbaru";
      latihanCopy.textContent = latestMateri.deskripsi || "Guru baru saja menambahkan materi baru untuk kamu pelajari.";
      latihanLink.href = "materi.html";
      latihanLink.textContent = "Buka Materi";
    }

    const activeQuizCount = activeQuiz.length || quizItems.length;
    const activeTugasCount = activeTugas.length || tugasItems.length;

    const dashboardStats = {
      dashboardMateriLabel: "Materi dibaca",
      dashboardMateriCount: `${readMateriCount} / ${materiItems.length}`,
      dashboardMateriMeta: materiItems.length
        ? `${materiPercent}% materi selesai. ${readMateriCount < materiItems.length ? "Buka materi untuk menaikkan progress." : "Semua materi sudah dipelajari."}`
        : "Belum ada materi terbaru",
      dashboardTugasLabel: "Tugas dibaca",
      dashboardTugasCount: `${taskReadCount} / ${activeTugasCount}`,
      dashboardTugasMeta: `${submittedCount} tugas sudah kamu kumpulkan`,
      dashboardQuizLabel: "Quiz aktif",
      dashboardQuizCount: `${quizDoneCount} / ${activeQuizCount}`,
      dashboardQuizMeta: latestQuiz ? `${quizDoneCount} selesai, ${quizStartedCount} pernah dibuka` : "Belum ada quiz terbaru"
    };

    Object.entries(dashboardStats).forEach(([id, value]) => {
      const el = document.getElementById(id);
      if (el) el.textContent = value;
    });

    const progressRing = document.querySelector(".progress-panel .progress-ring");
    if (progressRing) {
      progressRing.style.setProperty("--progress", String(overallProgress));
      const ringValue = progressRing.querySelector("strong");
      const ringLabel = progressRing.querySelector("span");
      if (ringValue) ringValue.textContent = `${overallProgress}%`;
      if (ringLabel) ringLabel.textContent = "Selesai";
    }

    const sidebarProgressFill = document.querySelector(".learning-sidebar .level-card .progress-fill");
    const sidebarProgressCopy = document.querySelector(".learning-sidebar .level-card > p");
    if (sidebarProgressFill) sidebarProgressFill.style.width = `${overallProgress}%`;
    if (sidebarProgressCopy) sidebarProgressCopy.textContent = `Progress belajar ${overallProgress}%`;

    const activityList = document.getElementById("dashboardActivityList");
    if (activityList) {
      const activities = [];

      materialActivityItems.slice(0, 2).forEach((item) => {
        activities.push(item);
      });

      if (latestMateri) {
        activities.push({
          color: "blue",
          title: `Materi baru tersedia "${latestMateri.judul}"`,
          time: latestMateri.tanggal || formatDateTime(latestMateri.dibuatPada)
        });
      }

      if (nearestTask) {
        activities.push({
          color: "violet",
          title: `Tugas baru dikirim "${nearestTask.judul}"`,
          time: nearestTask.deadline ? `Deadline ${nearestTask.deadline}` : "Segera kerjakan"
        });
      }

      if (latestQuiz) {
        activities.push({
          color: "cyan",
          title: `Latihan quiz tersedia "${latestQuiz.judul}"`,
          time: `${latestQuiz.jumlahSoal || latestQuiz.questions?.length || 1} soal siap dikerjakan`
        });
      }

      if (activities.length) {
        if (activityList.classList.contains("activity-timeline")) {
          activityList.innerHTML = activities.slice(0, 3).map((item) => `
            <article>
              <span class="activity-icon ${item.color === "cyan" ? "violet" : item.color}">
                <i class="fa-solid ${getActivityIcon(item.color)}"></i>
              </span>
              <div>
                <h3>${escapeHtml(item.title)}</h3>
                <p>${escapeHtml(item.time)}</p>
              </div>
            </article>
          `).join("");
        } else {
          activityList.innerHTML = activities.slice(0, 3).map((item) => `
            <div class="activity-item">
              <div class="activity-dot ${item.color}"></div>
              <div>
                <h3>${escapeHtml(item.title)}</h3>
                <p>${escapeHtml(item.time)}</p>
              </div>
            </div>
          `).join("");
        }
      }
    }

    const recommendList = document.getElementById("dashboardRecommendList");
    if (recommendList) {
      const recommendItems = [];

      if (latestMateri) {
        recommendItems.push({
          title: latestMateri.judul,
          description: latestMateri.deskripsi || "Materi terbaru dari guru siap kamu buka sekarang.",
          href: "materi.html",
          button: "Buka"
        });
      }

      if (nearestTask) {
        recommendItems.push({
          title: nearestTask.judul,
          description: `Segera selesaikan sebelum ${nearestTask.deadline || "deadline berakhir"}.`,
          href: "tugas.html",
          button: "Kerjakan"
        });
      }

      if (latestQuiz) {
        recommendItems.push({
          title: latestQuiz.judul,
          description: `${latestQuiz.jumlahSoal || latestQuiz.questions?.length || 1} soal latihan siap untuk kamu mulai.`,
          href: "quiz.html",
          button: "Mulai"
        });
      }

      if (recommendItems.length) {
        if (recommendList.classList.contains("course-strip")) {
          const courseItems = materiItems.slice(0, 5).map((item) => ({
            id: item.id,
            title: item.judul,
            href: "materi.html",
            button: materialProgress[item.id] ? "Buka Lagi" : "Baca",
            description: item.deskripsi || "Materi dari guru siap dipelajari.",
            progress: materialProgress[item.id] ? 100 : 0
          }));
          const fallbackCourses = [
            { title: "React Basics", href: "materi.html", button: "Buka", description: "Latihan dasar komponen interaktif.", progress: 0 },
            { title: "SQL Dasar", href: "materi.html", button: "Buka", description: "Pahami database dan query awal.", progress: 0 }
          ];

          while (courseItems.length < 5 && fallbackCourses.length) {
            courseItems.push(fallbackCourses.shift());
          }

          recommendList.innerHTML = courseItems.map((item, index) => {
            const visual = getCourseVisual(item, index, item.progress);
            return `
              <a href="${item.href}" class="course-card ${visual.theme}">
                <span><i class="${visual.icon}"></i></span>
                <h3>${escapeHtml(item.title)}</h3>
                <div><strong>${visual.progress}%</strong><small style="width: ${Math.max(visual.progress, 8)}%;"></small></div>
              </a>
            `;
          }).join("");
        } else {
          recommendList.innerHTML = recommendItems.slice(0, 3).map((item) => `
            <div class="recommend-item">
              <div>
                <h3>${escapeHtml(item.title)}</h3>
                <p>${escapeHtml(item.description)}</p>
              </div>
              <a href="${item.href}" class="btn btn-soft">${escapeHtml(item.button)}</a>
            </div>
          `).join("");
        }
      }
    }
  }

  async function refreshDashboardFromServer() {
    if (!window.CodeBuddyContentClient) return;

    try {
      await Promise.all([
        window.CodeBuddyContentClient.fetchAll(["materi", "tugas", "quiz"]),
        window.CodeBuddyProgressClient?.fetchAll?.(["materi", "tugas", "quiz"], { studentOnly: true }).catch(() => null)
      ]);
      renderDashboard();
    } catch {
      // Tetap gunakan data lokal ketika backend belum aktif.
    }
  }

  renderDashboard();
  refreshDashboardFromServer();

  window.addEventListener("storage", (event) => {
    if (Object.values(STORAGE_KEYS).includes(event.key)) {
      renderDashboard();
    }
  });

  window.addEventListener("codebuddy:content-sync", renderDashboard);
  window.addEventListener("codebuddy:student-progress", renderDashboard);
})();
