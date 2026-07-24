// --- LOGOUT PROFILE SISWA ---
const LOGIN_PAGE_URL = "/pages/login.html";

function ensureLogoutConfirmDialogSiswa() {
  let dialog = document.getElementById("logoutConfirmModalSiswa");
  if (dialog) return dialog;
  dialog = document.createElement("div");
  dialog.className = "modal-overlay show";
  dialog.id = "logoutConfirmModalSiswa";
  dialog.innerHTML = `
    <div class="modal-card confirm-dialog logout-confirm-dialog" role="dialog" aria-modal="true" aria-labelledby="logoutTitleSiswa">
      <div class="logout-confirm-hero">
        <span class="confirm-dialog-icon logout-confirm-icon"><i class="fa-solid fa-arrow-right-from-bracket"></i></span>
        <button class="modal-close logout-confirm-close" type="button" id="closeLogoutModalSiswa" aria-label="Tutup konfirmasi logout">
          <i class="fa-solid fa-xmark"></i>
        </button>
      </div>
      <div class="logout-confirm-content">
        <p class="eyebrow">Konfirmasi Logout</p>
        <h2 id="logoutTitleSiswa">Keluar dari akun siswa?</h2>
        <p>Session kamu akan ditutup dari browser ini. Kamu perlu login ulang untuk membuka dashboard siswa.</p>
        <div class="logout-confirm-note">
          <i class="fa-solid fa-circle-info"></i>
          <span>Progress yang sudah tersimpan di database tetap aman.</span>
        </div>
        <div class="confirm-dialog-actions">
          <button type="button" class="btn btn-soft" id="cancelLogoutSiswa">
            <i class="fa-solid fa-arrow-left"></i> Tetap Masuk
          </button>
          <button type="button" class="btn btn-danger logout-confirm-primary" id="acceptLogoutSiswa">
            <i class="fa-solid fa-arrow-right-from-bracket"></i> Ya, Logout
          </button>
        </div>
      </div>
    </div>
  `;
  document.body.appendChild(dialog);
  document.body.style.overflow = "hidden";
  dialog.querySelector("#closeLogoutModalSiswa").onclick = () => closeLogoutConfirmDialogSiswa();
  dialog.querySelector("#cancelLogoutSiswa").onclick = () => closeLogoutConfirmDialogSiswa();
  dialog.querySelector("#acceptLogoutSiswa").onclick = () => {
    clearStoredUserSession();
    window.location.href = LOGIN_PAGE_URL;
  };
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) closeLogoutConfirmDialogSiswa();
  });
  document.addEventListener("keydown", escLogoutHandlerSiswa);
  return dialog;
}

function closeLogoutConfirmDialogSiswa() {
  const dialog = document.getElementById("logoutConfirmModalSiswa");
  if (dialog) {
    dialog.remove();
    document.body.style.overflow = "";
    document.removeEventListener("keydown", escLogoutHandlerSiswa);
  }
}

function escLogoutHandlerSiswa(event) {
  if (event.key === "Escape") closeLogoutConfirmDialogSiswa();
}

function closeProfileDropdown(detailsElement) {
  if (!detailsElement) return;
  detailsElement.open = false;
  detailsElement.removeAttribute("open");
}

function showAfterNextPaint(callback) {
  requestAnimationFrame(() => {
    requestAnimationFrame(callback);
  });
}

function bindProfileLogoutBtnSiswa() {
  document.body.addEventListener("click", function(e) {
    const btn = e.target.closest("#profileLogoutBtnSiswa");
    if (btn) {
      e.preventDefault();
      const details = btn.closest("details");
      closeProfileDropdown(details);
      e.stopPropagation();
      showAfterNextPaint(() => ensureLogoutConfirmDialogSiswa());
    }
  }, true);
}

bindProfileLogoutBtnSiswa();
// --- LOGOUT PROFILE GURU ---
function ensureLogoutConfirmDialog() {
  let dialog = document.getElementById("logoutConfirmModal");
  if (dialog) return dialog;
  dialog = document.createElement("div");
  dialog.className = "modal-overlay show";
  dialog.id = "logoutConfirmModal";
  dialog.innerHTML = `
    <div class="modal-card confirm-dialog logout-confirm-dialog" role="dialog" aria-modal="true" aria-labelledby="logoutTitleGuru">
      <div class="logout-confirm-hero">
        <span class="confirm-dialog-icon logout-confirm-icon"><i class="fa-solid fa-arrow-right-from-bracket"></i></span>
        <button class="modal-close logout-confirm-close" type="button" id="closeLogoutModal" aria-label="Tutup konfirmasi logout">
          <i class="fa-solid fa-xmark"></i>
        </button>
      </div>
      <div class="logout-confirm-content">
        <p class="eyebrow">Konfirmasi Logout</p>
        <h2 id="logoutTitleGuru">Keluar dari akun guru?</h2>
        <p>Session kamu akan ditutup dari browser ini. Kamu perlu login ulang untuk mengakses panel guru.</p>
        <div class="logout-confirm-note">
          <i class="fa-solid fa-circle-info"></i>
          <span>Data materi, tugas, quiz, dan progress siswa tetap tersimpan.</span>
        </div>
        <div class="confirm-dialog-actions">
          <button type="button" class="btn btn-soft" id="cancelLogout">
            <i class="fa-solid fa-arrow-left"></i> Tetap Masuk
          </button>
          <button type="button" class="btn btn-danger logout-confirm-primary" id="acceptLogout">
            <i class="fa-solid fa-arrow-right-from-bracket"></i> Ya, Logout
          </button>
        </div>
      </div>
    </div>
  `;
  document.body.appendChild(dialog);
  document.body.style.overflow = "hidden";
  dialog.querySelector("#closeLogoutModal").onclick = () => closeLogoutConfirmDialog();
  dialog.querySelector("#cancelLogout").onclick = () => closeLogoutConfirmDialog();
  dialog.querySelector("#acceptLogout").onclick = () => {
    clearStoredUserSession();
    window.location.href = LOGIN_PAGE_URL;
  };
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) closeLogoutConfirmDialog();
  });
  document.addEventListener("keydown", escLogoutHandler);
  return dialog;
}

function closeLogoutConfirmDialog() {
  const dialog = document.getElementById("logoutConfirmModal");
  if (dialog) {
    dialog.remove();
    document.body.style.overflow = "";
    document.removeEventListener("keydown", escLogoutHandler);
  }
}

function escLogoutHandler(event) {
  if (event.key === "Escape") closeLogoutConfirmDialog();
}

function bindProfileLogoutBtn() {
  document.body.addEventListener("click", function(e) {
    const btn = e.target.closest("#profileLogoutBtn");
    if (btn) {
      e.preventDefault();
      const details = btn.closest("details");
      closeProfileDropdown(details);
      e.stopPropagation();
      showAfterNextPaint(() => ensureLogoutConfirmDialog());
    }
  }, true);
}

bindProfileLogoutBtn();
const menuToggle = document.getElementById("menuToggle");
const sidebar = document.getElementById("sidebar");
const STORAGE_KEYS = {
  materi: "codeai_guru_materi",
  tugas: "codeai_guru_tugas",
  quiz: "codeai_guru_quiz"
};
let pendingDeleteAction = null;
const currentEditState = {
  materi: null,
  tugas: null,
  quiz: null
};

function getStoredUserSession() {
  try {
    return JSON.parse(localStorage.getItem("currentUser") || localStorage.getItem("loggedInUser") || "null");
  } catch {
    return null;
  }
}

function getLoginPageUrl() {
  return window.location.protocol === "file:" ? "login.html" : LOGIN_PAGE_URL;
}

function enforceProtectedPageAccess() {
  const currentPage = window.location.pathname.split("/").pop();
  const guruPages = new Set([
    "dashboard-guru.html",
    "kelas-guru.html",
    "materi-guru.html",
    "tugas-guru.html",
    "quiz-guru.html"
  ]);
  const siswaPages = new Set([
    "dashboard-siswa.html",
    "materi.html",
    "tugas.html",
    "quiz.html",
    "chatbot.html"
  ]);
  const expectedRole = guruPages.has(currentPage)
    ? "guru"
    : siswaPages.has(currentPage)
      ? "siswa"
      : "";

  if (!expectedRole) return true;

  const user = getStoredUserSession();
  if (!user) {
    window.location.replace(getLoginPageUrl());
    return false;
  }

  if (user.role !== expectedRole) {
    window.location.replace(user.role === "guru" ? "dashboard-guru.html" : "dashboard-siswa.html");
    return false;
  }

  return true;
}

function clearStoredUserSession() {
  localStorage.removeItem("codebuddy_auth_token");
  localStorage.removeItem("currentUser");
  localStorage.removeItem("loggedInUser");
}

function getUserDisplayName(user) {
  return user?.name?.trim() || user?.username?.trim() || (user?.role === "guru" ? "Guru" : "Siswa");
}

function getUserEmail(user) {
  if (user?.email?.trim()) return user.email.trim().toLowerCase();

  const fallbackBase = (user?.username || getUserDisplayName(user) || "user")
    .toString()
    .trim()
    .toLowerCase()
    .replace(/\s+/g, ".");

  return `${fallbackBase || "user"}@email.com`;
}

function getUserShortRoleLabel(user) {
  if (user?.role === "guru") {
    return user?.jurusan?.trim() ? `Guru ${user.jurusan.trim()}` : "Guru";
  }

  if (user?.role === "siswa") {
    return "Siswa";
  }

  return "Pengguna";
}

function getUserProfileRoleLabel(user) {
  if (user?.role === "guru") {
    const baseLabel = getUserShortRoleLabel(user);
    const kelasHandled = Array.isArray(user?.kelasHandled)
      ? user.kelasHandled.filter(Boolean).join(", ")
      : "";
    const kelasFallback = user?.kelas?.trim() || "";
    const kelasLabel = kelasHandled || kelasFallback;

    return kelasLabel ? `${baseLabel} - ${kelasLabel}` : baseLabel;
  }

  if (user?.role === "siswa") {
    const jurusan = user?.jurusan?.trim() || "";
    const kelas = user?.kelas?.trim() || "";
    const baseLabel = jurusan ? `Siswa ${jurusan}` : "Siswa";

    return kelas ? `${baseLabel} - ${kelas}` : baseLabel;
  }

  return "Pengguna";
}

function getUserAvatarUrl(user) {
  return `https://ui-avatars.com/api/?name=${encodeURIComponent(getUserDisplayName(user))}&background=067ac1&color=fff`;
}

function hydrateLoggedInUserProfile() {
  const user = getStoredUserSession();
  if (!user) return;

  const displayName = getUserDisplayName(user);
  const shortRoleLabel = getUserShortRoleLabel(user);
  const profileRoleLabel = getUserProfileRoleLabel(user);
  const email = getUserEmail(user);
  const avatarUrl = getUserAvatarUrl(user);
  const currentPage = window.location.pathname.split("/").pop();

  document.querySelectorAll(".profile-name").forEach((element) => {
    element.textContent = displayName;
  });

  document.querySelectorAll(".profile-email").forEach((element) => {
    element.textContent = email;
  });

  document.querySelectorAll(".profile-role").forEach((element) => {
    element.textContent = profileRoleLabel;
  });

  document.querySelectorAll(".profile-chip strong").forEach((element) => {
    element.textContent = displayName;
  });

  document.querySelectorAll(".profile-chip > div > span").forEach((element) => {
    element.textContent = shortRoleLabel;
  });

  document.querySelectorAll(".profile-chip img, .profile-avatar-large").forEach((element) => {
    element.src = avatarUrl;
    element.alt = `Profil ${displayName}`;
  });

  const topbarHeading = document.querySelector(".topbar-left h1");
  if (topbarHeading) {
    if (currentPage === "dashboard-guru.html") {
      topbarHeading.textContent = `Selamat datang, ${displayName}`;
    } else if (currentPage === "dashboard-siswa.html") {
      topbarHeading.textContent = `Halo, ${displayName}`;
    }
  }
}

if (enforceProtectedPageAccess()) {
  hydrateLoggedInUserProfile();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", () => {
    if (enforceProtectedPageAccess()) hydrateLoggedInUserProfile();
  });
}

window.addEventListener("storage", (event) => {
  if (!event.key || event.key === "currentUser" || event.key === "loggedInUser" || event.key === "codebuddy_auth_token") {
    if (!enforceProtectedPageAccess()) return;
    hydrateLoggedInUserProfile();
  }
});

if (menuToggle && sidebar) {
  menuToggle.addEventListener("click", () => {
    sidebar.classList.toggle("show");
  });

  document.addEventListener("click", (event) => {
    const isMobile = window.innerWidth <= 900;
    if (!isMobile) return;

    const clickedInsideSidebar = sidebar.contains(event.target);
    const clickedToggle = menuToggle.contains(event.target);

    if (!clickedInsideSidebar && !clickedToggle) {
      sidebar.classList.remove("show");
    }
  });
}

const materiSearch = document.getElementById("materiSearch");
const materialCards = document.querySelectorAll(".material-card");

if (materiSearch && materialCards.length) {
  materiSearch.addEventListener("input", (event) => {
    const keyword = event.target.value.toLowerCase();

    materialCards.forEach((card) => {
      const title = card.dataset.title.toLowerCase();
      const body = card.textContent.toLowerCase();
      const match = title.includes(keyword) || body.includes(keyword);
      card.classList.toggle("hidden", !match);
    });
  });
}

