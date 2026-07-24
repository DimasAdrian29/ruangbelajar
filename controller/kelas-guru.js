(function() {
  if (!window.location.pathname.endsWith("kelas-guru.html")) return;

  const jurusanMap = {
    RPL: "Rekayasa Perangkat Lunak",
    TKJ: "Teknik Komputer Jaringan",
    MM: "Multimedia",
    AKL: "Akuntansi",
    OTKP: "Otomatisasi Tata Kelola Perkantoran"
  };

  const classGroups = {
    X: ["X.A", "X.B", "X.C"],
    XI: ["XI.A", "XI.B", "XI.C"],
    XII: ["XII.A", "XII.B", "XII.C"]
  };
  const classOrder = Object.values(classGroups).flat();
  const classOrderMap = classOrder.reduce((accumulator, value, index) => {
    accumulator[value] = index;
    return accumulator;
  }, {});
  const STORAGE_KEYS = {
    materi: "codeai_guru_materi",
    tugas: "codeai_guru_tugas",
    quiz: "codeai_guru_quiz",
    materiProgress: "materi_siswa_progress",
    taskSubmissions: "tugas_siswa_submissions_by_user",
    legacyTaskSubmissions: "tugas_siswa_submissions",
    quizResults: "quiz_siswa_results"
  };
  const defaultMateriGuru = window.CodeBuddyDefaultMateriGuru || [
    { id: "materi-1", judul: "Dasar HTML Semantik" },
    { id: "materi-2", judul: "CSS Flexbox untuk Layout" },
    { id: "materi-3", judul: "JavaScript DOM Event" },
    { id: "materi-4", judul: "Intro Debugging Browser" }
  ];
  const defaultTugasGuru = [
    { id: "tugas-1", judul: "Landing Page Responsive", status: "Aktif" },
    { id: "tugas-2", judul: "Validasi Form JavaScript", status: "Draft" },
    { id: "tugas-3", judul: "Mini Project To-Do List", status: "Terpublikasi" },
    { id: "tugas-4", judul: "Ringkasan Konsep Fetch API", status: "Aktif" }
  ];
  const defaultQuizGuru = [
    { id: "quiz-1", judul: "Quiz Dasar HTML", status: "Aktif" },
    { id: "quiz-2", judul: "Quiz CSS Layout", status: "Revisi" },
    { id: "quiz-3", judul: "Quiz JavaScript DOM", status: "Draft" },
    { id: "quiz-4", judul: "Quiz Logika Percabangan", status: "Aktif" }
  ];

  const progressSummary = document.getElementById("kelasProgressSummary");
  const progressClassList = document.getElementById("kelasProgressClassList");
  const progressUpdated = document.getElementById("kelasProgressUpdated");
  const averageProgressValue = document.getElementById("kelasAverageProgress");
  const averageProgressMeta = document.getElementById("kelasAverageProgressMeta");
  const kelasFilterGroup = document.getElementById("kelasFilterGroup");
  const kelasSearch = document.getElementById("kelasSearch");

  if (!progressSummary || !progressClassList) return;

  const state = {
    activeClass: "semua",
    keyword: ""
  };

  function escapeHtml(value) {
    return String(value ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function loadJson(key, fallback) {
    try {
      const stored = JSON.parse(localStorage.getItem(key) || "null");
      return stored ?? fallback;
    } catch {
      return fallback;
    }
  }

  function loadStoredItems(key, defaultItems) {
    const stored = loadJson(key, null);
    return Array.isArray(stored) ? stored : [...defaultItems];
  }

  function normalizeRecord(value) {
    return value && typeof value === "object" && !Array.isArray(value) ? value : {};
  }

  function getStudentKey(student) {
    return String(student?.username || student?.email || student?.id || "")
      .trim()
      .toLowerCase();
  }

  function clampPercent(value) {
    const numberValue = Number(value) || 0;
    return Math.max(0, Math.min(100, Math.round(numberValue)));
  }

  function getCompletionPercent(done, total) {
    return total > 0 ? clampPercent((done / total) * 100) : 0;
  }

  function isPublishedItem(item) {
    const status = String(item?.status || "").trim().toLowerCase();
    return !["draft", "revisi", "arsip", "nonaktif"].includes(status);
  }

  function getContentSnapshot() {
    const materi = loadStoredItems(STORAGE_KEYS.materi, defaultMateriGuru);
    const tugas = loadStoredItems(STORAGE_KEYS.tugas, defaultTugasGuru).filter(isPublishedItem);
    const quiz = loadStoredItems(STORAGE_KEYS.quiz, defaultQuizGuru).filter(isPublishedItem);

    return { materi, tugas, quiz };
  }

  function getProgressStores() {
    return {
      materi: normalizeRecord(loadJson(STORAGE_KEYS.materiProgress, {})),
      tugas: normalizeRecord(loadJson(STORAGE_KEYS.taskSubmissions, {})),
      tugasLegacy: normalizeRecord(loadJson(STORAGE_KEYS.legacyTaskSubmissions, {})),
      quiz: normalizeRecord(loadJson(STORAGE_KEYS.quizResults, {}))
    };
  }

  function hasMaterialActivity(entry) {
    if (!entry || typeof entry !== "object") return false;
    if (Number(entry.activityCount) > 0) return true;
    return Boolean(entry.viewedAt || entry.lastViewedAt || entry.lastActivityAt || entry.status === "Selesai");
  }

  function hasTaskSubmission(entry) {
    if (!entry || typeof entry !== "object") return false;
    return Boolean(
      entry.readAt ||
      entry.viewedAt ||
      entry.submittedAt ||
      entry.fileName ||
      entry.status === "Sudah dibaca" ||
      entry.status === "Sudah dikumpulkan"
    );
  }

  function hasQuizActivity(entry) {
    if (!entry || typeof entry !== "object") return false;
    if (Number(entry.attempts) > 0) return true;
    return Boolean(entry.startedAt || entry.openedAt || entry.completedAt || Number.isFinite(Number(entry.score)));
  }

  function getProgressStatus(overall, hasContent, hasStarted) {
    if (!hasContent) return { label: "Belum ada konten", className: "info" };
    if (!hasStarted) return { label: "Belum mulai", className: "info" };
    if (overall >= 85) return { label: "Sangat baik", className: "success" };
    if (overall >= 65) return { label: "Stabil", className: "info" };
    if (overall >= 40) return { label: "Perlu bimbingan", className: "warning" };
    return { label: "Baru mulai", className: "warning" };
  }

  function buildStudentProgress(student, content, stores) {
    const studentKey = getStudentKey(student);
    const materialProgress = normalizeRecord(stores.materi[studentKey]);
    const taskSubmissions = normalizeRecord(stores.tugas[studentKey]);
    const quizResults = normalizeRecord(stores.quiz[studentKey]);

    const materiDone = content.materi.filter((item) => hasMaterialActivity(materialProgress[item.id])).length;
    const tugasDone = content.tugas.filter((item) => hasTaskSubmission(taskSubmissions[item.id])).length;
    const quizDone = content.quiz.filter((item) => hasQuizActivity(quizResults[item.id])).length;
    const quizScores = content.quiz
      .map((item) => Number(quizResults[item.id]?.score))
      .filter((score) => Number.isFinite(score));

    const materiPercent = getCompletionPercent(materiDone, content.materi.length);
    const tugasPercent = getCompletionPercent(tugasDone, content.tugas.length);
    const quizPercent = getCompletionPercent(quizDone, content.quiz.length);
    const enabledPercents = [
      content.materi.length ? materiPercent : null,
      content.tugas.length ? tugasPercent : null,
      content.quiz.length ? quizPercent : null
    ].filter((value) => value !== null);
    const overall = enabledPercents.length
      ? clampPercent(enabledPercents.reduce((total, value) => total + value, 0) / enabledPercents.length)
      : 0;
    const averageQuizScore = quizScores.length
      ? clampPercent(quizScores.reduce((total, value) => total + value, 0) / quizScores.length)
      : null;
    const hasContent = Boolean(content.materi.length || content.tugas.length || content.quiz.length);
    const hasStarted = Boolean(materiDone || tugasDone || quizDone);
    const status = getProgressStatus(overall, hasContent, hasStarted);

    return {
      student,
      hasStarted,
      overall,
      status,
      materiDone,
      materiTotal: content.materi.length,
      materiPercent,
      tugasDone,
      tugasTotal: content.tugas.length,
      tugasPercent,
      quizDone,
      quizTotal: content.quiz.length,
      quizPercent,
      averageQuizScore
    };
  }

  function average(values) {
    const numericValues = values.filter((value) => Number.isFinite(value));
    if (!numericValues.length) return 0;
    return clampPercent(numericValues.reduce((total, value) => total + value, 0) / numericValues.length);
  }

  function getFilteredStudents(students) {
    const keyword = state.keyword.trim().toLowerCase();

    return students.filter((item) => {
      const itemClass = getStudentClassLabel(item);
      const classMatch = state.activeClass === "semua" || classLabelsOverlap(itemClass, state.activeClass);
      const searchTarget = `${item.name || ""} ${item.username || ""} ${item.kelas || ""} ${item.jurusan || ""}`.toLowerCase();
      const keywordMatch = !keyword || searchTarget.includes(keyword);
      return classMatch && keywordMatch;
    });
  }

  function renderProgressCell(done, total, percent) {
    if (!total) {
      return `
        <div class="kelas-progress-score">
          <strong>-</strong>
          <div class="kelas-progress-bar" aria-hidden="true"><span style="--value: 0%;"></span></div>
          <p>Belum ada konten</p>
        </div>
      `;
    }

    return `
      <div class="kelas-progress-score">
        <strong>${done}/${total}</strong>
        <div class="kelas-progress-bar" aria-hidden="true"><span style="--value: ${percent}%;"></span></div>
        <p>${percent}% selesai</p>
      </div>
    `;
  }

  function renderProgressStudentRow(progressItem) {
    const {
      student,
      overall,
      status,
      materiDone,
      materiTotal,
      materiPercent,
      tugasDone,
      tugasTotal,
      tugasPercent,
      quizDone,
      quizTotal,
      quizPercent,
      averageQuizScore
    } = progressItem;
    const initial = String(student.name || student.username || "-").trim().charAt(0).toUpperCase() || "-";

    return `
      <tr>
        <td>
          <div class="kelas-progress-student">
            <span class="kelas-progress-avatar">${escapeHtml(initial)}</span>
            <div>
              <strong>${escapeHtml(student.name || "-")}</strong>
              <p>${escapeHtml(student.username || "-")}</p>
            </div>
          </div>
        </td>
        <td>${renderProgressCell(materiDone, materiTotal, materiPercent)}</td>
        <td>${renderProgressCell(tugasDone, tugasTotal, tugasPercent)}</td>
        <td>
          ${renderProgressCell(quizDone, quizTotal, quizPercent)}
          <p class="kelas-progress-quiz-score">Skor: ${averageQuizScore === null ? "-" : `${averageQuizScore}%`}</p>
        </td>
        <td>
          <div class="kelas-progress-total">
            <strong>${overall}%</strong>
            <div class="kelas-progress-bar" aria-hidden="true"><span style="--value: ${overall}%;"></span></div>
          </div>
        </td>
        <td><span class="status-badge ${status.className}">${status.label}</span></td>
      </tr>
    `;
  }

  function sortProgressRows(rows) {
    return [...rows].sort((left, right) => {
      const leftName = String(left.student.name || left.student.username || "").trim();
      const rightName = String(right.student.name || right.student.username || "").trim();
      const nameOrder = leftName.localeCompare(rightName, "id", {
        sensitivity: "base",
        numeric: true
      });

      if (nameOrder !== 0) return nameOrder;
      return String(left.student.username || "").localeCompare(String(right.student.username || ""), "id", {
        sensitivity: "base",
        numeric: true
      });
    });
  }

  function readCurrentUser() {
    try {
      return JSON.parse(localStorage.getItem("currentUser") || localStorage.getItem("loggedInUser") || "null");
    } catch {
      return null;
    }
  }

  function readUsers() {
    try {
      const storedUsers = JSON.parse(localStorage.getItem("users") || "[]");
      return Array.isArray(storedUsers) ? storedUsers : [];
    } catch {
      return [];
    }
  }

  function getJurusanLabel(kode) {
    return jurusanMap[kode] || kode || "Jurusan";
  }

  function normalizeClassLabel(value) {
    return String(value || "").trim().toUpperCase();
  }

  function getStudentClassLabel(student) {
    return normalizeClassLabel(student?.kelas) || "TANPA KELAS";
  }

  function expandClassLabel(value) {
    const normalizedValue = normalizeClassLabel(value);
    if (!normalizedValue) return [];
    return classGroups[normalizedValue] || [normalizedValue];
  }

  function classLabelsOverlap(leftClass, rightClass) {
    const normalizedLeft = normalizeClassLabel(leftClass);
    const normalizedRight = normalizeClassLabel(rightClass);
    if (!normalizedLeft || !normalizedRight) return false;
    if (normalizedLeft === normalizedRight) return true;

    const expandedLeft = expandClassLabel(normalizedLeft);
    const expandedRight = expandClassLabel(normalizedRight);
    return expandedLeft.some((item) => expandedRight.includes(item));
  }

  function getGroupClassesForStudents(students, classes = []) {
    const studentClasses = students.map(getStudentClassLabel).filter(Boolean);
    const sourceClasses = classes.length ? classes : classOrder;

    return sortClasses([...new Set([...sourceClasses, ...studentClasses])]);
  }

  function classMatchesTeacher(studentClass, teacherClasses) {
    const normalizedClass = normalizeClassLabel(studentClass);
    if (!teacherClasses.length) return true;
    if (teacherClasses.includes(normalizedClass)) return true;
    return expandClassLabel(normalizedClass).some((item) => teacherClasses.includes(item));
  }

  function parseTeacherClasses(user) {
    if (Array.isArray(user?.kelasHandled) && user.kelasHandled.length) {
      return [...new Set(user.kelasHandled.flatMap(expandClassLabel))];
    }

    if (typeof user?.kelas === "string" && user.kelas.trim()) {
      return [...new Set(
        user.kelas
          .split(",")
          .flatMap(expandClassLabel)
      )];
    }

    return [];
  }

  function sortClasses(classes) {
    return [...classes].sort((left, right) => {
      const leftRank = Object.prototype.hasOwnProperty.call(classOrderMap, left) ? classOrderMap[left] : 999;
      const rightRank = Object.prototype.hasOwnProperty.call(classOrderMap, right) ? classOrderMap[right] : 999;
      if (leftRank !== rightRank) return leftRank - rightRank;
      return String(left).localeCompare(String(right), "id");
    });
  }

  function getTeacherStudents(user, users) {
    if (!user || user.role !== "guru") return [];

    const targetJurusan = String(user.jurusan || "").trim();
    const teacherClasses = parseTeacherClasses(user);

    return users.filter((item) => {
      if (item.role !== "siswa") return false;
      if (targetJurusan && item.jurusan !== targetJurusan) return false;
      if (!classMatchesTeacher(item.kelas, teacherClasses)) return false;
      return true;
    });
  }

  function getAvailableClasses(user, students) {
    const teacherClasses = parseTeacherClasses(user);
    const studentClasses = students.map((item) => normalizeClassLabel(item.kelas)).filter(Boolean);
    const classSource = teacherClasses.length ? [...teacherClasses, ...studentClasses] : studentClasses;
    return sortClasses([...new Set(classSource.length ? classSource : classOrder)]);
  }

  function updatePageCopy(user, students, classes) {
    const jurusanLabel = getJurusanLabel(user?.jurusan);
    const siswaCount = students.length;
    const kelasCount = classes.length;

    const jurusanValue = document.getElementById("kelasJurusanValue");
    const jurusanMeta = document.getElementById("kelasJurusanMeta");
    const totalKelas = document.getElementById("kelasTotalKelas");
    const totalKelasMeta = document.getElementById("kelasTotalKelasMeta");
    const totalSiswa = document.getElementById("kelasTotalSiswa");
    const totalSiswaMeta = document.getElementById("kelasTotalSiswaMeta");
    const sidebarCopy = document.getElementById("kelasSidebarCopy");
    const heroTitle = document.getElementById("kelasHeroTitle");
    const heroCopy = document.getElementById("kelasHeroCopy");

    if (jurusanValue) jurusanValue.textContent = user?.jurusan || "-";
    if (jurusanMeta) jurusanMeta.textContent = `Jurusan ${jurusanLabel}`;
    if (totalKelas) totalKelas.textContent = String(kelasCount);
    if (totalKelasMeta) totalKelasMeta.textContent = kelasCount ? `${kelasCount} kelas aktif terhubung ke akun ini` : "Belum ada kelas yang terhubung";
    if (totalSiswa) totalSiswa.textContent = String(siswaCount);
    if (totalSiswaMeta) totalSiswaMeta.textContent = siswaCount ? `${siswaCount} siswa dari jurusan ${user?.jurusan || "-"}` : "Belum ada siswa di jurusan ini";
    const sidebarTitle = document.getElementById("kelasSidebarTitle");
    if (sidebarTitle) sidebarTitle.textContent = `Pantau progress ${jurusanLabel}`;
    if (sidebarCopy) sidebarCopy.textContent = kelasCount
      ? `${siswaCount} siswa dari ${kelasCount} kelas terpantau sesuai jurusan ${user?.jurusan || "-"}`
      : `Belum ada progress siswa yang cocok dengan jurusan ${user?.jurusan || "-"} untuk akun ini.`;
    if (heroTitle) heroTitle.textContent = `Progress siswa ${jurusanLabel} siap dipantau per kelas.`;
    if (heroCopy) heroCopy.textContent = siswaCount
      ? `Pilih kelas untuk melihat capaian materi, tugas, dan quiz siswa ${jurusanLabel}.`
      : `Saat ini belum ada siswa jurusan ${jurusanLabel} yang bisa dipantau untuk akun ini.`;
  }

  function renderFilters(classes) {
    if (!kelasFilterGroup) return;

    const filterItems = [
      { value: "semua", label: "Semua Kelas" },
      ...classes.map((item) => ({ value: item, label: `Kelas ${item}` }))
    ];

    kelasFilterGroup.innerHTML = filterItems
      .map((item) => `
        <button
          type="button"
          class="kelas-filter-btn ${state.activeClass === item.value ? "is-active" : ""}"
          data-kelas-filter="${escapeHtml(item.value)}"
        >
          ${escapeHtml(item.label)}
        </button>
      `)
      .join("");
  }

  function buildEmptyState(title, copy) {
    return `
      <div class="kelas-empty">
        <span><i class="fa-solid fa-user-group"></i></span>
        <h3>${title}</h3>
        <p>${copy}</p>
      </div>
    `;
  }

  function renderProgressBoard(students, classes = []) {
    if (!progressSummary || !progressClassList) return;

    const content = getContentSnapshot();
    const stores = getProgressStores();
    const filteredStudents = getFilteredStudents(students);
    const progressRows = filteredStudents.map((student) => buildStudentProgress(student, content, stores));
    const startedProgressRows = progressRows.filter((item) => item.hasStarted);
    const averageProgress = average(startedProgressRows.map((item) => item.overall));
    const quizScoreValues = progressRows.map((item) => item.averageQuizScore).filter((value) => value !== null);
    const quizAverage = average(quizScoreValues);

    if (averageProgressValue) averageProgressValue.textContent = `${averageProgress}%`;
    if (averageProgressMeta) {
      averageProgressMeta.textContent = progressRows.length
        ? `${startedProgressRows.length} dari ${progressRows.length} siswa sudah mulai`
        : "Belum ada siswa terdaftar";
    }
    if (progressUpdated) {
      progressUpdated.innerHTML = `<i class="fa-regular fa-clock"></i> ${new Date().toLocaleDateString("id-ID", { day: "2-digit", month: "short", year: "numeric" })}`;
    }

    progressSummary.innerHTML = `
      <article>
        <span><i class="fa-solid fa-chart-line"></i></span>
        <div>
          <p>Rata-rata progress</p>
          <strong>${averageProgress}%</strong>
        </div>
      </article>
      <article>
        <span><i class="fa-solid fa-play"></i></span>
        <div>
          <p>Sudah mulai progress</p>
          <strong>${startedProgressRows.length} siswa</strong>
        </div>
      </article>
      <article>
        <span><i class="fa-solid fa-award"></i></span>
        <div>
          <p>Rata-rata skor quiz</p>
          <strong>${quizScoreValues.length ? `${quizAverage}%` : "-"}</strong>
        </div>
      </article>
    `;

    const classSource = state.activeClass === "semua" ? classes : [state.activeClass];
    const groupedProgress = getGroupClassesForStudents(progressRows.map((item) => item.student), classSource)
      .map((kelas) => ({
        kelas,
        rows: progressRows.filter((item) => getStudentClassLabel(item.student) === kelas)
      }))
      .filter((group) => group.rows.length && (state.activeClass === "semua" || group.kelas === state.activeClass));

    if (!groupedProgress.length) {
      progressClassList.innerHTML = buildEmptyState(
        "Belum ada progress siswa",
        "Progress akan muncul setelah ada siswa yang sesuai dengan jurusan dan kelas guru."
      );
      return;
    }

    progressClassList.innerHTML = groupedProgress
      .map((group) => {
        const classStartedRows = group.rows.filter((item) => item.hasStarted);
        const classAverage = average(classStartedRows.map((item) => item.overall));
        const classAttentionCount = classStartedRows.filter((item) => item.status.className === "warning" || item.status.className === "danger").length;
        return `
          <article class="kelas-progress-class-card">
            <div class="kelas-progress-class-head">
              <div>
                <p class="eyebrow">Kelas ${escapeHtml(group.kelas)}</p>
                <h3>${classStartedRows.length}/${group.rows.length} siswa sudah mulai</h3>
                <p>Progress dihitung dari aktivitas materi, tugas, dan quiz yang benar-benar tersimpan.</p>
              </div>
              <div class="kelas-progress-class-meta">
                <span class="summary-chip"><i class="fa-solid fa-chart-simple"></i> Rata-rata ${classAverage}%</span>
                <span class="summary-chip"><i class="fa-solid fa-triangle-exclamation"></i> ${classAttentionCount} perlu perhatian</span>
              </div>
            </div>
            <div class="table-responsive kelas-progress-table-wrap">
              <table class="table kelas-progress-table">
                <thead>
                  <tr>
                    <th>Siswa</th>
                    <th>Materi</th>
                    <th>Tugas</th>
                    <th>Quiz</th>
                    <th>Total</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  ${group.rows.length
                    ? sortProgressRows(group.rows).map(renderProgressStudentRow).join("")
                    : '<tr><td colspan="6" class="table-empty">Belum ada siswa di kelas ini.</td></tr>'
                  }
                </tbody>
              </table>
            </div>
          </article>
        `;
      })
      .join("");
  }

  function render() {
    const currentUser = readCurrentUser();
    const users = readUsers();

    if (!currentUser || currentUser.role !== "guru") {
      if (kelasFilterGroup) kelasFilterGroup.innerHTML = "";
      if (progressSummary) progressSummary.innerHTML = "";
      if (progressClassList) {
        progressClassList.innerHTML = buildEmptyState(
          "Halaman ini khusus guru",
          "Silakan login menggunakan akun guru untuk melihat progress siswa per kelas."
        );
      }
      if (averageProgressValue) averageProgressValue.textContent = "0%";
      if (averageProgressMeta) averageProgressMeta.textContent = "Khusus akun guru";
      return;
    }

    const students = getTeacherStudents(currentUser, users);
    const classes = getAvailableClasses(currentUser, students);

    if (state.activeClass !== "semua" && !classes.includes(state.activeClass)) {
      state.activeClass = "semua";
    }

    updatePageCopy(currentUser, students, classes);
    renderFilters(classes);
    renderProgressBoard(students, classes);
  }

  async function refreshServerData() {
    try {
      await Promise.all([
        window.CodeBuddyAuthClient?.fetchUsers?.().catch(() => null),
        window.CodeBuddyContentClient?.fetchAll?.(["materi", "tugas", "quiz"]).catch(() => null),
        window.CodeBuddyProgressClient?.fetchAll?.(["materi", "tugas", "quiz"]).catch(() => null)
      ]);
      render();
    } catch {
      // Tetap gunakan data lokal ketika backend belum aktif.
    }
  }

  kelasFilterGroup?.addEventListener("click", (event) => {
    const button = event.target.closest("[data-kelas-filter]");
    if (!button) return;

    state.activeClass = button.dataset.kelasFilter || "semua";
    render();
  });

  kelasSearch?.addEventListener("input", function() {
    state.keyword = this.value || "";
    render();
  });

  window.addEventListener("storage", (event) => {
    if (
      !event.key ||
      event.key === "users" ||
      event.key === "currentUser" ||
      event.key === "loggedInUser" ||
      Object.values(STORAGE_KEYS).includes(event.key)
    ) {
      render();
    }
  });

  window.addEventListener("codebuddy:progress-sync", render);
  window.addEventListener("codebuddy:content-sync", render);

  render();
  refreshServerData();
})();
