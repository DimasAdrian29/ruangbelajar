# Black Box Testing Sistem Ruang Belajar

## Identitas Pengujian

Nama sistem: Ruang Belajar / CodeBuddy  
Jenis pengujian: Black Box Testing  
Metode: Equivalence Partitioning, Boundary Value, dan Functional Testing  
Fokus pengujian: Fungsi yang terlihat oleh pengguna tanpa melihat kode program  
Role pengguna: Siswa dan Guru  

## Lingkungan Pengujian

| Komponen | Keterangan |
|---|---|
| Frontend | HTML, CSS, JavaScript |
| Backend | Node.js, Express |
| Database | MySQL |
| Browser | Chrome / Edge |
| URL utama | `http://localhost:3000/pages/login.html` atau port backend yang aktif |
| Penyimpanan cadangan | `localStorage` ketika backend tidak aktif |

## Data Uji

| Data | Nilai Uji |
|---|---|
| Nama siswa | Siswa Test RPL |
| Username siswa | `siswa_test_rpl` |
| Password siswa | `123456` |
| Jurusan siswa | RPL |
| Kelas siswa | X |
| Nama guru | Guru Test RPL |
| Username guru | `guru_test_rpl` |
| Password guru | `123456` |
| Jurusan guru | RPL |
| Judul materi | Dasar HTML Semantik |
| Judul tugas | Tugas Landing Page Responsive |
| Judul quiz | Quiz Dasar HTML |

## Daftar Test Case

### A. Login dan Register

| ID | Fitur | Skenario | Langkah Pengujian | Data Uji | Hasil yang Diharapkan | Status |
|---|---|---|---|---|---|---|
| TC-A01 | Register siswa | Register dengan data valid | Buka register, pilih Siswa, isi semua field, klik daftar | Nama, username, password, jurusan, kelas valid | Akun siswa berhasil dibuat dan data tersimpan | Belum diuji |
| TC-A02 | Register siswa | Register tanpa nama | Kosongkan nama, isi field lain, klik daftar | Nama kosong | Sistem menolak register dan menampilkan pesan data belum lengkap | Belum diuji |
| TC-A03 | Register siswa | Register tanpa kelas | Pilih Siswa, kosongkan kelas, klik daftar | Kelas kosong | Sistem menolak register karena kelas wajib untuk siswa | Belum diuji |
| TC-A04 | Register guru | Register guru dengan data valid | Pilih Guru, isi nama, username, password, jurusan, klik daftar | Data guru valid | Akun guru berhasil dibuat, kelas otomatis X.A sampai XII.C | Belum diuji |
| TC-A05 | Register | Username duplikat | Register dua kali memakai username yang sama | Username sama | Sistem menolak dan memberi pesan username sudah terdaftar | Belum diuji |
| TC-A06 | Login siswa | Login siswa valid | Pilih role Siswa, isi username dan password benar, klik login | `siswa_test_rpl` / `123456` | Sistem masuk ke dashboard siswa | Belum diuji |
| TC-A07 | Login guru | Login guru valid | Pilih role Guru, isi username dan password benar, klik login | `guru_test_rpl` / `123456` | Sistem masuk ke dashboard guru | Belum diuji |
| TC-A08 | Login | Password salah | Isi username benar dan password salah | Password salah | Sistem menolak login dan menampilkan pesan gagal | Belum diuji |
| TC-A09 | Login | Role salah | Login akun siswa dengan role Guru | Username siswa, role Guru | Sistem menolak login | Belum diuji |
| TC-A10 | Logout | Pengguna keluar sistem | Klik tombol logout pada profil | User sudah login | Sistem menampilkan konfirmasi dan kembali ke halaman login | Belum diuji |

### B. Dashboard Siswa dan Guru

