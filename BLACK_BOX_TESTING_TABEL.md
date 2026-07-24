# Tabel Black Box Testing Sistem Ruang Belajar

| No | ID | Modul/Fitur | Skenario Pengujian | Data Uji | Hasil yang Diharapkan | Status |
|---:|---|---|---|---|---|---|
| 1 | TC-001 | Register Siswa | Register siswa dengan data valid | Nama, username, password, jurusan, kelas valid | Akun siswa berhasil dibuat | Belum diuji |
| 2 | TC-002 | Register Siswa | Register tanpa mengisi nama | Nama kosong | Sistem menolak register dan menampilkan pesan validasi | Belum diuji |
| 3 | TC-003 | Register Siswa | Register siswa tanpa memilih kelas | Kelas kosong | Sistem menolak register karena kelas wajib untuk siswa | Belum diuji |
| 4 | TC-004 | Register Guru | Register guru dengan data valid | Nama, username, password, jurusan valid | Akun guru berhasil dibuat dan kelas otomatis X.A sampai XII.C | Belum diuji |
| 5 | TC-005 | Register | Register dengan username yang sudah ada | Username duplikat | Sistem menolak register dan menampilkan pesan username sudah terdaftar | Belum diuji |
| 6 | TC-006 | Login Siswa | Login siswa dengan akun valid | Username siswa dan password benar | Sistem masuk ke dashboard siswa | Belum diuji |
| 7 | TC-007 | Login Guru | Login guru dengan akun valid | Username guru dan password benar | Sistem masuk ke dashboard guru | Belum diuji |
| 8 | TC-008 | Login | Login dengan password salah | Username benar, password salah | Sistem menolak login | Belum diuji |
| 9 | TC-009 | Login | Login memakai role yang salah | Akun siswa dipakai sebagai guru | Sistem menolak login | Belum diuji |
| 10 | TC-010 | Logout | User melakukan logout | Akun sudah login | Sistem menampilkan konfirmasi dan kembali ke halaman login | Belum diuji |
| 11 | TC-011 | Dashboard Siswa | Menampilkan dashboard siswa | Akun siswa valid | Dashboard siswa tampil dengan ringkasan materi, tugas, dan quiz | Belum diuji |
| 12 | TC-012 | Dashboard Siswa | Menampilkan konten terbaru dari guru | Guru menambah konten baru | Dashboard siswa menampilkan konten terbaru | Belum diuji |
| 13 | TC-013 | Dashboard Guru | Menampilkan dashboard guru | Akun guru valid | Dashboard guru tampil dengan total materi, tugas, quiz, dan siswa | Belum diuji |
| 14 | TC-014 | Navigasi Siswa | Siswa berpindah halaman melalui sidebar | Menu Materi, Tugas, Quiz, Chatbot | Halaman sesuai menu terbuka | Belum diuji |
| 15 | TC-015 | Navigasi Guru | Guru berpindah halaman melalui sidebar | Menu Kelas, Materi, Tugas, Quiz | Halaman sesuai menu terbuka | Belum diuji |
| 16 | TC-016 | Materi Guru | Guru menambah materi valid | Judul dan deskripsi valid | Materi berhasil tersimpan dan tampil di tabel guru | Belum diuji |
| 17 | TC-017 | Materi Guru | Guru menyimpan materi tanpa judul | Judul kosong | Sistem menolak penyimpanan materi | Belum diuji |
| 18 | TC-018 | Materi Guru | Guru menyimpan materi tanpa deskripsi | Deskripsi kosong | Sistem/browser menolak penyimpanan materi | Belum diuji |
| 19 | TC-019 | Materi Guru | Guru menambahkan link materi valid | URL Google Drive/YouTube | Materi tersimpan dengan informasi link | Belum diuji |
| 20 | TC-020 | Materi Guru | Guru memasukkan link tidak valid | Teks bukan URL | Sistem/browser menolak input URL | Belum diuji |
| 21 | TC-021 | Materi Guru | Guru upload file materi valid | File PDF/TXT/DOCX sesuai batas | File dapat dipilih dan materi dapat disimpan | Belum diuji |
| 22 | TC-022 | Materi Guru | Guru upload file terlalu besar | File lebih dari batas lokal | Sistem menolak atau menampilkan peringatan | Belum diuji |
| 23 | TC-023 | Materi Guru | Guru mengedit materi | Data materi baru | Data materi berhasil berubah | Belum diuji |
| 24 | TC-024 | Materi Guru | Guru menghapus materi | Materi tersedia | Materi hilang dari tabel guru | Belum diuji |
| 25 | TC-025 | Sinkron Materi | Materi guru tampil ke siswa | Guru membuat materi baru | Materi tampil di halaman siswa | Belum diuji |
| 26 | TC-026 | Materi Siswa | Siswa melihat daftar materi | Data materi tersedia | Daftar materi tampil di tabel | Belum diuji |
| 27 | TC-027 | Materi Siswa | Siswa mencari materi | Keyword `HTML` | Materi yang sesuai keyword tampil | Belum diuji |
| 28 | TC-028 | Materi Siswa | Siswa membuka detail materi | Klik Detail/Lihat Materi | Modal detail materi terbuka | Belum diuji |
| 29 | TC-029 | Materi Siswa | Siswa membuka link materi | Link valid | Link terbuka di tab baru | Belum diuji |
| 30 | TC-030 | Materi Siswa | Siswa membuka atau mengunduh file materi | File tersedia | File dapat dibuka atau diunduh | Belum diuji |
| 31 | TC-031 | Chatbot Materi | Siswa bertanya sesuai isi materi | Pertanyaan relevan | Chatbot menjawab berdasarkan ringkasan/catatan materi | Belum diuji |
| 32 | TC-032 | Chatbot Materi | Siswa bertanya di luar isi materi | Pertanyaan tidak relevan | Chatbot membatasi jawaban sesuai materi | Belum diuji |
| 33 | TC-033 | Tugas Guru | Guru membuat tugas valid | Judul, deskripsi, tanggal, jam valid | Tugas berhasil tersimpan dan tampil di tabel guru | Belum diuji |
| 34 | TC-034 | Tugas Guru | Guru menyimpan tugas tanpa judul | Judul kosong | Sistem/browser menolak penyimpanan | Belum diuji |
| 35 | TC-035 | Tugas Guru | Guru menyimpan tugas tanpa tanggal deadline | Tanggal kosong | Sistem/browser menolak penyimpanan | Belum diuji |
| 36 | TC-036 | Tugas Guru | Guru menyimpan tugas tanpa jam deadline | Jam kosong | Sistem/browser menolak penyimpanan | Belum diuji |
| 37 | TC-037 | Tugas Guru | Guru mengedit tugas | Data tugas baru | Data tugas berhasil berubah | Belum diuji |
| 38 | TC-038 | Tugas Guru | Guru menghapus tugas | Tugas tersedia | Tugas hilang dari tabel guru dan siswa | Belum diuji |
| 39 | TC-039 | Tugas Guru | Guru melihat daftar pengumpulan tugas | Klik Lihat Pengumpulan | Modal pengumpulan tugas tampil | Belum diuji |
| 40 | TC-040 | Sinkron Tugas | Tugas guru tampil ke siswa | Guru membuat tugas baru | Tugas tampil di halaman siswa | Belum diuji |
| 41 | TC-041 | Tugas Siswa | Siswa melihat daftar tugas aktif | Tugas aktif tersedia | Daftar tugas tampil | Belum diuji |
| 42 | TC-042 | Tugas Siswa | Tugas draft tidak tampil ke siswa | Tugas status Draft | Tugas Draft tidak tampil | Belum diuji |
| 43 | TC-043 | Tugas Siswa | Siswa mencari tugas | Keyword `Landing` | Tugas sesuai keyword tampil | Belum diuji |
| 44 | TC-044 | Tugas Siswa | Siswa mengumpulkan tugas dengan file dan komentar | File valid, komentar terisi | Tugas berubah menjadi sudah dikumpulkan | Belum diuji |
| 45 | TC-045 | Tugas Siswa | Siswa mengumpulkan tugas tanpa komentar | File valid, komentar kosong | Tugas tetap berhasil dikumpulkan | Belum diuji |
| 46 | TC-046 | Tugas Siswa | Siswa membatalkan pengumpulan tugas | Klik Batal | Modal tertutup dan status tugas tidak berubah | Belum diuji |
| 47 | TC-047 | Quiz Guru | Guru membuat quiz valid | Judul, pertanyaan, pilihan, jawaban benar | Quiz berhasil tersimpan dan tampil di tabel guru | Belum diuji |
| 48 | TC-048 | Quiz Guru | Guru menyimpan quiz tanpa judul | Judul kosong | Sistem/browser menolak penyimpanan | Belum diuji |
| 49 | TC-049 | Quiz Guru | Guru menyimpan quiz tanpa pertanyaan | Pertanyaan kosong | Quiz tidak disimpan | Belum diuji |
| 50 | TC-050 | Quiz Guru | Guru menambah soal baru | Klik Tambah Soal Lagi | Form soal baru muncul | Belum diuji |
| 51 | TC-051 | Quiz Guru | Guru menghapus soal tambahan | Klik Hapus pada soal tambahan | Soal tambahan terhapus | Belum diuji |
| 52 | TC-052 | Quiz Guru | Guru mengedit quiz | Data quiz baru | Quiz berhasil berubah | Belum diuji |
| 53 | TC-053 | Quiz Guru | Guru menghapus quiz | Quiz tersedia | Quiz hilang dari tabel guru dan siswa | Belum diuji |
| 54 | TC-054 | Sinkron Quiz | Quiz guru tampil ke siswa | Guru membuat quiz baru | Quiz tampil di halaman siswa | Belum diuji |
| 55 | TC-055 | Quiz Siswa | Siswa melihat daftar quiz aktif | Quiz aktif tersedia | Daftar quiz tampil | Belum diuji |
| 56 | TC-056 | Quiz Siswa | Quiz draft tidak tampil ke siswa | Quiz status Draft | Quiz Draft tidak tampil | Belum diuji |
| 57 | TC-057 | Quiz Siswa | Siswa mencari quiz | Keyword `HTML` | Quiz sesuai keyword tampil | Belum diuji |
| 58 | TC-058 | Quiz Siswa | Siswa mulai mengerjakan quiz | Klik Mulai | Modal sesi quiz terbuka | Belum diuji |
| 59 | TC-059 | Quiz Siswa | Siswa menjawab quiz dengan benar | Jawaban benar | Sistem menampilkan skor sesuai jumlah jawaban benar | Belum diuji |
| 60 | TC-060 | Quiz Siswa | Siswa menjawab quiz dengan salah | Jawaban salah | Sistem menampilkan skor lebih rendah | Belum diuji |
| 61 | TC-061 | Quiz Siswa | Siswa hanya menjawab sebagian soal | Beberapa soal kosong | Sistem tetap menghitung skor dari jawaban benar | Belum diuji |
| 62 | TC-062 | Kelas Guru | Guru melihat siswa sesuai jurusan | Akun guru RPL | Siswa sesuai jurusan guru tampil | Belum diuji |
| 63 | TC-063 | Kelas Guru | Guru memfilter siswa berdasarkan kelas | Filter kelas X/XI/XII | Daftar siswa berubah sesuai filter | Belum diuji |
| 64 | TC-064 | Kelas Guru | Guru mencari siswa | Nama/username siswa | Siswa sesuai keyword tampil | Belum diuji |
| 65 | TC-065 | Kelas Guru | Guru membuka jurusan tanpa siswa | Jurusan tanpa data siswa | Sistem menampilkan empty state | Belum diuji |
| 66 | TC-066 | Chatbot Siswa | Siswa membuka halaman chatbot | Akun siswa valid | Halaman chatbot tampil | Belum diuji |
| 67 | TC-067 | Chatbot Siswa | Siswa memilih topik chatbot | Topik HTML/CSS/DOM/Debug | Fokus topik chatbot berubah | Belum diuji |
| 68 | TC-068 | Chatbot Siswa | Siswa memakai prompt bawaan | Starter prompt | Chatbot memberikan balasan sesuai topik | Belum diuji |
| 69 | TC-069 | Chatbot Siswa | Siswa mengetik pertanyaan manual | Pertanyaan valid | Chatbot menampilkan balasan | Belum diuji |
| 70 | TC-070 | Chatbot Siswa | Siswa reset atau membuat sesi baru | Klik sesi baru/reset | Percakapan aktif menjadi baru | Belum diuji |
| 71 | TC-071 | Chatbot Siswa | Chatbot membaca konteks materi/tugas/quiz terbaru | Guru membuat konten baru | Chatbot memperhitungkan konteks konten terbaru | Belum diuji |
| 72 | TC-072 | API Backend | Mengecek status backend | GET `/api/health` | API mengembalikan status `ok` | Belum diuji |
| 73 | TC-073 | API Konten | Mengambil data materi | GET `/api/content/materi` | API mengembalikan daftar materi | Belum diuji |
| 74 | TC-074 | API Konten | Menyimpan materi via API | PUT `/api/content/materi/{id}` | API mengembalikan pesan konten berhasil disimpan | Belum diuji |
| 75 | TC-075 | API Konten | Menyimpan tugas via API | PUT `/api/content/tugas/{id}` | API mengembalikan item tugas tersimpan | Belum diuji |
| 76 | TC-076 | API Konten | Menyimpan quiz via API | PUT `/api/content/quiz/{id}` | API mengembalikan item quiz tersimpan | Belum diuji |
| 77 | TC-077 | API Konten | Menghapus konten via API | DELETE `/api/content/{type}/{id}` | API mengembalikan pesan konten berhasil dihapus | Belum diuji |
| 78 | TC-078 | API Konten | Mengakses tipe konten tidak valid | GET `/api/content/salah` | API mengembalikan pesan tipe konten tidak valid | Belum diuji |
| 79 | TC-079 | Fallback Lokal | Frontend digunakan saat backend mati | Backend tidak aktif | Sistem tetap menampilkan data lokal dari localStorage | Belum diuji |
