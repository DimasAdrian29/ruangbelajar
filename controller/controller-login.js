// Controller Login CodeBuddy
// Validasi login siswa/guru, localStorage, redirect dashboard

document.addEventListener('DOMContentLoaded', function() {
  const authClient = window.CodeBuddyAuthClient;
  const showAlert = (payload) => {
    if (window.CodeBuddyUI && typeof window.CodeBuddyUI.alert === 'function') {
      return window.CodeBuddyUI.alert(payload);
    }
    window.alert(typeof payload === 'string' ? payload : payload.message);
    return Promise.resolve();
  };

  const togglePasswordButtons = document.querySelectorAll('.toggle-password');
  togglePasswordButtons.forEach(btn => {
    btn.addEventListener('click', function() {
      const targetId = btn.dataset.target;
      const passwordInput = document.getElementById(targetId);
      const icon = btn.querySelector('i');
      if (!passwordInput || !icon) {
        return;
      }

      const isVisible = passwordInput.type === 'text';
      passwordInput.type = isVisible ? 'password' : 'text';
      btn.classList.toggle('is-active', !isVisible);
      btn.setAttribute('aria-pressed', String(!isVisible));
      btn.setAttribute('aria-label', isVisible ? 'Tampilkan password' : 'Sembunyikan password');
      icon.classList.toggle('fa-eye', isVisible);
      icon.classList.toggle('fa-eye-slash', !isVisible);
    });
  });

  let role = 'siswa';
  const roleBtns = document.querySelectorAll('.role-btn');
  roleBtns.forEach(btn => {
    btn.onclick = function() {
      roleBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      role = btn.dataset.role;
    };
  });

  const loginForm = document.getElementById('loginForm');
  if (loginForm) {
    loginForm.onsubmit = async function(e) {
      e.preventDefault();
      const submitButton = loginForm.querySelector('button[type="submit"]');
      const username = loginForm.loginUsername.value.trim().toLowerCase();
      const password = loginForm.loginPassword.value;

      if (!authClient) {
        await showAlert({
          title: 'Auth Client Tidak Ditemukan',
          message: 'Helper autentikasi belum termuat. Periksa script auth-client.js.',
          variant: 'danger'
        });
        return;
      }

      if (submitButton) {
        submitButton.disabled = true;
        submitButton.innerHTML = '<i class="fa-solid fa-circle-notch fa-spin"></i><span>Memproses...</span>';
      }

      try {
        let loggedInUser = null;
        let authToken = "";

        try {
          const response = await authClient.request('/api/auth/login', {
            method: 'POST',
            body: { username, password, role }
          });

          loggedInUser = response.user || null;
          authToken = response.token || "";
          if (loggedInUser) {
            authClient.mergeUserToLocalUsers(loggedInUser);
          }
        } catch (error) {
          const fallbackUser = authClient.fallbackLocalLogin({ username, password, role });
          if (fallbackUser) {
            loggedInUser = fallbackUser;
          } else {
            throw error;
          }
        }

        if (!loggedInUser) {
          throw new Error('Username, password, atau role salah.');
        }

        authClient.storeSession(loggedInUser, authToken);

        if (role === 'siswa') {
          window.location.href = 'dashboard-siswa.html';
        } else {
          window.location.href = 'dashboard-guru.html';
        }
      } catch (error) {
        const fallbackMessage = 'Login gagal. Pastikan backend Node.js, Express, dan MySQL sudah berjalan dengan benar.';
        const message = error?.isNetworkError
          ? 'Backend tidak aktif dan akun ini belum tersedia di penyimpanan lokal browser. Pastikan alamat API di konfigurasi hosting sudah benar, atau login dengan akun yang pernah tersimpan di browser ini.'
          : (error?.message || fallbackMessage);

        await showAlert({
          title: 'Login Gagal',
          message,
          variant: 'danger'
        });
      } finally {
        if (submitButton) {
          submitButton.disabled = false;
          submitButton.innerHTML = '<i class="fa-solid fa-arrow-right-to-bracket"></i><span>Login</span>';
        }
      }
    };
  }
});
