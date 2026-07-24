# Tabel Black Box Testing Sistem Ruang Belajar

| Nomor | Fitur | Skenario Pengujian | Hasil yang Diharapkan | Hasil Berhasil atau Tidak |
|---:|---|---|---|---|
| 1 | Register Siswa | Pengguna melakukan register sebagai siswa dengan data lengkap dan valid | Akun siswa berhasil dibuat dan dapat digunakan untuk login | Belum diuji |
| 2 | Register Siswa | Pengguna register siswa tanpa mengisi nama | Sistem menolak register dan menampilkan pesan bahwa data belum lengkap | Belum diuji |
| 3 | Register Siswa | Pengguna register siswa tanpa memilih kelas | Sistem menolak register karena kelas wajib diisi untuk siswa | Belum diuji |
| 4 | Register Guru | Pengguna melakukan register sebagai guru dengan data lengkap dan valid | Akun guru berhasil dibuat dan akses kelas otomatis mencakup X, XI, dan XII | Belum diuji |
| 5 | Register | Pengguna register memakai username yang sudah terdaftar | Sistem menolak register dan menampilkan pesan username sudah digunakan | Belum diuji |
| 6 | Login Siswa | Siswa login menggunakan username, password, dan role yang benar | Sistem mengarahkan pengguna ke dashboard siswa | Belum diuji |
| 7 | Login Guru | Guru login menggunakan username, password, dan role yang benar | Sistem mengarahkan pengguna ke dashboard guru | Belum diuji |
| 8 | Login | Pengguna login dengan password yang salah | Sistem menolak login dan menampilkan pesan gagal login | Belum diuji |
| 9 | Login | Pengguna login menggunakan role yang tidak sesuai dengan akun | Sistem menolak login karena role tidak sesuai | Belum diuji |
| 10 | Logout | Pengguna menekan tombol logout pada profil | Sistem menampilkan konfirmasi logout dan kembali ke halaman login | Belum diuji |
| 11 | Dashboard Siswa | Siswa membuka halaman dashboard | Dashboard siswa tampil dengan ringkasan materi, tugas, dan quiz | Belum diuji |
| 12 | Dashboard Siswa | Guru menambahkan konten baru lalu siswa membuka dashboard | Konten terbaru dari guru tampil pada dashboard siswa | Belum diuji |
| 13 | Dashboard Guru | Guru membuka halaman dashboard | Dashboard guru tampil dengan ringkasan total materi, tugas, quiz, dan siswa | Belum diuji |
| 14 | Navigasi Siswa | Siswa memilih menu Materi, Tugas, Quiz, dan Chatbot | Sistem membuka halaman sesuai menu yang dipilih | Belum diuji |
| 15 | Navigasi Guru | Guru memilih menu Kelas, Materi, Tugas, dan Quiz | Sistem membuka halaman sesuai menu yang dipilih | Belum diuji |
| 16 | Materi Guru | Guru menambahkan materi dengan data valid | Materi berhasil tersimpan dan muncul pada tabel materi guru | Belum diuji |
| 17 | Materi Guru | Guru menyimpan materi tanpa mengisi judul | Sistem menolak penyimpanan materi | Belum diuji |
| 18 | Materi Guru | Guru menyimpan materi tanpa mengisi deskripsi | Sistem menolak penyimpanan materi karena deskripsi wajib diisi | Belum diuji |
| 19 | Materi Guru | Guru menambahkan materi dengan link valid | Materi berhasil tersimpan dan link dapat diakses oleh siswa | Belum diuji |
| 20 | Materi Guru | Guru memasukkan link materi yang tidak valid | Sistem menolak input link yang tidak valid | Belum diuji |
| 21 | Materi Guru | Guru mengunggah file materi dengan format yang didukung | File berhasil dipilih dan materi dapat disimpan | Belum diuji |
| 22 | Materi Guru | Guru mengunggah file materi melebihi batas ukuran | Sistem menolak file dan menampilkan peringatan | Belum diuji |
| 23 | Materi Guru | Guru mengedit data materi yang sudah ada | Data materi berhasil diperbarui pada tabel guru | Belum diuji |
| 24 | Materi Guru | Guru menghapus materi yang sudah ada | Materi terhapus dari tabel guru dan tidak tampil pada siswa | Belum diuji |
| 25 | Materi Siswa | Siswa membuka halaman materi | Daftar materi yang tersedia tampil pada tabel siswa | Belum diuji |
| 26 | Materi Siswa | Siswa mencari materi berdasarkan kata kunci | Sistem menampilkan materi yang sesuai dengan kata kunci | Belum diuji |
| 27 | Materi Siswa | Siswa membuka detail materi | Modal detail materi terbuka dan menampilkan informasi materi | Belum diuji |
| 28 | Materi Siswa | Siswa membuka link materi dari detail materi | Link materi terbuka pada tab baru | Belum diuji |
| 29 | Materi Siswa | Siswa membuka atau mengunduh file materi | File materi dapat dibuka atau diunduh | Belum diuji |
| 30 | Chatbot Materi | Siswa bertanya sesuai isi materi | Chatbot menjawab berdasarkan ringkasan atau catatan materi | Belum diuji |
| 31 | Chatbot Materi | Siswa bertanya di luar isi materi | Chatbot membatasi jawaban dan memberi informasi bahwa jawaban tidak ditemukan pada materi | Belum diuji |
| 32 | Tugas Guru | Guru membuat tugas dengan data valid | Tugas berhasil tersimpan dan muncul pada tabel tugas guru | Belum diuji |
| 33 | Tugas Guru | Guru menyimpan tugas tanpa judul | Sistem menolak penyimpanan tugas | Belum diuji |
| 34 | Tugas Guru | Guru menyimpan tugas tanpa tanggal deadline | Sistem menolak penyimpanan tugas | Belum diuji |
| 35 | Tugas Guru | Guru menyimpan tugas tanpa jam deadline | Sistem menolak penyimpanan tugas | Belum diuji |
| 36 | Tugas Guru | Guru mengedit tugas yang sudah ada | Data tugas berhasil diperbarui pada tabel guru | Belum diuji |
| 37 | Tugas Guru | Guru menghapus tugas yang sudah ada | Tugas terhapus dari tabel guru dan tidak tampil pada siswa | Belum diuji |
| 38 | Tugas Guru | Guru melihat daftar pengumpulan tugas | Modal daftar pengumpulan tugas tampil | Belum diuji |
| 39 | Tugas Siswa | Siswa membuka halaman tugas | Daftar tugas aktif tampil pada halaman siswa | Belum diuji |
| 40 | Tugas Siswa | Siswa mencari tugas berdasarkan kata kunci | Sistem menampilkan tugas yang sesuai dengan kata kunci | Belum diuji |
| 41 | Tugas Siswa | Tugas berstatus draft tersedia pada data guru | Tugas draft tidak tampil pada halaman siswa | Belum diuji |
| 42 | Tugas Siswa | Siswa mengumpulkan tugas dengan file dan komentar | Status tugas berubah menjadi sudah dikumpulkan | Belum diuji |
| 43 | Tugas Siswa | Siswa mengumpulkan tugas tanpa komentar | Tugas tetap berhasil dikumpulkan | Belum diuji |
| 44 | Tugas Siswa | Siswa membatalkan pengumpulan tugas | Modal tertutup dan status tugas tidak berubah | Belum diuji |
| 45 | Quiz Guru | Guru membuat quiz dengan data valid | Quiz berhasil tersimpan dan muncul pada tabel quiz guru | Belum diuji |
| 46 | Quiz Guru | Guru menyimpan quiz tanpa judul | Sistem menolak penyimpanan quiz | Belum diuji |
| 47 | Quiz Guru | Guru menyimpan quiz tanpa pertanyaan | Quiz tidak tersimpan karena minimal satu pertanyaan harus diisi | Belum diuji |
| 48 | Quiz Guru | Guru menambahkan soal baru pada quiz | Form soal baru muncul | Belum diuji |
| 49 | Quiz Guru | Guru menghapus soal tambahan | Soal tambahan berhasil dihapus | Belum diuji |
| 50 | Quiz Guru | Guru mengedit quiz yang sudah ada | Data quiz berhasil diperbarui pada tabel guru | Belum diuji |
| 51 | Quiz Guru | Guru menghapus quiz yang sudah ada | Quiz terhapus dari tabel guru dan tidak tampil pada siswa | Belum diuji |
| 52 | Quiz Siswa | Siswa membuka halaman quiz | Daftar quiz aktif tampil pada halaman siswa | Belum diuji |
| 53 | Quiz Siswa | Siswa mencari quiz berdasarkan kata kunci | Sistem menampilkan quiz yang sesuai dengan kata kunci | Belum diuji |
| 54 | Quiz Siswa | Quiz berstatus draft tersedia pada data guru | Quiz draft tidak tampil pada halaman siswa | Belum diuji |
| 55 | Quiz Siswa | Siswa memulai quiz | Modal sesi quiz terbuka dan menampilkan soal | Belum diuji |
| 56 | Quiz Siswa | Siswa menjawab quiz dengan benar | Sistem menampilkan skor sesuai jumlah jawaban benar | Belum diuji |
| 57 | Quiz Siswa | Siswa menjawab quiz dengan salah | Sistem menampilkan skor yang lebih rendah | Belum diuji |
| 58 | Quiz Siswa | Siswa hanya menjawab sebagian soal | Sistem tetap menghitung skor berdasarkan jawaban yang benar | Belum diuji |
| 59 | Kelas Guru | Guru membuka halaman kelas | Daftar siswa sesuai jurusan guru tampil | Belum diuji |
| 60 | Kelas Guru | Guru memfilter siswa berdasarkan kelas | Daftar siswa tampil sesuai kelas yang dipilih | Belum diuji |
| 61 | Kelas Guru | Guru mencari siswa berdasarkan nama atau username | Sistem menampilkan siswa yang sesuai dengan kata kunci | Belum diuji |
| 62 | Kelas Guru | Tidak ada siswa pada jurusan guru | Sistem menampilkan pesan bahwa data siswa belum tersedia | Belum diuji |
| 63 | Chatbot Siswa | Siswa membuka halaman chatbot | Halaman chatbot tampil dengan pilihan topik belajar | Belum diuji |
| 64 | Chatbot Siswa | Siswa memilih topik chatbot | Fokus chatbot berubah sesuai topik yang dipilih | Belum diuji |
| 65 | Chatbot Siswa | Siswa menggunakan prompt bawaan | Chatbot memberikan balasan sesuai prompt dan topik | Belum diuji |
| 66 | Chatbot Siswa | Siswa mengetik pertanyaan manual | Chatbot menampilkan balasan atas pertanyaan siswa | Belum diuji |
| 67 | Chatbot Siswa | Siswa membuat sesi baru atau reset sesi | Percakapan aktif menjadi kosong atau sesi baru | Belum diuji |
| 68 | Chatbot Siswa | Guru menambahkan konten baru lalu siswa membuka chatbot | Chatbot memperhitungkan konteks materi, tugas, dan quiz terbaru | Belum diuji |
| 69 | API Backend | Pengguna mengakses endpoint health backend | API mengembalikan status `ok` | Belum diuji |
| 70 | API Konten | Sistem mengambil data materi melalui API | API mengembalikan daftar materi | Belum diuji |
| 71 | API Konten | Sistem menyimpan materi melalui API | API mengembalikan pesan konten berhasil disimpan | Belum diuji |
| 72 | API Konten | Sistem menyimpan tugas melalui API | API mengembalikan item tugas yang berhasil disimpan | Belum diuji |
| 73 | API Konten | Sistem menyimpan quiz melalui API | API mengembalikan item quiz yang berhasil disimpan | Belum diuji |
| 74 | API Konten | Sistem menghapus konten melalui API | API mengembalikan pesan konten berhasil dihapus | Belum diuji |
| 75 | API Konten | Sistem mengakses tipe konten yang tidak valid | API mengembalikan pesan tipe konten tidak valid | Belum diuji |
| 76 | Fallback Lokal | Frontend digunakan ketika backend tidak aktif | Sistem tetap menampilkan data lokal dari localStorage | Belum diuji |
