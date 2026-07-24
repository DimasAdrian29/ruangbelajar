// Generate ulang akun demo guru & siswa ke localStorage.
(function() {
  if (!window.CodeBuddyDemoUsers || typeof window.CodeBuddyDemoUsers.ensureDemoUsers !== "function") {
    alert("Seeder akun demo belum dimuat. Buka halaman login atau register terlebih dahulu.");
    return;
  }

  const users = window.CodeBuddyDemoUsers.ensureDemoUsers({ force: true });
  alert(`Akun guru & siswa demo berhasil digenerate! Total akun: ${users.length}`);
})();
