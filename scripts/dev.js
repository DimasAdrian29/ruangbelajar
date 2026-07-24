const fs = require("fs");
const http = require("http");
const path = require("path");
const { spawn } = require("child_process");

const projectRoot = path.resolve(__dirname, "..");
const envPath = path.join(projectRoot, ".env");
const children = [];

loadEnvFile(envPath);

const port = Number(process.env.PORT || 3000);
const appUrl = `http://localhost:${port}`;

function loadEnvFile(filePath) {
  if (!fs.existsSync(filePath)) return;

  const lines = fs.readFileSync(filePath, "utf8").split(/\r?\n/);

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;

    const separatorIndex = trimmed.indexOf("=");
    if (separatorIndex === -1) continue;

    const key = trimmed.slice(0, separatorIndex).trim();
    let value = trimmed.slice(separatorIndex + 1).trim();

    if (!key || process.env[key] !== undefined) continue;

    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }

    process.env[key] = value;
  }
}

function ensureDependencies() {
  const requiredPackages = ["express", "mysql2", "dotenv", "bcryptjs", "cors"];
  const missingPackages = requiredPackages.filter((packageName) => {
    try {
      require.resolve(packageName, { paths: [projectRoot] });
      return false;
    } catch {
      return true;
    }
  });

  if (missingPackages.length === 0) return true;

  console.error("Dependency belum lengkap.");
  console.error(`Paket yang belum ada: ${missingPackages.join(", ")}`);
  console.error("Jalankan dulu: npm install");
  return false;
}

function startProcess(label, command, args) {
  const child = spawn(command, args, {
    cwd: projectRoot,
    env: process.env,
    stdio: "inherit",
    windowsHide: true
  });

  children.push(child);

  child.on("error", (error) => {
    console.error(`[${label}] gagal dijalankan: ${error.message}`);
  });

  child.on("exit", (code) => {
    const index = children.indexOf(child);
    if (index !== -1) children.splice(index, 1);

    if (code !== 0 && code !== null) {
      console.error(`[${label}] berhenti dengan kode ${code}.`);
    }
  });

  return child;
}

function runOnce(label, args) {
  return new Promise((resolve) => {
    const child = spawn(process.execPath, args, {
      cwd: projectRoot,
      env: process.env,
      stdio: "inherit",
      windowsHide: true
    });

    child.on("error", (error) => {
      console.error(`[${label}] gagal dijalankan: ${error.message}`);
      resolve(false);
    });

    child.on("exit", (code) => {
      resolve(code === 0);
    });
  });
}

function requestHealth(timeoutMs = 1000) {
  return new Promise((resolve) => {
    const request = http.get(`${appUrl}/api/health`, (response) => {
      let body = "";

      response.setEncoding("utf8");
      response.on("data", (chunk) => {
        body += chunk;
      });
      response.on("end", () => {
        resolve({
          ok: response.statusCode >= 200 && response.statusCode < 300,
          body
        });
      });
    });

    request.setTimeout(timeoutMs, () => {
      request.destroy(new Error("timeout"));
    });

    request.on("error", (error) => {
      resolve({
        ok: false,
        code: error.code || error.message
      });
    });
  });
}

async function waitForBackend(timeoutMs = 12000) {
  const startedAt = Date.now();

  while (Date.now() - startedAt < timeoutMs) {
    const health = await requestHealth(1000);
    if (health.ok && health.body.includes("Backend CodeBuddy berjalan")) {
      return true;
    }

    await new Promise((resolve) => setTimeout(resolve, 500));
  }

  return false;
}

function stopAll() {
  while (children.length > 0) {
    const child = children.pop();
    if (child && !child.killed) {
      child.kill();
    }
  }
}

process.on("SIGINT", () => {
  stopAll();
  process.exit(0);
});

process.on("SIGTERM", () => {
  stopAll();
  process.exit(0);
});

async function main() {
  console.log("Menjalankan CodeBuddy...");

  if (!ensureDependencies()) {
    process.exitCode = 1;
    return;
  }

  const existingHealth = await requestHealth(800);
  if (existingHealth.ok && existingHealth.body.includes("Backend CodeBuddy berjalan")) {
    console.log(`CodeBuddy sudah berjalan di ${appUrl}`);
    console.log("Buka URL itu di browser. Jika ingin restart, hentikan proses lama dulu dengan Ctrl+C.");
    return;
  }

  if (existingHealth.ok) {
    console.error(`Port ${port} sedang dipakai aplikasi lain.`);
    console.error(`Tutup aplikasi yang memakai port ${port}, atau ubah PORT di file .env.`);
    process.exitCode = 1;
    return;
  }

  console.log("Menyiapkan database dan tabel...");
  const databaseReady = await runOnce("database", ["backend/scripts/init-db.js"]);
  if (!databaseReady) {
    console.warn("Database belum siap. Server tetap dijalankan agar halaman bisa dibuka.");
    console.warn("Jika fitur login/register gagal, nyalakan MySQL/XAMPP lalu jalankan lagi npm run dev.");
  }

  console.log(`Aplikasi: ${appUrl}`);
  console.log("Biarkan terminal ini tetap terbuka selama aplikasi dipakai.");

  startProcess("backend", process.execPath, ["backend/server.js"]);

  const backendReady = await waitForBackend();
  if (backendReady) {
    console.log(`Siap dipakai: ${appUrl}`);
  } else {
    console.warn("Server belum merespons. Cek pesan error di atas, lalu jalankan ulang npm run dev.");
  }
}

main().catch((error) => {
  console.error("Gagal menjalankan CodeBuddy:", error?.message || error);
  stopAll();
  process.exitCode = 1;
});