| ID | Fitur | Skenario | Langkah Pengujian | Data Uji | Hasil yang Diharapkan | Status |
|---|---|---|---|---|---|---|
| TC-B01 | Dashboard siswa | Menampilkan ringkasan siswa | Login sebagai siswa | Akun siswa valid | Dashboard siswa tampil dengan ringkasan materi, tugas, quiz | Belum diuji |
| TC-B02 | Dashboard siswa | Konten terbaru tampil | Guru membuat materi/tugas/quiz baru, siswa membuka dashboard | Konten baru | Dashboard siswa menampilkan konten terbaru dari guru | Belum diuji |
| TC-B03 | Dashboard guru | Menampilkan ringkasan guru | Login sebagai guru | Akun guru valid | Dashboard guru tampil dengan total materi, tugas, quiz, dan siswa | Belum diuji |
| TC-B04 | Navigasi siswa | Pindah halaman siswa | Klik menu Materi, Tugas, Quiz, Chatbot | Menu sidebar siswa | Halaman yang dipilih terbuka sesuai menu | Belum diuji |
| TC-B05 | Navigasi guru | Pindah halaman guru | Klik menu Kelas, Materi, Tugas, Quiz | Menu sidebar guru | Halaman yang dipilih terbuka sesuai menu | Belum diuji |

### C. Manajemen Materi oleh Guru

| ID | Fitur | Skenario | Langkah Pengujian | Data Uji | Hasil yang Diharapkan | Status |
|---|---|---|---|---|---|---|
| TC-C01 | Tambah materi | Guru menambah materi valid | Login guru, buka Materi, klik Tambah Materi, isi form, klik simpan | Judul dan deskripsi valid | Materi berhasil tersimpan dan muncul di tabel guru | Belum diuji |
| TC-C02 | Tambah materi | Judul materi kosong | Kosongkan judul, isi deskripsi, klik simpan | Judul kosong | Sistem menolak penyimpanan karena judul wajib | Belum diuji |
| TC-C03 | Tambah materi | Deskripsi materi kosong | Isi judul, kosongkan deskripsi, klik simpan | Deskripsi kosong | Browser/sistem menolak karena deskripsi wajib | Belum diuji |
| TC-C04 | Tambah materi | Menambahkan link materi | Isi judul, deskripsi, link Google Drive/YouTube, klik simpan | URL valid | Materi tersimpan dengan informasi link tersedia | Belum diuji |
| TC-C05 | Tambah materi | Link tidak valid | Isi field link dengan teks bukan URL | `contoh-link` | Browser menolak input URL tidak valid | Belum diuji |
| TC-C06 | Upload materi | Upload file valid | Pilih file PDF/TXT/DOCX ukuran sesuai batas | File valid | File dipilih dan materi dapat disimpan | Belum diuji |
| TC-C07 | Upload materi | Upload file terlalu besar | Pilih file lebih besar dari batas lokal | File > 2 MB | Sistem menolak atau memberi peringatan file terlalu besar | Belum diuji |
| TC-C08 | Edit materi | Guru mengubah materi | Klik edit pada materi, ubah judul/deskripsi, klik simpan | Data baru | Data materi berubah di tabel guru | Belum diuji |
| TC-C09 | Hapus materi | Guru menghapus materi | Klik hapus materi, konfirmasi hapus | Materi tersedia | Materi hilang dari tabel guru dan tidak tampil di siswa | Belum diuji |
| TC-C10 | Sinkron materi | Materi guru tampil ke siswa | Guru tambah materi, siswa buka halaman Materi | Materi baru | Materi tampil di halaman siswa | Belum diuji |

### D. Materi pada Siswa

| ID | Fitur | Skenario | Langkah Pengujian | Data Uji | Hasil yang Diharapkan | Status |
|---|---|---|---|---|---|---|
| TC-D01 | Daftar materi | Siswa melihat materi | Login siswa, buka Materi | Data materi tersedia | Daftar materi tampil dalam tabel | Belum diuji |
| TC-D02 | Search materi | Mencari materi berdasarkan judul | Ketik keyword di kolom cari | `HTML` | Tabel hanya menampilkan materi yang sesuai | Belum diuji |
| TC-D03 | Detail materi | Membuka detail materi | Klik tombol Detail/Lihat Materi | Materi tersedia | Modal detail materi terbuka | Belum diuji |
| TC-D04 | Akses link | Membuka link materi | Klik Buka Link pada detail materi | Link valid | Link terbuka di tab baru | Belum diuji |
| TC-D05 | Akses file | Membuka file materi | Klik Buka File/Unduh File | File tersedia | File dapat dibuka atau diunduh | Belum diuji |
| TC-D06 | Chatbot materi | Bertanya sesuai isi materi | Buka detail materi, ketik pertanyaan terkait materi | Pertanyaan relevan | Chatbot menjawab berdasarkan ringkasan/catatan materi | Belum diuji |
| TC-D07 | Chatbot materi | Bertanya di luar materi | Ketik pertanyaan tidak berkaitan | Pertanyaan di luar materi | Chatbot menolak atau membatasi jawaban sesuai materi | Belum diuji |

