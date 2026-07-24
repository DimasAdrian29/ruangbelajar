// Controller Lupa Password CodeBuddy
// Verifikasi data akun lalu mengganti password melalui backend atau fallback lokal.

document.addEventListener('DOMContentLoaded', function() {
  const authClient = window.CodeBuddyAuthClient;
  const showAlert = (payload) => {
    if (window.CodeBuddyUI && typeof window.CodeBuddyUI.alert === 'function') {
      return window.CodeBuddyUI.alert(payload);
    }
    window.alert(typeof payload === 'string' ? payload : payload.message);
    return Promise.resolve();
  };

  function setupCustomSelects() {
    const customSelects = document.querySelectorAll('.custom-select');

    customSelects.forEach(select => {
      const trigger = select.querySelector('.custom-select-trigger');
      const valueLabel = select.querySelector('.custom-select-value');
      const hiddenInput = select.querySelector('input[type="hidden"]');
      const options = select.querySelectorAll('.custom-select-option');
      const placeholder = select.dataset.placeholder || 'Pilih opsi';

      if (!trigger || !valueLabel || !hiddenInput || options.length === 0) return;

      trigger.addEventListener('click', function() {
        const isOpen = select.classList.contains('is-open');
        customSelects.forEach(item => item.classList.remove('is-open'));
        document.querySelectorAll('.custom-select-trigger').forEach(btn => {
          btn.setAttribute('aria-expanded', 'false');
        });

        if (!isOpen) {
          select.classList.add('is-open');
          trigger.setAttribute('aria-expanded', 'true');
        }
      });

      options.forEach(option => {
        option.addEventListener('click', function() {
          options.forEach(item => item.classList.remove('is-selected'));
          option.classList.add('is-selected');
          hiddenInput.value = option.dataset.value || '';
          valueLabel.textContent = option.textContent;
          valueLabel.classList.remove('is-placeholder');
          select.classList.remove('is-open');
          trigger.setAttribute('aria-expanded', 'false');
        });
      });

      if (!hiddenInput.value) {
        valueLabel.textContent = placeholder;
        valueLabel.classList.add('is-placeholder');
      }
    });

    document.addEventListener('click', function(event) {
      customSelects.forEach(select => {
        if (!select.contains(event.target)) {
          select.classList.remove('is-open');
          select.querySelector('.custom-select-trigger')?.setAttribute('aria-expanded', 'false');
        }
      });
    });
  }

  function setupPasswordToggles() {
    document.querySelectorAll('.toggle-password').forEach(btn => {
      btn.addEventListener('click', function() {
        const targetId = btn.dataset.target;
        const passwordInput = document.getElementById(targetId);
        const icon = btn.querySelector('i');
        if (!passwordInput || !icon) return;

        const isVisible = passwordInput.type === 'text';
        passwordInput.type = isVisible ? 'password' : 'text';
        btn.classList.toggle('is-active', !isVisible);
        btn.setAttribute('aria-pressed', String(!isVisible));
        btn.setAttribute('aria-label', isVisible ? 'Tampilkan password' : 'Sembunyikan password');
        icon.classList.toggle('fa-eye', isVisible);
        icon.classList.toggle('fa-eye-slash', !isVisible);
      });
    });
  }

  function setupRoleSwitch() {
    let role = 'siswa';
    const roleButtons = document.querySelectorAll('.role-btn');
    const kelasFieldGroup = document.getElementById('kelasFieldGroup');
    const kelasInput = document.getElementById('resetKelas');
    const kelasSelect = kelasFieldGroup?.querySelector('.custom-select');
    const kelasValueLabel = kelasSelect?.querySelector('.custom-select-value');
    const kelasOptions = Array.from(kelasSelect?.querySelectorAll('.custom-select-option') || []);
    const kelasHelperNote = document.getElementById('guruKelasAutoNote');
    const kelasPlaceholder = kelasSelect?.dataset.placeholder || 'Pilih kelas';
    let lastSiswaKelas = kelasInput?.value || '';

    function syncKelasDisplay(value) {
      if (!kelasInput || !kelasValueLabel) return;

      const selectedOption = kelasOptions.find(option => option.dataset.value === value);
      kelasOptions.forEach(option => {
        option.classList.toggle('is-selected', option.dataset.value === value);
      });

      kelasInput.value = value;
      if (selectedOption) {
        kelasValueLabel.textContent = selectedOption.textContent;
        kelasValueLabel.classList.remove('is-placeholder');
      } else {
        kelasValueLabel.textContent = kelasPlaceholder;
        kelasValueLabel.classList.add('is-placeholder');
      }
    }

    function applyRoleState(nextRole) {
      role = nextRole;
      if (!kelasFieldGroup || !kelasInput) return;

      if (nextRole === 'guru') {
        if (kelasInput.value) {
          lastSiswaKelas = kelasInput.value;
        }
        kelasFieldGroup.classList.add('is-guru-auto');
        if (kelasHelperNote) kelasHelperNote.hidden = false;
        kelasInput.value = '';
        kelasSelect?.classList.remove('is-open');
        kelasSelect?.querySelector('.custom-select-trigger')?.setAttribute('aria-expanded', 'false');
        return;
      }

      kelasFieldGroup.classList.remove('is-guru-auto');
      if (kelasHelperNote) kelasHelperNote.hidden = true;
      syncKelasDisplay(lastSiswaKelas);
    }

    roleButtons.forEach(btn => {
      btn.addEventListener('click', function() {
        roleButtons.forEach(item => item.classList.remove('active'));
        btn.classList.add('active');
        applyRoleState(btn.dataset.role || 'siswa');
      });
    });

    applyRoleState(role);
    return () => role;
  }

  setupCustomSelects();
  setupPasswordToggles();
  const getRole = setupRoleSwitch();

  const form = document.getElementById('forgotPasswordForm');
  if (!form) return;

  form.addEventListener('submit', async function(event) {
    event.preventDefault();
    const submitButton = form.querySelector('button[type="submit"]');
    const role = getRole();
    const username = form.resetUsername.value.trim().toLowerCase();
    const name = form.resetName.value.trim();
    const jurusan = form.resetJurusan.value;
    const kelas = role === 'guru' ? '' : form.resetKelas.value;
    const newPassword = form.resetPassword.value;
    const confirmPassword = form.resetPasswordConfirm.value;

    if (!username || !name || !jurusan || !newPassword || !confirmPassword || (role === 'siswa' && !kelas)) {
      await showAlert({
        title: 'Data Belum Lengkap',
        message: 'Lengkapi username, nama, jurusan, kelas untuk siswa, dan password baru.',
        variant: 'warning'
      });
      return;
    }

    if (newPassword.length < 6) {
      await showAlert({
        title: 'Password Terlalu Pendek',
        message: 'Password baru minimal 6 karakter.',
        variant: 'warning'
      });
      return;
    }

    if (newPassword !== confirmPassword) {
      await showAlert({
        title: 'Konfirmasi Tidak Cocok',
        message: 'Password baru dan konfirmasi password harus sama.',
        variant: 'warning'
      });
      return;
    }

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
      let successTitle = 'Password Berhasil Diperbarui';
      let successMessage = 'Silakan login memakai password baru.';

      try {
        const response = await authClient.request('/api/auth/forgot-password', {
          method: 'POST',
          body: { username, role, name, jurusan, kelas, newPassword }
        });
        successMessage = response?.message || successMessage;
      } catch (error) {
        const shouldUseLocalFallback = error?.isNetworkError || Number(error?.status || 0) >= 500;
        if (!shouldUseLocalFallback) throw error;

        authClient.fallbackLocalResetPassword({ username, role, name, jurusan, kelas, newPassword });
        successTitle = 'Password Lokal Diperbarui';
        successMessage = 'Backend sedang tidak aktif, jadi password akun lokal di browser ini sudah diperbarui.';
      }

      localStorage.removeItem('codebuddy_auth_token');
      localStorage.removeItem('currentUser');
      localStorage.removeItem('loggedInUser');

      await showAlert({
        title: successTitle,
        message: successMessage,
        variant: 'success'
      });

      window.location.href = 'login.html';
    } catch (error) {
      await showAlert({
        title: 'Reset Password Gagal',
        message: error?.message || 'Data akun tidak cocok atau server sedang bermasalah.',
        variant: 'danger'
      });
    } finally {
      if (submitButton) {
        submitButton.disabled = false;
        submitButton.innerHTML = '<i class="fa-solid fa-key"></i><span>Reset Password</span>';
      }
    }
  });
});
