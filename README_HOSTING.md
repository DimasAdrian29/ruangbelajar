# Panduan Hosting CodeBuddy

## 1. Pilih Bentuk Hosting

Cara paling aman untuk project ini adalah menjalankan frontend dan backend dari server Express yang sama.

- Start command: `npm start`
- Build command: tidak perlu
- Root/entry file: `backend/server.js`
- Halaman login: `/pages/login.html`
- Health check: `/api/health`

Jika frontend dan backend dipisah domain, isi alamat API di `controller/api-config.js` pada `MANUAL_API_BASE_URL`, misalnya:

```js
const MANUAL_API_BASE_URL = "https://api-domain-kamu.com";
```

Lalu isi `CORS_ORIGIN` di backend dengan domain frontend.

## 2. Environment Variables

Gunakan `.env.example` sebagai contoh. Jangan upload `.env` yang berisi password asli.

Wajib di hosting:

```env
NODE_ENV=production
PORT=3000
AUTH_SECRET=isi-secret-panjang-acak
DB_HOST=...
DB_PORT=3306
DB_NAME=...
DB_USER=...
DB_PASSWORD=...
```

Jika database sudah dibuat oleh provider dan user database tidak boleh menjalankan `CREATE DATABASE`, gunakan:

```env
DB_CREATE_DATABASE=false
```

Jika provider MySQL mewajibkan SSL:

```env
DB_SSL=true
DB_SSL_REJECT_UNAUTHORIZED=false
```

## 3. Setup Database

Jalankan sekali:

```bash
npm run setup:db
```

Perintah ini membuat tabel:

- `users`
- `content_items`
- `student_progress`

## 4. Cek Sebelum Upload

Jalankan:

```bash
npm install
npm run check
npm run setup:db
npm start
```

Buka:

```text
http://localhost:3000/api/health
http://localhost:3000/pages/login.html
```

## 5. Catatan Penting

- Untuk local development gunakan `npm run dev`.
- Untuk hosting gunakan `npm start`.
- Jika muncul error CORS, pastikan `CORS_ORIGIN` berisi domain frontend.
- Jika login/register gagal di hosting, cek env database dan jalankan `npm run setup:db`.
- Jika frontend dan backend satu domain, `controller/api-config.js` tidak perlu diubah.
