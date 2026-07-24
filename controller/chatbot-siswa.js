(function() {
  if (!window.location.pathname.endsWith("chatbot.html")) return;

  const currentUser = getCurrentUser();
  const displayName = getDisplayName(currentUser);
  const storageScope = getStorageScope(currentUser);

  const STORAGE_KEYS = {
    session: `codeai_chatbot_siswa_session_${storageScope}_v2`,
    history: `codeai_chatbot_siswa_history_${storageScope}_v1`,
    unanswered: `codeai_chatbot_siswa_unanswered_${storageScope}_v1`,
    materi: "codeai_guru_materi",
    tugas: "codeai_guru_tugas",
    quiz: "codeai_guru_quiz"
  };

  const TOPIC_CONFIG = {
    html: {
      label: "HTML Dasar",
      heroHint: "Siap membantu struktur HTML, tag semantik, dan contoh layout awal.",
      workspaceCopy: "Bahas struktur halaman, tag penting, dan contoh penerapan semantik secara runtut.",
      keywords: ["html", "semantik", "semantic", "tag", "heading", "form", "link", "table"],
      prompts: [
        "Jelaskan perbedaan tag div dan tag semantik dengan bahasa sederhana.",
        "Buatkan contoh struktur halaman HTML yang rapi untuk landing page sekolah.",
        "Kenapa header, main, section, dan footer penting dipakai di HTML?",
        "Tolong cek urutan heading yang benar untuk halaman profil kelas."
      ],
      suggestions: [
        "Buat contoh HTML sederhana",
        "Jelaskan tag semantik",
        "Cek struktur halaman saya"
      ],
      example: [
        "<header>",
        "  <h1>Profil Jurusan RPL</h1>",
        "</header>",
        "<main>",
        "  <section>",
        "    <h2>Materi Minggu Ini</h2>",
        "    <p>Belajar HTML semantik dan struktur konten.</p>",
        "  </section>",
        "</main>",
        "<footer>SMK Coding</footer>"
      ].join("\n")
    },
    css: {
      label: "CSS Responsive",
      heroHint: "Fokus pada layout, jarak, warna, dan media query supaya tampilan enak di semua device.",
      workspaceCopy: "Bahas cara menyusun layout responsif, merapikan spacing, dan menata komponen agar konsisten.",
      keywords: ["css", "flex", "grid", "responsive", "layout", "media query", "spacing", "margin", "padding"],
      prompts: [
        "Kenapa card saya tidak sejajar saat pakai Flexbox?",
        "Buatkan contoh layout responsive 2 kolom yang turun jadi 1 kolom di mobile.",
        "Apa bedanya gap, margin, dan padding dalam layout?",
        "Tolong jelaskan cara pakai media query untuk ukuran tablet dan mobile."
      ],
      suggestions: [
        "Bantu rapikan spacing",
        "Contoh Flexbox responsive",
        "Jelaskan media query"
      ],
      example: [
        ".card-grid {",
        "  display: grid;",
        "  grid-template-columns: repeat(2, minmax(0, 1fr));",
        "  gap: 16px;",
        "}",
        "",
        "@media (max-width: 768px) {",
        "  .card-grid {",
        "    grid-template-columns: 1fr;",
        "  }",
        "}"
      ].join("\n")
    },
    dom: {
      label: "JavaScript & DOM",
      heroHint: "Siap bantu JavaScript dasar, variabel, function, array, object, event, selector, dan interaksi halaman web.",
      workspaceCopy: "Pelajari cara JavaScript mengolah data, membaca elemen, merespons klik, dan memperbarui isi halaman secara interaktif.",
      keywords: [
        "javascript", "js", "dom", "event", "click", "selector", "queryselector", "addeventlistener",
        "let", "const", "var", "variabel", "variable", "function", "fungsi", "arrow function",
        "array", "object", "objek", "string", "number", "boolean", "loop", "foreach", "map",
        "if", "else", "classlist", "innerhtml", "textcontent", "value", "onclick"
      ],
      prompts: [
        "Jelaskan cara kerja querySelector dan addEventListener.",
        "Jelaskan perbedaan let, const, dan var di JavaScript.",
        "Buatkan contoh function sederhana untuk siswa pemula.",
        "Buatkan contoh tombol yang menampilkan pesan saat diklik.",
        "Kenapa event click saya tidak jalan di JavaScript?",
        "Bagaimana cara mengambil value dari input lalu menampilkannya ke halaman?"
      ],
      suggestions: [
        "Contoh event click",
        "Bedanya let dan const",
        "Cara ambil elemen DOM",
        "Kenapa script saya tidak jalan"
      ],
      example: [
        "const tombol = document.querySelector('#btnSimpan');",
        "const output = document.querySelector('#hasil');",
        "",
        "tombol.addEventListener('click', () => {",
        "  output.textContent = 'Data berhasil diproses.';",
        "});"
      ].join("\n")
    },
    debug: {
      label: "Debugging Error",
      heroHint: "Urai error jadi langkah kecil: baca pesan, cek baris, cari penyebab, lalu uji ulang.",
      workspaceCopy: "Cocok untuk membedah error, memahami penyebabnya, dan menyusun urutan perbaikan yang lebih tenang.",
      keywords: ["error", "bug", "debug", "undefined", "null", "console", "syntax", "gagal"],
      prompts: [
        "Bagaimana cara membaca pesan error JavaScript dengan benar?",
        "Apa yang harus saya cek kalau muncul undefined di console?",
        "Buatkan langkah debugging sederhana untuk siswa pemula.",
        "Tolong bantu pecah error saya jadi checklist pemeriksaan."
      ],
      suggestions: [
        "Cara baca error console",
        "Checklist debugging pemula",
        "Kenapa muncul undefined"
      ],
      example: [
        "const tombol = document.querySelector('#btnKirim');",
        "",
        "if (!tombol) {",
        "  console.log('Elemen #btnKirim tidak ditemukan.');",
        "} else {",
        "  tombol.addEventListener('click', () => console.log('Klik berhasil'));",
        "}"
      ].join("\n")
    },
    logic: {
      label: "Logika Algoritma",
      heroHint: "Susun pola input, proses, dan output supaya masalah terasa lebih kecil dan jelas.",
      workspaceCopy: "Fokus pada alur berpikir, percabangan, pengulangan, dan cara memecah masalah sebelum menulis kode.",
      keywords: ["logika", "algoritma", "if", "else", "loop", "percabangan", "perulangan", "pseudocode"],
      prompts: [
        "Jelaskan konsep input, proses, output untuk siswa pemula.",
        "Buatkan contoh pseudocode sederhana untuk cek bilangan genap atau ganjil.",
        "Bagaimana cara memecah soal program jadi langkah kecil?",
        "Tolong bantu saya memahami if else dengan contoh nyata."
      ],
      suggestions: [
        "Contoh pseudocode sederhana",
        "Jelaskan if else",
        "Cara memecah soal program"
      ],
      example: [
        "masukkan nilai",
        "jika nilai >= 75",
        "  tampilkan 'Lulus'",
        "jika tidak",
        "  tampilkan 'Perlu latihan lagi'"
      ].join("\n")
    }
  };

  const CODING_SCOPE_KEYWORDS = [
    "coding", "kode", "code", "program", "programming", "pemrograman", "script", "syntax", "sintaks",
    "html", "css", "javascript", "js", "dom", "php", "python", "java", "mysql", "sql", "database",
    "algoritma", "algorithm", "logika", "pseudocode", "flowchart", "debug", "debugging", "error", "bug",
    "variabel", "variable", "let", "const", "var", "function", "fungsi", "array", "object", "objek",
    "loop", "perulangan", "for", "while", "foreach", "map", "if", "else", "switch", "class", "method",
    "tag", "div", "section", "header", "footer", "form", "input", "button", "link", "responsive",
    "flexbox", "flex", "grid", "media query", "selector", "queryselector", "addeventlistener",
    "console", "undefined", "null", "json", "api", "fetch", "server", "frontend", "backend"
  ];

  const GREETING_PATTERN = /^(halo|hai|hi|hello|assalamualaikum|selamat\s+(pagi|siang|sore|malam)|permisi)\b/i;
  const CODING_SCOPE_PATTERN = new RegExp(
    `\\b(${CODING_SCOPE_KEYWORDS.map(escapeRegExp).join("|")})\\b`,
    "i"
  );

  const AUTO_TOPIC_RULES = [
    {
      topic: "html",
      pattern: /\b(html|tag|div|span|header|main|section|article|footer|form|input|button|heading|h1|h2|link|anchor|table|semantik|semantic)\b/i
    },
    {
      topic: "css",
      pattern: /\b(css|style|warna|font|layout|responsive|media query|flex|flexbox|grid|gap|margin|padding|align|justify|position|display|width|height)\b/i
    },
    {
      topic: "debug",
      pattern: /\b(error|bug|debug|debugging|undefined|null|not defined|tidak jalan|tidak muncul|gagal|console|typo|crash|syntaxerror|typeerror)\b/i
    },
    {
      topic: "logic",
      pattern: /\b(algoritma|algorithm|logika|pseudocode|flowchart|input proses output|percabangan|perulangan|if else|looping|for loop|while|bilangan|ganjil|genap|database|basis data|mysql|sql|query|python|php|java)\b/i
    },
    {
      topic: "dom",
      pattern: /\b(javascript|java script|js|dom|queryselector|getelementbyid|addeventlistener|event|click|onclick|let|const|var|variabel|variable|function|fungsi|array|object|objek|string|number|boolean|foreach|map|classlist|innerhtml|textcontent|value|fetch|api|json|frontend|backend|server)\b/i
    }
  ];

  const CODING_KNOWLEDGE_BASE = [
    {
      topic: "html",
      title: "Struktur Dasar HTML",
      keywords: ["html", "struktur html", "doctype", "head", "body", "title", "kerangka html", "halaman html"],
      paragraphs: [
        "Struktur dasar HTML adalah kerangka awal halaman web. Bagian head berisi informasi untuk browser, sedangkan body berisi konten yang terlihat oleh pengguna.",
        "Biasanya halaman dimulai dari doctype, lalu html, head, dan body. Setelah itu baru isi konten seperti header, main, section, dan footer.",
        "Gunakan struktur yang rapi supaya halaman mudah dibaca browser, developer lain, dan alat bantu aksesibilitas."
      ],
      code: [
        "<!DOCTYPE html>",
        "<html lang=\"id\">",
        "<head>",
        "  <meta charset=\"UTF-8\">",
        "  <title>Belajar HTML</title>",
        "</head>",
        "<body>",
        "  <header><h1>Judul Halaman</h1></header>",
        "  <main><p>Isi konten utama.</p></main>",
        "</body>",
        "</html>"
      ].join("\n")
    },
    {
      topic: "html",
      title: "Tag Semantik HTML",
      keywords: ["semantik", "semantic", "header", "main", "section", "article", "footer", "tag semantik"],
      paragraphs: [
        "Tag semantik adalah tag HTML yang punya arti jelas terhadap isi konten. Contohnya header untuk pembuka, main untuk konten utama, section untuk bagian, article untuk konten mandiri, dan footer untuk penutup.",
        "Dibanding terlalu banyak memakai div, tag semantik membuat struktur halaman lebih mudah dipahami dan lebih ramah untuk pembaca layar.",
        "Gunakan div untuk pembungkus umum, tetapi pakai tag semantik ketika bagian halaman punya makna yang jelas."
      ],
      code: [
        "<header>",
        "  <h1>Modul Informatika</h1>",
        "</header>",
        "<main>",
        "  <section>",
        "    <h2>Materi HTML</h2>",
        "    <p>Belajar struktur halaman web.</p>",
        "  </section>",
        "</main>",
        "<footer>SMK Coding</footer>"
      ].join("\n")
    },
    {
      topic: "html",
      title: "Form HTML",
      keywords: ["form", "input", "label", "button", "placeholder", "required", "textarea", "select"],
      paragraphs: [
        "Form HTML dipakai untuk menerima input dari pengguna, misalnya username, password, komentar, atau pilihan kelas.",
        "Pasangkan label dengan input agar form lebih jelas dan mudah diakses. Atribut required membuat input wajib diisi sebelum form dikirim.",
        "Gunakan tipe input yang sesuai, seperti text untuk teks biasa, password untuk password, dan email untuk alamat email."
      ],
      code: [
        "<form>",
        "  <label for=\"username\">Username</label>",
        "  <input id=\"username\" type=\"text\" required>",
        "",
        "  <label for=\"password\">Password</label>",
        "  <input id=\"password\" type=\"password\" required>",
        "",
        "  <button type=\"submit\">Login</button>",
        "</form>"
      ].join("\n")
    },
    {
      topic: "css",
      title: "CSS Selector",
      keywords: ["selector css", "selector", "class", "id", "css class", "css id", "hover", "focus"],
      paragraphs: [
        "Selector CSS dipakai untuk memilih elemen HTML yang ingin diberi style. Selector class memakai titik, selector id memakai tanda pagar, dan selector tag langsung memakai nama tag.",
        "Class cocok untuk style yang dipakai banyak elemen. ID sebaiknya dipakai untuk elemen yang unik.",
        "Pseudo-class seperti hover dan focus dipakai untuk state interaksi, misalnya saat tombol diarahkan cursor atau input sedang aktif."
      ],
      code: [
        "p { color: #334155; }",
        ".card { padding: 16px; }",
        "#judul { font-size: 32px; }",
        ".btn:hover { transform: translateY(-2px); }"
      ].join("\n")
    },
    {
      topic: "css",
      title: "Flexbox",
      keywords: ["flex", "flexbox", "display flex", "justify-content", "align-items", "gap", "sejajar", "rata"],
      paragraphs: [
        "Flexbox dipakai untuk menyusun elemen dalam satu arah, bisa baris atau kolom. Flexbox cocok untuk navbar, tombol sejajar, kartu sederhana, dan layout kecil.",
        "Pasang display flex di parent. Lalu pakai gap untuk jarak, justify-content untuk arah utama, dan align-items untuk arah silang.",
        "Kalau item tidak sejajar, biasanya display flex dipasang di elemen yang salah atau ukuran item belum diatur."
      ],
      code: [
        ".menu {",
        "  display: flex;",
        "  align-items: center;",
        "  justify-content: space-between;",
        "  gap: 16px;",
        "}"
      ].join("\n")
    },
    {
      topic: "css",
      title: "CSS Grid",
      keywords: ["grid", "css grid", "grid-template-columns", "repeat", "minmax", "kolom", "card grid"],
      paragraphs: [
        "CSS Grid cocok untuk layout dua dimensi, yaitu baris dan kolom sekaligus. Grid sering dipakai untuk daftar kartu, dashboard, galeri, dan layout halaman.",
        "grid-template-columns menentukan jumlah dan ukuran kolom. repeat membantu menulis kolom berulang dengan lebih singkat.",
        "Untuk responsive, gunakan minmax atau media query agar kolom bisa menyesuaikan layar."
      ],
      code: [
        ".card-grid {",
        "  display: grid;",
        "  grid-template-columns: repeat(3, minmax(0, 1fr));",
        "  gap: 16px;",
        "}",
        "",
        "@media (max-width: 768px) {",
        "  .card-grid { grid-template-columns: 1fr; }",
        "}"
      ].join("\n")
    },
    {
      topic: "css",
      title: "Responsive Design",
      keywords: ["responsive", "media query", "mobile", "tablet", "breakpoint", "layar kecil"],
      paragraphs: [
        "Responsive design berarti tampilan web menyesuaikan ukuran layar, dari laptop sampai HP.",
        "Gunakan ukuran fleksibel, grid/flex yang bisa berubah, dan media query untuk mengubah layout di ukuran tertentu.",
        "Biasanya di layar kecil, beberapa kolom dibuat menjadi satu kolom agar teks dan tombol tetap mudah dibaca."
      ],
      code: [
        ".layout {",
        "  display: grid;",
        "  grid-template-columns: 2fr 1fr;",
        "  gap: 20px;",
        "}",
        "",
        "@media (max-width: 768px) {",
        "  .layout { grid-template-columns: 1fr; }",
        "}"
      ].join("\n")
    },
    {
      topic: "css",
      title: "Margin, Padding, dan Gap",
      keywords: ["margin", "padding", "gap", "spacing", "jarak", "bedanya margin padding"],
      paragraphs: [
        "Margin adalah jarak di luar elemen. Padding adalah jarak di dalam elemen antara border dan konten. Gap adalah jarak antar item di flex atau grid.",
        "Gunakan padding untuk membuat isi card tidak menempel ke pinggir. Gunakan margin untuk memberi jarak antar blok besar. Gunakan gap untuk jarak item dalam layout.",
        "Kalau layout terasa berantakan, rapikan spacing dari parent dulu sebelum mengubah banyak elemen kecil."
      ],
      code: [
        ".card {",
        "  padding: 16px;",
        "  margin-bottom: 20px;",
        "}",
        "",
        ".card-list {",
        "  display: grid;",
        "  gap: 16px;",
        "}"
      ].join("\n")
    },
    {
      topic: "dom",
      title: "Variabel let const var",
      keywords: ["let", "const", "var", "variabel", "variable", "deklarasi variabel", "beda let const"],
      paragraphs: [
        "let dipakai untuk variabel yang nilainya masih bisa diubah. const dipakai untuk nilai yang tidak boleh di-assign ulang. var adalah cara lama dan jarang direkomendasikan untuk project modern.",
        "Aturan sederhana: pakai const dulu. Kalau nanti nilainya memang perlu berubah, baru pakai let.",
        "Untuk pemula, hindari var agar scope variabel lebih mudah dipahami."
      ],
      code: [
        "let jumlah = 1;",
        "jumlah = 2; // boleh",
        "",
        "const nama = 'Alya';",
        "// nama = 'Bima'; // error"
      ].join("\n")
    },
    {
      topic: "dom",
      title: "Function JavaScript",
      keywords: ["function", "fungsi", "arrow function", "parameter", "return", "pemanggilan function"],
      paragraphs: [
        "Function adalah blok kode yang bisa dipakai berulang. Function membantu kode lebih rapi karena langkah yang sering dipakai bisa ditulis sekali saja.",
        "Parameter adalah data yang masuk ke function. Return adalah hasil yang dikembalikan dari function.",
        "Gunakan function untuk perhitungan, validasi form, menampilkan data, atau menjalankan aksi saat tombol diklik."
      ],
      code: [
        "function sapa(nama) {",
        "  return `Halo, ${nama}`;",
        "}",
        "",
        "console.log(sapa('Alya'));"
      ].join("\n")
    },
    {
      topic: "dom",
      title: "Array JavaScript",
      keywords: ["array", "list", "daftar", "push", "map", "filter", "foreach", "index"],
      paragraphs: [
        "Array adalah struktur data untuk menyimpan banyak nilai dalam satu variabel. Setiap data punya index, dan index dimulai dari 0.",
        "push dipakai untuk menambah item. forEach untuk mengulang tanpa membuat array baru. map untuk mengubah data menjadi array baru. filter untuk menyaring data.",
        "Array cocok untuk daftar materi, daftar siswa, daftar tugas, dan data yang jumlahnya lebih dari satu."
      ],
      code: [
        "const materi = ['HTML', 'CSS', 'JavaScript'];",
        "materi.push('Database');",
        "",
        "materi.forEach(item => {",
        "  console.log(item);",
        "});"
      ].join("\n")
    },
    {
      topic: "dom",
      title: "Object JavaScript",
      keywords: ["object", "objek", "property", "key value", "data siswa", "method object"],
      paragraphs: [
        "Object menyimpan data dalam bentuk pasangan key dan value. Object cocok untuk data yang punya banyak detail.",
        "Contoh data siswa bisa punya nama, kelas, jurusan, dan role. Nilainya bisa diambil dengan titik seperti siswa.nama.",
        "Kalau data berupa satu entitas dengan beberapa informasi, object biasanya lebih cocok daripada array."
      ],
      code: [
        "const siswa = {",
        "  nama: 'Alya',",
        "  kelas: 'X.A',",
        "  jurusan: 'RPL'",
        "};",
        "",
        "console.log(siswa.nama);"
      ].join("\n")
    },
    {
      topic: "dom",
      title: "DOM Selector dan Event",
      keywords: ["dom", "queryselector", "getelementbyid", "addeventlistener", "event", "click", "onclick", "tombol"],
      paragraphs: [
        "DOM memungkinkan JavaScript membaca dan mengubah elemen HTML. Pertama pilih elemen, lalu beri aksi dengan event listener.",
        "querySelector memakai selector CSS. Kalau selector salah atau elemen belum ada saat script berjalan, hasilnya bisa null.",
        "addEventListener lebih rapi daripada menulis onclick langsung di HTML karena kode JavaScript lebih terpisah dan mudah dirawat."
      ],
      code: [
        "const tombol = document.querySelector('#btnKirim');",
        "const hasil = document.querySelector('#hasil');",
        "",
        "tombol.addEventListener('click', () => {",
        "  hasil.textContent = 'Tombol berhasil diklik';",
        "});"
      ].join("\n")
    },
    {
      topic: "dom",
      title: "Fetch API dan JSON",
      keywords: ["fetch", "api", "json", "request", "response", "async", "await", "backend"],
      paragraphs: [
        "Fetch API dipakai JavaScript untuk mengambil atau mengirim data ke server. Biasanya data dari server berbentuk JSON.",
        "Gunakan async dan await agar proses request lebih mudah dibaca. Setelah mendapat response, ubah menjadi object dengan response.json().",
        "Selalu siapkan penanganan error karena request bisa gagal jika server mati, URL salah, atau koneksi bermasalah."
      ],
      code: [
        "async function ambilMateri() {",
        "  try {",
        "    const response = await fetch('/api/content/materi');",
        "    const data = await response.json();",
        "    console.log(data.items);",
        "  } catch (error) {",
        "    console.log('Gagal mengambil data:', error.message);",
        "  }",
        "}"
      ].join("\n")
    },
    {
      topic: "dom",
      title: "LocalStorage",
      keywords: ["localstorage", "local storage", "setitem", "getitem", "penyimpanan browser", "sessionstorage"],
      paragraphs: [
        "localStorage adalah penyimpanan di browser. Data tetap ada walaupun halaman ditutup, selama browser tidak dibersihkan.",
        "localStorage cocok untuk cache ringan, tema tampilan, atau data sementara. Untuk data penting antar perangkat, tetap lebih baik disimpan ke database server.",
        "Karena localStorage menyimpan teks, object atau array perlu diubah dengan JSON.stringify dan dibaca kembali dengan JSON.parse."
      ],
      code: [
        "const user = { username: 'alya', role: 'siswa' };",
        "localStorage.setItem('currentUser', JSON.stringify(user));",
        "",
        "const savedUser = JSON.parse(localStorage.getItem('currentUser'));"
      ].join("\n")
    },
    {
      topic: "debug",
      title: "Undefined Null dan Not Defined",
      keywords: ["undefined", "null", "not defined", "is not defined", "tidak terdefinisi", "variabel kosong"],
      paragraphs: [
        "undefined berarti nilai belum tersedia. null berarti sengaja dikosongkan. not defined berarti nama variabel belum dikenali oleh JavaScript.",
        "Penyebab umum: typo nama variabel, selector elemen salah, data belum dimuat, atau script berjalan sebelum HTML siap.",
        "Langkah aman: cek console, log nilai variabel, pastikan elemen ada, lalu beri kondisi sebelum data dipakai."
      ],
      code: [
        "const tombol = document.querySelector('#btnSimpan');",
        "",
        "if (!tombol) {",
        "  console.log('Tombol belum ditemukan');",
        "} else {",
        "  tombol.addEventListener('click', () => console.log('OK'));",
        "}"
      ].join("\n")
    },
    {
      topic: "debug",
      title: "Syntax Error",
      keywords: ["syntax error", "syntaxerror", "unexpected token", "kurung", "titik koma", "petik", "error sintaks"],
      paragraphs: [
        "Syntax error berarti JavaScript tidak bisa membaca kode karena aturan penulisannya salah.",
        "Penyebab umum: kurung belum ditutup, tanda petik tidak lengkap, koma salah tempat, atau ada karakter yang tidak sesuai.",
        "Baca pesan error dan nomor barisnya. Setelah itu cek satu baris sebelum dan sesudah baris yang disebut."
      ],
      code: [
        "// Salah",
        "console.log('Halo);",
        "",
        "// Benar",
        "console.log('Halo');"
      ].join("\n")
    },
    {
      topic: "debug",
      title: "Event Click Tidak Jalan",
      keywords: ["event tidak jalan", "click tidak jalan", "klik tidak jalan", "addeventlistener tidak jalan", "tombol tidak jalan"],
      paragraphs: [
        "Event click biasanya tidak jalan karena selector salah, elemen belum ada saat JavaScript dijalankan, atau tombol berada di form dan memicu submit.",
        "Pastikan selector benar, cek hasil querySelector, dan letakkan script setelah HTML atau jalankan setelah DOMContentLoaded.",
        "Kalau tombol ada di dalam form, beri type button jika tombolnya bukan untuk submit."
      ],
      code: [
        "document.addEventListener('DOMContentLoaded', () => {",
        "  const tombol = document.querySelector('#btnCek');",
        "  if (!tombol) return;",
        "",
        "  tombol.addEventListener('click', () => {",
        "    console.log('Tombol diklik');",
        "  });",
        "});"
      ].join("\n")
    },
    {
      topic: "logic",
      title: "Input Proses Output",
      keywords: ["input proses output", "ipo", "alur program", "input", "proses", "output"],
      paragraphs: [
        "Input, proses, output adalah cara sederhana memahami alur program. Input adalah data yang masuk, proses adalah pengolahan, output adalah hasil yang ditampilkan.",
        "Sebelum menulis kode, tulis dulu tiga bagian ini agar tujuan program jelas.",
        "Contohnya program nilai akhir: input nilai tugas dan quiz, proses menghitung rata-rata, output menampilkan lulus atau tidak."
      ],
      code: [
        "input: nilaiTugas, nilaiQuiz",
        "proses: rataRata = (nilaiTugas + nilaiQuiz) / 2",
        "output: tampilkan rataRata dan status kelulusan"
      ].join("\n")
    },
    {
      topic: "logic",
      title: "If Else",
      keywords: ["if", "else", "if else", "percabangan", "kondisi", "conditional"],
      paragraphs: [
        "if else dipakai saat program harus memilih aksi berdasarkan kondisi.",
        "Kondisi menghasilkan benar atau salah. Jika benar, blok if dijalankan. Jika salah, blok else dijalankan.",
        "Gunakan if else untuk validasi nilai, login, status tugas, atau keputusan sederhana lain."
      ],
      code: [
        "const nilai = 80;",
        "",
        "if (nilai >= 75) {",
        "  console.log('Lulus');",
        "} else {",
        "  console.log('Remedial');",
        "}"
      ].join("\n")
    },
    {
      topic: "logic",
      title: "Perulangan Loop",
      keywords: ["loop", "perulangan", "for", "while", "for loop", "looping", "ulang data"],
      paragraphs: [
        "Loop dipakai untuk menjalankan kode berulang kali. Ini berguna saat mengolah banyak data, seperti daftar siswa atau daftar materi.",
        "for cocok jika jumlah pengulangan sudah jelas. while cocok jika pengulangan bergantung pada kondisi.",
        "Hati-hati dengan infinite loop, yaitu loop yang tidak pernah berhenti karena kondisinya selalu benar."
      ],
      code: [
        "const materi = ['HTML', 'CSS', 'JavaScript'];",
        "",
        "for (let i = 0; i < materi.length; i += 1) {",
        "  console.log(materi[i]);",
        "}"
      ].join("\n")
    },
    {
      topic: "logic",
      title: "Pseudocode",
      keywords: ["pseudocode", "kode semu", "algoritma sederhana", "langkah program"],
      paragraphs: [
        "Pseudocode adalah cara menulis alur program dengan bahasa sederhana sebelum menulis kode asli.",
        "Pseudocode tidak harus mengikuti sintaks bahasa pemrograman tertentu. Yang penting langkahnya jelas dan urut.",
        "Pseudocode membantu siswa memahami logika sebelum masuk ke JavaScript, Python, PHP, atau bahasa lain."
      ],
      code: [
        "mulai",
        "masukkan nilai",
        "jika nilai >= 75",
        "  tampilkan 'Lulus'",
        "jika tidak",
        "  tampilkan 'Remedial'",
        "selesai"
      ].join("\n")
    },
    {
      topic: "logic",
      title: "Database dan Tabel",
      keywords: ["database", "basis data", "tabel", "kolom", "baris", "primary key", "relasi"],
      paragraphs: [
        "Database adalah tempat menyimpan data secara terstruktur. Data biasanya disusun dalam tabel, kolom, dan baris.",
        "Primary key adalah identitas unik untuk setiap baris data. Relasi dipakai untuk menghubungkan data antar tabel.",
        "Contohnya tabel users menyimpan akun, sedangkan tabel student_progress menyimpan progress siswa."
      ],
      code: [
        "CREATE TABLE users (",
        "  id INT PRIMARY KEY AUTO_INCREMENT,",
        "  username VARCHAR(60) UNIQUE,",
        "  role VARCHAR(20)",
        ");"
      ].join("\n")
    },
    {
      topic: "logic",
      title: "SQL Dasar CRUD",
      keywords: ["sql", "select", "insert", "update", "delete", "crud", "query mysql"],
      paragraphs: [
        "CRUD adalah Create, Read, Update, Delete. Dalam SQL, CREATE biasanya dilakukan dengan INSERT, READ dengan SELECT, UPDATE dengan UPDATE, dan DELETE dengan DELETE.",
        "SELECT membaca data, INSERT menambah data, UPDATE mengubah data, dan DELETE menghapus data.",
        "Saat memakai DELETE atau UPDATE, selalu pakai WHERE agar tidak mengubah semua data."
      ],
      code: [
        "SELECT * FROM users;",
        "INSERT INTO users (username, role) VALUES ('alya', 'siswa');",
        "UPDATE users SET role = 'guru' WHERE username = 'alya';",
        "DELETE FROM users WHERE username = 'alya';"
      ].join("\n")
    },
    {
      topic: "logic",
      title: "Bahasa Pemrograman Dasar",
      keywords: ["python", "php", "java", "bahasa pemrograman", "sintaks python", "sintaks php", "sintaks java"],
      paragraphs: [
        "Setiap bahasa pemrograman punya sintaks berbeda, tetapi konsep dasarnya mirip: variabel, kondisi, perulangan, function, input, output, dan struktur data.",
        "Untuk belajar bahasa baru, pahami dulu cara membuat variabel, menulis if else, membuat loop, dan membuat function.",
        "Setelah logika paham, berpindah bahasa akan lebih mudah karena yang berubah terutama aturan penulisannya."
      ],
      code: [
        "# Contoh Python",
        "nilai = 80",
        "",
        "if nilai >= 75:",
        "    print('Lulus')",
        "else:",
        "    print('Remedial')"
      ].join("\n")
    }
  ];

  const elements = {
    topicButtons: Array.from(document.querySelectorAll("[data-chatbot-topic]")),
    starterButtons: Array.from(document.querySelectorAll("[data-chatbot-starter]")),
    promptVault: document.getElementById("chatbotPromptVault"),
    suggestionRow: document.getElementById("chatbotSuggestionRow"),
    historyList: document.getElementById("chatbotHistoryList"),
    clearHistoryButton: document.getElementById("chatbotClearHistoryBtn"),
    thread: document.getElementById("chatbotThread"),
    composerForm: document.getElementById("chatbotComposerForm"),
    composerInput: document.getElementById("chatbotComposerInput"),
    resetButton: document.getElementById("chatbotResetBtn"),
    newSessionButton: document.getElementById("chatbotNewSessionBtn"),
    scrollButton: document.getElementById("chatbotScrollToComposer"),
    heroTopic: document.getElementById("chatbotHeroTopic"),
    heroHint: document.getElementById("chatbotHeroHint"),
    promptCount: document.getElementById("chatbotPromptCount"),
    messageCount: document.getElementById("chatbotMessageCount"),
    historyCount: document.getElementById("chatbotHistoryCount"),
    topicTitle: document.getElementById("chatbotTopicTitle"),
    topicCopy: document.getElementById("chatbotTopicCopy")
  };

  if (
    !elements.promptVault ||
    !elements.suggestionRow ||
    !elements.historyList ||
    !elements.thread ||
    !elements.composerForm ||
    !elements.composerInput
  ) {
    return;
  }

  const state = loadSessionState();
  let historyItems = loadHistoryItems();
  let pendingReplyCount = 0;
  const pendingTimeoutIds = new Set();

  function getCurrentUser() {
    if (typeof window.getStoredUserSession === "function") {
      return window.getStoredUserSession();
    }

    try {
      return JSON.parse(localStorage.getItem("currentUser") || localStorage.getItem("loggedInUser") || "null");
    } catch {
      return null;
    }
  }

  function getDisplayName(user) {
    if (typeof window.getUserDisplayName === "function") {
      return window.getUserDisplayName(user);
    }

    return user?.name?.trim() || user?.username?.trim() || "Siswa";
  }

  function getStorageScope(user) {
    const rawValue = user?.username || user?.email || user?.name || "guest";
    return String(rawValue)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "_")
      .replace(/^_+|_+$/g, "") || "guest";
  }

  function safeParseArray(key) {
    try {
      const parsed = JSON.parse(localStorage.getItem(key) || "[]");
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  function escapeRegExp(value) {
    return String(value || "").replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  }

  function normalizeQuestionText(value) {
    return String(value || "")
      .toLowerCase()
      .normalize("NFKD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9+#.\s-]/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  }

  function normalizeTopicKey(topicKey) {
    return Object.prototype.hasOwnProperty.call(TOPIC_CONFIG, topicKey) ? topicKey : "html";
  }

  function isGreetingOnly(input) {
    const normalizedInput = normalizeQuestionText(input);
    return GREETING_PATTERN.test(normalizedInput) && normalizedInput.split(" ").length <= 4;
  }

  function isCodingQuestion(input) {
    const normalizedInput = normalizeQuestionText(input);
    if (!normalizedInput) return false;
    if (isGreetingOnly(normalizedInput)) return true;
    if (CODING_SCOPE_PATTERN.test(normalizedInput)) return true;
    if (getBestKnowledgeAnswer(normalizedInput, "html")) return true;

    return AUTO_TOPIC_RULES.some((rule) => rule.pattern.test(normalizedInput));
  }

  function detectTopicFromQuestion(input, fallbackTopic = "html") {
    const normalizedInput = normalizeQuestionText(input);
    if (!normalizedInput) return normalizeTopicKey(fallbackTopic);

    const knowledgeAnswer = getBestKnowledgeAnswer(normalizedInput, normalizeTopicKey(fallbackTopic));
    if (knowledgeAnswer?.topic) {
      return normalizeTopicKey(knowledgeAnswer.topic);
    }

    const matchedRule = AUTO_TOPIC_RULES.find((rule) => rule.pattern.test(normalizedInput));
    return matchedRule ? matchedRule.topic : normalizeTopicKey(fallbackTopic);
  }

  function createOutOfScopeReply(input) {
    const normalizedInput = String(input || "").trim();
    const paragraphs = isGreetingOnly(normalizedInput)
      ? [
          `Halo ${displayName}, saya siap bantu pertanyaan coding.`,
          "Silakan tanya tentang HTML, CSS, JavaScript, DOM, debugging error, algoritma, database, atau materi coding yang ada di aplikasi ini."
        ]
      : [
          "Maaf, saya hanya bisa membantu pertanyaan tentang coding dan pemrograman.",
          "Topik yang bisa saya bantu: HTML, CSS, JavaScript, DOM, debugging error, algoritma, database, dan latihan coding dasar.",
          "Coba ubah pertanyaannya menjadi pertanyaan coding, misalnya: jelaskan perbedaan let dan const, kenapa event click tidak jalan, atau bagaimana membuat layout responsive."
        ];

    return createMessage("bot", paragraphs, { kind: "scope-refusal" });
  }

  function createSessionId() {
    return `chat-${Date.now()}-${Math.random().toString(16).slice(2, 10)}`;
  }

  function normalizeIsoDate(value) {
    if (!value) return "";
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? "" : date.toISOString();
  }

  function formatTime(value) {
    return new Intl.DateTimeFormat("id-ID", {
      hour: "2-digit",
      minute: "2-digit"
    }).format(value instanceof Date ? value : new Date(value));
  }

  function formatHistoryTime(value) {
    return new Intl.DateTimeFormat("id-ID", {
      day: "2-digit",
      month: "short",
      hour: "2-digit",
      minute: "2-digit"
    }).format(new Date(value));
  }

  function truncateText(text, length) {
    const normalized = String(text || "").trim().replace(/\s+/g, " ");
    if (!normalized) return "";
    return normalized.length > length ? `${normalized.slice(0, length - 1)}...` : normalized;
  }

  function isValidMessage(message) {
    return Boolean(
      message &&
      (message.role === "bot" || message.role === "user") &&
      Array.isArray(message.paragraphs) &&
      typeof message.author === "string"
    );
  }

  function createMessage(role, paragraphs, options = {}) {
    return {
      id: options.id || `${Date.now()}-${Math.random().toString(16).slice(2)}`,
      role,
      author: options.author || (role === "bot" ? "CodeAI Mentor" : displayName),
      paragraphs: paragraphs.filter(Boolean).map((paragraph) => String(paragraph)),
      code: options.code || "",
      time: typeof options.time === "string" ? options.time : formatTime(options.time || new Date()),
      kind: options.kind || "message"
    };
  }

  function cloneMessage(message) {
    return {
      id: message.id,
      role: message.role,
      author: message.author,
      paragraphs: [...message.paragraphs],
      code: message.code || "",
      time: message.time,
      kind: message.kind || "message"
    };
  }

  function cloneSession(session) {
    return {
      id: session.id,
      title: session.title,
      activeTopic: session.activeTopic,
      createdAt: session.createdAt,
      updatedAt: session.updatedAt,
      messages: session.messages.map(cloneMessage)
    };
  }

  function createWelcomeMessage(topicKey) {
    const config = TOPIC_CONFIG[topicKey];
    const learningContext = getLearningContext(topicKey);
    const summaryLine = buildLearningSummaryLine(learningContext);

    return createMessage(
      "bot",
      [
        `Halo ${displayName}, saya siap jadi partner belajar kamu untuk topik ${config.label}.`,
        config.heroHint,
        summaryLine || "Kamu bisa langsung minta penjelasan konsep, contoh kode kecil, atau langkah debugging."
      ],
      { kind: "welcome" }
    );
  }

  function createNewSession(topicKey = "html") {
    const normalizedTopic = normalizeTopicKey(topicKey);
    const now = new Date().toISOString();
    return {
      id: createSessionId(),
      title: `Sesi ${TOPIC_CONFIG[normalizedTopic].label}`,
      activeTopic: normalizedTopic,
      createdAt: now,
      updatedAt: now,
      messages: [createWelcomeMessage(normalizedTopic)]
    };
  }

  function normalizeMessage(message) {
    return createMessage(message.role, message.paragraphs, {
      id: message.id,
      author: message.author,
      code: typeof message.code === "string" ? message.code : "",
      time: message.time,
      kind: message.kind
    });
  }

  function deriveSessionTitle(session) {
    const firstUserMessage = session.messages.find((message) => message.role === "user");
    if (firstUserMessage?.paragraphs?.[0]) {
      return truncateText(firstUserMessage.paragraphs[0], 52);
    }

    return `Sesi ${TOPIC_CONFIG[session.activeTopic].label}`;
  }

  function normalizeSession(session) {
    const fallbackSession = createNewSession("html");
    const normalizedTopic = normalizeTopicKey(session?.activeTopic || fallbackSession.activeTopic);
    const normalizedMessages = Array.isArray(session?.messages)
      ? session.messages.filter(isValidMessage).map(normalizeMessage)
      : [];

    const nextSession = {
      id: String(session?.id || fallbackSession.id),
      title: String(session?.title || "").trim(),
      activeTopic: normalizedTopic,
      createdAt: normalizeIsoDate(session?.createdAt) || fallbackSession.createdAt,
      updatedAt: normalizeIsoDate(session?.updatedAt) || fallbackSession.updatedAt,
      messages: normalizedMessages.length ? normalizedMessages : [createWelcomeMessage(normalizedTopic)]
    };

    nextSession.title = nextSession.title || deriveSessionTitle(nextSession);
    return nextSession;
  }

  function setStateFromSession(session) {
    state.id = session.id;
    state.title = session.title;
    state.activeTopic = session.activeTopic;
    state.createdAt = session.createdAt;
    state.updatedAt = session.updatedAt;
    state.messages = session.messages.map(cloneMessage);
  }

  function loadSessionState() {
    try {
      const stored = JSON.parse(sessionStorage.getItem(STORAGE_KEYS.session) || "null");
      return normalizeSession(stored);
    } catch {
      return createNewSession("html");
    }
  }

  function loadHistoryItems() {
    try {
      const stored = JSON.parse(localStorage.getItem(STORAGE_KEYS.history) || "[]");
      if (!Array.isArray(stored)) return [];

      return stored
        .map((session) => normalizeSession(session))
        .filter((session) => hasMeaningfulConversation(session))
        .sort((left, right) => new Date(right.updatedAt) - new Date(left.updatedAt));
    } catch {
      return [];
    }
  }

  function saveHistoryItems() {
    historyItems = historyItems
      .filter((session) => hasMeaningfulConversation(session))
      .sort((left, right) => new Date(right.updatedAt) - new Date(left.updatedAt));

    if (historyItems.length) {
      localStorage.setItem(STORAGE_KEYS.history, JSON.stringify(historyItems.map(cloneSession)));
    } else {
      localStorage.removeItem(STORAGE_KEYS.history);
    }
  }

  function hasMeaningfulConversation(session) {
    return session.messages.some((message) => message.role === "user" && message.paragraphs.some(Boolean));
  }

  function syncSessionMeta() {
    const timestamp = new Date().toISOString();
    state.updatedAt = timestamp;
    state.createdAt = normalizeIsoDate(state.createdAt) || timestamp;
    state.title = deriveSessionTitle(state);
  }

  function upsertCurrentSessionToHistory() {
    const snapshot = normalizeSession(cloneSession(state));
    const existingIndex = historyItems.findIndex((item) => item.id === snapshot.id);

    if (!hasMeaningfulConversation(snapshot)) {
      if (existingIndex >= 0) {
        historyItems.splice(existingIndex, 1);
      }
      return;
    }

    if (existingIndex >= 0) {
      historyItems[existingIndex] = snapshot;
    } else {
      historyItems.unshift(snapshot);
    }
  }

  function persistCurrentSession(options = {}) {
    if (options.touch) {
      syncSessionMeta();
    }

    sessionStorage.setItem(STORAGE_KEYS.session, JSON.stringify(cloneSession(state)));
    upsertCurrentSessionToHistory();
    saveHistoryItems();
  }

  function getLearningContext(topicKey) {
    const config = TOPIC_CONFIG[topicKey];
    const materi = safeParseArray(STORAGE_KEYS.materi);
    const tugas = safeParseArray(STORAGE_KEYS.tugas).filter((item) => String(item.status || "").toLowerCase() !== "draft");
    const quiz = safeParseArray(STORAGE_KEYS.quiz).filter((item) => String(item.status || "").toLowerCase() !== "draft");

    return {
      materi,
      tugas,
      quiz,
      filteredMateri: filterByKeywords(materi, config.keywords),
      filteredTugas: filterByKeywords(tugas, config.keywords),
      filteredQuiz: filterByKeywords(quiz, config.keywords)
    };
  }

  function buildLearningSummaryLine(context) {
    const materialCount = context.filteredMateri.length || context.materi.length;
    const taskCount = context.filteredTugas.length || context.tugas.length;
    const quizCount = context.filteredQuiz.length || context.quiz.length;
    const fragments = [];

    if (materialCount) fragments.push(`${materialCount} materi`);
    if (taskCount) fragments.push(`${taskCount} tugas`);
    if (quizCount) fragments.push(`${quizCount} quiz`);

    return fragments.length
      ? `Saat ini ada ${fragments.join(", ")} yang bisa kamu jadikan konteks belajar di halaman ini.`
      : "";
  }

  function filterByKeywords(items, keywords) {
    return items.filter((item) => getKeywordScore(item, keywords) > 0);
  }

  function getKeywordScore(item, keywords) {
    const haystack = [
      item?.judul,
      item?.deskripsi,
      item?.sumber,
      item?.status,
      item?.deadline,
      item?.tanggal,
      item?.questions?.map((question) => question.question).join(" ")
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();

    return keywords.reduce((score, keyword) => (haystack.includes(keyword) ? score + 1 : score), 0);
  }

  function getBestReference(topicKey) {
    const context = getLearningContext(topicKey);
    const pools = [
      ...context.filteredMateri.map((item) => ({
        type: "materi",
        title: item.judul,
        score: getKeywordScore(item, TOPIC_CONFIG[topicKey].keywords) + 2
      })),
      ...context.filteredTugas.map((item) => ({
        type: "tugas",
        title: item.judul,
        score: getKeywordScore(item, TOPIC_CONFIG[topicKey].keywords) + 1
      })),
      ...context.filteredQuiz.map((item) => ({
        type: "quiz",
        title: item.judul,
        score: getKeywordScore(item, TOPIC_CONFIG[topicKey].keywords) + 1
      }))
    ];

    if (!pools.length) return null;
    return pools.sort((left, right) => right.score - left.score)[0];
  }

  function getQuestionTokens(input) {
    const stopWords = new Set([
      "apa", "itu", "yang", "dan", "di", "ke", "dari", "untuk", "dengan", "cara", "bagaimana",
      "jelaskan", "tolong", "bantu", "saya", "aku", "kamu", "kenapa", "mengapa", "buatkan",
      "contoh", "kode", "coding", "program", "pemrograman", "dalam", "pada", "adalah"
    ]);

    return normalizeQuestionText(input)
      .split(" ")
      .map((token) => token.trim())
      .filter((token) => token.length >= 2 && !stopWords.has(token));
  }

  function scoreKnowledgeEntry(lowerInput, topicKey, entry) {
    const tokens = getQuestionTokens(lowerInput);
    const haystack = normalizeQuestionText([
      entry.title,
      entry.topic,
      ...(entry.keywords || []),
      ...(entry.paragraphs || [])
    ].join(" "));
    let score = entry.topic === topicKey ? 2 : 0;

    (entry.keywords || []).forEach((keyword) => {
      const normalizedKeyword = normalizeQuestionText(keyword);
      if (!normalizedKeyword) return;

      if (lowerInput.includes(normalizedKeyword)) {
        score += normalizedKeyword.includes(" ") ? 6 : 4;
      }
    });

    tokens.forEach((token) => {
      if (haystack.includes(token)) {
        score += 1;
      }
    });

    return score;
  }

  function getBestKnowledgeAnswer(lowerInput, topicKey) {
    const matches = CODING_KNOWLEDGE_BASE
      .map((entry) => ({
        ...entry,
        score: scoreKnowledgeEntry(lowerInput, topicKey, entry)
      }))
      .filter((entry) => entry.score >= 4)
      .sort((left, right) => right.score - left.score);

    return matches[0] || null;
  }

  function saveUnansweredQuestion(question, topicKey) {
    const entry = {
      question,
      topic: topicKey,
      askedAt: new Date().toISOString()
    };

    try {
      const currentItems = JSON.parse(localStorage.getItem(STORAGE_KEYS.unanswered) || "[]");
      const items = Array.isArray(currentItems) ? currentItems : [];
      const normalizedQuestion = normalizeQuestionText(question);
      const alreadyExists = items.some((item) => normalizeQuestionText(item.question) === normalizedQuestion);

      if (!alreadyExists) {
        localStorage.setItem(STORAGE_KEYS.unanswered, JSON.stringify([entry, ...items].slice(0, 60)));
      }
    } catch {
      // Penyimpanan pertanyaan belum terjawab bersifat bantuan, jadi aman diabaikan.
    }
  }

  function getDynamicPromptList(topicKey) {
    const config = TOPIC_CONFIG[topicKey];
    const reference = getBestReference(topicKey);
    const prompts = [...config.prompts];

    if (reference?.type === "materi") {
      prompts.push(`Ringkas materi "${reference.title}" jadi 3 poin utama yang wajib saya pahami.`);
    }

    if (reference?.type === "tugas") {
      prompts.push(`Bantu saya pecah tugas "${reference.title}" menjadi langkah pengerjaan yang sederhana.`);
    }

    if (reference?.type === "quiz") {
      prompts.push(`Siapkan saya untuk quiz "${reference.title}" dengan ringkasan konsep dan 3 latihan singkat.`);
    }

    return Array.from(new Set(prompts)).slice(0, 5);
  }

  function getDynamicSuggestionList(topicKey) {
    const config = TOPIC_CONFIG[topicKey];
    const reference = getBestReference(topicKey);
    const suggestions = [...config.suggestions];

    if (reference?.type === "materi") {
      suggestions.push(`Bahas materi ${reference.title}`);
    }

    if (reference?.type === "tugas") {
      suggestions.push(`Strategi tugas ${reference.title}`);
    }

    if (reference?.type === "quiz") {
      suggestions.push(`Latihan untuk ${reference.title}`);
    }

    return Array.from(new Set(suggestions)).slice(0, 4);
  }

  function createTopicPulseMessage(topicKey) {
    const config = TOPIC_CONFIG[topicKey];
    const reference = getBestReference(topicKey);
    const referenceLine = reference
      ? `Kalau mau, kita bisa kaitkan pembahasan ini dengan ${reference.type} "${reference.title}".`
      : "Kirim pertanyaan spesifik supaya saya bisa jawab lebih terarah dan dekat ke kebutuhan kamu.";

    return createMessage(
      "bot",
      [
        `Fokus sesi diganti ke ${config.label}.`,
        config.workspaceCopy,
        referenceLine
      ],
      { kind: "topic-intro" }
    );
  }

  function buildSpecificCodingAnswer(lowerInput, topicKey) {
    if (topicKey === "dom") {
      if (/\b(let|const|var)\b/.test(lowerInput) && /beda|bedanya|perbedaan|jelaskan|apa/.test(lowerInput)) {
        return {
          paragraphs: [
            "Di JavaScript, let dipakai untuk variabel yang nilainya masih boleh diubah setelah dibuat.",
            "const dipakai untuk nilai yang tidak boleh diganti lagi lewat assignment. Jadi, kalau datanya tetap, pilih const; kalau nilainya akan berubah, pilih let.",
            "var adalah cara lama. Untuk belajar dan membuat project modern, lebih aman membiasakan let dan const karena scope-nya lebih jelas."
          ],
          code: [
            "let jumlahKlik = 0;",
            "jumlahKlik = jumlahKlik + 1; // boleh berubah",
            "",
            "const namaSekolah = 'SMK Coding';",
            "// namaSekolah = 'Nama Baru'; // error, karena const tidak boleh di-assign ulang"
          ].join("\n")
        };
      }

      if (/\b(function|fungsi|arrow function)\b/.test(lowerInput)) {
        return {
          paragraphs: [
            "Function adalah blok kode yang diberi nama agar bisa dipakai berkali-kali.",
            "Gunakan function ketika ada langkah yang berulang, misalnya menghitung nilai, menampilkan pesan, atau memvalidasi form.",
            "Parameter adalah data yang dikirim ke function, sedangkan return adalah hasil yang dikembalikan."
          ],
          code: [
            "function hitungNilaiAkhir(tugas, quiz) {",
            "  return (tugas + quiz) / 2;",
            "}",
            "",
            "const nilai = hitungNilaiAkhir(80, 90);",
            "console.log(nilai); // 85"
          ].join("\n")
        };
      }

      if (/\barray|list|daftar\b/.test(lowerInput)) {
        return {
          paragraphs: [
            "Array adalah tempat menyimpan banyak data dalam satu variabel.",
            "Posisi data di array disebut index, dan index dimulai dari 0. Jadi item pertama ada di index 0.",
            "Method yang sering dipakai adalah push untuk menambah data, map untuk mengubah data, dan filter untuk menyaring data."
          ],
          code: [
            "const materi = ['HTML', 'CSS', 'JavaScript'];",
            "",
            "console.log(materi[0]); // HTML",
            "materi.push('Database');",
            "",
            "const materiKapital = materi.map(item => item.toUpperCase());"
          ].join("\n")
        };
      }

      if (/\bobject|objek|property|properti\b/.test(lowerInput)) {
        return {
          paragraphs: [
            "Object dipakai untuk menyimpan data yang punya pasangan key dan value.",
            "Kalau array cocok untuk daftar, object cocok untuk data yang punya detail, misalnya data siswa berisi nama, kelas, dan jurusan.",
            "Kamu bisa mengambil nilainya dengan titik, misalnya siswa.nama."
          ],
          code: [
            "const siswa = {",
            "  nama: 'Alya',",
            "  kelas: 'X.A',",
            "  jurusan: 'RPL'",
            "};",
            "",
            "console.log(siswa.nama); // Alya"
          ].join("\n")
        };
      }

      if (/\b(queryselector|getelementbyid|selector)\b/.test(lowerInput)) {
        return {
          paragraphs: [
            "querySelector dipakai untuk mengambil elemen HTML menggunakan selector CSS.",
            "Kalau selector memakai id, tulis dengan tanda pagar, misalnya #judul. Kalau class, pakai titik, misalnya .card.",
            "Kalau hasilnya null, berarti elemen belum ada, selector salah, atau script dijalankan sebelum HTML selesai dimuat."
          ],
          code: [
            "const judul = document.querySelector('#judul');",
            "const tombol = document.querySelector('.btn-simpan');",
            "",
            "if (judul) {",
            "  judul.textContent = 'Belajar JavaScript DOM';",
            "}"
          ].join("\n")
        };
      }

      if (/\b(fetch|api|json)\b/.test(lowerInput)) {
        return {
          paragraphs: [
            "API adalah jalur komunikasi agar frontend bisa meminta atau mengirim data ke backend.",
            "Di JavaScript, fetch sering dipakai untuk mengambil data dari API. Hasil API biasanya berbentuk JSON, lalu diubah menjadi object JavaScript dengan response.json().",
            "Urutan dasarnya: panggil URL API, tunggu response, ubah ke JSON, lalu tampilkan datanya ke halaman."
          ],
          code: [
            "async function ambilMateri() {",
            "  const response = await fetch('/api/content/materi');",
            "  const data = await response.json();",
            "  console.log(data.items);",
            "}",
            "",
            "ambilMateri();"
          ].join("\n")
        };
      }
    }

    if (topicKey === "css" && /\b(flex|flexbox|sejajar|rata)\b/.test(lowerInput)) {
      return {
        paragraphs: [
          "Kalau elemen tidak sejajar saat memakai Flexbox, cek dulu parent-nya. Flexbox harus dipasang di elemen pembungkus, bukan hanya di item.",
          "Gunakan display flex, lalu atur gap untuk jarak, align-items untuk arah vertikal, dan justify-content untuk arah horizontal.",
          "Kalau item turun tidak rapi di layar kecil, tambahkan flex-wrap atau media query."
        ],
        code: [
          ".card-list {",
          "  display: flex;",
          "  gap: 16px;",
          "  align-items: stretch;",
          "  flex-wrap: wrap;",
          "}",
          "",
          ".card {",
          "  flex: 1 1 240px;",
          "}"
        ].join("\n")
      };
    }

    if (topicKey === "debug" && /\b(undefined|null|not defined)\b/.test(lowerInput)) {
      return {
        paragraphs: [
          "undefined biasanya berarti variabel ada, tetapi belum punya nilai. null biasanya berarti nilainya sengaja dikosongkan.",
          "Kalau muncul not defined, artinya nama variabel atau function belum pernah dibuat, salah scope, atau typo.",
          "Cara cek cepat: console.log datanya sebelum dipakai, lalu pastikan nama variabel dan urutan script sudah benar."
        ],
        code: [
          "console.log(dataSiswa);",
          "",
          "if (!dataSiswa) {",
          "  console.log('Data siswa belum tersedia.');",
          "} else {",
          "  console.log(dataSiswa.nama);",
          "}"
        ].join("\n")
      };
    }

    if (topicKey === "logic" && /\b(if|else|percabangan|kondisi)\b/.test(lowerInput)) {
      return {
        paragraphs: [
          "if else dipakai ketika program harus memilih aksi berdasarkan kondisi.",
          "Kondisi ditulis sebagai pernyataan benar atau salah. Kalau benar, blok if dijalankan; kalau salah, blok else dijalankan.",
          "Untuk mulai belajar, tulis dulu kondisinya dalam bahasa manusia, lalu ubah menjadi kode."
        ],
        code: [
          "const nilai = 82;",
          "",
          "if (nilai >= 75) {",
          "  console.log('Lulus');",
          "} else {",
          "  console.log('Perlu latihan lagi');",
          "}"
        ].join("\n")
      };
    }

    if (topicKey === "logic" && /\b(database|basis data|mysql|sql|query)\b/.test(lowerInput)) {
      return {
        paragraphs: [
          "Database adalah tempat menyimpan data secara terstruktur agar bisa dicari, ditambah, diubah, dan dihapus dengan rapi.",
          "MySQL adalah salah satu sistem database relasional. Data biasanya disimpan dalam tabel, kolom, dan baris.",
          "SQL adalah bahasa perintah untuk berkomunikasi dengan database, misalnya SELECT untuk membaca data dan INSERT untuk menambah data."
        ],
        code: [
          "SELECT name, kelas",
          "FROM users",
          "WHERE role = 'siswa';"
        ].join("\n")
      };
    }

    if (topicKey === "logic" && /\b(python|php|java)\b/.test(lowerInput)) {
      return {
        paragraphs: [
          "Bahasa pemrograman bisa berbeda sintaks, tetapi pola dasarnya mirip: variabel, input, output, kondisi, perulangan, function, dan struktur data.",
          "Kalau kamu baru mulai, pahami dulu alur input, proses, output sebelum fokus ke sintaks bahasa tertentu.",
          "Untuk membandingkan bahasa, lihat cara membuat variabel, cara menulis kondisi, dan cara menampilkan output."
        ],
        code: [
          "nilai = 80",
          "",
          "if nilai >= 75:",
          "    print('Lulus')",
          "else:",
          "    print('Perlu latihan')"
        ].join("\n")
      };
    }

    return null;
  }

  function buildReply(userInput, topicKey, options = {}) {
    const normalizedInput = userInput.trim();
    const lowerInput = normalizeQuestionText(normalizedInput);
    if (!isCodingQuestion(normalizedInput)) {
      return createOutOfScopeReply(normalizedInput);
    }

    const config = TOPIC_CONFIG[topicKey];
    const reference = getBestReference(topicKey);
    const wantsExample = /contoh|kode|code|script|syntax|template/.test(lowerInput);
    const wantsRoadmap = /langkah|tahap|roadmap|mulai|urutkan|alur/.test(lowerInput);
    const wantsDebug = /error|bug|undefined|null|gagal|tidak jalan|tidak muncul/.test(lowerInput);
    const wantsExercise = /latihan|quiz|soal|uji|tes/.test(lowerInput);
    const wantsSimple = /mudah|sederhana|pemula|ringkas|jelaskan|apa itu/.test(lowerInput);
    const paragraphs = [];
    let code = "";
    const isGreeting = isGreetingOnly(normalizedInput);
    const specificAnswer = buildSpecificCodingAnswer(lowerInput, topicKey);
    const knowledgeAnswer = !specificAnswer ? getBestKnowledgeAnswer(lowerInput, topicKey) : null;
    const shouldUseGenericTopicAnswer = !isGreeting && !specificAnswer && !knowledgeAnswer;

    if (options.topicChanged) {
      paragraphs.push(`Saya arahkan fokusnya ke ${config.label} supaya jawabannya lebih sesuai dengan pertanyaan kamu.`);
    }

    if (isGreeting) {
      paragraphs.push(`Halo ${displayName}, saya siap bantu pertanyaan coding.`);
      paragraphs.push("Kamu bisa tanya tentang HTML, CSS, JavaScript, DOM, debugging error, algoritma, database, atau latihan coding dasar.");
    } else if (specificAnswer) {
      paragraphs.push(...specificAnswer.paragraphs);
      code = specificAnswer.code || "";
    } else if (knowledgeAnswer) {
      paragraphs.push(...knowledgeAnswer.paragraphs);
      code = knowledgeAnswer.code || "";
    } else if (shouldUseGenericTopicAnswer && topicKey === "html") {
      paragraphs.push("Mulai dari kerangka utama dulu: tentukan bagian pembuka, isi utama, lalu penutup halaman. Setelah itu baru pilih tag yang paling pas untuk tiap bagian.");

      if (wantsSimple || /semantik|semantic/.test(lowerInput)) {
        paragraphs.push("Tag semantik seperti header, main, section, article, dan footer membantu browser, developer lain, dan pembaca layar memahami isi halaman dengan lebih jelas.");
      }

      if (wantsRoadmap) {
        paragraphs.push("Urutan belajar yang aman biasanya: pahami heading dan paragraph, lalu link dan gambar, lanjut form sederhana, dan terakhir struktur semantik halaman penuh.");
      }

      if (wantsExample || /struktur|layout/.test(lowerInput)) {
        code = config.example;
      }
    }

    if (shouldUseGenericTopicAnswer && topicKey === "css") {
      paragraphs.push("Kalau layout terasa berantakan, cek tiga hal dulu: parent container-nya, sistem layout yang dipakai, dan konsistensi jarak antar elemen.");

      if (/flex|sejajar|rata|align/.test(lowerInput)) {
        paragraphs.push("Pada Flexbox, masalah paling umum biasanya datang dari parent yang belum diberi display flex, lebar item yang tidak seimbang, atau align-items dan justify-content yang belum sesuai.");
      }

      if (wantsRoadmap || /responsive|mobile/.test(lowerInput)) {
        paragraphs.push("Supaya responsif, rancang versi desktop dulu dengan grid atau flex, lalu sederhanakan kolom dan spacing lewat media query saat masuk layar yang lebih kecil.");
      }

      if (wantsExample || /grid|media query|responsive/.test(lowerInput)) {
        code = config.example;
      }
    }

    if (shouldUseGenericTopicAnswer && topicKey === "dom") {
      paragraphs.push("Untuk DOM, bayangkan JavaScript sedang memilih elemen HTML, lalu memberi aksi saat pengguna melakukan sesuatu seperti klik, input, atau submit.");

      if (/queryselector|selector|elemen/.test(lowerInput)) {
        paragraphs.push("Gunakan selector yang spesifik supaya elemen yang kamu ambil benar. Kalau elemen tidak ditemukan, biasanya selector salah atau script dijalankan terlalu cepat.");
      }

      if (wantsRoadmap || /event|klik|click|input/.test(lowerInput)) {
        paragraphs.push("Urutan amannya: pilih elemen, cek apakah elemennya ada, tambahkan event listener, lalu uji hasil perubahan di halaman atau console.");
      }

      if (wantsExample || /klik|click|event/.test(lowerInput)) {
        code = config.example;
      }
    }

    if (shouldUseGenericTopicAnswer && topicKey === "debug") {
      paragraphs.push("Saat debugging, jangan langsung ganti banyak hal sekaligus. Baca pesan error, temukan file dan barisnya, lalu uji satu dugaan penyebab setiap kali.");

      if (wantsDebug || /undefined|null/.test(lowerInput)) {
        paragraphs.push("Kalau muncul undefined atau null, fokus cek apakah datanya memang ada, selector elemen benar, dan nama variabel tidak typo.");
      }

      if (wantsRoadmap || /checklist|cek/.test(lowerInput)) {
        paragraphs.push("Checklist cepat: baca error lengkap, cari baris pemicu, cek nilai variabel dengan console.log, lalu pastikan elemen atau data sudah tersedia sebelum dipakai.");
      }

      if (wantsExample || /console/.test(lowerInput)) {
        code = config.example;
      }
    }

    if (shouldUseGenericTopicAnswer && topicKey === "logic") {
      paragraphs.push("Logika program paling mudah dipahami kalau kamu pecah jadi tiga bagian: input apa yang diterima, proses apa yang terjadi, dan output apa yang harus tampil.");

      if (/if|else|percabangan/.test(lowerInput)) {
        paragraphs.push("Percabangan dipakai saat hasil program harus berubah tergantung kondisi. Jadi fokus dulu pada pertanyaannya: kondisi apa yang dicek, lalu apa hasil jika benar dan jika salah.");
      }

      if (wantsRoadmap || /pecah|soal|alur/.test(lowerInput)) {
        paragraphs.push("Sebelum menulis kode, tulis langkahnya dengan bahasa biasa dulu. Kalau alurnya sudah jelas di kertas, mengubahnya jadi kode akan jauh lebih ringan.");
      }

      if (wantsExample || /pseudocode|alur/.test(lowerInput)) {
        code = config.example;
      }
    }

    if (wantsExercise && !isGreeting) {
      paragraphs.push(`Kalau kamu mau, setelah ini saya bisa siapkan 3 latihan mini untuk topik ${config.label} lengkap dengan kunci pembahasan singkat.`);
    }

    if (reference && !isGreeting) {
      paragraphs.push(`Pembahasan ini paling nyambung kalau kamu kaitkan dengan ${reference.type} "${reference.title}" yang sudah ada di aplikasi.`);
    }

    if (!paragraphs.length) {
      saveUnansweredQuestion(normalizedInput, topicKey);
      paragraphs.push(config.heroHint);
      paragraphs.push("Pertanyaan kamu masih terlalu umum untuk dijawab sangat spesifik. Kirimkan potongan kode, pesan error, atau bagian materi yang membuat bingung supaya saya bisa bantu lebih tepat.");
    } else if (shouldUseGenericTopicAnswer && !code) {
      saveUnansweredQuestion(normalizedInput, topicKey);
    }

    if (!isGreeting) {
      paragraphs.push(`Untuk pertanyaan "${normalizedInput}", saya sarankan kamu praktikkan satu contoh kecil dulu lalu baru naik ke kasus yang lebih besar.`);
    }

    return createMessage("bot", paragraphs, { code, kind: "reply" });
  }

  function renderPromptButtons(container, items, iconClass) {
    container.innerHTML = "";

    items.forEach((prompt) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "chatbot-prompt-chip";
      button.innerHTML = `<i class="${iconClass}"></i><span></span>`;
      button.querySelector("span").textContent = prompt;
      button.addEventListener("click", () => submitMessage(prompt));
      container.appendChild(button);
    });
  }

  function createMessageElement(message) {
    const wrapper = document.createElement("article");
    wrapper.className = `chat-message ${message.role}`;

    const meta = document.createElement("div");
    meta.className = "chat-message-meta";

    const avatar = document.createElement("span");
    avatar.className = "chat-message-avatar";
    avatar.innerHTML = `<i class="fa-solid ${message.role === "bot" ? "fa-robot" : "fa-user"}"></i>`;

    const author = document.createElement("strong");
    author.textContent = message.author;

    const separator = document.createElement("span");
    separator.textContent = "|";

    const time = document.createElement("span");
    time.textContent = message.time;

    meta.append(avatar, author, separator, time);

    const card = document.createElement("div");
    card.className = "chat-message-card";

    message.paragraphs.forEach((paragraph) => {
      const paragraphEl = document.createElement("p");
      paragraphEl.textContent = paragraph;
      card.appendChild(paragraphEl);
    });

    if (message.code) {
      const pre = document.createElement("pre");
      pre.textContent = message.code;
      card.appendChild(pre);
    }

    wrapper.append(meta, card);
    return wrapper;
  }

  function createTypingElement() {
    const wrapper = document.createElement("article");
    wrapper.className = "chat-message bot";

    const meta = document.createElement("div");
    meta.className = "chat-message-meta";
    meta.innerHTML = `
      <span class="chat-message-avatar"><i class="fa-solid fa-robot"></i></span>
      <strong>CodeAI Mentor</strong>
      <span>|</span>
      <span>Mengetik...</span>
    `;

    const card = document.createElement("div");
    card.className = "chat-message-card chat-typing-card";
    card.innerHTML = `
      <span>Menyiapkan jawaban yang paling relevan</span>
      <span class="chat-typing-dots" aria-hidden="true">
        <span></span>
        <span></span>
        <span></span>
      </span>
    `;

    wrapper.append(meta, card);
    return wrapper;
  }

  function renderThread() {
    elements.thread.innerHTML = "";

    state.messages.forEach((message) => {
      elements.thread.appendChild(createMessageElement(message));
    });

    if (pendingReplyCount > 0) {
      elements.thread.appendChild(createTypingElement());
    }

    requestAnimationFrame(() => {
      elements.thread.scrollTop = elements.thread.scrollHeight;
    });
  }

  function getSessionPreview(session) {
    const recentUserMessage = [...session.messages].reverse().find((message) => message.role === "user");
    const sourceText = recentUserMessage?.paragraphs?.[0] || session.messages[0]?.paragraphs?.[0] || "";
    return truncateText(sourceText, 90) || "Sesi chat disimpan untuk dibuka lagi kapan saja.";
  }

  function getQuestionCountLabel(session) {
    const totalQuestions = session.messages.filter((message) => message.role === "user").length;
    return `${totalQuestions} pertanyaan`;
  }

  function renderHistory() {
    elements.historyList.innerHTML = "";
    elements.historyCount.textContent = String(historyItems.length);

    if (elements.clearHistoryButton) {
      elements.clearHistoryButton.disabled = historyItems.length === 0;
    }

    if (!historyItems.length) {
      const emptyState = document.createElement("div");
      emptyState.className = "chatbot-history-empty";
      emptyState.innerHTML = `
        <strong>Belum ada history chat</strong>
        <p>Sesi yang sudah kamu pakai akan muncul di sini dan bisa dibuka lagi kapan saja.</p>
      `;
      elements.historyList.appendChild(emptyState);
      return;
    }

    historyItems.forEach((session) => {
      const item = document.createElement("article");
      item.className = `chatbot-history-item${session.id === state.id ? " is-active" : ""}`;

      const mainButton = document.createElement("button");
      mainButton.type = "button";
      mainButton.className = "chatbot-history-main";
      mainButton.dataset.chatbotHistoryLoad = session.id;

      const topLine = document.createElement("div");
      topLine.className = "chatbot-history-topline";

      const topic = document.createElement("span");
      topic.className = "chatbot-history-topic";
      topic.textContent = TOPIC_CONFIG[session.activeTopic].label;

      const time = document.createElement("span");
      time.className = "chatbot-history-time";
      time.textContent = formatHistoryTime(session.updatedAt);

      const title = document.createElement("strong");
      title.className = "chatbot-history-title";
      title.textContent = session.title;

      const preview = document.createElement("p");
      preview.className = "chatbot-history-preview";
      preview.textContent = getSessionPreview(session);

      const meta = document.createElement("span");
      meta.className = "chatbot-history-meta";
      meta.textContent = getQuestionCountLabel(session);

      topLine.append(topic, time);
      mainButton.append(topLine, title, preview, meta);

      const deleteButton = document.createElement("button");
      deleteButton.type = "button";
      deleteButton.className = "chatbot-history-delete";
      deleteButton.dataset.chatbotHistoryDelete = session.id;
      deleteButton.setAttribute("aria-label", `Hapus history ${session.title}`);
      deleteButton.innerHTML = '<i class="fa-solid fa-trash-can"></i>';

      item.append(mainButton, deleteButton);
      elements.historyList.appendChild(item);
    });
  }

  function renderInterface() {
    const config = TOPIC_CONFIG[state.activeTopic];
    const promptList = getDynamicPromptList(state.activeTopic);

    elements.heroTopic.textContent = config.label;
    elements.heroHint.textContent = config.heroHint;
    elements.topicTitle.textContent = `Topik: ${config.label}`;
    elements.topicCopy.textContent = config.workspaceCopy;
    elements.promptCount.textContent = String(promptList.length);
    elements.messageCount.textContent = String(state.messages.length);

    elements.topicButtons.forEach((button) => {
      button.classList.toggle("is-active", button.dataset.chatbotTopic === state.activeTopic);
    });

    renderPromptButtons(elements.promptVault, promptList, "fa-solid fa-wand-magic-sparkles");
    renderPromptButtons(elements.suggestionRow, getDynamicSuggestionList(state.activeTopic), "fa-solid fa-wand-magic-sparkles");
    renderThread();
    renderHistory();
  }

  function commitState(options = {}) {
    persistCurrentSession(options);
    renderInterface();
  }

  function updateTopic(topicKey, options = {}) {
    const nextTopic = normalizeTopicKey(topicKey);
    const hasChanged = state.activeTopic !== nextTopic;
    state.activeTopic = nextTopic;

    if (hasChanged && options.announce) {
      const lastMessage = state.messages[state.messages.length - 1];
      if (lastMessage?.kind === "topic-intro") {
        state.messages[state.messages.length - 1] = createTopicPulseMessage(nextTopic);
      } else {
        state.messages.push(createTopicPulseMessage(nextTopic));
      }
    }

    commitState({ touch: hasChanged });
  }

  function submitMessage(messageText) {
    const text = String(messageText || "").trim();
    if (!text) {
      elements.composerInput.focus();
      return;
    }

    const isInCodingScope = isCodingQuestion(text);
    const topicAtSend = isInCodingScope
      ? detectTopicFromQuestion(text, state.activeTopic)
      : state.activeTopic;
    const topicChanged = isInCodingScope && state.activeTopic !== topicAtSend;

    if (topicChanged) {
      state.activeTopic = topicAtSend;
    }

    state.messages.push(createMessage("user", [text], { kind: "user-question" }));
    elements.composerInput.value = "";
    autoResizeComposer();
    pendingReplyCount += 1;
    commitState({ touch: true });

    const timeoutId = window.setTimeout(() => {
      pendingTimeoutIds.delete(timeoutId);
      pendingReplyCount = Math.max(0, pendingReplyCount - 1);
      state.messages.push(buildReply(text, topicAtSend, { topicChanged }));
      commitState({ touch: true });
    }, 680);

    pendingTimeoutIds.add(timeoutId);
  }

  function clearPendingReplies() {
    pendingTimeoutIds.forEach((timeoutId) => {
      window.clearTimeout(timeoutId);
    });

    pendingTimeoutIds.clear();
    pendingReplyCount = 0;
  }

  function focusComposer() {
    elements.composerInput.focus({ preventScroll: true });
    elements.composerInput.scrollIntoView({ behavior: "smooth", block: "center" });
  }

  function autoResizeComposer() {
    elements.composerInput.style.height = "auto";
    elements.composerInput.style.height = `${Math.min(elements.composerInput.scrollHeight, 220)}px`;
  }

  function startNewSession(options = {}) {
    clearPendingReplies();
    setStateFromSession(createNewSession(state.activeTopic));
    commitState({ touch: false });

    if (options.focusComposer) {
      focusComposer();
    }
  }

  function loadHistorySession(sessionId) {
    const targetSession = historyItems.find((session) => session.id === sessionId);
    if (!targetSession) return;

    clearPendingReplies();
    setStateFromSession(targetSession);
    elements.composerInput.value = "";
    autoResizeComposer();
    commitState({ touch: false });
  }

  function deleteHistorySession(sessionId) {
    historyItems = historyItems.filter((session) => session.id !== sessionId);
    saveHistoryItems();

    if (state.id === sessionId) {
      clearPendingReplies();
      setStateFromSession(createNewSession(state.activeTopic));
      commitState({ touch: false });
      return;
    }

    renderHistory();
  }

  function clearAllHistory() {
    historyItems = [];
    saveHistoryItems();
    clearPendingReplies();
    setStateFromSession(createNewSession(state.activeTopic));
    commitState({ touch: false });
  }

  elements.topicButtons.forEach((button) => {
    button.addEventListener("click", () => {
      updateTopic(button.dataset.chatbotTopic, { announce: true });
    });
  });

  elements.starterButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const starterPrompt = button.dataset.chatbotStarter;
      if (starterPrompt) {
        submitMessage(starterPrompt);
      }
    });
  });

  elements.historyList.addEventListener("click", (event) => {
    const deleteButton = event.target.closest("[data-chatbot-history-delete]");
    if (deleteButton) {
      deleteHistorySession(deleteButton.dataset.chatbotHistoryDelete);
      return;
    }

    const loadButton = event.target.closest("[data-chatbot-history-load]");
    if (loadButton) {
      loadHistorySession(loadButton.dataset.chatbotHistoryLoad);
    }
  });

  elements.clearHistoryButton?.addEventListener("click", clearAllHistory);

  elements.composerForm.addEventListener("submit", (event) => {
    event.preventDefault();
    submitMessage(elements.composerInput.value);
  });

  elements.composerInput.addEventListener("input", autoResizeComposer);
  elements.composerInput.addEventListener("keydown", (event) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      submitMessage(elements.composerInput.value);
    }
  });

  elements.resetButton?.addEventListener("click", () => startNewSession({ focusComposer: true }));
  elements.newSessionButton?.addEventListener("click", () => startNewSession({ focusComposer: true }));
  elements.scrollButton?.addEventListener("click", focusComposer);

  window.addEventListener("storage", (event) => {
    if (
      event.key === STORAGE_KEYS.materi ||
      event.key === STORAGE_KEYS.tugas ||
      event.key === STORAGE_KEYS.quiz
    ) {
      renderInterface();
      return;
    }

    if (event.key === STORAGE_KEYS.history) {
      historyItems = loadHistoryItems();
      renderHistory();
    }
  });

  window.addEventListener("codebuddy:content-sync", (event) => {
    if (["materi", "tugas", "quiz"].includes(event.detail?.type)) {
      renderInterface();
    }
  });

  window.CodeBuddyContentClient?.fetchAll?.(["materi", "tugas", "quiz"])
    .then(() => renderInterface())
    .catch(() => {
      // Tetap gunakan konteks lokal ketika backend belum aktif.
    });

  autoResizeComposer();
  commitState({ touch: false });
})();