const quizData = {
  html: {
    title: "Quiz Dasar HTML",
    question: "Tag HTML apa yang digunakan untuk membuat hyperlink?",
    options: ["<div>", "<a>", "<section>", "<button>"],
    answer: "<a>",
    explanation: "Tag <a> digunakan untuk membuat tautan ke halaman lain atau resource tertentu."
  },
  css: {
    title: "Quiz CSS Layout",
    question: "Property CSS mana yang umum digunakan untuk mengaktifkan Flexbox?",
    options: ["position: flex", "display: flex", "layout: flex", "flex: display"],
    answer: "display: flex",
    explanation: "Flexbox aktif ketika elemen container diberi property display: flex."
  },
  js: {
    title: "Quiz JavaScript Dasar",
    question: "Method DOM yang digunakan untuk memilih elemen berdasarkan id adalah?",
    options: ["querySelectorAll()", "getElementById()", "getElementsByClass()", "selectById()"],
    answer: "getElementById()",
    explanation: "getElementById() mengambil satu elemen berdasarkan nilai id yang unik."
  }
};

const quizButtons = document.querySelectorAll(".start-quiz");
const quizTitle = document.getElementById("quizTitle");
const quizContainer = document.getElementById("quizContainer");

if (quizButtons.length && quizTitle && quizContainer) {
  quizButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const key = button.dataset.quiz;
      const quiz = quizData[key];

      if (!quiz) return;

      quizTitle.textContent = quiz.title;
      quizContainer.innerHTML = `
        <div class="quiz-question">
          <h3>${quiz.question}</h3>
          <div class="quiz-options">
            ${quiz.options
              .map(
                (option) =>
                  `<button class="option-btn" data-answer="${option.replace(/"/g, "&quot;")}">${option}</button>`
              )
              .join("")}
          </div>
        </div>
        <div id="quizFeedback"></div>
      `;

      const optionButtons = quizContainer.querySelectorAll(".option-btn");
      const feedback = document.getElementById("quizFeedback");

      optionButtons.forEach((optionButton) => {
        optionButton.addEventListener("click", () => {
          const selected = optionButton.dataset.answer;
          const correct = selected === quiz.answer;

          optionButtons.forEach((btn) => {
            btn.disabled = true;
            if (btn.dataset.answer === quiz.answer) {
              btn.classList.add("correct");
            } else if (btn === optionButton && !correct) {
              btn.classList.add("wrong");
            }
          });

          feedback.className = `quiz-feedback ${correct ? "success" : "error"}`;
          feedback.textContent = correct
            ? `Jawaban benar. ${quiz.explanation}`
            : `Jawaban belum tepat. ${quiz.explanation}`;
        });
      });
    });
  });
}

const topicButtons = document.querySelectorAll(".topic-btn");
const chatTopicTitle = document.getElementById("chatTopicTitle");
const chatArea = document.getElementById("chatArea");
const chatForm = document.getElementById("chatForm");
const chatInput = document.getElementById("chatInput");
const promptChips = document.querySelectorAll(".prompt-chip");

const botReplies = {
  "HTML dasar": "HTML adalah fondasi halaman web. Fokuskan dulu pada struktur seperti heading, paragraph, link, image, dan semantic tags.",
  "CSS responsive": "Untuk responsive design, biasakan memakai Flexbox, Grid, dan media query agar layout nyaman di mobile maupun desktop.",
  "JavaScript DOM": "DOM memungkinkan JavaScript membaca dan mengubah elemen HTML, misalnya dengan getElementById atau querySelector.",
  "Debugging error": "Saat debugging, baca pesan error pelan-pelan, cek baris yang disebut, lalu isolasi bagian kode yang paling mungkin menyebabkan masalah.",
  "Logika algoritma": "Mulai dari input, proses, lalu output. Pecah masalah besar menjadi langkah-langkah kecil agar logika lebih mudah dipahami."
};

function appendChatBubble(type, name, text, icon) {
  if (!chatArea) return;

  const bubble = document.createElement("div");
  bubble.className = `chat-bubble ${type}`;
  bubble.innerHTML = `
    <div class="bubble-avatar"><i class="${icon}"></i></div>
    <div class="bubble-content">
      <strong>${name}</strong>
      <p>${text}</p>
    </div>
  `;

  chatArea.appendChild(bubble);
  chatArea.scrollTop = chatArea.scrollHeight;
}

if (topicButtons.length && chatTopicTitle) {
  topicButtons.forEach((button) => {
    button.addEventListener("click", () => {
      topicButtons.forEach((item) => item.classList.remove("active"));
      button.classList.add("active");

      const topic = button.dataset.topic;
      chatTopicTitle.textContent = `Topik: ${topic}`;
      appendChatBubble("bot", "CodeAI Bot", `Kita sedang membahas ${topic}. ${botReplies[topic] || "Silakan kirim pertanyaanmu."}`, "fa-solid fa-robot");
    });
  });
}

if (chatForm && chatInput) {
  chatForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const message = chatInput.value.trim();

    if (!message) return;

    appendChatBubble("user", "Kamu", message, "fa-solid fa-user");

    const activeTopic = document.querySelector(".topic-btn.active")?.dataset.topic || "HTML dasar";
    const reply = `${botReplies[activeTopic]} Untuk pertanyaan "${message}", saya sarankan mulai dari konsep dasarnya lalu coba praktikkan dengan contoh kecil.`;

    setTimeout(() => {
      appendChatBubble("bot", "CodeAI Bot", reply, "fa-solid fa-robot");
    }, 500);

    chatInput.value = "";
  });
}

if (promptChips.length && chatInput && chatForm) {
  promptChips.forEach((chip) => {
    chip.addEventListener("click", () => {
      chatInput.value = chip.dataset.prompt || "";
      chatForm.dispatchEvent(new Event("submit", { cancelable: true, bubbles: true }));
    });
  });
}

const modalTriggers = document.querySelectorAll("[data-modal-target]");
const modalClosers = document.querySelectorAll("[data-modal-close]");
const modalOverlays = document.querySelectorAll(".modal-overlay");

function openModal(modalId) {
  const modal = document.getElementById(modalId);
  if (!modal) return;
  modal.classList.add("show");
  document.body.style.overflow = "hidden";
}

function closeModal(modalId) {
  const modal = document.getElementById(modalId);
  if (!modal) return;
  modal.classList.remove("show");
  document.body.style.overflow = "";
}

function ensureConfirmDialog() {
  let dialog = document.getElementById("confirmDeleteModal");
  if (dialog) return dialog;

  dialog = document.createElement("div");
  dialog.className = "modal-overlay";
  dialog.id = "confirmDeleteModal";
  dialog.innerHTML = `
    <div class="modal-card confirm-dialog">
      <div class="modal-head">
        <div>
          <p class="eyebrow">Konfirmasi Hapus</p>
          <h2>Hapus data ini?</h2>
        </div>
        <button class="modal-close" type="button" data-confirm-close>
          <i class="fa-solid fa-xmark"></i>
        </button>
      </div>
      <div class="confirm-dialog-body">
        <span class="confirm-dialog-icon"><i class="fa-solid fa-trash-can"></i></span>
        <p>Data yang dihapus tidak akan muncul lagi di daftar halaman ini. Pastikan kamu memang ingin menghapus item tersebut.</p>
        <div class="confirm-dialog-actions">
          <button type="button" class="btn btn-soft" data-confirm-cancel>Batal</button>
          <button type="button" class="btn btn-primary" data-confirm-accept>Ya, Hapus</button>
        </div>
      </div>
    </div>
  `;

  document.body.appendChild(dialog);

  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) {
      pendingDeleteAction = null;
      closeModal("confirmDeleteModal");
    }
  });

  dialog.querySelector("[data-confirm-close]")?.addEventListener("click", () => {
    pendingDeleteAction = null;
    closeModal("confirmDeleteModal");
  });

  dialog.querySelector("[data-confirm-cancel]")?.addEventListener("click", () => {
    pendingDeleteAction = null;
    closeModal("confirmDeleteModal");
  });

  dialog.querySelector("[data-confirm-accept]")?.addEventListener("click", () => {
    if (typeof pendingDeleteAction === "function") {
      pendingDeleteAction();
    }
    pendingDeleteAction = null;
    closeModal("confirmDeleteModal");
  });

  return dialog;
}

if (modalTriggers.length) {
  modalTriggers.forEach((trigger) => {
    trigger.addEventListener("click", () => {
      openModal(trigger.dataset.modalTarget);
    });
  });
}

if (modalClosers.length) {
  modalClosers.forEach((closer) => {
    closer.addEventListener("click", () => {
      closeModal(closer.dataset.modalClose);
    });
  });
}

if (modalOverlays.length) {
  modalOverlays.forEach((overlay) => {
    overlay.addEventListener("click", (event) => {
      if (event.target === overlay) {
        overlay.classList.remove("show");
        document.body.style.overflow = "";
      }
    });
  });
}

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    modalOverlays.forEach((overlay) => overlay.classList.remove("show"));
    document.body.style.overflow = "";
  }
});

const roleSwitches = document.querySelectorAll(".role-switch");

if (roleSwitches.length) {
  roleSwitches.forEach((switchElement) => {
    const options = switchElement.querySelectorAll(".role-option");
    const form = switchElement.nextElementSibling;
    const roleInput = form?.querySelector('input[name="role"]');

    options.forEach((option) => {
      option.addEventListener("click", () => {
        options.forEach((item) => item.classList.remove("active"));
        option.classList.add("active");

        if (roleInput) {
          roleInput.value = option.dataset.role;
        }
      });
    });
  });
}

const authForms = document.querySelectorAll("[data-auth-form]");

if (authForms.length) {
  authForms.forEach((form) => {
    form.addEventListener("submit", (event) => {
      event.preventDefault();

      const emailInput = form.querySelector('input[name="email"]');
      const roleInput = form.querySelector('input[name="role"]');
      const activeRoleButton = form.previousElementSibling?.querySelector(".role-option.active");
      const redirectTarget = activeRoleButton?.dataset.redirect || "dashboard-siswa.html";
      const password = form.querySelector('input[name="password"]')?.value;
      const confirmPassword = form.querySelector('input[name="confirm_password"]')?.value;
      const nameInput = form.querySelector('input[name="name"]');

      // Ambil data user dari localStorage
      let users = [];
      try {
        users = JSON.parse(localStorage.getItem("users")) || [];
      } catch {}

      // Jika form register
      if (nameInput) {
        // Validasi konfirmasi password
        if (typeof confirmPassword === "string" && confirmPassword.length > 0 && password !== confirmPassword) {
          window.alert("Konfirmasi password belum sama. Coba cek lagi ya.");
          return;
        }
        // Cek email sudah terdaftar
        if (users.some(u => u.email === emailInput.value.trim().toLowerCase())) {
          window.alert("Email sudah terdaftar. Silakan login atau gunakan email lain.");
          return;
        }
        // Simpan user baru
        const jurusanInput = form.querySelector('select[name="jurusan"]');
        const kelasInput = form.querySelector('select[name="kelas"]');
        const usernameInput = form.querySelector('input[name="username"]');
        // Validasi username unik
        if (users.some(u => u.username === usernameInput.value.trim().toLowerCase())) {
          window.alert("Username sudah terdaftar. Silakan gunakan username lain.");
          return;
        }
        const newUser = {
          name: nameInput.value.trim(),
          email: emailInput ? emailInput.value.trim().toLowerCase() : "",
          username: usernameInput.value.trim().toLowerCase(),
          password,
          role: roleInput.value,
          jurusan: jurusanInput ? jurusanInput.value : "",
          kelas: kelasInput ? kelasInput.value : ""
        };
        users.push(newUser);
        localStorage.setItem("users", JSON.stringify(users));
        console.log("[REGISTER] Data user setelah register:", users);
        window.alert("Registrasi berhasil! Silakan login.");
        window.location.href = LOGIN_PAGE_URL;
        return;
      }

      // Jika form login
      if (emailInput && roleInput) {
        const usernameInput = form.querySelector('input[name="username"]');
        const username = usernameInput.value.trim().toLowerCase();
        const role = roleInput.value;
        console.log("[LOGIN] Data user di localStorage:", users);
        const user = users.find(u => u.username === username && u.role === role);
        if (!user) {
          window.alert("Akun tidak ditemukan atau role salah. Silakan cek username, password, dan role.");
          return;
        }
        if (user.password !== password) {
          window.alert("Password salah. Silakan coba lagi.");
          return;
        }
        // Simpan info login (opsional)
        localStorage.setItem("currentUser", JSON.stringify(user));
        window.location.href = redirectTarget;
      }
    });
  });
}

const fileUploadInput = document.getElementById("modalUploadMateri");
const fileUploadText = document.getElementById("fileUploadText");
const fileUploadCard = fileUploadInput?.closest(".file-upload-card");
const tugasGuruUploadInput = document.getElementById("modalUploadTugasGuru");
const tugasGuruUploadArea = document.getElementById("tugasGuruUploadArea");
const tugasGuruUploadText = document.getElementById("tugasGuruUploadText");
const tugasGuruFileSelected = document.getElementById("tugasGuruFileSelected");
const addQuestionBtn = document.getElementById("addQuestionBtn");
const questionBuilderList = document.getElementById("questionBuilderList");
const materiGuruForm = document.getElementById("materiGuruForm");
const tugasGuruForm = document.getElementById("tugasGuruForm");
const quizGuruForm = document.getElementById("quizGuruForm");
const materiGuruTableBody = document.getElementById("materiGuruTableBody");
const tugasGuruTableBody = document.getElementById("tugasGuruTableBody");
const quizGuruTableBody = document.getElementById("quizGuruTableBody");
const submissionModalTitle = document.getElementById("submissionModalTitle");
const submissionSummary = document.getElementById("submissionSummary");
const submissionTableBody = document.getElementById("submissionTableBody");
const submissionEmptyState = document.getElementById("submissionEmptyState");

const CURRICULUM_MATERI_SEED_KEY = "codeai_materi_curriculum_seed_v2";
const curriculumMateriContents = {
  algoritma: {
    sections: [
      {
        title: "Apa Itu Algoritma",
        body: "Algoritma adalah urutan langkah yang jelas untuk menyelesaikan masalah. Dalam pemrograman, algoritma membantu kita berpikir runtut sebelum memilih bahasa program. Pola paling sederhana adalah input, proses, dan output.",
        points: [
          "Input adalah data awal yang dibutuhkan program.",
          "Proses adalah langkah pengolahan data.",
          "Output adalah hasil akhir yang ditampilkan atau disimpan."
        ],
        exampleTitle: "Contoh alur menghitung luas persegi panjang",
        code: "masukkan panjang\nmasukkan lebar\nluas = panjang x lebar\ntampilkan luas"
      },
      {
        title: "Ciri Algoritma yang Baik",
        body: "Algoritma yang baik harus mudah dipahami, memiliki urutan yang tidak membingungkan, dan berhenti setelah menghasilkan jawaban. Jika langkahnya masih ambigu, program yang dibuat dari algoritma itu biasanya mudah salah.",
        points: [
          "Langkahnya terbatas dan memiliki akhir.",
          "Setiap langkah punya maksud yang jelas.",
          "Hasilnya sesuai dengan masalah yang ingin diselesaikan."
        ]
      },
      {
        title: "Cara Belajar",
        body: "Biasakan menulis langkah dengan bahasa sehari-hari lebih dulu. Setelah itu ubah langkah tersebut menjadi flowchart, pseudocode, lalu kode program."
      }
    ],
    sourceRefs: [
      { label: "Wikipedia - Algorithm", url: "https://en.wikipedia.org/wiki/Algorithm" }
    ]
  },
  flowchart: {
    sections: [
      {
        title: "Apa Itu Flowchart",
        body: "Flowchart adalah diagram yang menggambarkan alur kerja atau alur program. Setiap langkah ditampilkan memakai simbol tertentu, lalu dihubungkan dengan panah agar urutannya mudah dibaca.",
        points: [
          "Oval dipakai untuk mulai dan selesai.",
          "Persegi panjang dipakai untuk proses.",
          "Jajar genjang dipakai untuk input atau output.",
          "Belah ketupat dipakai untuk keputusan seperti ya atau tidak."
        ]
      },
      {
        title: "Kenapa Flowchart Dipakai",
        body: "Flowchart membantu melihat alur program sebelum kode ditulis. Dengan gambar, siswa lebih mudah menemukan langkah yang terlewat, keputusan yang belum jelas, atau proses yang terlalu panjang.",
        exampleTitle: "Contoh alur cek lulus",
        code: "Mulai\ninput nilai\napakah nilai >= 75?\nYa: tampilkan Lulus\nTidak: tampilkan Remedial\nSelesai"
      },
      {
        title: "Tips Membuat Flowchart",
        body: "Mulai dari masalah sederhana. Tulis dulu input dan output, baru tambahkan proses serta keputusan. Pastikan arah panah konsisten dari atas ke bawah atau kiri ke kanan."
      }
    ],
    sourceRefs: [
      { label: "Wikipedia - Flowchart", url: "https://en.wikipedia.org/wiki/Flowchart" }
    ]
  },
  pseudocode: {
    sections: [
      {
        title: "Apa Itu Pseudocode",
        body: "Pseudocode adalah rancangan algoritma yang ditulis dengan bahasa manusia, tetapi disusun seperti kode program. Pseudocode tidak dijalankan komputer; tujuannya membantu manusia memahami alur.",
        points: [
          "Tidak wajib mengikuti sintaks bahasa program tertentu.",
          "Bisa memakai kata seperti input, tampilkan, jika, ulangi, dan selesai.",
          "Cocok dipakai sebelum menulis JavaScript, Python, PHP, atau Java."
        ]
      },
      {
        title: "Contoh Pseudocode",
        body: "Contoh berikut menunjukkan logika sederhana untuk menentukan bilangan genap atau ganjil.",
        exampleTitle: "Cek bilangan genap",
        code: "input angka\njika angka mod 2 sama dengan 0\n  tampilkan Genap\njika tidak\n  tampilkan Ganjil"
      },
      {
        title: "Cara Mengubah ke Kode",
        body: "Setelah pseudocode selesai, ganti kata-kata umum menjadi perintah sesuai bahasa pemrograman. Misalnya 'jika' menjadi if, 'tampilkan' menjadi console.log di JavaScript atau print di Python."
      }
    ],
    sourceRefs: [
      { label: "Wikipedia - Pseudocode", url: "https://en.wikipedia.org/wiki/Pseudocode" }
    ]
  },
  html: {
    sections: [
      {
        title: "Apa Itu HTML",
        body: "HTML adalah bahasa markup untuk menyusun struktur halaman web. HTML memberi tahu browser bagian mana yang menjadi judul, paragraf, gambar, link, daftar, tabel, form, dan bagian halaman lainnya.",
        points: [
          "Tag pembuka dan penutup membungkus isi elemen.",
          "Atribut memberi informasi tambahan pada elemen.",
          "Struktur dokumen biasanya memiliki html, head, dan body."
        ],
        exampleTitle: "Contoh struktur HTML sederhana",
        code: "<!doctype html>\n<html lang=\"id\">\n  <head>\n    <title>Belajar HTML</title>\n  </head>\n  <body>\n    <h1>Halo Dunia</h1>\n    <p>Ini paragraf pertama saya.</p>\n  </body>\n</html>"
      },
      {
        title: "Elemen yang Sering Dipakai",
        body: "Untuk mulai belajar, pahami heading h1 sampai h6, paragraf p, link a, gambar img, list ul dan ol, serta elemen semantik seperti header, main, section, article, dan footer."
      },
      {
        title: "Kesalahan Umum",
        body: "Kesalahan yang sering terjadi adalah lupa menutup tag, salah menaruh nesting, tidak mengisi atribut alt pada gambar, atau memakai heading hanya karena ukurannya besar."
      }
    ],
    sourceRefs: [
      { label: "MDN - Basic HTML syntax", url: "https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Structuring_content/Basic_HTML_syntax" }
    ]
  },
  css: {
    sections: [
      {
        title: "Apa Itu CSS",
        body: "CSS dipakai untuk mengatur tampilan halaman web. Dengan CSS, HTML yang awalnya polos bisa diberi warna, ukuran huruf, jarak, border, layout, animasi, dan tampilan responsif.",
        points: [
          "Selector memilih elemen yang akan diberi style.",
          "Property menentukan bagian yang diubah.",
          "Value menentukan nilai dari property tersebut."
        ],
        exampleTitle: "Contoh CSS dasar",
        code: ".card {\n  background: white;\n  color: #1f2937;\n  padding: 16px;\n  border-radius: 8px;\n}"
      },
      {
        title: "Box Model",
        body: "Setiap elemen HTML bisa dibayangkan sebagai kotak. Kotak itu punya content, padding, border, dan margin. Memahami box model membuat layout lebih mudah dirapikan."
      },
      {
        title: "Layout Responsif",
        body: "Untuk membuat tampilan nyaman di laptop dan HP, gunakan Flexbox atau Grid, lalu atur perubahan layout memakai media query."
      }
    ],
    sourceRefs: [
      { label: "MDN - CSS styling basics", url: "https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Styling_basics" }
    ]
  },
  javascript: {
    sections: [
      {
        title: "Apa Itu JavaScript",
        body: "JavaScript adalah bahasa pemrograman yang membuat halaman web menjadi interaktif. Jika HTML menyusun struktur dan CSS mengatur tampilan, JavaScript mengatur aksi dan perubahan data.",
        points: [
          "Variabel menyimpan data.",
          "Kondisi mengatur keputusan.",
          "Fungsi menyimpan kumpulan perintah.",
          "DOM memungkinkan JavaScript mengubah elemen HTML."
        ],
        exampleTitle: "Contoh event klik",
        code: "const tombol = document.querySelector('#tombol');\nconst hasil = document.querySelector('#hasil');\n\ntombol.addEventListener('click', () => {\n  hasil.textContent = 'Tombol diklik';\n});"
      },
      {
        title: "DOM dan Event",
        body: "DOM adalah representasi halaman HTML di browser. Dengan DOM, JavaScript bisa memilih elemen, mengubah teks, menambah class, membaca input, dan merespons event seperti click atau submit."
      },
      {
        title: "Cara Latihan",
        body: "Mulai dari contoh kecil: tombol menampilkan pesan, form menghitung nilai, atau daftar tugas sederhana. Jangan langsung membuat program besar sebelum paham alur kecilnya."
      }
    ],
    sourceRefs: [
      { label: "MDN - What is JavaScript", url: "https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Scripting/What_is_JavaScript" }
    ]
  },
  python: {
    sections: [
      {
        title: "Apa Itu Python",
        body: "Python adalah bahasa pemrograman yang sintaksnya sederhana dan mudah dibaca. Python cocok untuk belajar dasar logika, otomasi, pengolahan data, web, dan kecerdasan buatan.",
        points: [
          "print digunakan untuk menampilkan output.",
          "input digunakan untuk menerima data dari pengguna.",
          "if, elif, dan else digunakan untuk percabangan.",
          "for dan while digunakan untuk perulangan."
        ],
        exampleTitle: "Contoh percabangan Python",
        code: "nilai = int(input('Masukkan nilai: '))\n\nif nilai >= 75:\n    print('Lulus')\nelse:\n    print('Perlu latihan lagi')"
      },
      {
        title: "Tipe Data Dasar",
        body: "Python dapat mengolah angka, teks, boolean, list, tuple, dictionary, dan banyak tipe data lain. Untuk pemula, mulai dari angka, string, dan list dulu."
      },
      {
        title: "Tips Belajar",
        body: "Perhatikan indentasi. Di Python, spasi di awal baris bukan hiasan, tetapi penanda blok kode."
      }
    ],
    sourceRefs: [
      { label: "Python Docs - Tutorial Introduction", url: "https://docs.python.org/3/tutorial/introduction.html" }
    ]
  },
  php: {
    sections: [
      {
        title: "Apa Itu PHP",
        body: "PHP adalah bahasa pemrograman yang banyak dipakai di server untuk membuat halaman web dinamis. PHP dapat memproses form, mengatur session login, dan berhubungan dengan database.",
        points: [
          "Kode PHP biasanya berjalan di server.",
          "Hasil proses PHP dikirim ke browser sebagai HTML.",
          "PHP sering dipakai bersama MySQL untuk aplikasi web."
        ],
        exampleTitle: "Contoh PHP sederhana",
        code: "<?php\n$nama = 'Siswa';\necho 'Halo, ' . $nama;\n?>"
      },
      {
        title: "Kapan PHP Dipakai",
        body: "PHP dipakai saat web perlu memproses data di server, misalnya register, login, menyimpan nilai, mengambil daftar materi, atau menampilkan data dari database."
      },
      {
        title: "Hal yang Harus Dijaga",
        body: "Saat memakai PHP dengan input pengguna, data harus divalidasi. Saat berhubungan dengan database, gunakan query yang aman agar aplikasi tidak mudah diserang."
      }
    ],
    sourceRefs: [
      { label: "Wikipedia - PHP", url: "https://en.wikipedia.org/wiki/PHP" }
    ]
  },
  java: {
    sections: [
      {
        title: "Apa Itu Java",
        body: "Java adalah bahasa pemrograman yang memakai konsep class dan object. Kode Java biasanya ditulis dalam file .java, dikompilasi, lalu dijalankan oleh Java Virtual Machine.",
        points: [
          "Class adalah cetakan atau wadah program.",
          "Method adalah kumpulan perintah di dalam class.",
          "main adalah titik awal program Java sederhana.",
          "Java perlu JDK untuk compile dan menjalankan program."
        ],
        exampleTitle: "Contoh program Java",
        code: "public class HaloSiswa {\n  public static void main(String[] args) {\n    System.out.println(\"Halo, Java!\");\n  }\n}"
      },
      {
        title: "Konsep Dasar",
        body: "Untuk pemula, pelajari variabel, tipe data, operator, if else, loop, array, method, lalu class dan object secara bertahap."
      },
      {
        title: "Perbedaan dengan Bahasa Script",
        body: "Java perlu proses kompilasi. Jika ada kesalahan sintaks, compiler akan memberi pesan error sebelum program bisa dijalankan."
      }
    ],
    sourceRefs: [
      { label: "Dev.java - Getting Started with Java", url: "https://dev.java/learn/getting-started/" }
    ]
  },
  database: {
    sections: [
      {
        title: "Apa Itu Database",
        body: "Database adalah tempat menyimpan data secara terstruktur. Dalam aplikasi, database membuat data lebih mudah dicari, ditambah, diubah, dihapus, dan diamankan.",
        points: [
          "Tabel menyimpan data sejenis.",
          "Kolom menyimpan jenis informasi.",
          "Baris menyimpan satu data lengkap.",
          "DBMS adalah software untuk mengelola database."
        ]
      },
      {
        title: "Relasi Data",
        body: "Pada database relasional, data disimpan di beberapa tabel yang saling terhubung. Contohnya tabel siswa dapat terhubung dengan tabel nilai melalui id siswa.",
        exampleTitle: "Contoh tabel sederhana",
        code: "tabel_siswa: id_siswa, nama, kelas\ntabel_nilai: id_nilai, id_siswa, mapel, nilai"
      },
      {
        title: "Kenapa Database Penting",
        body: "Tanpa database, aplikasi sulit menyimpan data banyak pengguna secara rapi. Database membantu aplikasi sekolah menyimpan akun, materi, tugas, nilai, dan progres belajar."
      }
    ],
    sourceRefs: [
      { label: "Oracle - What Is a Database", url: "https://www.oracle.com/database/what-is-database/" }
    ]
  },
  mysql: {
    sections: [
      {
        title: "Apa Itu MySQL",
        body: "MySQL adalah sistem manajemen database relasional berbasis SQL. MySQL dipakai untuk menyimpan dan mengolah data dalam tabel yang saling berhubungan.",
        points: [
          "SELECT digunakan untuk membaca data.",
          "INSERT digunakan untuk menambah data.",
          "UPDATE digunakan untuk mengubah data.",
          "DELETE digunakan untuk menghapus data."
        ],
        exampleTitle: "Contoh query dasar",
        code: "SELECT * FROM siswa;\nINSERT INTO siswa (nama, kelas) VALUES ('Alya', 'X RPL');\nUPDATE siswa SET kelas = 'XI RPL' WHERE id = 1;\nDELETE FROM siswa WHERE id = 1;"
      },
      {
        title: "Tabel dan Relasi",
        body: "MySQL menyimpan data dalam tabel. Hubungan antar tabel biasanya dibuat memakai primary key dan foreign key agar data tidak berulang dan lebih mudah dijaga."
      },
      {
        title: "Dipakai di Aplikasi Web",
        body: "MySQL sering dipakai bersama backend seperti PHP, Node.js, Python, atau Java untuk menyimpan akun, konten, transaksi, dan data aplikasi lainnya."
      }
    ],
    sourceRefs: [
      { label: "MySQL Docs - What is MySQL", url: "https://dev.mysql.com/doc/refman/8.4/en/what-is-mysql.html" }
    ]
  }
};

function getCurriculumMateriContent(key) {
  const content = curriculumMateriContents[key] || { sections: [], sourceRefs: [] };
  return {
    sections: content.sections.map((section) => ({
      ...section,
      points: Array.isArray(section.points) ? [...section.points] : []
    })),
    sourceRefs: content.sourceRefs.map((source) => ({ ...source }))
  };
}

const defaultMateriGuru = [
  {
    id: "materi-kurikulum-algoritma",
    kurikulumKey: "algoritma",
    judul: "Dasar Algoritma",
    deskripsi: "Pengenalan langkah logis untuk menyelesaikan masalah sebelum ditulis menjadi program.",
    chatbotContext: "Algoritma adalah urutan langkah untuk menyelesaikan masalah. Mulai dari input, proses, lalu output. Contohnya saat membuat program menghitung nilai akhir, kita perlu tahu data yang masuk, rumus yang dipakai, dan hasil yang ditampilkan.",
    contentSections: getCurriculumMateriContent("algoritma").sections,
    sourceRefs: getCurriculumMateriContent("algoritma").sourceRefs,
    tanggal: "23 Juni 2026",
    sumber: "Kurikulum Informatika",
    link: "",
    dibuatPada: "2026-06-23T08:00:00",
    fileTextContent: ""
  },
  {
    id: "materi-kurikulum-flowchart",
    kurikulumKey: "flowchart",
    judul: "Flowchart",
    deskripsi: "Belajar menggambarkan alur program memakai simbol mulai, proses, keputusan, dan selesai.",
    chatbotContext: "Flowchart adalah gambar alur kerja program. Simbol oval dipakai untuk mulai atau selesai, persegi panjang untuk proses, jajar genjang untuk input atau output, dan belah ketupat untuk keputusan seperti ya atau tidak.",
    contentSections: getCurriculumMateriContent("flowchart").sections,
    sourceRefs: getCurriculumMateriContent("flowchart").sourceRefs,
    tanggal: "24 Juni 2026",
    sumber: "Kurikulum Informatika",
    link: "",
    dibuatPada: "2026-06-24T08:00:00",
    fileTextContent: ""
  },
  {
    id: "materi-kurikulum-pseudocode",
    kurikulumKey: "pseudocode",
    judul: "Pseudocode",
    deskripsi: "Menulis rancangan algoritma dengan bahasa sederhana sebelum masuk ke kode program.",
    chatbotContext: "Pseudocode adalah cara menulis logika program dengan bahasa manusia yang rapi. Tujuannya agar alur program mudah dipahami sebelum dibuat memakai bahasa pemrograman seperti Python, JavaScript, PHP, atau Java.",
    contentSections: getCurriculumMateriContent("pseudocode").sections,
    sourceRefs: getCurriculumMateriContent("pseudocode").sourceRefs,
    tanggal: "25 Juni 2026",
    sumber: "Kurikulum Informatika",
    link: "",
    dibuatPada: "2026-06-25T08:00:00",
    fileTextContent: ""
  },
  {
    id: "materi-kurikulum-html",
    kurikulumKey: "html",
    judul: "HTML",
    deskripsi: "Mempelajari struktur halaman web menggunakan tag, heading, paragraf, link, gambar, dan elemen semantik.",
    chatbotContext: "HTML adalah kerangka halaman web. Tag seperti h1, p, a, img, header, main, section, dan footer dipakai untuk menyusun isi halaman agar browser dan pembaca mudah memahami struktur kontennya.",
    contentSections: getCurriculumMateriContent("html").sections,
    sourceRefs: getCurriculumMateriContent("html").sourceRefs,
    tanggal: "26 Juni 2026",
    sumber: "Kurikulum Informatika",
    link: "",
    dibuatPada: "2026-06-26T08:00:00",
    fileTextContent: ""
  },
  {
    id: "materi-kurikulum-css",
    kurikulumKey: "css",
    judul: "CSS",
    deskripsi: "Mengatur tampilan web seperti warna, ukuran, jarak, layout, dan responsivitas.",
    chatbotContext: "CSS dipakai untuk mengatur tampilan HTML. Dengan CSS, kita bisa mengubah warna, font, margin, padding, ukuran elemen, serta membuat layout memakai Flexbox, Grid, dan media query agar halaman nyaman di layar berbeda.",
    contentSections: getCurriculumMateriContent("css").sections,
    sourceRefs: getCurriculumMateriContent("css").sourceRefs,
    tanggal: "27 Juni 2026",
    sumber: "Kurikulum Informatika",
    link: "",
    dibuatPada: "2026-06-27T08:00:00",
    fileTextContent: ""
  },
  {
    id: "materi-kurikulum-javascript",
    kurikulumKey: "javascript",
    judul: "JavaScript",
    deskripsi: "Membuat halaman web menjadi interaktif dengan variabel, kondisi, fungsi, DOM, dan event.",
    chatbotContext: "JavaScript membuat halaman web bisa merespons aksi pengguna. Contohnya tombol yang diklik, form yang divalidasi, teks yang berubah, atau data yang diproses langsung di browser.",
    contentSections: getCurriculumMateriContent("javascript").sections,
    sourceRefs: getCurriculumMateriContent("javascript").sourceRefs,
    tanggal: "29 Juni 2026",
    sumber: "Kurikulum Informatika",
    link: "",
    dibuatPada: "2026-06-29T08:00:00",
    fileTextContent: ""
  },
  {
    id: "materi-kurikulum-python",
    kurikulumKey: "python",
    judul: "Python",
    deskripsi: "Dasar pemrograman Python untuk variabel, input, output, percabangan, perulangan, dan fungsi.",
    chatbotContext: "Python adalah bahasa pemrograman yang mudah dibaca. Cocok untuk belajar dasar logika seperti variabel, input, output, if else, loop, list, dan function karena penulisannya sederhana.",
    contentSections: getCurriculumMateriContent("python").sections,
    sourceRefs: getCurriculumMateriContent("python").sourceRefs,
    tanggal: "30 Juni 2026",
    sumber: "Kurikulum Informatika",
    link: "",
    dibuatPada: "2026-06-30T08:00:00",
    fileTextContent: ""
  },
  {
    id: "materi-kurikulum-php",
    kurikulumKey: "php",
    judul: "PHP",
    deskripsi: "Mengenal pemrograman server-side untuk membuat halaman web dinamis dan mengolah data form.",
    chatbotContext: "PHP berjalan di server. PHP sering dipakai untuk menerima data form, memproses login, mengambil data dari database, lalu mengirim hasilnya menjadi halaman web untuk pengguna.",
    contentSections: getCurriculumMateriContent("php").sections,
    sourceRefs: getCurriculumMateriContent("php").sourceRefs,
    tanggal: "01 Juli 2026",
    sumber: "Kurikulum Informatika",
    link: "",
    dibuatPada: "2026-07-01T08:00:00",
    fileTextContent: ""
  },
  {
    id: "materi-kurikulum-java",
    kurikulumKey: "java",
    judul: "Java",
    deskripsi: "Pengenalan bahasa Java, class, object, method, tipe data, dan struktur program dasar.",
    chatbotContext: "Java adalah bahasa pemrograman berbasis object. Dalam Java, program biasanya disusun dari class dan method. Siswa perlu memahami tipe data, variabel, percabangan, perulangan, dan konsep object secara bertahap.",
    contentSections: getCurriculumMateriContent("java").sections,
    sourceRefs: getCurriculumMateriContent("java").sourceRefs,
    tanggal: "02 Juli 2026",
    sumber: "Kurikulum Informatika",
    link: "",
    dibuatPada: "2026-07-02T08:00:00",
    fileTextContent: ""
  },
  {
    id: "materi-kurikulum-database",
    kurikulumKey: "database",
    judul: "Database",
    deskripsi: "Memahami fungsi database, tabel, baris, kolom, relasi data, dan pentingnya penyimpanan terstruktur.",
    chatbotContext: "Database adalah tempat menyimpan data secara teratur. Data disusun dalam tabel, kolom, dan baris. Relasi dipakai agar data antar tabel bisa terhubung, misalnya tabel siswa dengan tabel nilai.",
    contentSections: getCurriculumMateriContent("database").sections,
    sourceRefs: getCurriculumMateriContent("database").sourceRefs,
    tanggal: "03 Juli 2026",
    sumber: "Kurikulum Informatika",
    link: "",
    dibuatPada: "2026-07-03T08:00:00",
    fileTextContent: ""
  },
  {
    id: "materi-kurikulum-mysql",
    kurikulumKey: "mysql",
    judul: "MySQL",
    deskripsi: "Belajar perintah SQL dasar untuk membuat, membaca, mengubah, dan menghapus data.",
    chatbotContext: "MySQL adalah sistem database relasional. Perintah dasar yang sering dipakai adalah SELECT untuk membaca data, INSERT untuk menambah data, UPDATE untuk mengubah data, dan DELETE untuk menghapus data.",
    contentSections: getCurriculumMateriContent("mysql").sections,
    sourceRefs: getCurriculumMateriContent("mysql").sourceRefs,
    tanggal: "06 Juli 2026",
    sumber: "Kurikulum Informatika",
    link: "",
    dibuatPada: "2026-07-06T08:00:00",
    fileTextContent: ""
  }
];

function normalizeMateriTopicText(value) {
  return String(value || "")
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function getMateriCurriculumKey(item = {}) {
  const explicitKey = normalizeMateriTopicText(item.kurikulumKey);
  if (explicitKey) return explicitKey;

  const haystack = normalizeMateriTopicText(`${item.judul || ""} ${item.deskripsi || ""} ${item.chatbotContext || ""}`);
  if (!haystack) return "";
  if (haystack.includes("mysql")) return "mysql";
  if (haystack.includes("database") || haystack.includes("basis data")) return "database";
  if (haystack.includes("javascript") || /\bjs\b/.test(haystack) || haystack.includes("dom")) return "javascript";
  if (haystack.includes("java")) return "java";
  if (haystack.includes("php")) return "php";
  if (haystack.includes("python")) return "python";
  if (haystack.includes("css") || haystack.includes("flexbox") || haystack.includes("grid")) return "css";
  if (haystack.includes("html") || haystack.includes("semantik")) return "html";
  if (haystack.includes("pseudocode")) return "pseudocode";
  if (haystack.includes("flowchart")) return "flowchart";
  if (haystack.includes("algoritma") || haystack.includes("algorithm")) return "algoritma";
  return "";
}

function normalizeMateriContentSectionsForSeed(value) {
  return Array.isArray(value)
    ? value.filter((section) => section && typeof section === "object")
    : [];
}

function normalizeMateriSourceRefsForSeed(value) {
  return Array.isArray(value)
    ? value.filter((source) => source && typeof source === "object" && (source.label || source.url))
    : [];
}

function mergeMateriCurriculumDefaults(items = []) {
  const sourceItems = Array.isArray(items) ? items.filter(Boolean) : [];
  const defaultById = new Map(defaultMateriGuru.map((item) => [String(item.id || ""), item]));
  const defaultByTopic = new Map(defaultMateriGuru.map((item) => [getMateriCurriculumKey(item), item]));
  const enrichedItems = sourceItems.map((item) => {
    const defaultItem = defaultById.get(String(item.id || "")) || defaultByTopic.get(getMateriCurriculumKey(item));
    if (!defaultItem) return item;

    return {
      ...item,
      kurikulumKey: item.kurikulumKey || defaultItem.kurikulumKey,
      chatbotContext: item.chatbotContext || defaultItem.chatbotContext || "",
      contentSections: normalizeMateriContentSectionsForSeed(item.contentSections).length
        ? item.contentSections
        : defaultItem.contentSections || [],
      sourceRefs: normalizeMateriSourceRefsForSeed(item.sourceRefs).length
        ? item.sourceRefs
        : defaultItem.sourceRefs || [],
      fileTextContent: item.fileTextContent || defaultItem.fileTextContent || ""
    };
  });
  const existingIds = new Set(enrichedItems.map((item) => String(item.id || "")));
  const existingTopicKeys = new Set(
    enrichedItems
      .map(getMateriCurriculumKey)
      .filter(Boolean)
  );

  const additions = defaultMateriGuru
    .filter((item) => !existingIds.has(item.id) && !existingTopicKeys.has(getMateriCurriculumKey(item)))
    .map((item) => ({ ...item }));

  return [...enrichedItems, ...additions];
}

function isLegacyDemoMateriSet(items = []) {
  if (!Array.isArray(items) || items.length !== 4) return false;
  const legacyTitles = new Set([
    "dasar html semantik",
    "css flexbox untuk layout",
    "javascript dom event",
    "intro debugging browser"
  ]);

  return items.every((item) => legacyTitles.has(normalizeMateriTopicText(item.judul)));
}

function ensureCurriculumMateriSeed() {
  try {
    const stored = window.localStorage.getItem(STORAGE_KEYS.materi);
    if (!stored) {
      window.localStorage.setItem(STORAGE_KEYS.materi, JSON.stringify(defaultMateriGuru));
      window.localStorage.setItem(CURRICULUM_MATERI_SEED_KEY, "1");
      return;
    }

    const parsedItems = JSON.parse(stored);
    if (!Array.isArray(parsedItems)) {
      window.localStorage.setItem(STORAGE_KEYS.materi, JSON.stringify(defaultMateriGuru));
      window.localStorage.setItem(CURRICULUM_MATERI_SEED_KEY, "1");
      return;
    }

    if (window.localStorage.getItem(CURRICULUM_MATERI_SEED_KEY) === "1") return;

    if (isLegacyDemoMateriSet(parsedItems)) {
      window.localStorage.setItem(STORAGE_KEYS.materi, JSON.stringify(defaultMateriGuru));
      window.localStorage.setItem(CURRICULUM_MATERI_SEED_KEY, "1");
      return;
    }

    const mergedItems = mergeMateriCurriculumDefaults(parsedItems);
    if (mergedItems.length !== parsedItems.length) {
      window.localStorage.setItem(STORAGE_KEYS.materi, JSON.stringify(mergedItems));
    }
    window.localStorage.setItem(CURRICULUM_MATERI_SEED_KEY, "1");
  } catch {
    try {
      window.localStorage.setItem(STORAGE_KEYS.materi, JSON.stringify(defaultMateriGuru));
      window.localStorage.setItem(CURRICULUM_MATERI_SEED_KEY, "1");
    } catch {
      // Browser menolak penyimpanan lokal, jadi halaman akan memakai fallback default.
    }
  }
}

window.CodeBuddyDefaultMateriGuru = defaultMateriGuru;
window.CodeBuddyMergeMateriDefaults = mergeMateriCurriculumDefaults;
ensureCurriculumMateriSeed();

const defaultTugasGuru = [
  {
    id: "tugas-1",
    judul: "Landing Page Responsive",
    deskripsi: "Buat landing page responsive menggunakan HTML dan CSS.",
    deadline: "20 April 2026, 23:59",
    deadlineTanggal: "2026-04-20",
    deadlineJam: "23:59",
    status: "Aktif",
    submissions: [
      { nama: "Raka Pratama", waktu: "18 April 2026, 20:14", status: "Sudah dinilai", catatan: "Layout rapi dan responsif." },
      { nama: "Alya Putri", waktu: "19 April 2026, 08:42", status: "Menunggu review", catatan: "Masih perlu perbaikan spacing hero section." },
      { nama: "Naufal Akbar", waktu: "19 April 2026, 21:03", status: "Sudah dinilai", catatan: "Navigasi mobile sudah berjalan baik." }
    ]
  },
  {
    id: "tugas-2",
    judul: "Validasi Form JavaScript",
    deskripsi: "Implementasikan validasi input pada form interaktif.",
    deadline: "22 April 2026, 20:00",
    deadlineTanggal: "2026-04-22",
    deadlineJam: "20:00",
    status: "Draft",
    submissions: []
  },
  {
    id: "tugas-3",
    judul: "Mini Project To-Do List",
    deskripsi: "Bangun to-do list sederhana dengan JavaScript.",
    deadline: "25 April 2026, 21:30",
    deadlineTanggal: "2026-04-25",
    deadlineJam: "21:30",
    status: "Terpublikasi",
    submissions: [
      { nama: "Fina Maharani", waktu: "24 April 2026, 17:30", status: "Menunggu review", catatan: "Fitur tambah dan hapus tugas sudah aktif." },
      { nama: "Dimas Saputra", waktu: "24 April 2026, 19:11", status: "Sudah dinilai", catatan: "Interaksi sudah lengkap dan bersih." }
    ]
  },
  {
    id: "tugas-4",
    judul: "Ringkasan Konsep Fetch API",
    deskripsi: "Tuliskan ringkasan konsep penggunaan fetch API.",
    deadline: "28 April 2026, 19:00",
    deadlineTanggal: "2026-04-28",
    deadlineJam: "19:00",
    status: "Aktif",
    submissions: [
      { nama: "Salsa Anindya", waktu: "27 April 2026, 15:09", status: "Menunggu review", catatan: "Ringkasan jelas, contoh kode masih bisa ditambah." }
    ]
  }
];

const defaultQuizGuru = [
  { id: "quiz-1", judul: "Quiz Dasar HTML", jumlahSoal: 10, status: "Aktif", questions: [{ question: "Apa fungsi tag <a>?", options: ["Link", "Gambar", "Judul", "Form"], answer: "A" }] },
  { id: "quiz-2", judul: "Quiz CSS Layout", jumlahSoal: 12, status: "Revisi", questions: [{ question: "Property untuk mengaktifkan Flexbox?", options: ["display:flex", "position:flex", "layout:flex", "grid:flex"], answer: "A" }] },
  { id: "quiz-3", judul: "Quiz JavaScript DOM", jumlahSoal: 8, status: "Draft", questions: [{ question: "Method memilih elemen berdasarkan id?", options: ["querySelector", "getElementById", "getElementsByTagName", "findElement"], answer: "B" }] },
  { id: "quiz-4", judul: "Quiz Logika Percabangan", jumlahSoal: 15, status: "Aktif", questions: [{ question: "Percabangan dasar di JavaScript menggunakan?", options: ["loop", "array", "if else", "object"], answer: "C" }] }
];

const MAX_LOCAL_MATERI_FILE_SIZE = 2 * 1024 * 1024;
const MAX_TUGAS_ATTACHMENT_FILE_SIZE = 3 * 1024 * 1024;
const DEFAULT_MATERI_UPLOAD_TEXT = "Belum ada file dipilih. Format: PDF, DOCX, PPT, ZIP, TXT. Maks. 2 MB untuk database dan fallback lokal.";
const DEFAULT_TUGAS_UPLOAD_TEXT = "Klik untuk memilih file lampiran tugas. Format: PDF, DOCX, ZIP, TXT, JPG, PNG. Maks. 3 MB.";
const MAX_MATERI_CHATBOT_TEXT_LENGTH = 12000;

function formatFileSize(size = 0) {
  if (!size) return "0 KB";
  if (size >= 1024 * 1024) return `${(size / (1024 * 1024)).toFixed(2)} MB`;
  return `${Math.max(1, Math.round(size / 1024))} KB`;
}

function getMimeTypeFromName(fileName = "") {
  const extension = fileName.split(".").pop()?.toLowerCase() || "";
  const mimeMap = {
    pdf: "application/pdf",
    txt: "text/plain",
    md: "text/markdown",
    json: "application/json",
    csv: "text/csv",
    jpg: "image/jpeg",
    jpeg: "image/jpeg",
    png: "image/png",
    gif: "image/gif",
    webp: "image/webp",
    svg: "image/svg+xml",
    doc: "application/msword",
    docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    ppt: "application/vnd.ms-powerpoint",
    pptx: "application/vnd.openxmlformats-officedocument.presentationml.presentation",
    zip: "application/zip",
    rar: "application/vnd.rar"
  };

  return mimeMap[extension] || "application/octet-stream";
}

function getMateriStoredFilePayload(item = {}) {
  return {
    fileData: item.fileData || "",
    fileName: item.fileName || "",
    fileType: item.fileType || (item.fileName ? getMimeTypeFromName(item.fileName) : ""),
    fileSize: Number(item.fileSize) || 0,
    fileTextContent: item.fileTextContent || "",
    filePageMap: Array.isArray(item.filePageMap) ? item.filePageMap : [],
    pageCount: Number(item.pageCount) || 0,
    imagePages: Array.isArray(item.imagePages)
      ? item.imagePages.map((pageNumber) => Number(pageNumber)).filter((pageNumber) => Number.isInteger(pageNumber) && pageNumber > 0)
      : []
  };
}

function getTugasStoredAttachmentPayload(item = {}) {
  return {
    attachmentFileData: item.attachmentFileData || "",
    attachmentFileName: item.attachmentFileName || "",
    attachmentFileType: item.attachmentFileType || (item.attachmentFileName ? getMimeTypeFromName(item.attachmentFileName) : ""),
    attachmentFileSize: Number(item.attachmentFileSize) || 0
  };
}

function canExtractMateriText(fileName = "", fileType = "") {
  const extension = fileName.split(".").pop()?.toLowerCase() || "";
  const normalizedType = String(fileType || "").toLowerCase();
  return (
    normalizedType.startsWith("text/") ||
    normalizedType.includes("json") ||
    normalizedType.includes("xml") ||
    ["txt", "md", "json", "csv", "svg", "xml", "html", "htm"].includes(extension)
  );
}

function sanitizeMateriTextContent(text) {
  return String(text || "")
    .replace(/\r/g, "")
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim()
    .slice(0, MAX_MATERI_CHATBOT_TEXT_LENGTH);
}

function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = () => resolve(String(reader.result || ""));
    reader.onerror = () => reject(new Error("File materi gagal dibaca. Coba pilih ulang file-nya."));
    reader.readAsDataURL(file);
  });
}

function readFileAsText(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = () => resolve(String(reader.result || ""));
    reader.onerror = () => reject(new Error("Teks materi gagal dibaca dari file yang diunggah."));
    reader.readAsText(file);
  });
}

async function buildMateriFilePayload(file) {
  if (!file) return getMateriStoredFilePayload();

  if (file.size > MAX_LOCAL_MATERI_FILE_SIZE) {
    throw new Error("Untuk versi lokal ini, file materi maksimal 2 MB. Jika file lebih besar, gunakan link materi saja.");
  }

  const fileData = await readFileAsDataUrl(file);
  let fileTextContent = "";
  let filePageMap = [];
  let pageCount = 0;
  let imagePages = [];
  const pdfUtils = window.materiPdfUtils;

  if (pdfUtils?.isPdfFile?.(file.name, file.type)) {
    try {
      const pdfPayload = await pdfUtils.extractPdfKnowledgeFromDataUrl(fileData);
      fileTextContent = sanitizeMateriTextContent(pdfPayload.fileTextContent || "");
      filePageMap = Array.isArray(pdfPayload.filePageMap) ? pdfPayload.filePageMap : [];
      pageCount = Number(pdfPayload.pageCount) || 0;
      imagePages = Array.isArray(pdfPayload.imagePages)
        ? pdfPayload.imagePages
          .map((pageNumber) => Number(pageNumber))
          .filter((pageNumber) => Number.isInteger(pageNumber) && pageNumber > 0)
        : [];
    } catch {
      fileTextContent = "";
      filePageMap = [];
      pageCount = 0;
      imagePages = [];
    }
  } else if (canExtractMateriText(file.name, file.type)) {
    try {
      fileTextContent = sanitizeMateriTextContent(await readFileAsText(file));
    } catch {
      fileTextContent = "";
    }
  }

  return {
    fileData,
    fileName: file.name || "materi",
    fileType: file.type || getMimeTypeFromName(file.name),
    fileSize: file.size || 0,
    fileTextContent,
    filePageMap,
    pageCount,
    imagePages
  };
}

async function buildTugasAttachmentPayload(file) {
  if (!file) return getTugasStoredAttachmentPayload();

  if (file.size > MAX_TUGAS_ATTACHMENT_FILE_SIZE) {
    throw new Error(`File lampiran tugas maksimal ${formatFileSize(MAX_TUGAS_ATTACHMENT_FILE_SIZE)} agar bisa disimpan ke backend.`);
  }

  return {
    attachmentFileData: await readFileAsDataUrl(file),
    attachmentFileName: file.name || "lampiran-tugas",
    attachmentFileType: file.type || getMimeTypeFromName(file.name),
    attachmentFileSize: file.size || 0
  };
}

if (fileUploadInput && fileUploadText && fileUploadCard) {
  fileUploadInput.addEventListener("change", () => {
    const selectedFile = fileUploadInput.files?.[0];

    if (selectedFile) {
      fileUploadText.textContent = `${selectedFile.name} dipilih (${formatFileSize(selectedFile.size)}).`;
      fileUploadCard.classList.add("is-selected");
    } else {
      fileUploadText.textContent = DEFAULT_MATERI_UPLOAD_TEXT;
      fileUploadCard.classList.remove("is-selected");
    }
  });
}

if (tugasGuruUploadInput && tugasGuruUploadArea) {
  tugasGuruUploadArea.addEventListener("click", () => tugasGuruUploadInput.click());
  tugasGuruUploadArea.addEventListener("dragover", (event) => {
    event.preventDefault();
    tugasGuruUploadArea.classList.add("dragover");
  });
  tugasGuruUploadArea.addEventListener("dragleave", () => {
    tugasGuruUploadArea.classList.remove("dragover");
  });
  tugasGuruUploadArea.addEventListener("drop", (event) => {
    event.preventDefault();
    tugasGuruUploadArea.classList.remove("dragover");
    if (event.dataTransfer?.files?.length) {
      tugasGuruUploadInput.files = event.dataTransfer.files;
      tugasGuruUploadInput.dispatchEvent(new Event("change"));
    }
  });

  tugasGuruUploadInput.addEventListener("change", () => {
    const selectedFile = tugasGuruUploadInput.files?.[0];
    if (!selectedFile) {
      if (tugasGuruUploadText) tugasGuruUploadText.textContent = DEFAULT_TUGAS_UPLOAD_TEXT;
      tugasGuruFileSelected?.classList.add("hidden");
      return;
    }

    if (tugasGuruUploadText) {
      tugasGuruUploadText.textContent = "File lampiran siap disimpan bersama tugas.";
    }
    if (tugasGuruFileSelected) {
      tugasGuruFileSelected.textContent = `${selectedFile.name} (${formatFileSize(selectedFile.size)})`;
      tugasGuruFileSelected.classList.remove("hidden");
    }
  });
}

function updateQuestionCardTitles() {
  if (!questionBuilderList) return;

  const cards = questionBuilderList.querySelectorAll("[data-question-card]");
  cards.forEach((card, index) => {
    const title = card.querySelector(".question-card-head h3");
    if (title) {
      title.textContent = `Soal ${index + 1}`;
    }
  });
}

function loadStoredItems(key, defaultItems) {
  try {
    const stored = window.localStorage.getItem(key);
    if (!stored) {
      window.localStorage.setItem(key, JSON.stringify(defaultItems));
      return [...defaultItems];
    }

    const parsedItems = JSON.parse(stored);
    if (key === STORAGE_KEYS.materi) {
      return parsedItems.map((item, index) => ({
        ...item,
        id: item.id || `materi-${Date.now()}-${index}`,
        kurikulumKey: item.kurikulumKey || getMateriCurriculumKey(item),
        judul: item.judul || "Materi Baru",
        deskripsi: item.deskripsi || "",
        tanggal: item.tanggal || formatReadableDate(new Date().toISOString()),
        sumber: item.sumber || "Materi Baru",
        link: item.link || "",
        fileData: item.fileData || "",
        fileName: item.fileName || "",
        fileType: item.fileType || (item.fileName ? getMimeTypeFromName(item.fileName) : ""),
        fileSize: Number(item.fileSize) || 0,
        chatbotContext: item.chatbotContext || "",
        contentSections: normalizeMateriContentSectionsForSeed(item.contentSections),
        sourceRefs: normalizeMateriSourceRefsForSeed(item.sourceRefs),
        fileTextContent: item.fileTextContent || "",
        filePageMap: Array.isArray(item.filePageMap) ? item.filePageMap : [],
        pageCount: Number(item.pageCount) || 0,
        imagePages: Array.isArray(item.imagePages)
          ? item.imagePages.map((pageNumber) => Number(pageNumber)).filter((pageNumber) => Number.isInteger(pageNumber) && pageNumber > 0)
          : [],
        dibuatPada: item.dibuatPada || ""
      }));
    }

    if (key === STORAGE_KEYS.tugas) {
      return parsedItems.map((item, index) => ({
        ...item,
        id: item.id || `tugas-${Date.now()}-${index}`,
        judul: item.judul || "Tugas Baru",
        deskripsi: item.deskripsi || "",
        deadline: item.deadline || "-",
        deadlineTanggal: item.deadlineTanggal || "",
        deadlineJam: item.deadlineJam || "",
        status: item.status || "Draft",
        attachmentFileData: item.attachmentFileData || "",
        attachmentFileName: item.attachmentFileName || "",
        attachmentFileType: item.attachmentFileType || (item.attachmentFileName ? getMimeTypeFromName(item.attachmentFileName) : ""),
        attachmentFileSize: Number(item.attachmentFileSize) || 0,
        submissions: item.submissions || [],
        dibuatPada: item.dibuatPada || ""
      }));
    }

    if (key === STORAGE_KEYS.quiz) {
      return parsedItems.map((item, index) => ({
        ...item,
        id: item.id || `quiz-${Date.now()}-${index}`,
        judul: item.judul || "Quiz Baru",
        jumlahSoal: item.jumlahSoal || item.questions?.length || 1,
        status: item.status || "Draft",
        questions: item.questions || [],
        dibuatPada: item.dibuatPada || ""
      }));
    }

    return parsedItems;
  } catch (error) {
    return [...defaultItems];
  }
}

function saveStoredItems(key, items) {
  window.localStorage.setItem(key, JSON.stringify(items));
}

function compactContentItemForLocalStorage(type, item) {
  if (type !== "tugas" || !item?.attachmentFileData) return item;

  return {
    ...item,
    attachmentFileData: "",
    _localAttachmentStatus: "server-only",
    _localAttachmentMessage: "Lampiran lengkap tersimpan di backend. Muat ulang data ketika backend aktif untuk membuka file."
  };
}

function saveStoredItemsWithFallback(key, items, type = "") {
  try {
    saveStoredItems(key, items);
    return { saved: true, compacted: false };
  } catch (error) {
    const compactItems = Array.isArray(items)
      ? items.map((item) => compactContentItemForLocalStorage(type, item))
      : items;
    const hasCompactItem = Array.isArray(items) && compactItems.some((item, index) => item !== items[index]);

    if (!hasCompactItem) throw error;

    saveStoredItems(key, compactItems);
    return { saved: true, compacted: true, error };
  }
}

const CONTENT_DEFAULTS = {
  materi: defaultMateriGuru,
  tugas: defaultTugasGuru,
  quiz: defaultQuizGuru
};

let hasShownContentServerWarning = false;

function getContentStorageKey(type) {
  return STORAGE_KEYS[type] || "";
}

function showContentServerWarning() {
  if (hasShownContentServerWarning) return;
  hasShownContentServerWarning = true;
  window.alert("Data sudah tersimpan di browser, tetapi belum berhasil masuk database. Pastikan sudah login, backend berjalan, dan schema database sudah di-update.");
}

async function refreshContentFromApi(type) {
  const client = window.CodeBuddyContentClient;
  const storageKey = getContentStorageKey(type);
  if (!client || !storageKey) return false;

  try {
    await syncPendingContentToApi(type);
    const items = await client.fetchItems(type);
    if (type === "materi") renderMateriGuruTable(items);
    if (type === "tugas") renderTugasGuruTable(items);
    if (type === "quiz") renderQuizGuruTable(items);
    window.ContentPageStats?.refresh?.();
    return true;
  } catch {
    return false;
  }
}

function stripContentSyncMeta(item) {
  const {
    _syncStatus,
    _syncError,
    ...cleanItem
  } = item || {};
  return cleanItem;
}

async function syncPendingContentToApi(type) {
  const client = window.CodeBuddyContentClient;
  const storageKey = getContentStorageKey(type);
  if (!client || !storageKey) return 0;

  const items = loadStoredItems(storageKey, CONTENT_DEFAULTS[type]);
  const pendingItems = items.filter((item) => item?._syncStatus === "pending" && item.id);
  if (!pendingItems.length) return 0;

  let syncedCount = 0;
  for (const pendingItem of pendingItems) {
    try {
      const savedItem = await client.saveItem(type, stripContentSyncMeta(pendingItem));
      const itemIndex = items.findIndex((entry) => entry.id === pendingItem.id);
      if (itemIndex >= 0) {
        items[itemIndex] = {
          ...stripContentSyncMeta(items[itemIndex]),
          ...savedItem
        };
      }
      syncedCount += 1;
    } catch {
      break;
    }
  }

  if (syncedCount > 0) {
    saveStoredItemsWithFallback(storageKey, items, type);
  }

  return syncedCount;
}

async function saveContentItemToApi(type, item) {
  const client = window.CodeBuddyContentClient;
  const storageKey = getContentStorageKey(type);
  if (!client || !storageKey || !item?.id) return false;

  let savedItem;
  try {
    savedItem = await client.saveItem(type, stripContentSyncMeta(item));
  } catch (error) {
    const items = loadStoredItems(storageKey, CONTENT_DEFAULTS[type]);
    const itemIndex = items.findIndex((entry) => entry.id === item.id);
    const pendingItem = {
      ...item,
      _syncStatus: "pending",
      _syncError: error?.message || "Belum berhasil tersimpan ke database."
    };

    if (itemIndex >= 0) {
      items[itemIndex] = {
        ...items[itemIndex],
        ...pendingItem
      };
    } else {
      items.unshift(pendingItem);
    }

    try {
      saveStoredItemsWithFallback(storageKey, items, type);
    } catch {
      // Abaikan, data lokal awal sudah disimpan oleh caller.
    }

    showContentServerWarning();
    return false;
  }

  const items = loadStoredItems(storageKey, CONTENT_DEFAULTS[type]);
  const itemIndex = items.findIndex((entry) => entry.id === savedItem.id);

  if (itemIndex >= 0) {
    items[itemIndex] = {
      ...stripContentSyncMeta(items[itemIndex]),
      ...savedItem
    };
  } else {
    items.unshift(savedItem);
  }

  try {
    saveStoredItemsWithFallback(storageKey, items, type);
  } catch {
    // Backend sudah berhasil menyimpan data; abaikan hanya salinan lokal browser.
  }

  return true;
}

async function deleteContentItemFromApi(type, itemId) {
  const client = window.CodeBuddyContentClient;
  if (!client || !itemId) return false;

  try {
    await client.deleteItem(type, itemId);
    return true;
  } catch {
    showContentServerWarning();
    return false;
  }
}

function formatReadableDate(dateValue) {
  if (!dateValue) return "-";
  const date = new Date(dateValue);
  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "long",
    year: "numeric"
  }).format(date);
}

function getStatusClass(status) {
  if (status === "Terpublikasi" || status === "Selesai") return "success";
  if (status === "Aktif" || status === "Menunggu review") return "warning";
  if (status === "Draft" || status === "Revisi") return "info";
  return "success";
}

function renderMateriGuruTable(items = loadStoredItems(STORAGE_KEYS.materi, defaultMateriGuru)) {
  if (!materiGuruTableBody) return;

  if (!items.length) {
    materiGuruTableBody.innerHTML = '<tr><td colspan="4" class="table-empty">Belum ada materi yang dibuat.</td></tr>';
    return;
  }

  materiGuruTableBody.innerHTML = items
    .map(
      (item) => `
        <tr>
          <td>
            <div class="table-item">
              <strong>${item.judul}</strong>
              <p>${item.deskripsi || "Belum ada deskripsi materi."}</p>
              ${item.fileName
                ? `<div class="table-footnote"><i class="fa-regular fa-file-lines"></i> File: ${item.fileName}</div>`
                : item.link
                  ? `<div class="table-footnote"><i class="fa-solid fa-link"></i> Link materi tersedia</div>`
                  : ""
              }
            </div>
          </td>
          <td><span class="table-chip"><i class="fa-regular fa-calendar"></i> ${item.tanggal}</span></td>
          <td><span class="source-pill">${item.sumber}</span></td>
          <td class="text-right">
            <div class="table-actions table-actions-end">
              <button class="action-btn edit" data-edit-type="materi" data-edit-id="${item.id}"><i class="fa-solid fa-pen"></i></button>
              <button class="action-btn delete" data-delete-type="materi" data-delete-id="${item.id}"><i class="fa-solid fa-trash"></i></button>
            </div>
          </td>
        </tr>
      `
    )
    .join("");
}

function renderTugasGuruTable(items = loadStoredItems(STORAGE_KEYS.tugas, defaultTugasGuru)) {
  if (!tugasGuruTableBody) return;

  if (!items.length) {
    tugasGuruTableBody.innerHTML = '<tr><td colspan="5" class="table-empty">Belum ada tugas yang dibuat.</td></tr>';
    return;
  }

  tugasGuruTableBody.innerHTML = items
    .map(
      (item) => `
        <tr>
          <td>
            <div class="table-item">
              <strong>${item.judul}</strong>
              <p>${item.deskripsi || "Belum ada deskripsi tugas."}</p>
              <div class="table-footnote"><i class="fa-solid fa-users"></i> ${item.submissions?.length || 0} pengumpulan tercatat</div>
              ${item.attachmentFileName
                ? `<div class="table-footnote"><i class="fa-solid fa-paperclip"></i> Lampiran: ${item.attachmentFileName}${item.attachmentFileData ? ` (${formatFileSize(item.attachmentFileSize)})` : " (file di backend)"}</div>`
                : ""
              }
            </div>
          </td>
          <td><span class="table-chip"><i class="fa-regular fa-clock"></i> ${item.deadline}</span></td>
          <td><span class="status-badge ${getStatusClass(item.status)}">${item.status}</span></td>
          <td>
            <div class="table-actions">
              <button class="btn btn-soft btn-table" data-view-submissions="${item.id}">Lihat Pengumpulan</button>
            </div>
          </td>
          <td class="text-right">
            <div class="table-actions table-actions-end">
              <button class="action-btn edit" data-edit-type="tugas" data-edit-id="${item.id}"><i class="fa-solid fa-pen"></i></button>
              <button class="action-btn delete" data-delete-type="tugas" data-delete-id="${item.id}"><i class="fa-solid fa-trash"></i></button>
            </div>
          </td>
        </tr>
      `
    )
    .join("");
}

function renderQuizGuruTable(items = loadStoredItems(STORAGE_KEYS.quiz, defaultQuizGuru)) {
  if (!quizGuruTableBody) return;

  if (!items.length) {
    quizGuruTableBody.innerHTML = '<tr><td colspan="4" class="table-empty">Belum ada quiz yang dibuat.</td></tr>';
    return;
  }

  quizGuruTableBody.innerHTML = items
    .map(
      (item) => `
        <tr>
          <td>
            <div class="table-item">
              <strong>${item.judul}</strong>
              <p>${item.questions?.[0]?.question || "Belum ada preview soal untuk quiz ini."}</p>
              <div class="table-footnote"><i class="fa-solid fa-layer-group"></i> ${item.jumlahSoal} soal tersusun</div>
            </div>
          </td>
          <td><span class="table-chip"><i class="fa-regular fa-file-lines"></i> ${item.jumlahSoal} soal</span></td>
          <td><span class="status-badge ${getStatusClass(item.status)}">${item.status}</span></td>
          <td class="text-right">
            <div class="table-actions table-actions-end">
              <button class="action-btn edit" data-edit-type="quiz" data-edit-id="${item.id}"><i class="fa-solid fa-pen"></i></button>
              <button class="action-btn delete" data-delete-type="quiz" data-delete-id="${item.id}"><i class="fa-solid fa-trash"></i></button>
            </div>
          </td>
        </tr>
      `
    )
    .join("");
}

function resetMateriForm() {
  if (!materiGuruForm) return;
  materiGuruForm.reset();
  currentEditState.materi = null;
  if (fileUploadText) {
    fileUploadText.textContent = DEFAULT_MATERI_UPLOAD_TEXT;
  }
  fileUploadCard?.classList.remove("is-selected");
}

function resetQuizQuestionBuilder() {
  if (!questionBuilderList) return;
  questionBuilderList.innerHTML = buildQuestionCardMarkup(1, {}, false);
}

function resetTugasForm() {
  if (!tugasGuruForm) return;
  tugasGuruForm.reset();
  const statusInput = document.getElementById("modalStatusTugas");
  if (statusInput) statusInput.value = "Aktif";
  if (tugasGuruUploadInput) tugasGuruUploadInput.value = "";
  if (tugasGuruUploadText) tugasGuruUploadText.textContent = DEFAULT_TUGAS_UPLOAD_TEXT;
  tugasGuruFileSelected?.classList.add("hidden");
  currentEditState.tugas = null;
}

function resetQuizForm() {
  if (!quizGuruForm) return;
  quizGuruForm.reset();
  const statusInput = document.getElementById("modalStatusQuiz");
  if (statusInput) statusInput.value = "Aktif";
  currentEditState.quiz = null;
  resetQuizQuestionBuilder();
}

function buildQuestionCardMarkup(number, questionData = {}, removable = true) {
  return `
    <article class="question-builder-card" data-question-card>
      <div class="question-card-head">
        <h3>Soal 1</h3>
        ${removable ? `<button type="button" class="remove-question-btn" data-remove-question><i class="fa-solid fa-trash"></i> Hapus</button>` : ""}
      </div>
      <div class="form-field">
        <label for="modalPertanyaanQuiz${number}">Pertanyaan</label>
        <textarea id="modalPertanyaanQuiz${number}" name="question_${number}" placeholder="Masukkan pertanyaan quiz">${questionData.question || ""}</textarea>
      </div>
      <div class="option-grid">
        <div class="form-field">
          <label for="modalPilihanA${number}">Pilihan A</label>
          <input id="modalPilihanA${number}" name="option_a_${number}" type="text" placeholder="Pilihan A" value="${questionData.options?.[0] || ""}">
        </div>
        <div class="form-field">
          <label for="modalPilihanB${number}">Pilihan B</label>
          <input id="modalPilihanB${number}" name="option_b_${number}" type="text" placeholder="Pilihan B" value="${questionData.options?.[1] || ""}">
        </div>
        <div class="form-field">
          <label for="modalPilihanC${number}">Pilihan C</label>
          <input id="modalPilihanC${number}" name="option_c_${number}" type="text" placeholder="Pilihan C" value="${questionData.options?.[2] || ""}">
        </div>
        <div class="form-field">
          <label for="modalPilihanD${number}">Pilihan D</label>
          <input id="modalPilihanD${number}" name="option_d_${number}" type="text" placeholder="Pilihan D" value="${questionData.options?.[3] || ""}">
        </div>
      </div>
      <div class="form-field">
        <label for="modalJawabanBenar${number}">Jawaban Benar</label>
        <select id="modalJawabanBenar${number}" name="correct_answer_${number}">
          <option value="" ${!questionData.answer ? "selected" : ""}>Pilih jawaban benar</option>
          <option ${questionData.answer === "A" ? "selected" : ""}>A</option>
          <option ${questionData.answer === "B" ? "selected" : ""}>B</option>
          <option ${questionData.answer === "C" ? "selected" : ""}>C</option>
          <option ${questionData.answer === "D" ? "selected" : ""}>D</option>
        </select>
      </div>
    </article>
  `;
}

if (addQuestionBtn && questionBuilderList) {
  addQuestionBtn.addEventListener("click", () => {
    const nextNumber = questionBuilderList.querySelectorAll("[data-question-card]").length + 1;
    const card = document.createElement("article");
    card.className = "question-builder-card";
    card.setAttribute("data-question-card", "");
    card.innerHTML = buildQuestionCardMarkup(nextNumber, {}, true).replace("<article class=\"question-builder-card\" data-question-card>", "").replace("</article>", "");

    questionBuilderList.appendChild(card);
    updateQuestionCardTitles();
  });

  questionBuilderList.addEventListener("click", (event) => {
    const removeButton = event.target.closest("[data-remove-question]");
    if (!removeButton) return;

    const cards = questionBuilderList.querySelectorAll("[data-question-card]");
    if (cards.length <= 1) return;

    removeButton.closest("[data-question-card]")?.remove();
    updateQuestionCardTitles();
  });
}

function setMateriFormData(item) {
  document.getElementById("modalJudulMateri").value = item.judul || "";
  document.getElementById("modalDeskripsiMateri").value = item.deskripsi || "";
  document.getElementById("modalChatbotContextMateri").value = item.chatbotContext || "";
  document.getElementById("modalFileMateri").value = item.link || "";
  if (fileUploadText) {
    if (item.fileName) {
      fileUploadText.textContent = `File saat ini: ${item.fileName} (${formatFileSize(item.fileSize)}). Pilih file baru jika ingin mengganti.`;
    } else if (item.sumber) {
      fileUploadText.textContent = `Sumber saat ini: ${item.sumber}`;
    } else {
      fileUploadText.textContent = DEFAULT_MATERI_UPLOAD_TEXT;
    }
  }
  fileUploadCard?.classList.remove("is-selected");
}

function setTugasFormData(item) {
  document.getElementById("modalJudulTugas").value = item.judul || "";
  document.getElementById("modalDeskripsiTugas").value = item.deskripsi || "";
  document.getElementById("modalDeadlineTanggalTugas").value = item.deadlineTanggal || "";
  document.getElementById("modalDeadlineJamTugas").value = item.deadlineJam || "";
  const statusInput = document.getElementById("modalStatusTugas");
  if (statusInput) statusInput.value = item.status || "Aktif";
  if (tugasGuruUploadInput) tugasGuruUploadInput.value = "";
  if (tugasGuruUploadText) {
    tugasGuruUploadText.textContent = item.attachmentFileName
      ? item.attachmentFileData
        ? `Lampiran saat ini: ${item.attachmentFileName} (${formatFileSize(item.attachmentFileSize)}). Pilih file baru jika ingin mengganti.`
        : `Lampiran saat ini tersimpan di backend: ${item.attachmentFileName}. Pilih file baru jika ingin mengganti.`
      : DEFAULT_TUGAS_UPLOAD_TEXT;
  }
  if (tugasGuruFileSelected) {
    tugasGuruFileSelected.classList.toggle("hidden", !item.attachmentFileName);
    tugasGuruFileSelected.textContent = item.attachmentFileName
      ? `${item.attachmentFileName} (${formatFileSize(item.attachmentFileSize)})`
      : "";
  }
}

function renderSubmissionModal(taskItem) {
  if (!submissionTableBody || !submissionModalTitle || !submissionSummary || !submissionEmptyState) return;

  const CLASS_GROUPS = {
    X: ["X.A", "X.B", "X.C"],
    XI: ["XI.A", "XI.B", "XI.C"],
    XII: ["XII.A", "XII.B", "XII.C"]
  };
  const normalizeClassLabel = (value) => String(value || "").trim().toUpperCase();
  const expandClassLabel = (value) => {
    const normalizedValue = normalizeClassLabel(value);
    if (!normalizedValue) return [];
    return CLASS_GROUPS[normalizedValue] || [normalizedValue];
  };
  const parseTeacherClasses = (teacher) => {
    if (Array.isArray(teacher?.kelasHandled) && teacher.kelasHandled.length) {
      return [...new Set(teacher.kelasHandled.flatMap(expandClassLabel))];
    }
    if (typeof teacher?.kelas === "string" && teacher.kelas.trim()) {
      return [...new Set(teacher.kelas.split(",").flatMap(expandClassLabel))];
    }
    return [];
  };
  const classMatchesTeacher = (studentClass, teacherClasses) => {
    const normalizedClass = normalizeClassLabel(studentClass);
    if (!teacherClasses.length) return true;
    if (teacherClasses.includes(normalizedClass)) return true;
    return expandClassLabel(normalizedClass).some((item) => teacherClasses.includes(item));
  };
  const escapeHtml = (value) => String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
  const getSafeSubmissionFileData = (value) => {
    const source = String(value || "");
    return /^data:[a-z0-9.+/-]+\/[a-z0-9.+-]+;base64,/i.test(source) ? source : "";
  };
  const renderSubmissionAttachment = (submission) => {
    const safeFileData = getSafeSubmissionFileData(submission.fileData);
    if (!submission.fileName || !safeFileData) {
      return submission.fileName
        ? `<p class="table-footnote"><i class="fa-regular fa-file-lines"></i> ${escapeHtml(submission.fileName)}</p>`
        : "";
    }

    const fileMeta = submission.fileSize ? ` (${formatFileSize(submission.fileSize)})` : "";
    return `
      <p class="table-footnote">
        <i class="fa-solid fa-paperclip"></i>
        <a href="${safeFileData}" target="_blank" rel="noreferrer" download="${escapeHtml(submission.fileName)}">
          ${escapeHtml(submission.fileName)}${escapeHtml(fileMeta)}
        </a>
      </p>
    `;
  };

  let submissionsByUser = {};
  let legacySubmissions = {};
  let users = [];
  try {
    submissionsByUser = JSON.parse(localStorage.getItem("tugas_siswa_submissions_by_user") || "{}") || {};
  } catch {}
  try {
    legacySubmissions = JSON.parse(localStorage.getItem("tugas_siswa_submissions") || "{}") || {};
  } catch {}
  try {
    const storedUsers = JSON.parse(localStorage.getItem("users") || "[]");
    users = Array.isArray(storedUsers) ? storedUsers : [];
  } catch {}

  const activeTeacher = getStoredUserSession();
  const teacherClasses = parseTeacherClasses(activeTeacher);
  const students = users.filter((user) => {
    if (user.role !== "siswa") return false;
    if (activeTeacher?.role === "guru" && activeTeacher.jurusan && user.jurusan !== activeTeacher.jurusan) return false;
    if (activeTeacher?.role === "guru" && !classMatchesTeacher(user.kelas, teacherClasses)) return false;
    return true;
  });
  const studentByKey = students.reduce((accumulator, student) => {
    const key = String(student.username || student.email || student.id || "").trim().toLowerCase();
    if (key) accumulator[key] = student;
    return accumulator;
  }, {});

  const submissions = Object.entries(submissionsByUser).flatMap(([studentKey, taskMap]) => {
    const submission = taskMap?.[taskItem.id];
    if (!submission) return [];

    const student = studentByKey[String(studentKey).toLowerCase()];
    if (!student && activeTeacher?.role === "guru") return [];

    return [{
      nama: student?.name || submission.siswaName || submission.siswaUsername || studentKey,
      waktu: submission.submittedAt || "-",
      status: submission.status || "Sudah dikumpulkan",
      catatan: submission.comment || "",
      fileName: submission.fileName || "",
      fileType: submission.fileType || "",
      fileSize: submission.fileSize || 0,
      fileData: submission.fileData || ""
    }];
  });

  if (!submissions.length && legacySubmissions[taskItem.id]) {
    submissions.push({
      nama: legacySubmissions[taskItem.id].siswaName || "Siswa",
      waktu: legacySubmissions[taskItem.id].submittedAt || "-",
      status: legacySubmissions[taskItem.id].status || "Sudah dikumpulkan",
      catatan: legacySubmissions[taskItem.id].comment || "",
      fileName: legacySubmissions[taskItem.id].fileName || "",
      fileType: legacySubmissions[taskItem.id].fileType || "",
      fileSize: legacySubmissions[taskItem.id].fileSize || 0,
      fileData: legacySubmissions[taskItem.id].fileData || ""
    });
  }

  (taskItem.submissions || []).forEach((submission) => {
    submissions.push(submission);
  });

  const submittedCount = submissions.filter((submission) => (
    submission.status === "Sudah dikumpulkan" ||
    submission.status === "Sudah dinilai" ||
    submission.fileName
  )).length;

  submissionModalTitle.textContent = `Progress Tugas: ${taskItem.judul}`;
  submissionSummary.innerHTML = `
    <span class="summary-chip"><i class="fa-solid fa-users"></i> ${submissions.length} aktivitas siswa</span>
    <span class="summary-chip"><i class="fa-solid fa-upload"></i> ${submittedCount} pengumpulan</span>
    <span class="summary-chip"><i class="fa-regular fa-calendar"></i> Deadline ${taskItem.deadline}</span>
  `;

  if (submissions.length === 0) {
    submissionTableBody.innerHTML = "";
    submissionEmptyState.textContent = "Belum ada siswa yang membaca atau mengumpulkan tugas ini.";
    submissionEmptyState.classList.remove("hidden");
    return;
  }

  submissionEmptyState.classList.add("hidden");
  submissionTableBody.innerHTML = submissions
    .map(
      (submission) => `
        <tr>
          <td>${escapeHtml(submission.nama)}</td>
          <td>${escapeHtml(submission.waktu || "-")}</td>
          <td><span class="status-badge ${submission.status === "Sudah dinilai" || submission.status === "Sudah dikumpulkan" ? "success" : "info"}">${escapeHtml(submission.status)}</span></td>
          <td>
            ${escapeHtml(submission.catatan || "-")}
            ${renderSubmissionAttachment(submission)}
          </td>
        </tr>
      `
    )
    .join("");
}

function setQuizFormData(item) {
  document.getElementById("modalJudulQuiz").value = item.judul || "";
  const statusInput = document.getElementById("modalStatusQuiz");
  if (statusInput) statusInput.value = item.status || "Aktif";
  if (!questionBuilderList) return;

  const questions = item.questions?.length ? item.questions : [{}];
  questionBuilderList.innerHTML = questions
    .map((question, index) => buildQuestionCardMarkup(index + 1, question, index > 0))
    .join("");
  updateQuestionCardTitles();
}

function collectQuizQuestions() {
  const cards = questionBuilderList?.querySelectorAll("[data-question-card]") || [];
  return Array.from(cards)
    .map((card) => ({
      question: card.querySelector('textarea[name^="question_"]')?.value.trim() || "",
      options: [
        card.querySelector('input[name^="option_a_"]')?.value.trim() || "",
        card.querySelector('input[name^="option_b_"]')?.value.trim() || "",
        card.querySelector('input[name^="option_c_"]')?.value.trim() || "",
        card.querySelector('input[name^="option_d_"]')?.value.trim() || ""
      ],
      answer: card.querySelector('select[name^="correct_answer_"]')?.value || ""
    }))
    .filter((item) => item.question);
}

if (materiGuruForm && materiGuruTableBody) {
  renderMateriGuruTable();
  refreshContentFromApi("materi");

  materiGuruForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const judul = document.getElementById("modalJudulMateri")?.value.trim();
    const sumberLink = document.getElementById("modalFileMateri")?.value.trim();
    const uploadedFile = fileUploadInput?.files?.[0];
    const createdAt = new Date().toISOString();

    if (!judul) return;

    const items = loadStoredItems(STORAGE_KEYS.materi, defaultMateriGuru);
    const existingIndex = items.findIndex((item) => item.id === currentEditState.materi);
    const existingItem = existingIndex >= 0 ? items[existingIndex] : null;
    let filePayload = existingItem ? getMateriStoredFilePayload(existingItem) : getMateriStoredFilePayload();

    if (uploadedFile) {
      try {
        filePayload = await buildMateriFilePayload(uploadedFile);
      } catch (error) {
        window.alert(error.message || "File materi tidak bisa diproses.");
        return;
      }
    }

    const nextItem = {
      id: currentEditState.materi || `materi-${Date.now()}`,
      judul,
      deskripsi: document.getElementById("modalDeskripsiMateri")?.value.trim() || "",
      chatbotContext: document.getElementById("modalChatbotContextMateri")?.value.trim() || "",
      kurikulumKey: getMateriCurriculumKey({
        judul,
        deskripsi: document.getElementById("modalDeskripsiMateri")?.value.trim() || "",
        chatbotContext: document.getElementById("modalChatbotContextMateri")?.value.trim() || ""
      }),
      tanggal: formatReadableDate(new Date().toISOString()),
      sumber: uploadedFile?.name || filePayload.fileName || (sumberLink ? "Link Materi" : existingItem?.sumber || "Materi Baru"),
      link: sumberLink || "",
      fileData: filePayload.fileData,
      fileName: filePayload.fileName,
      fileType: filePayload.fileType,
      fileSize: filePayload.fileSize,
      fileTextContent: filePayload.fileTextContent || "",
      filePageMap: Array.isArray(filePayload.filePageMap) ? filePayload.filePageMap : [],
      pageCount: Number(filePayload.pageCount) || 0,
      imagePages: Array.isArray(filePayload.imagePages)
        ? filePayload.imagePages.map((pageNumber) => Number(pageNumber)).filter((pageNumber) => Number.isInteger(pageNumber) && pageNumber > 0)
        : [],
      dibuatPada: existingIndex >= 0 ? items[existingIndex].dibuatPada || createdAt : createdAt
    };

    if (existingIndex >= 0) {
      items[existingIndex] = {
        ...items[existingIndex],
        ...nextItem,
        tanggal: items[existingIndex].tanggal
      };
    } else {
      items.unshift(nextItem);
    }

    try {
      saveStoredItems(STORAGE_KEYS.materi, items);
    } catch (error) {
      window.alert("Materi gagal disimpan. Jika file cukup besar, gunakan file maksimal 2 MB atau kirimkan link materi.");
      return;
    }

    await saveContentItemToApi("materi", nextItem);
    renderMateriGuruTable();
    window.ContentPageStats?.refresh?.();
    resetMateriForm();
    closeModal("modalMateri");
    if (existingIndex < 0) {
      window.alert("Materi berhasil dikirim.");
    }
  });
}

if (tugasGuruForm && tugasGuruTableBody) {
  renderTugasGuruTable();
  refreshContentFromApi("tugas");

  tugasGuruForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const judul = document.getElementById("modalJudulTugas")?.value.trim();
    const tanggal = document.getElementById("modalDeadlineTanggalTugas")?.value;
    const jam = document.getElementById("modalDeadlineJamTugas")?.value;
    const uploadedAttachment = tugasGuruUploadInput?.files?.[0];
    const createdAt = new Date().toISOString();

    if (!judul || !tanggal || !jam) return;

    const items = loadStoredItems(STORAGE_KEYS.tugas, defaultTugasGuru);
    const existingIndex = items.findIndex((item) => item.id === currentEditState.tugas);
    const existingItem = existingIndex >= 0 ? items[existingIndex] : null;
    let attachmentPayload = existingItem
      ? getTugasStoredAttachmentPayload(existingItem)
      : getTugasStoredAttachmentPayload();

    if (uploadedAttachment) {
      try {
        attachmentPayload = await buildTugasAttachmentPayload(uploadedAttachment);
      } catch (error) {
        window.alert(error.message || "File lampiran tugas tidak bisa diproses.");
        return;
      }
    }

    const nextItem = {
      id: currentEditState.tugas || `tugas-${Date.now()}`,
      judul,
      deskripsi: document.getElementById("modalDeskripsiTugas")?.value.trim() || "",
      deadline: `${formatReadableDate(tanggal)}, ${jam}`,
      deadlineTanggal: tanggal,
      deadlineJam: jam,
      status: document.getElementById("modalStatusTugas")?.value || (existingIndex >= 0 ? items[existingIndex].status || "Aktif" : "Aktif"),
      attachmentFileData: attachmentPayload.attachmentFileData,
      attachmentFileName: attachmentPayload.attachmentFileName,
      attachmentFileType: attachmentPayload.attachmentFileType,
      attachmentFileSize: attachmentPayload.attachmentFileSize,
      submissions: existingIndex >= 0 ? items[existingIndex].submissions || [] : [],
      dibuatPada: existingIndex >= 0 ? items[existingIndex].dibuatPada || createdAt : createdAt
    };

    if (existingIndex >= 0) {
      items[existingIndex] = {
        ...items[existingIndex],
        ...nextItem
      };
    } else {
      items.unshift(nextItem);
    }

    try {
      saveStoredItemsWithFallback(STORAGE_KEYS.tugas, items, "tugas");
    } catch (error) {
      window.alert("Tugas gagal disimpan di browser. Coba gunakan file lampiran yang lebih kecil atau pastikan backend aktif.");
      return;
    }

    await saveContentItemToApi("tugas", nextItem);
    renderTugasGuruTable();
    window.ContentPageStats?.refresh?.();
    resetTugasForm();
    closeModal("modalTugas");
    if (existingIndex < 0) {
      window.alert("Tugas berhasil dikirim.");
    }
  });
}

if (quizGuruForm && quizGuruTableBody) {
  renderQuizGuruTable();
  refreshContentFromApi("quiz");

  quizGuruForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const judul = document.getElementById("modalJudulQuiz")?.value.trim();
    const validQuestions = collectQuizQuestions();
    const createdAt = new Date().toISOString();

    if (!judul || validQuestions.length === 0) return;

    const items = loadStoredItems(STORAGE_KEYS.quiz, defaultQuizGuru);
    const existingIndex = items.findIndex((item) => item.id === currentEditState.quiz);
    const nextItem = {
      id: currentEditState.quiz || `quiz-${Date.now()}`,
      judul,
      jumlahSoal: validQuestions.length,
      status: document.getElementById("modalStatusQuiz")?.value || (existingIndex >= 0 ? items[existingIndex].status || "Aktif" : "Aktif"),
      questions: validQuestions,
      dibuatPada: existingIndex >= 0 ? items[existingIndex].dibuatPada || createdAt : createdAt
    };

    if (existingIndex >= 0) {
      items[existingIndex] = {
        ...items[existingIndex],
        ...nextItem
      };
    } else {
      items.unshift(nextItem);
    }

    saveStoredItems(STORAGE_KEYS.quiz, items);
    await saveContentItemToApi("quiz", nextItem);
    renderQuizGuruTable();
    window.ContentPageStats?.refresh?.();
    resetQuizForm();
    closeModal("modalQuiz");
    if (existingIndex < 0) {
      window.alert("Quiz latihan berhasil dikirim.");
    }
  });
}

document.addEventListener("click", async (event) => {
  const submissionButton = event.target.closest("[data-view-submissions]");
  if (submissionButton) {
    const taskId = submissionButton.dataset.viewSubmissions;
    const task = loadStoredItems(STORAGE_KEYS.tugas, defaultTugasGuru).find((entry) => entry.id === taskId);
    if (task) {
      await Promise.all([
        window.CodeBuddyAuthClient?.fetchUsers?.().catch(() => null),
        window.CodeBuddyProgressClient?.fetchProgress?.("tugas").catch(() => null)
      ]);
      renderSubmissionModal(task);
      openModal("modalPengumpulanTugas");
    }
    return;
  }

  const createMateriButton = event.target.closest('[data-modal-target="modalMateri"]:not([data-edit-type])');
  const createTugasButton = event.target.closest('[data-modal-target="modalTugas"]:not([data-edit-type])');
  const createQuizButton = event.target.closest('[data-modal-target="modalQuiz"]:not([data-edit-type])');
  const editButton = event.target.closest("[data-edit-type]");

  if (createMateriButton) {
    resetMateriForm();
  }

  if (createTugasButton) {
    resetTugasForm();
  }

  if (createQuizButton) {
    resetQuizForm();
  }

  if (!editButton) return;

  const type = editButton.dataset.editType;
  const itemId = editButton.dataset.editId;
  if (!type || !itemId) return;

  if (type === "materi") {
    const item = loadStoredItems(STORAGE_KEYS.materi, defaultMateriGuru).find((entry) => entry.id === itemId);
    if (!item) return;
    currentEditState.materi = itemId;
    setMateriFormData(item);
    openModal("modalMateri");
  }

  if (type === "tugas") {
    const item = loadStoredItems(STORAGE_KEYS.tugas, defaultTugasGuru).find((entry) => entry.id === itemId);
    if (!item) return;
    currentEditState.tugas = itemId;
    setTugasFormData(item);
    openModal("modalTugas");
  }

  if (type === "quiz") {
    const item = loadStoredItems(STORAGE_KEYS.quiz, defaultQuizGuru).find((entry) => entry.id === itemId);
    if (!item) return;
    currentEditState.quiz = itemId;
    setQuizFormData(item);
    openModal("modalQuiz");
  }
});

document.addEventListener("click", (event) => {
  const deleteButton = event.target.closest("[data-delete-type]");
  if (!deleteButton) return;

  const type = deleteButton.dataset.deleteType;
  const itemId = deleteButton.dataset.deleteId;
  const isGuruPage = window.location.pathname.includes("-guru.html");

  if (!type || !itemId) return;

  if (isGuruPage) {
    ensureConfirmDialog();
    pendingDeleteAction = () => performDelete(type, itemId);
    openModal("confirmDeleteModal");
    return;
  }

  performDelete(type, itemId);
});

async function performDelete(type, itemId) {
  const storageKey = STORAGE_KEYS[type];
  const defaultMap = {
    materi: defaultMateriGuru,
    tugas: defaultTugasGuru,
    quiz: defaultQuizGuru
  };

  const items = loadStoredItems(storageKey, defaultMap[type]).filter((item) => item.id !== itemId);
  saveStoredItems(storageKey, items);
  await deleteContentItemFromApi(type, itemId);

  window.ContentPageStats?.refresh?.();
  if (type === "materi") renderMateriGuruTable();
  if (type === "tugas") renderTugasGuruTable();
  if (type === "quiz") renderQuizGuruTable();
}
