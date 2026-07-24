// Seeder akun demo guru dan siswa agar halaman auth bisa langsung dipakai.
(function() {
  const jurusanList = [
    { kode: "RPL", nama: "Rekayasa Perangkat Lunak" },
    { kode: "TKJ", nama: "Teknik Komputer Jaringan" },
    { kode: "MM", nama: "Multimedia" },
    { kode: "AKL", nama: "Akuntansi" },
    { kode: "OTKP", nama: "Otomatisasi Tata Kelola Perkantoran" }
  ];

  const kelasList = ["X.A", "X.B", "X.C", "XI.A", "XI.B", "XI.C", "XII.A", "XII.B", "XII.C"];
  const guruKelasText = kelasList.join(", ");
  const teacherNameMap = {
    RPL: "Bu Nabila Putri",
    TKJ: "Pak Ardian Prakoso",
    MM: "Bu Laras Maheswari",
    AKL: "Bu Rina Oktavia",
    OTKP: "Pak Hendra Saputra"
  };
  const studentFirstNames = [
    "Alya", "Raka", "Nadya", "Fajar", "Salsa", "Dimas", "Nabila", "Rizky", "Citra", "Bagas",
    "Aurel", "Farhan", "Keisha", "Galih", "Aisyah", "Rafi", "Intan", "Dion", "Naila", "Akbar",
    "Putri", "Arka", "Mawar", "Fikri", "Zahra", "Bima", "Tiara", "Yoga", "Sinta", "Rayhan",
    "Nadia", "Fauzan", "Syifa", "Rendra", "Anisa", "Rizal"
  ];
  const studentLastNames = [
    "Pratama", "Saputra", "Permata", "Anindya", "Ramadhan", "Kusuma", "Lestari", "Hakim", "Pangestu", "Maulana",
    "Nugraha", "Salsabila", "Wibowo", "Nirmala", "Kirana", "Firmansyah", "Mahendra", "Utami", "Azzahra", "Aditya",
    "Puspita", "Setiawan", "Wijaya", "Rahmawati", "Cahyono", "Putranto", "Febriansyah", "Amelia", "Kurniawan", "Safitri",
    "Pradana", "Nugroho", "Handayani", "Ramadani", "Aulia", "Mahardika"
  ];

  function buildStudentName(jurusanIndex, kelasIndex, nomor) {
    const baseIndex = jurusanIndex * 17 + kelasIndex * 11 + nomor * 3;
    const firstName = studentFirstNames[baseIndex % studentFirstNames.length];
    const lastName = studentLastNames[(baseIndex * 2 + nomor) % studentLastNames.length];
    return `${firstName} ${lastName}`;
  }

  function buildGuruUser(jurusan) {
    const kodeLower = jurusan.kode.toLowerCase();
    return {
      name: teacherNameMap[jurusan.kode] || `Guru ${jurusan.nama}`,
      username: `guru_${kodeLower}`,
      email: `guru_${kodeLower}@codebuddy.demo`,
      password: "gurupass",
      role: "guru",
      jurusan: jurusan.kode,
      kelas: guruKelasText,
      kelasHandled: [...kelasList],
      isDemo: true
    };
  }

  function buildSiswaUser(jurusan, kelas, nomor, jurusanIndex, kelasIndex) {
    const kodeLower = jurusan.kode.toLowerCase();
    const kelasSlug = kelas.toLowerCase().replace(/[^a-z0-9]+/g, "_");
    return {
      name: buildStudentName(jurusanIndex, kelasIndex, nomor),
      username: `siswa${nomor}_${kodeLower}_${kelasSlug}`,
      email: `siswa${nomor}_${kodeLower}_${kelasSlug}@codebuddy.demo`,
      password: "siswapass",
      role: "siswa",
      jurusan: jurusan.kode,
      kelas,
      isDemo: true
    };
  }

  function buildDemoUsers() {
    const demoUsers = [];

    jurusanList.forEach((jurusan, jurusanIndex) => {
      demoUsers.push(buildGuruUser(jurusan));

      kelasList.forEach((kelas, kelasIndex) => {
        for (let nomor = 1; nomor <= 10; nomor += 1) {
          demoUsers.push(buildSiswaUser(jurusan, kelas, nomor, jurusanIndex, kelasIndex));
        }
      });
    });

    return demoUsers;
  }

  function readUsers() {
    try {
      const users = JSON.parse(localStorage.getItem("users") || "[]");
      return Array.isArray(users) ? users : [];
    } catch {
      return [];
    }
  }

  function isSameUser(leftUser, rightUser) {
    if (!leftUser || !rightUser) {
      return false;
    }

    return (
      (leftUser.username && rightUser.username && leftUser.username === rightUser.username) ||
      (leftUser.email && rightUser.email && leftUser.email === rightUser.email)
    );
  }

  function isDemoAccount(user) {
    if (!user) {
      return false;
    }

    if (user.isDemo === true) {
      return true;
    }

    return typeof user.email === "string" && user.email.endsWith("@codebuddy.demo");
  }

  function ensureDemoUsers(options) {
    const demoUsers = buildDemoUsers();
    const existingUsers = readUsers();
    const mergedUsers = existingUsers.filter(user => !isDemoAccount(user));

    demoUsers.forEach(demoUser => {
      if (!mergedUsers.some(user => isSameUser(user, demoUser))) {
        mergedUsers.push(demoUser);
      }
    });

    localStorage.setItem("users", JSON.stringify(mergedUsers));
    syncStoredSessions(demoUsers);
    return mergedUsers;
  }

  function syncStoredSessions(demoUsers) {
    ["currentUser", "loggedInUser"].forEach((storageKey) => {
      try {
        const storedUser = JSON.parse(localStorage.getItem(storageKey) || "null");
        if (!isDemoAccount(storedUser)) return;

        const nextUser = demoUsers.find((item) => isSameUser(item, storedUser));
        if (nextUser) {
          localStorage.setItem(storageKey, JSON.stringify(nextUser));
        }
      } catch {}
    });
  }

  function getDemoCredentials() {
    return {
      guru: [
        { username: "guru_rpl", password: "gurupass", jurusan: "RPL", kelasHandled: [...kelasList] },
        { username: "guru_tkj", password: "gurupass", jurusan: "TKJ", kelasHandled: [...kelasList] },
        { username: "guru_mm", password: "gurupass", jurusan: "MM", kelasHandled: [...kelasList] }
      ],
      siswa: [
        { username: "siswa1_rpl_x_a", password: "siswapass", jurusan: "RPL", kelas: "X.A" },
        { username: "siswa3_tkj_xi_b", password: "siswapass", jurusan: "TKJ", kelas: "XI.B" },
        { username: "siswa5_mm_xii_c", password: "siswapass", jurusan: "MM", kelas: "XII.C" }
      ]
    };
  }

  window.CodeBuddyDemoUsers = {
    buildDemoUsers,
    ensureDemoUsers,
    getDemoCredentials
  };

  ensureDemoUsers();
})();
