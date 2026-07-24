// Notifikasi custom bertema untuk menggantikan alert bawaan browser.
(function() {
  if (window.CodeBuddyUI && typeof window.CodeBuddyUI.alert === "function") {
    return;
  }

  const iconMap = {
    danger: "fa-circle-xmark",
    success: "fa-circle-check",
    warning: "fa-triangle-exclamation",
    info: "fa-circle-info"
  };

  const titleMap = {
    danger: "Terjadi Kendala",
    success: "Berhasil",
    warning: "Perlu Diperhatikan",
    info: "Informasi"
  };

  function inferVariant(message) {
    const text = String(message || "").toLowerCase();

    if (
      text.includes("salah") ||
      text.includes("gagal") ||
      text.includes("tidak ditemukan") ||
      text.includes("belum sama") ||
      text.includes("sudah terdaftar")
    ) {
      return "danger";
    }

    if (text.includes("hapus")) {
      return "warning";
    }

    if (text.includes("berhasil")) {
      return "success";
    }

    return "info";
  }

  function normalizeOptions(input) {
    if (typeof input === "object" && input !== null) {
      const variant = input.variant || inferVariant(input.message);
      return {
        title: input.title || titleMap[variant],
        message: String(input.message || ""),
        buttonText: input.buttonText || "OK",
        variant
      };
    }

    const message = String(input || "");
    const variant = inferVariant(message);
    return {
      title: titleMap[variant],
      message,
      buttonText: "OK",
      variant
    };
  }

  function closeExistingAlert() {
    const existing = document.querySelector(".cb-alert-layer");
    if (existing) {
      existing.remove();
      document.body.classList.remove("cb-alert-open");
    }
  }

  function showAlert(input) {
    const options = normalizeOptions(input);
    closeExistingAlert();

    return new Promise(resolve => {
      const overlay = document.createElement("div");
      overlay.className = "cb-alert-layer";
      overlay.setAttribute("role", "presentation");

      const card = document.createElement("div");
      card.className = "cb-alert-card";
      card.dataset.variant = options.variant;
      card.setAttribute("role", "alertdialog");
      card.setAttribute("aria-modal", "true");
      card.setAttribute("aria-labelledby", "cbAlertTitle");
      card.setAttribute("aria-describedby", "cbAlertMessage");

      const iconClass = iconMap[options.variant] || iconMap.info;
      card.innerHTML = `
        <div class="cb-alert-head">
          <div class="cb-alert-icon" aria-hidden="true">
            <i class="fa-solid ${iconClass}"></i>
          </div>
          <div class="cb-alert-content">
            <strong class="cb-alert-title" id="cbAlertTitle">${options.title}</strong>
            <div class="cb-alert-message" id="cbAlertMessage"></div>
          </div>
        </div>
        <div class="cb-alert-actions">
          <button type="button" class="cb-alert-btn">${options.buttonText}</button>
        </div>
      `;

      const messageEl = card.querySelector(".cb-alert-message");
      const okButton = card.querySelector(".cb-alert-btn");
      if (messageEl) {
        messageEl.textContent = options.message;
      }

      function cleanup() {
        document.removeEventListener("keydown", onKeydown);
        overlay.remove();
        document.body.classList.remove("cb-alert-open");
        resolve();
      }

      function onKeydown(event) {
        if (event.key === "Escape" || event.key === "Enter") {
          event.preventDefault();
          cleanup();
        }
      }

      overlay.addEventListener("click", event => {
        if (event.target === overlay) {
          cleanup();
        }
      });

      okButton.addEventListener("click", cleanup);
      document.addEventListener("keydown", onKeydown);

      overlay.appendChild(card);
      document.body.appendChild(overlay);
      document.body.classList.add("cb-alert-open");

      window.requestAnimationFrame(() => {
        okButton.focus();
      });
    });
  }

  window.CodeBuddyUI = {
    alert: showAlert
  };

  window.alert = function(message) {
    return showAlert(message);
  };
})();