### E. Manajemen Tugas oleh Guru

| ID | Fitur | Skenario | Langkah Pengujian | Data Uji | Hasil yang Diharapkan | Status |
|---|---|---|---|---|---|---|
| TC-E01 | Tambah tugas | Guru membuat tugas valid | Buka Tugas Guru, klik Buat Tugas, isi form, klik simpan | Judul, deskripsi, tanggal, jam valid | Tugas berhasil tersimpan dan tampil di tabel guru | Belum diuji |
| TC-E02 | Tambah tugas | Judul tugas kosong | Kosongkan judul dan klik simpan | Judul kosong | Sistem/browser menolak penyimpanan | Belum diuji |
| TC-E03 | Tambah tugas | Deadline tanggal kosong | Kosongkan tanggal deadline | Tanggal kosong | Sistem/browser menolak penyimpanan | Belum diuji |
| TC-E04 | Tambah tugas | Deadline jam kosong | Kosongkan jam deadline | Jam kosong | Sistem/browser menolak penyimpanan | Belum diuji |
| TC-E05 | Edit tugas | Guru mengubah tugas | Klik edit, ubah data, klik simpan | Data baru | Data tugas berubah di tabel guru | Belum diuji |
| TC-E06 | Hapus tugas | Guru menghapus tugas | Klik hapus tugas, konfirmasi | Tugas tersedia | Tugas hilang dari tabel guru dan siswa | Belum diuji |
| TC-E07 | Pengumpulan tugas | Guru melihat pengumpulan | Klik Lihat Pengumpulan | Tugas tersedia | Modal daftar pengumpulan tampil | Belum diuji |
| TC-E08 | Sinkron tugas | Tugas tampil ke siswa | Guru tambah tugas, siswa buka halaman Tugas | Tugas baru | Tugas tampil di daftar tugas siswa | Belum diuji |

### F. Tugas pada Siswa

| ID | Fitur | Skenario | Langkah Pengujian | Data Uji | Hasil yang Diharapkan | Status |
|---|---|---|---|---|---|---|
| TC-F01 | Daftar tugas | Siswa melihat tugas aktif | Login siswa, buka Tugas | Tugas aktif tersedia | Daftar tugas tampil | Belum diuji |
| TC-F02 | Filter status | Draft tidak tampil ke siswa | Buat/siapkan tugas berstatus Draft | Status Draft | Tugas Draft tidak tampil di halaman siswa | Belum diuji |
| TC-F03 | Search tugas | Mencari tugas | Ketik keyword pada kolom cari | `Landing` | Tugas yang sesuai keyword tampil | Belum diuji |
| TC-F04 | Kumpul tugas | Siswa mengumpulkan tugas | Klik Kumpulkan, pilih file, isi komentar, submit | File valid | Tugas berubah menjadi sudah dikumpulkan | Belum diuji |
| TC-F05 | Kumpul tugas | Mengumpulkan tanpa komentar | Klik Kumpulkan, pilih file, kosongkan komentar, submit | Komentar kosong | Tugas tetap berhasil dikumpulkan | Belum diuji |
| TC-F06 | Kumpul tugas | Membatalkan pengumpulan | Klik Kumpulkan lalu klik Batal | Tugas tersedia | Modal tertutup dan status tugas tidak berubah | Belum diuji |

### G. Manajemen Quiz oleh Guru

