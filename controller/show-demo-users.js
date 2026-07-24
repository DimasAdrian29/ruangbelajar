// Tampilkan semua data akun demo di localStorage ke console
(function() {
  const users = JSON.parse(localStorage.getItem('users')) || [];
  console.table(users.map(u => ({
    Nama: u.name,
    Username: u.username,
    Email: u.email,
    Password: u.password,
    Role: u.role,
    Jurusan: u.jurusan,
    Kelas: Array.isArray(u.kelasHandled) ? u.kelasHandled.join(', ') : u.kelas
  })));
  alert('Lihat data akun di Console (F12 > tab Console)');
})();