// Interaksi visual global untuk membuat semua halaman terasa lebih modern.
(function() {
  const ready = (callback) => {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", callback, { once: true });
    } else {
      callback();
    }
  };

  function getClickableTarget(target) {
    return target.closest(
      ".btn, .submit-btn, .role-btn, .action-btn, .btn-table, .cb-alert-btn, .modal-close, .menu-toggle, .notification-btn, .kelas-filter-btn, .chatbot-topic-btn, .chatbot-prompt-btn, .materi-chat-suggestion-btn, .custom-select-option, .remove-question-btn, .course-card, .teacher-action-card"
    );
  }

  function addRipple(event) {
    const target = getClickableTarget(event.target);
    if (!target || target.disabled || target.getAttribute("aria-disabled") === "true") return;

    const rect = target.getBoundingClientRect();
    const ripple = document.createElement("span");
    ripple.className = "cb-ripple";
    ripple.style.left = `${event.clientX - rect.left}px`;
    ripple.style.top = `${event.clientY - rect.top}px`;

    target.querySelectorAll(".cb-ripple").forEach((item) => item.remove());
    target.appendChild(ripple);
    window.setTimeout(() => ripple.remove(), 600);
  }

  function markActiveNavigation() {
    const currentFile = window.location.pathname.split("/").pop();
    if (!currentFile) return;

    const navLinks = document.querySelectorAll(".sidebar-nav .nav-link[href]");
    if (!navLinks.length) return;

    let activeLink = null;
    navLinks.forEach((link) => {
      const hrefFile = link.getAttribute("href")?.split("/").pop();
      if (hrefFile === currentFile) activeLink = link;
    });

    if (!activeLink) return;

    navLinks.forEach((link) => link.classList.remove("active"));
    activeLink.classList.add("active");
  }

  function setupRevealAnimation() {
    const items = document.querySelectorAll(
      ".hero-banner, .chatbot-hero, .learning-hero, .learning-panel, .discussion-banner, .stat-card, .insight-card, .panel-card, .kelas-card, .chatbot-capability-card, .auth-shell"
    );

    if (!items.length) return;

    if (!("IntersectionObserver" in window)) {
      items.forEach((item) => item.classList.add("is-visible"));
      return;
    }

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        window.setTimeout(() => {
          entry.target.style.transitionDelay = "";
        }, 520);
        observer.unobserve(entry.target);
      });
    }, {
      threshold: 0.08,
      rootMargin: "0px 0px -40px 0px"
    });

    items.forEach((item, index) => {
      item.classList.add("cb-reveal");
      item.style.transitionDelay = `${Math.min(index * 35, 220)}ms`;
      observer.observe(item);
    });
  }

  function setupSidebarBackdrop() {
    const sidebar = document.getElementById("sidebar");
    const menuToggle = document.getElementById("menuToggle");
    if (!sidebar || !menuToggle) return;

    let backdrop = document.querySelector(".sidebar-backdrop");
    if (!backdrop) {
      backdrop = document.createElement("button");
      backdrop.type = "button";
      backdrop.className = "sidebar-backdrop";
      backdrop.setAttribute("aria-label", "Tutup menu");
      document.body.appendChild(backdrop);
    }

    const syncState = () => {
      const isOpen = sidebar.classList.contains("show");
      document.body.classList.toggle("sidebar-open", isOpen);
      menuToggle.setAttribute("aria-expanded", String(isOpen));
    };

    menuToggle.setAttribute("aria-controls", "sidebar");
    menuToggle.setAttribute("aria-expanded", String(sidebar.classList.contains("show")));
    menuToggle.addEventListener("click", () => {
      window.requestAnimationFrame(syncState);
    });

    backdrop.addEventListener("click", () => {
      sidebar.classList.remove("show");
      syncState();
    });

    document.querySelectorAll(".sidebar-nav .nav-link").forEach((link) => {
      link.addEventListener("click", () => {
        sidebar.classList.remove("show");
        syncState();
      });
    });

    document.addEventListener("keydown", (event) => {
      if (event.key !== "Escape") return;
      sidebar.classList.remove("show");
      syncState();
    });
  }

  function setupInputStates() {
    const controls = document.querySelectorAll("input, textarea, select");
    const update = (control) => {
      const wrapper = control.closest(".input-group, .form-field, .search-inline, .custom-select");
      if (!wrapper) return;
      wrapper.classList.toggle("is-filled", Boolean(control.value));
    };

    controls.forEach((control) => {
      update(control);
      control.addEventListener("input", () => update(control));
      control.addEventListener("change", () => update(control));
    });
  }

  function setupMicroFeedback() {
    document.addEventListener("submit", (event) => {
      const form = event.target;
      if (!(form instanceof HTMLFormElement)) return;
      form.classList.remove("cb-micro-feedback");
      void form.offsetWidth;
      form.classList.add("cb-micro-feedback");
    }, true);
  }

  function setupDashboardSearch() {
    document.querySelectorAll(".topbar-search").forEach((form) => {
      const input = form.querySelector("input");
      if (!input) return;

      form.addEventListener("submit", (event) => {
        event.preventDefault();
        const keyword = input.value.trim().toLowerCase();
        if (!keyword) return;

        const isTeacher = document.body.classList.contains("dashboard-guru");
        const routeMap = isTeacher
          ? [
              { match: ["kelas", "siswa"], href: "kelas-guru.html" },
              { match: ["materi", "modul", "bahan"], href: "materi-guru.html" },
              { match: ["tugas", "pengumpulan"], href: "tugas-guru.html" },
              { match: ["quiz", "kuis", "evaluasi"], href: "quiz-guru.html" }
            ]
          : [
              { match: ["materi", "modul", "html", "css", "javascript"], href: "materi.html" },
              { match: ["tugas", "deadline", "project"], href: "tugas.html" },
              { match: ["quiz", "kuis", "latihan soal"], href: "quiz.html" },
              { match: ["coding", "chat", "ai", "diskusi", "debug"], href: "chatbot.html" }
            ];

        const route = routeMap.find((item) => item.match.some((word) => keyword.includes(word)));
        window.location.href = route ? route.href : (isTeacher ? "materi-guru.html" : "materi.html");
      });
    });
  }

  ready(() => {
    document.addEventListener("click", addRipple, true);
    markActiveNavigation();
    setupRevealAnimation();
    setupSidebarBackdrop();
    setupInputStates();
    setupMicroFeedback();
    setupDashboardSearch();
  });
})();