| ID | Fitur | Skenario | Langkah Pengujian | Data Uji | Hasil yang Diharapkan | Status |
|---|---|---|---|---|---|---|
| TC-G01 | Tambah quiz | Guru membuat quiz valid | Buka Quiz Guru, klik Buat Quiz, isi judul dan soal, klik simpan | Quiz valid | Quiz berhasil tersimpan dan tampil di tabel guru | Belum diuji |
| TC-G02 | Tambah quiz | Judul quiz kosong | Kosongkan judul, isi soal, klik simpan | Judul kosong | Sistem/browser menolak penyimpanan | Belum diuji |
| TC-G03 | Tambah quiz | Pertanyaan kosong | Isi judul, kosongkan pertanyaan, klik simpan | Pertanyaan kosong | Quiz tidak disimpan karena minimal satu pertanyaan diperlukan | Belum diuji |
| TC-G04 | Tambah soal | Guru menambah soal lagi | Klik Tambah Soal Lagi | Soal baru | Form soal baru muncul | Belum diuji |
| TC-G05 | Hapus soal | Guru menghapus soal tambahan | Klik Hapus pada soal tambahan | Soal tambahan | Soal tambahan terhapus | Belum diuji |
| TC-G06 | Edit quiz | Guru mengubah quiz | Klik edit quiz, ubah judul/soal, klik simpan | Data baru | Quiz berubah di tabel guru | Belum diuji |
| TC-G07 | Hapus quiz | Guru menghapus quiz | Klik hapus, konfirmasi | Quiz tersedia | Quiz hilang dari tabel guru dan siswa | Belum diuji |
| TC-G08 | Sinkron quiz | Quiz tampil ke siswa | Guru tambah quiz, siswa buka halaman Quiz | Quiz baru | Quiz tampil di daftar quiz siswa | Belum diuji |

### H. Quiz pada Siswa

| ID | Fitur | Skenario | Langkah Pengujian | Data Uji | Hasil yang Diharapkan | Status |
|---|---|---|---|---|---|---|
| TC-H01 | Daftar quiz | Siswa melihat quiz aktif | Login siswa, buka Quiz | Quiz aktif tersedia | Daftar quiz tampil | Belum diuji |
| TC-H02 | Filter status | Draft tidak tampil ke siswa | Siapkan quiz berstatus Draft | Status Draft | Quiz Draft tidak tampil di halaman siswa | Belum diuji |
| TC-H03 | Search quiz | Mencari quiz | Ketik keyword di kolom cari | `HTML` | Quiz sesuai keyword tampil | Belum diuji |
| TC-H04 | Mulai quiz | Siswa membuka quiz | Klik Mulai pada salah satu quiz | Quiz tersedia | Modal sesi quiz terbuka | Belum diuji |
| TC-H05 | Jawab quiz benar | Siswa memilih jawaban benar | Pilih jawaban benar dan klik Kirim Jawaban | Jawaban benar | Sistem menampilkan skor sesuai jawaban benar | Belum diuji |
| TC-H06 | Jawab quiz salah | Siswa memilih jawaban salah | Pilih jawaban salah dan klik Kirim Jawaban | Jawaban salah | Sistem menampilkan skor lebih rendah | Belum diuji |
| TC-H07 | Jawab sebagian | Siswa tidak menjawab semua soal | Biarkan beberapa soal kosong, klik kirim | Jawaban sebagian | Sistem tetap menghitung skor berdasarkan jawaban benar | Belum diuji |

### I. Kelas Guru

| ID | Fitur | Skenario | Langkah Pengujian | Data Uji | Hasil yang Diharapkan | Status |
|---|---|---|---|---|---|---|
| TC-I01 | Daftar kelas | Guru melihat siswa per jurusan | Login guru, buka Kelas | Akun guru RPL | Siswa sesuai jurusan guru tampil | Belum diuji |
| TC-I02 | Filter kelas | Guru filter berdasarkan kelas | Pilih filter kelas X/XI/XII | Kelas tersedia | Daftar siswa berubah sesuai filter | Belum diuji |
| TC-I03 | Search siswa | Guru mencari siswa | Ketik nama/username siswa | Keyword siswa | Siswa yang sesuai keyword tampil | Belum diuji |
| TC-I04 | Data kosong | Tidak ada siswa di jurusan guru | Login guru jurusan tanpa siswa | Jurusan kosong | Sistem menampilkan empty state | Belum diuji |

