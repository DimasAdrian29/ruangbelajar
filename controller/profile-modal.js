// Helper lama untuk modal logout profil guru.
(function() {
  function clearStoredSession() {
    localStorage.removeItem("codebuddy_auth_token");
    localStorage.removeItem("currentUser");
    localStorage.removeItem("loggedInUser");
  }

  function closeLogoutConfirm() {
    const modal = document.getElementById("logoutConfirmModal");
    if (modal) {
      modal.remove();
      document.body.style.overflow = "";
    }
  }

  function showLogoutConfirm() {
    closeLogoutConfirm();

    const modal = document.createElement("div");
    modal.className = "modal-overlay show";
    modal.id = "logoutConfirmModal";
    modal.innerHTML = `
      <div class="modal-card confirm-dialog logout-confirm-dialog" role="dialog" aria-modal="true" aria-labelledby="logoutTitle">
        <div class="logout-confirm-hero">
          <span class="confirm-dialog-icon logout-confirm-icon"><i class="fa-solid fa-arrow-right-from-bracket"></i></span>
          <button class="modal-close logout-confirm-close" type="button" data-close-logout-modal aria-label="Tutup konfirmasi logout">
            <i class="fa-solid fa-xmark"></i>
          </button>
        </div>
        <div class="logout-confirm-content">
          <p class="eyebrow">Konfirmasi Logout</p>
          <h2 id="logoutTitle">Keluar dari akun?</h2>
          <p>Session kamu akan ditutup dari browser ini. Kamu perlu login ulang untuk mengakses dashboard.</p>
          <div class="logout-confirm-note">
            <i class="fa-solid fa-circle-info"></i>
            <span>Data yang sudah tersimpan di database tetap aman.</span>
          </div>
          <div class="confirm-dialog-actions">
            <button type="button" class="btn btn-soft" data-close-logout-modal>
              <i class="fa-solid fa-arrow-left"></i> Tetap Masuk
            </button>
            <button type="button" class="btn btn-danger logout-confirm-primary" id="acceptLogout">
              <i class="fa-solid fa-arrow-right-from-bracket"></i> Ya, Logout
            </button>
          </div>
        </div>
      </div>
    `;

    document.body.appendChild(modal);
    document.body.style.overflow = "hidden";
  }

  document.addEventListener("click", (event) => {
    const closeButton = event.target.closest("[data-close-logout-modal]");
    if (closeButton || event.target.id === "logoutConfirmModal") {
      closeLogoutConfirm();
      return;
    }

    const acceptButton = event.target.closest("#acceptLogout");
    if (acceptButton) {
      clearStoredSession();
      window.location.href = "/pages/login.html";
      return;
    }

    const logoutButton = event.target.closest("#profileLogoutBtn");
    if (logoutButton) {
      event.preventDefault();
      logoutButton.closest("details")?.removeAttribute("open");
      showLogoutConfirm();
    }
  });
})();
