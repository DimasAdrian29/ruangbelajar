// Hapus semua data user demo dari localStorage
(function() {
  localStorage.removeItem('users');
  localStorage.removeItem('codebuddy_auth_token');
  localStorage.removeItem('currentUser');
  localStorage.removeItem('loggedInUser');
  alert('Seluruh data user (siswa & guru) sudah dihapus dari localStorage!');
})();
