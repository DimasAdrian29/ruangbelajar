// Controller Register CodeBuddy
// Validasi register siswa/guru, localStorage

document.addEventListener('DOMContentLoaded', function() {
  const GURU_ALL_CLASSES = 'X.A, X.B, X.C, XI.A, XI.B, XI.C, XII.A, XII.B, XII.C';
  const authClient = window.CodeBuddyAuthClient;
  const showAlert = (payload) => {
    if (window.CodeBuddyUI && typeof window.CodeBuddyUI.alert === 'function') {
      return window.CodeBuddyUI.alert(payload);
    }
    window.alert(typeof payload === 'string' ? payload : payload.message);
    return Promise.resolve();
  };

  const customSelects = document.querySelectorAll('.custom-select');
  customSelects.forEach(select => {
    const trigger = select.querySelector('.custom-select-trigger');
    const valueLabel = select.querySelector('.custom-select-value');
    const hiddenInput = select.querySelector('input[type="hidden"]');
    const options = select.querySelectorAll('.custom-select-option');
    const placeholder = select.dataset.placeholder || 'Pilih opsi';

    if (!trigger || !valueLabel || !hiddenInput || options.length === 0) {
      return;
    }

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
        const trigger = select.querySelector('.custom-select-trigger');
        if (trigger) {
          trigger.setAttribute('aria-expanded', 'false');
        }
      }
    });
  });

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
  const kelasFieldGroup = document.getElementById('kelasFieldGroup');
  const kelasInput = document.getElementById('registerKelas');
  const kelasSelect = kelasFieldGroup?.querySelector('.custom-select');
  const kelasValueLabel = kelasSelect?.querySelector('.custom-select-value');
  const kelasOptions = Array.from(kelasSelect?.querySelectorAll('.custom-select-option') || []);
  const kelasHelperNote = document.getElementById('guruKelasAutoNote');
  const kelasPlaceholder = kelasSelect?.dataset.placeholder || 'Pilih kelas';
  let lastSiswaKelas = kelasInput?.value || '';

  function syncKelasDisplay(value) {
    if (!kelasInput || !kelasValueLabel) {
      return;
    }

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
    if (!kelasFieldGroup || !kelasInput) {
      return;
    }

    if (nextRole === 'guru') {
      if (kelasInput.value && kelasInput.value !== GURU_ALL_CLASSES) {
        lastSiswaKelas = kelasInput.value;
      }
      kelasFieldGroup.classList.add('is-guru-auto');
      if (kelasHelperNote) {
        kelasHelperNote.hidden = false;
      }
      kelasInput.value = GURU_ALL_CLASSES;
      kelasSelect?.classList.remove('is-open');
      kelasSelect?.querySelector('.custom-select-trigger')?.setAttribute('aria-expanded', 'false');
      return;
    }

    kelasFieldGroup.classList.remove('is-guru-auto');
    if (kelasHelperNote) {
      kelasHelperNote.hidden = true;
    }
    syncKelasDisplay(lastSiswaKelas);
  }

  const roleBtns = document.querySelectorAll('.role-btn');
  roleBtns.forEach(btn => {
    btn.onclick = function() {
      roleBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      applyRoleState(btn.dataset.role);
    };
  });

  applyRoleState(role);

  const registerForm = document.getElementById('registerForm');
  if (registerForm) {
    registerForm.onsubmit = async function(e) {
      e.preventDefault();
      const submitButton = registerForm.querySelector('button[type="submit"]');
      const name = registerForm.registerName.value.trim();
      const username = registerForm.registerUsername.value.trim().toLowerCase();
      const password = registerForm.registerPassword.value;
      const jurusan = registerForm.registerJurusan.value;
      const kelas = role === 'guru' ? GURU_ALL_CLASSES : registerForm.registerKelas.value;
      const isSiswaWithoutKelas = role === 'siswa' && !kelas;
      if (!name || !username || !password || !jurusan || isSiswaWithoutKelas) {
        await showAlert({
          title: 'Data Belum Lengkap',
          message: 'Mohon lengkapi semua data terlebih dahulu.',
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
        let successTitle = 'Registrasi Berhasil';
        let successMessage = 'Akun berhasil dibuat. Silakan login untuk melanjutkan.';

        try {
          const response = await authClient.request('/api/auth/register', {
            method: 'POST',
            body: { name, username, password, jurusan, kelas, role }
          });

          if (response?.user) {
            authClient.mergeUserToLocalUsers(response.user);
          }

          successMessage = response?.message || successMessage;
        } catch (error) {
          const shouldUseLocalFallback = error?.isNetworkError || Number(error?.status || 0) >= 500;

          if (!shouldUseLocalFallback) {
            throw error;
          }

          authClient.fallbackLocalRegister({ name, username, password, jurusan, kelas, role });
          successTitle = 'Registrasi Lokal Berhasil';
          successMessage = 'Backend sedang tidak aktif, jadi akun disimpan lokal di browser ini. Silakan login dari perangkat/browser yang sama.';
        }

        await showAlert({
          title: successTitle,
          message: successMessage,
          variant: 'success'
        });

        window.location.href = 'login.html';
      } catch (error) {
        const status = Number(error?.status || 0);
        const isConflict = status === 409;

        await showAlert({
          title: isConflict ? 'Username Sudah Dipakai' : 'Registrasi Gagal',
          message: error?.message || 'Registrasi gagal. Pastikan backend Node.js, Express, dan MySQL sudah berjalan dengan benar.',
          variant: 'danger'
        });
      } finally {
        if (submitButton) {
          submitButton.disabled = false;
          submitButton.innerHTML = '<i class="fa-solid fa-user-plus"></i><span>Daftar Sekarang</span>';
        }
      }
    };
  }
});
