const path = require("path");
const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const authRoutes = require("./routes/authRoutes");
const contentRoutes = require("./routes/contentRoutes");
const progressRoutes = require("./routes/progressRoutes");
const { checkDatabaseConnection } = require("./config/database");

dotenv.config({ quiet: true });

const app = express();
const ROOT_DIR = path.resolve(__dirname, "..");
const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === "production";
const configuredAllowedOrigins = String(process.env.CORS_ORIGIN || "")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);
const allowedOrigins = new Set(configuredAllowedOrigins);
const localOriginPattern = /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i;

function getRequestOrigin(req) {
  const protocol = String(req.get("x-forwarded-proto") || req.protocol || "http")
    .split(",")[0]
    .trim();
  const host = String(req.get("x-forwarded-host") || req.get("host") || "")
    .split(",")[0]
    .trim();

  return host ? `${protocol}://${host}` : "";
}

function isSameRequestOrigin(req, origin) {
  try {
    return new URL(origin).origin === getRequestOrigin(req);
  } catch {
    return false;
  }
}

app.disable("x-powered-by");

if (isProduction || process.env.TRUST_PROXY) {
  app.set("trust proxy", 1);
}

app.use((req, res, next) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  next();
});

app.use((req, res, next) => {
  const corsMiddleware = cors({
    origin(origin, callback) {
      if (
        !origin ||
        origin === "null" ||
        localOriginPattern.test(origin) ||
        isSameRequestOrigin(req, origin) ||
        allowedOrigins.has(origin)
      ) {
        return callback(null, true);
      }

      const error = new Error(`Origin ${origin} tidak diizinkan oleh server.`);
      error.status = 403;
      return callback(error);
    }
  });

  return corsMiddleware(req, res, next);
});

app.use(express.json({ limit: "8mb" }));
app.use(express.urlencoded({ extended: false, limit: "8mb" }));

app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    message: "Backend CodeBuddy berjalan."
  });
});

app.use("/api/auth", authRoutes);
app.use("/api/content", contentRoutes);
app.use("/api/progress", progressRoutes);

app.use("/css", express.static(path.join(ROOT_DIR, "css")));
app.use("/controller", express.static(path.join(ROOT_DIR, "controller")));
app.use("/pages", express.static(path.join(ROOT_DIR, "pages")));
app.use("/components", express.static(path.join(ROOT_DIR, "components")));

app.get("/", (req, res) => {
  res.redirect("/pages/login.html");
});

app.use((req, res, next) => {
  if (req.path.startsWith("/api/")) {
    return res.status(404).json({
      message: "Endpoint tidak ditemukan."
    });
  }

  return next();
});

app.use((error, req, res, next) => {
  const statusCode = error.status || 500;
  const message = statusCode >= 500
    ? "Terjadi kesalahan pada server."
    : error.message;

  console.error("[SERVER ERROR]", error);

  if (req.path.startsWith("/api/")) {
    return res.status(statusCode).json({ message });
  }

  return res.status(statusCode).send(message);
});

const server = app.listen(PORT, async () => {
  console.log(`CodeBuddy backend berjalan di http://localhost:${PORT}`);

  try {
    await checkDatabaseConnection();
    console.log("Koneksi MySQL berhasil.");
  } catch (error) {
    console.error("Koneksi MySQL gagal:", error?.message || error?.code || "Unknown error");
  }
});

server.on("error", (error) => {
  if (error?.code === "EADDRINUSE") {
    console.error(`Port ${PORT} sedang dipakai aplikasi lain.`);
    console.error(`Tutup proses lama, atau ubah PORT di file .env lalu jalankan ulang.`);
  } else {
    console.error("Server gagal dijalankan:", error?.message || error);
  }

  process.exit(1);
});