### J. Chatbot Siswa

| ID | Fitur | Skenario | Langkah Pengujian | Data Uji | Hasil yang Diharapkan | Status |
|---|---|---|---|---|---|---|
| TC-J01 | Chatbot | Membuka halaman chatbot | Login siswa, buka Chatbot | Akun siswa | Halaman chatbot tampil dengan topik belajar | Belum diuji |
| TC-J02 | Pilih topik | Siswa memilih topik chatbot | Klik topik HTML/CSS/DOM/Debug | Topik tersedia | Chatbot mengganti fokus topik | Belum diuji |
| TC-J03 | Prompt cepat | Siswa memakai prompt bawaan | Klik salah satu starter prompt | Prompt bawaan | Chatbot memberikan jawaban sesuai topik | Belum diuji |
| TC-J04 | Pertanyaan manual | Siswa mengetik pertanyaan sendiri | Ketik pertanyaan lalu kirim | Pertanyaan valid | Chatbot menampilkan balasan | Belum diuji |
| TC-J05 | Reset sesi | Siswa memulai sesi baru | Klik tombol sesi baru/reset | Riwayat aktif | Percakapan aktif menjadi baru | Belum diuji |
| TC-J06 | Konteks konten | Chatbot membaca konteks materi/tugas/quiz | Guru tambah konten, siswa buka chatbot | Konten baru | Ringkasan konteks chatbot ikut memperhitungkan konten terbaru | Belum diuji |

### K. Sinkronisasi Backend dan API Konten

| ID | Fitur | Skenario | Langkah Pengujian | Data Uji | Hasil yang Diharapkan | Status |
|---|---|---|---|---|---|---|
| TC-K01 | Health API | Mengecek backend aktif | Akses `/api/health` | GET request | API mengembalikan status `ok` | Belum diuji |
| TC-K02 | List materi API | Mengambil data materi | Akses `/api/content/materi` | GET request | API mengembalikan array items | Belum diuji |
| TC-K03 | Simpan materi API | Menyimpan materi via API | Kirim PUT `/api/content/materi/{id}` | Payload materi valid | API mengembalikan pesan konten berhasil disimpan | Belum diuji |
| TC-K04 | Simpan tugas API | Menyimpan tugas via API | Kirim PUT `/api/content/tugas/{id}` | Payload tugas valid | API mengembalikan item tugas tersimpan | Belum diuji |
| TC-K05 | Simpan quiz API | Menyimpan quiz via API | Kirim PUT `/api/content/quiz/{id}` | Payload quiz valid | API mengembalikan item quiz tersimpan | Belum diuji |
| TC-K06 | Hapus konten API | Menghapus konten via API | Kirim DELETE `/api/content/{type}/{id}` | ID konten valid | API mengembalikan pesan konten berhasil dihapus | Belum diuji |
| TC-K07 | Tipe konten salah | Mengakses tipe tidak valid | Akses `/api/content/salah` | Tipe salah | API mengembalikan pesan tipe konten tidak valid | Belum diuji |
| TC-K08 | Backend mati | Frontend digunakan saat backend mati | Matikan backend, buka halaman siswa/guru | Backend tidak aktif | Sistem tetap menampilkan data lokal dari `localStorage` | Belum diuji |

## Format Rekap Hasil Pengujian

| Total Test Case | Berhasil | Gagal | Belum Diuji |
|---:|---:|---:|---:|
| 79 | 0 | 0 | 79 |

## Kesimpulan Sementara

Berdasarkan rancangan black box testing di atas, sistem Ruang Belajar perlu diuji dari sisi fungsi utama pengguna, yaitu autentikasi, akses berdasarkan role, pengelolaan materi, tugas, quiz, tampilan siswa, kelas guru, chatbot, dan sinkronisasi API. Status awal seluruh test case ditandai `Belum diuji` agar dapat diisi setelah pengujian manual dilakukan.
