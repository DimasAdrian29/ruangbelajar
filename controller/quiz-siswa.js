// SISWA: Render daftar quiz dinamis di quiz.html
(function() {
  if (!window.location.pathname.endsWith("quiz.html")) return;

  const quizListBody = document.getElementById("quizList");
  const quizSearch = document.getElementById("quizSearch");
  if (!quizListBody) return;

  const STORAGE_KEY = "codeai_guru_quiz";
  const QUIZ_RESULT_KEY = "quiz_siswa_results";
  const defaultQuizGuru = [
    { id: "quiz-1", judul: "Quiz Dasar HTML", jumlahSoal: 10, status: "Aktif", questions: [{ question: "Apa fungsi tag <a>?", options: ["Link", "Gambar", "Judul", "Form"], answer: "A" }] },
    { id: "quiz-2", judul: "Quiz CSS Layout", jumlahSoal: 12, status: "Revisi", questions: [{ question: "Property untuk mengaktifkan Flexbox?", options: ["display:flex", "position:flex", "layout:flex", "grid:flex"], answer: "A" }] },
    { id: "quiz-3", judul: "Quiz JavaScript DOM", jumlahSoal: 8, status: "Draft", questions: [{ question: "Method memilih elemen berdasarkan id?", options: ["querySelector", "getElementById", "getElementsByTagName", "findElement"], answer: "B" }] },
    { id: "quiz-4", judul: "Quiz Logika Percabangan", jumlahSoal: 15, status: "Aktif", questions: [{ question: "Percabangan dasar di JavaScript menggunakan?", options: ["loop", "array", "if else", "object"], answer: "C" }] }
  ];

  function loadStoredItems() {
    try {
      const stored = window.localStorage.getItem(STORAGE_KEY);
      if (!stored) {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(defaultQuizGuru));
        return [...defaultQuizGuru];
      }

      return JSON.parse(stored).map((item, index) => ({
        id: item.id || `quiz-${Date.now()}-${index}`,
        judul: item.judul || "Quiz Baru",
        jumlahSoal: item.jumlahSoal || item.questions?.length || 1,
        status: item.status || "Aktif",
        questions: item.questions || []
      }));
    } catch {
      return [...defaultQuizGuru];
    }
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

  function loadQuizResultsByUser() {
    try {
      const stored = JSON.parse(window.localStorage.getItem(QUIZ_RESULT_KEY) || "{}");
      return stored && typeof stored === "object" && !Array.isArray(stored) ? stored : {};
    } catch {
      return {};
    }
  }

  function loadStudentQuizResults() {
    const byUser = loadQuizResultsByUser();
    return byUser[getStudentKey()] || {};
  }

  function getProgressTimestamp() {
    return new Date().toLocaleString("id-ID", {
      day: "2-digit",
      month: "long",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit"
    });
  }

  function isPublishedQuiz(item) {
    const status = String(item?.status || "").trim().toLowerCase();
    return !["draft", "revisi", "arsip", "nonaktif"].includes(status);
  }

  function getStudentQuizStatus(result) {
    if (result?.completedAt || (result && Number.isFinite(Number(result.score)))) return "Sudah dikerjakan";
    if (result?.startedAt || result?.openedAt) return "Sedang dikerjakan";
    return "Belum dikerjakan";
  }

  function getStudentQuizStatusClass(status) {
    if (status === "Sudah dikerjakan") return "success";
    if (status === "Sedang dikerjakan") return "info";
    return "warning";
  }

  function saveQuizProgress(quiz, progress) {
    const user = readCurrentUser();
    const studentKey = getStudentKey();
    const byUser = loadQuizResultsByUser();
    const currentResults = byUser[studentKey] || {};
    const nextProgress = {
      ...progress,
      quizId: quiz.id,
      judul: quiz.judul,
      siswaUsername: user?.username || "",
      siswaName: user?.name || user?.username || "",
      siswaJurusan: user?.jurusan || "",
      siswaKelas: user?.kelas || ""
    };

    currentResults[quiz.id] = nextProgress;
    byUser[studentKey] = currentResults;
    window.localStorage.setItem(QUIZ_RESULT_KEY, JSON.stringify(byUser));
    window.CodeBuddyProgressClient?.saveProgress?.("quiz", quiz.id, nextProgress).catch(() => {
      // Tetap simpan lokal ketika backend progress belum aktif.
    });
    return nextProgress;
  }

  function recordQuizStarted(quiz) {
    const existing = loadStudentQuizResults()[quiz.id] || {};
    const timestamp = getProgressTimestamp();
    const status = existing.completedAt ? "Sudah dikerjakan" : "Sedang dikerjakan";

    return saveQuizProgress(quiz, {
      ...existing,
      startedAt: existing.startedAt || timestamp,
      openedAt: existing.openedAt || timestamp,
      lastOpenedAt: timestamp,
      status
    });
  }

  function saveStudentQuizResult(quiz, payload) {
    const currentResults = loadStudentQuizResults();
    const previousAttemptCount = Number(currentResults[quiz.id]?.attempts) || 0;

    return saveQuizProgress(quiz, {
      ...(currentResults[quiz.id] || {}),
      score: payload.score,
      correct: payload.correct,
      total: payload.total,
      attempts: previousAttemptCount + 1,
      completedAt: getProgressTimestamp(),
      status: "Sudah dikerjakan"
    });
  }

  function ensureQuizModal() {
    let modal = document.getElementById("quizSessionModal");
    if (modal) return modal;

    modal = document.createElement("div");
    modal.className = "modal-overlay";
    modal.id = "quizSessionModal";
    document.body.appendChild(modal);

    modal.addEventListener("click", (event) => {
      if (event.target === modal || event.target.closest("[data-close-quiz-modal]")) {
        modal.classList.remove("show");
        document.body.style.overflow = "";
      }
    });

    return modal;
  }

  function renderRows(items) {
    const visibleItems = items.filter(isPublishedQuiz);

    if (!visibleItems.length) {
      quizListBody.innerHTML = '<tr><td colspan="4" class="table-empty">Belum ada quiz yang tersedia.</td></tr>';
      return;
    }

    const results = loadStudentQuizResults();

    quizListBody.innerHTML = visibleItems.map((item) => {
      const firstQuestion = item.questions?.[0]?.question || "Latihan pilihan ganda untuk menguji pemahaman materi.";
      const result = results[item.id];
      const studentStatus = getStudentQuizStatus(result);
      const actionLabel = studentStatus === "Sudah dikerjakan"
        ? "Ulangi"
        : studentStatus === "Sedang dikerjakan"
          ? "Lanjutkan"
          : "Mulai";
      return `
        <tr data-search="${`${item.judul} ${firstQuestion} ${studentStatus} ${item.jumlahSoal}`.toLowerCase()}">
          <td>
            <div class="table-item">
              <strong>${item.judul}</strong>
              <p>${firstQuestion}</p>
              <div class="table-footnote"><i class="fa-solid fa-layer-group"></i> ${item.jumlahSoal} soal latihan tersedia</div>
              ${result?.startedAt && !result?.completedAt ? `<div class="table-footnote"><i class="fa-regular fa-clock"></i> Dibuka ${result.startedAt}</div>` : ""}
              ${result?.completedAt || (result && Number.isFinite(Number(result.score))) ? `<div class="table-footnote"><i class="fa-solid fa-award"></i> Skor terakhir ${result.score}% (${result.correct}/${result.total} benar)</div>` : ""}
            </div>
          </td>
          <td><span class="table-chip"><i class="fa-regular fa-file-lines"></i> ${item.jumlahSoal} soal</span></td>
          <td><span class="status-badge ${getStudentQuizStatusClass(studentStatus)}">${studentStatus}</span></td>
          <td class="text-right">
            <div class="table-actions table-actions-end">
              <button class="btn btn-primary btn-table" type="button" data-start-quiz="${item.id}">
                <i class="fa-solid fa-play"></i> ${actionLabel}
              </button>
            </div>
          </td>
        </tr>
      `;
    }).join("");
  }

  function openQuizModal(quiz) {
    recordQuizStarted(quiz);
    renderRows(quizItems);
    window.ContentPageStats?.refresh?.();

    const modal = ensureQuizModal();
    const questions = quiz.questions?.length ? quiz.questions : [{
      question: "Belum ada soal untuk quiz ini.",
      options: ["-"],
      answer: ""
    }];

    modal.innerHTML = `
      <div class="modal-card modal-card-wide quiz-session-modal">
        <div class="modal-head">
          <div>
            <p class="eyebrow">Sesi Quiz</p>
            <h2>${quiz.judul}</h2>
            <p class="quiz-session-subtitle">Pilih satu jawaban terbaik untuk setiap soal, lalu kirim saat kamu sudah yakin.</p>
          </div>
          <button class="modal-close" type="button" data-close-quiz-modal>
            <i class="fa-solid fa-xmark"></i>
          </button>
        </div>
        <form class="management-form quiz-session-form" id="quizSessionForm">
          <div class="quiz-session-meta">
            <span class="summary-chip"><i class="fa-regular fa-file-lines"></i> ${questions.length} soal</span>
            <span class="summary-chip"><i class="fa-solid fa-circle-check"></i> Satu jawaban per soal</span>
          </div>
          <div class="quiz-question-stack">
            ${questions.map((question, index) => `
              <article class="quiz-question-card">
                <div class="quiz-question-head">
                  <span class="quiz-question-index">Soal ${index + 1}</span>
                  <span class="quiz-question-type">Pilihan ganda</span>
                </div>
                <h3>${question.question || "Pertanyaan belum tersedia."}</h3>
                <div class="quiz-option-list">
                  ${(question.options?.length ? question.options : ["-"]).map((option, optionIndex) => {
                    const optionId = `quiz_${quiz.id}_${index}_${optionIndex}`;
                    const optionLabel = String.fromCharCode(65 + optionIndex);
                    return `
                      <label class="quiz-option" for="${optionId}">
                        <input id="${optionId}" type="radio" name="question_${index}" value="${optionLabel}">
                        <span class="quiz-option-copy">
                          <span class="quiz-option-badge">${optionLabel}</span>
                          <span class="quiz-option-text">${option || "-"}</span>
                        </span>
                      </label>
                    `;
                  }).join("")}
                </div>
              </article>
            `).join("")}
          </div>
          <div id="quizResult"></div>
          <div class="modal-actions quiz-session-actions">
            <button type="button" class="btn btn-soft" data-close-quiz-modal>Tutup</button>
            <button type="submit" class="btn btn-primary"><i class="fa-solid fa-paper-plane"></i> Kirim Jawaban</button>
          </div>
        </form>
      </div>
    `;

    modal.querySelector("#quizSessionForm")?.addEventListener("submit", (event) => {
      event.preventDefault();

      const total = questions.length;
      let correct = 0;

      questions.forEach((question, index) => {
        const answer = modal.querySelector(`input[name="question_${index}"]:checked`)?.value || "";
        if (answer === question.answer) {
          correct += 1;
        }
      });

      const score = Math.round((correct / total) * 100);
      saveStudentQuizResult(quiz, { score, correct, total });
      const result = modal.querySelector("#quizResult");
      if (!result) return;

      result.innerHTML = `
        <div class="quiz-result-card">
          <h3>Skor kamu: ${score}</h3>
          <p>${correct} dari ${total} soal terjawab benar. Ulangi quiz jika ingin meningkatkan skor dan memperkuat pemahaman materi.</p>
        </div>
      `;
      renderRows(quizItems);
      window.ContentPageStats?.refresh?.();
      result.scrollIntoView({ behavior: "smooth", block: "nearest" });
    });

    modal.classList.add("show");
    document.body.style.overflow = "hidden";
  }

  let quizItems = loadStoredItems();
  renderRows(quizItems);

  async function refreshQuizFromServer() {
    if (!window.CodeBuddyContentClient) return;

    try {
      await window.CodeBuddyProgressClient?.syncLocalStudentProgress?.("quiz").catch(() => 0);
      const [serverQuiz] = await Promise.all([
        window.CodeBuddyContentClient.fetchItems("quiz"),
        window.CodeBuddyProgressClient?.fetchProgress?.("quiz", { studentOnly: true }).catch(() => null)
      ]);
      quizItems = serverQuiz;
      renderRows(quizItems);
      window.ContentPageStats?.refresh?.();
    } catch {
      // Tetap gunakan data lokal ketika backend belum aktif.
    }
  }

  refreshQuizFromServer();

  quizListBody.addEventListener("click", (event) => {
    const button = event.target.closest("[data-start-quiz]");
    if (!button) return;

    const quiz = quizItems.find((item) => item.id === button.dataset.startQuiz);
    if (quiz) {
      openQuizModal(quiz);
    }
  });

  quizSearch?.addEventListener("input", function() {
    const keyword = this.value.trim().toLowerCase();
    Array.from(quizListBody.querySelectorAll("tr")).forEach((row) => {
      if (row.querySelector(".table-empty")) return;
      row.style.display = row.dataset.search.includes(keyword) ? "" : "none";
    });
  });

  window.addEventListener("storage", (event) => {
    if (event.key === STORAGE_KEY || event.key === QUIZ_RESULT_KEY) {
      window.location.reload();
    }
  });
})();
