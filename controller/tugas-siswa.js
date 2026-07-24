// SISWA: Render daftar tugas dinamis di tugas.html
(function() {
  if (!window.location.pathname.endsWith("tugas.html")) return;

  const tugasListBody = document.getElementById("tugasList");
  const tugasSearch = document.getElementById("tugasSearch");
  if (!tugasListBody) return;

  const STORAGE_KEY = "codeai_guru_tugas";
  const SUBMISSION_KEY = "tugas_siswa_submissions";
  const SUBMISSION_BY_USER_KEY = "tugas_siswa_submissions_by_user";
  const MAX_TUGAS_FILE_SIZE = 3 * 1024 * 1024;
  const defaultTugasGuru = [
    { id: "tugas-1", judul: "Landing Page Responsive", deskripsi: "Buat landing page responsive menggunakan HTML dan CSS.", deadline: "20 April 2026, 23:59", status: "Aktif" },
    { id: "tugas-2", judul: "Validasi Form JavaScript", deskripsi: "Implementasikan validasi input pada form interaktif.", deadline: "22 April 2026, 20:00", status: "Draft" },
    { id: "tugas-3", judul: "Mini Project To-Do List", deskripsi: "Bangun to-do list sederhana dengan JavaScript.", deadline: "25 April 2026, 21:30", status: "Terpublikasi" },
    { id: "tugas-4", judul: "Ringkasan Konsep Fetch API", deskripsi: "Tuliskan ringkasan konsep penggunaan fetch API.", deadline: "28 April 2026, 19:00", status: "Aktif" }
  ];

  function loadStoredItems() {
    try {
      const stored = window.localStorage.getItem(STORAGE_KEY);
      if (!stored) {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(defaultTugasGuru));
        return [...defaultTugasGuru];
      }

      return JSON.parse(stored).map((item, index) => ({
        ...item,
        id: item.id || `tugas-${Date.now()}-${index}`,
        judul: item.judul || "Tugas Baru",
        deskripsi: item.deskripsi || "Belum ada deskripsi tugas.",
        deadline: item.deadline || "-",
        status: item.status || "Aktif",
        attachmentFileData: item.attachmentFileData || "",
        attachmentFileName: item.attachmentFileName || "",
        attachmentFileType: item.attachmentFileType || "",
        attachmentFileSize: Number(item.attachmentFileSize) || 0
      }));
    } catch {
      return [...defaultTugasGuru];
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

  function loadJson(key, fallback) {
    try {
      return JSON.parse(window.localStorage.getItem(key)) || fallback;
    } catch {
      return fallback;
    }
  }

  function loadSubmissionsByUser() {
    const stored = loadJson(SUBMISSION_BY_USER_KEY, {});
    return stored && typeof stored === "object" && !Array.isArray(stored) ? stored : {};
  }

  function loadLegacySubmissions() {
    const stored = loadJson(SUBMISSION_KEY, {});
    return stored && typeof stored === "object" && !Array.isArray(stored) ? stored : {};
  }

  function loadSubmissions() {
    const studentKey = getStudentKey();
    const byUser = loadSubmissionsByUser();

    if (byUser[studentKey]) {
      return byUser[studentKey];
    }

    const legacySubmissions = loadLegacySubmissions();
    if (Object.keys(legacySubmissions).length) {
      byUser[studentKey] = legacySubmissions;
      window.localStorage.setItem(SUBMISSION_BY_USER_KEY, JSON.stringify(byUser));
      return legacySubmissions;
    }

    return {};
  }

  function saveSubmissions(data) {
    const studentKey = getStudentKey();
    const byUser = loadSubmissionsByUser();
    byUser[studentKey] = data;
    window.localStorage.setItem(SUBMISSION_BY_USER_KEY, JSON.stringify(byUser));
    window.localStorage.setItem(SUBMISSION_KEY, JSON.stringify(data));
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

  function isPublishedTask(item) {
    const status = String(item?.status || "").trim().toLowerCase();
    return !["draft", "revisi", "arsip", "nonaktif"].includes(status);
  }

  function getStudentTaskStatus(progress) {
    if (progress?.submittedAt) return "Sudah dikumpulkan";
    if (progress?.readAt || progress?.viewedAt || progress?.status === "Sudah dibaca") return "Sudah dibaca";
    return "Belum dibaca";
  }

  function getStudentTaskStatusClass(status) {
    if (status === "Sudah dikumpulkan") return "success";
    if (status === "Sudah dibaca") return "info";
    return "warning";
  }

  function buildStudentProgressPayload(task, progress = {}) {
    const currentUser = readCurrentUser();
    return {
      ...progress,
      tugasId: task.id,
      judul: task.judul,
      siswaUsername: currentUser?.username || "",
      siswaName: currentUser?.name || currentUser?.username || "",
      siswaJurusan: currentUser?.jurusan || "",
      siswaKelas: currentUser?.kelas || ""
    };
  }

  function recordTaskRead(task) {
    const submissions = loadSubmissions();
    const existing = submissions[task.id] || {};
    const timestamp = existing.readAt || existing.viewedAt || getProgressTimestamp();
    const nextProgress = buildStudentProgressPayload(task, {
      ...existing,
      readAt: existing.readAt || timestamp,
      viewedAt: existing.viewedAt || timestamp,
      lastActivityAt: getProgressTimestamp(),
      status: existing.submittedAt ? "Sudah dikumpulkan" : "Sudah dibaca"
    });

    submissions[task.id] = nextProgress;
    saveSubmissions(submissions);
    window.CodeBuddyProgressClient?.saveProgress?.("tugas", task.id, nextProgress).catch(() => {
      // Tetap simpan lokal ketika backend progress belum aktif.
    });
    return nextProgress;
  }

  function formatFileSize(size = 0) {
    if (!size) return "0 KB";
    if (size >= 1024 * 1024) return `${(size / (1024 * 1024)).toFixed(2)} MB`;
    return `${Math.max(1, Math.round(size / 1024))} KB`;
  }

  function getSafeDataUrl(value) {
    const source = String(value || "");
    return /^data:[a-z0-9.+/-]+\/[a-z0-9.+-]+;base64,/i.test(source) ? source : "";
  }

  function escapeHtml(value) {
    return String(value ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function renderTeacherAttachment(task) {
    const safeFileData = getSafeDataUrl(task.attachmentFileData);
    const safeFileName = escapeHtml(task.attachmentFileName);
    if (task.attachmentFileName && !safeFileData) {
      return `
        <div class="detail-note">
          <span class="detail-note-icon"><i class="fa-solid fa-paperclip"></i></span>
          <div class="detail-note-copy">
            <strong>Lampiran belum termuat</strong>
            <p>${safeFileName} tersimpan di backend. Muat ulang halaman saat backend aktif untuk membuka atau mengunduh file.</p>
          </div>
        </div>
      `;
    }

    if (!task.attachmentFileName) {
      return `
        <div class="detail-note">
          <span class="detail-note-icon"><i class="fa-solid fa-circle-info"></i></span>
          <div class="detail-note-copy">
            <strong>Tidak ada lampiran dari guru</strong>
            <p>Kerjakan tugas berdasarkan instruksi yang tertulis di deskripsi.</p>
          </div>
        </div>
      `;
    }

    return `
      <div class="form-field">
        <label>Lampiran dari Guru</label>
        <div class="detail-resource-list">
          <a href="${safeFileData}" class="btn btn-primary" target="_blank" rel="noreferrer">
            <i class="fa-solid fa-paperclip"></i> Buka Lampiran
          </a>
          <a href="${safeFileData}" class="btn btn-soft" download="${safeFileName}">
            <i class="fa-solid fa-download"></i> Unduh
          </a>
          <span class="table-chip"><i class="fa-regular fa-file-lines"></i> ${safeFileName} (${formatFileSize(task.attachmentFileSize)})</span>
        </div>
      </div>
    `;
  }

  function readFileAsDataUrl(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.addEventListener("load", () => resolve(String(reader.result || "")), { once: true });
      reader.addEventListener("error", () => reject(new Error("File tugas gagal dibaca.")), { once: true });
      reader.readAsDataURL(file);
    });
  }

  async function buildSubmissionFilePayload(file) {
    if (!file) {
      return {
        fileName: "",
        fileType: "",
        fileSize: 0,
        fileData: ""
      };
    }

    if (file.size > MAX_TUGAS_FILE_SIZE) {
      throw new Error(`Ukuran file maksimal ${formatFileSize(MAX_TUGAS_FILE_SIZE)} agar bisa disimpan ke backend.`);
    }

    return {
      fileName: file.name,
      fileType: file.type || "application/octet-stream",
      fileSize: file.size,
      fileData: await readFileAsDataUrl(file)
    };
  }

  function ensureTugasModal() {
    let modal = document.getElementById("kumpulTugasModal");
    if (modal) return modal;

    modal = document.createElement("div");
    modal.className = "modal-overlay";
    modal.id = "kumpulTugasModal";
    document.body.appendChild(modal);

    modal.addEventListener("click", (event) => {
      if (event.target === modal || event.target.closest("[data-close-kumpul-modal]")) {
        modal.classList.remove("show");
        document.body.style.overflow = "";
      }
    });

    return modal;
  }

  function renderRows(items, submissions) {
    const visibleItems = items.filter(isPublishedTask);

    if (!visibleItems.length) {
      tugasListBody.innerHTML = '<tr><td colspan="4" class="table-empty">Belum ada tugas yang tersedia.</td></tr>';
      return;
    }

    tugasListBody.innerHTML = visibleItems.map((item) => {
      const progress = submissions[item.id];
      const studentStatus = getStudentTaskStatus(progress);
      const actionLabel = progress?.submittedAt
        ? "Lihat Detail"
        : studentStatus === "Sudah dibaca"
          ? "Kumpulkan"
          : "Baca Tugas";
      const actionIcon = progress?.submittedAt
        ? "fa-eye"
        : studentStatus === "Sudah dibaca"
          ? "fa-upload"
          : "fa-book-open-reader";
      const hasTeacherAttachment = Boolean(item.attachmentFileName && getSafeDataUrl(item.attachmentFileData));
      const hasTeacherAttachmentMeta = Boolean(item.attachmentFileName);
      return `
        <tr data-search="${`${item.judul} ${item.deskripsi} ${item.deadline} ${item.status} ${studentStatus}`.toLowerCase()}">
          <td>
            <div class="table-item">
              <strong>${item.judul}</strong>
              <p>${item.deskripsi}</p>
              ${hasTeacherAttachment
                ? `<div class="table-footnote"><i class="fa-solid fa-paperclip"></i> Lampiran guru tersedia</div>`
                : hasTeacherAttachmentMeta
                  ? `<div class="table-footnote"><i class="fa-solid fa-paperclip"></i> Lampiran guru belum termuat</div>`
                  : ""
              }
              ${progress?.readAt ? `<div class="table-footnote"><i class="fa-regular fa-eye"></i> Dibaca ${progress.readAt}</div>` : ""}
              ${progress?.submittedAt ? `<div class="table-footnote"><i class="fa-regular fa-calendar-check"></i> Dikumpulkan ${progress.submittedAt}</div>` : ""}
            </div>
            ${progress?.comment ? `<div class="table-footnote"><i class="fa-solid fa-comment-dots"></i> Catatan kamu: ${progress.comment}</div>` : ""}
          </td>
          <td><span class="table-chip"><i class="fa-regular fa-clock"></i> ${item.deadline}</span></td>
          <td><span class="status-badge ${getStudentTaskStatusClass(studentStatus)}">${studentStatus}</span></td>
          <td class="text-right">
            <div class="table-actions table-actions-end">
              <button class="btn ${progress?.submittedAt ? "btn-soft" : "btn-primary"} btn-table" type="button" data-kumpul-tugas="${item.id}">
                <i class="fa-solid ${actionIcon}"></i> ${actionLabel}
              </button>
            </div>
          </td>
        </tr>
      `;
    }).join("");
  }

  function openSubmissionModal(task) {
    const activeProgress = recordTaskRead(task);
    const modal = ensureTugasModal();
    modal.innerHTML = `
      <div class="modal-card">
        <div class="modal-head">
          <div>
            <p class="eyebrow">Detail Tugas</p>
            <h2>${task.judul}</h2>
            <p class="detail-subtitle">${task.deskripsi || "Baca instruksi tugas, lalu unggah hasil pekerjaan jika sudah siap."}</p>
          </div>
          <button class="modal-close" type="button" data-close-kumpul-modal>
            <i class="fa-solid fa-xmark"></i>
          </button>
        </div>
        <form class="management-form" id="formKumpulTugas">
          <div class="form-field">
            <label>Status Tugas</label>
            <div class="table-actions">
              <span class="status-badge ${getStudentTaskStatusClass(getStudentTaskStatus(activeProgress))}">${getStudentTaskStatus(activeProgress)}</span>
              <span class="table-chip"><i class="fa-regular fa-clock"></i> Deadline ${task.deadline || "-"}</span>
            </div>
          </div>
          ${renderTeacherAttachment(task)}
          <div class="form-field">
            <label for="fileTugas">Upload File</label>
            <div class="upload-area" id="uploadArea">
              <i class="fa-solid fa-cloud-arrow-up"></i>
              <span id="uploadText">Tarik file ke sini atau klik untuk pilih file (.pdf, .docx, .zip, .jpg, .png). Maks. ${formatFileSize(MAX_TUGAS_FILE_SIZE)}</span>
              <input type="file" id="fileTugas" accept=".pdf,.doc,.docx,.zip,.txt,.png,.jpg,.jpeg" hidden>
              <div class="file-selected hidden" id="fileSelected"></div>
            </div>
          </div>
          <div class="form-field">
            <label for="komentarTugas">Komentar untuk guru</label>
            <textarea id="komentarTugas" rows="3" placeholder="Tulis komentar atau catatan singkat jika diperlukan..."></textarea>
          </div>
          <div class="modal-actions">
            <button type="button" class="btn btn-soft" data-close-kumpul-modal>Batal</button>
            <button type="submit" class="btn btn-primary"><i class="fa-solid fa-paper-plane"></i> Kumpulkan</button>
          </div>
        </form>
      </div>
    `;

    const uploadArea = modal.querySelector("#uploadArea");
    const fileInput = modal.querySelector("#fileTugas");
    const fileSelected = modal.querySelector("#fileSelected");

    function showSelectedFile() {
      const selected = fileInput?.files?.[0];
      if (!selected || !fileSelected) return;
      fileSelected.classList.remove("hidden");
      fileSelected.textContent = `${selected.name} (${formatFileSize(selected.size)})`;
    }

    uploadArea?.addEventListener("click", () => fileInput?.click());
    uploadArea?.addEventListener("dragover", (event) => {
      event.preventDefault();
      uploadArea.classList.add("dragover");
    });
    uploadArea?.addEventListener("dragleave", () => {
      uploadArea.classList.remove("dragover");
    });
    uploadArea?.addEventListener("drop", (event) => {
      event.preventDefault();
      uploadArea.classList.remove("dragover");
      if (fileInput && event.dataTransfer?.files?.length) {
        fileInput.files = event.dataTransfer.files;
        showSelectedFile();
      }
    });
    fileInput?.addEventListener("change", showSelectedFile);

    modal.querySelector("#formKumpulTugas")?.addEventListener("submit", async (event) => {
      event.preventDefault();

      const submissions = loadSubmissions();
      const currentUser = readCurrentUser();
      const selectedFile = modal.querySelector("#fileTugas")?.files?.[0];
      const submitButton = modal.querySelector('button[type="submit"]');
      const originalButtonMarkup = submitButton?.innerHTML || "";
      let filePayload;

      if (submitButton) {
        submitButton.disabled = true;
        submitButton.innerHTML = '<i class="fa-solid fa-circle-notch fa-spin"></i> Mengunggah';
      }

      try {
        filePayload = await buildSubmissionFilePayload(selectedFile);
      } catch (error) {
        window.CodeBuddyUI?.alert?.({
          title: "File Tugas Ditolak",
          message: error?.message || "File tugas tidak bisa diproses.",
          variant: "warning"
        }) || window.alert(error?.message || "File tugas tidak bisa diproses.");
        if (submitButton) {
          submitButton.disabled = false;
          submitButton.innerHTML = originalButtonMarkup;
        }
        return;
      }

      submissions[task.id] = {
        ...buildStudentProgressPayload(task, submissions[task.id] || {}),
        comment: modal.querySelector("#komentarTugas")?.value.trim() || "",
        readAt: submissions[task.id]?.readAt || getProgressTimestamp(),
        submittedAt: getProgressTimestamp(),
        lastActivityAt: getProgressTimestamp(),
        status: "Sudah dikumpulkan",
        fileName: filePayload.fileName,
        fileType: filePayload.fileType,
        fileSize: filePayload.fileSize,
        fileData: filePayload.fileData,
        siswaUsername: currentUser?.username || "",
        siswaName: currentUser?.name || currentUser?.username || "",
        siswaJurusan: currentUser?.jurusan || "",
        siswaKelas: currentUser?.kelas || ""
      };

      saveSubmissions(submissions);
      window.CodeBuddyProgressClient?.saveProgress?.("tugas", task.id, submissions[task.id]).catch(() => {
        // Tetap simpan lokal ketika backend progress belum aktif.
      });
      modal.classList.remove("show");
      document.body.style.overflow = "";
      renderRows(loadStoredItems(), submissions);
      window.ContentPageStats?.refresh?.();
    });

    modal.classList.add("show");
    document.body.style.overflow = "hidden";
    renderRows(loadStoredItems(), loadSubmissions());
  }

  let tugasItems = loadStoredItems();
  renderRows(tugasItems, loadSubmissions());

  async function refreshTugasFromServer() {
    if (!window.CodeBuddyContentClient) return;

    try {
      await window.CodeBuddyProgressClient?.syncLocalStudentProgress?.("tugas").catch(() => 0);
      const [serverTugas] = await Promise.all([
        window.CodeBuddyContentClient.fetchItems("tugas"),
        window.CodeBuddyProgressClient?.fetchProgress?.("tugas", { studentOnly: true }).catch(() => null)
      ]);
      tugasItems = serverTugas;
      renderRows(tugasItems, loadSubmissions());
      window.ContentPageStats?.refresh?.();
    } catch {
      // Tetap gunakan data lokal ketika backend belum aktif.
    }
  }

  refreshTugasFromServer();

  tugasListBody.addEventListener("click", (event) => {
    const button = event.target.closest("[data-kumpul-tugas]");
    if (!button) return;

    const task = tugasItems.find((item) => item.id === button.dataset.kumpulTugas);
    if (task) {
      openSubmissionModal(task);
    }
  });

  tugasSearch?.addEventListener("input", function() {
    const keyword = this.value.trim().toLowerCase();
    Array.from(tugasListBody.querySelectorAll("tr")).forEach((row) => {
      if (row.querySelector(".table-empty")) return;
      row.style.display = row.dataset.search.includes(keyword) ? "" : "none";
    });
  });

  window.addEventListener("storage", (event) => {
    if (event.key === STORAGE_KEY || event.key === SUBMISSION_KEY || event.key === SUBMISSION_BY_USER_KEY) {
      window.location.reload();
    }
  });
})();
