const fs = require("fs");
const path = require("path");
const { spawnSync } = require("child_process");

const projectRoot = path.resolve(__dirname, "..");
const includedDirs = ["backend", "controller", "scripts"];
const ignoredDirs = new Set(["node_modules", ".git"]);

function collectJavaScriptFiles(dir) {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  const files = [];

  for (const entry of entries) {
    if (ignoredDirs.has(entry.name)) continue;

    const entryPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...collectJavaScriptFiles(entryPath));
    } else if (entry.isFile() && entry.name.endsWith(".js")) {
      files.push(entryPath);
    }
  }

  return files;
}

const files = includedDirs
  .map((dir) => path.join(projectRoot, dir))
  .filter((dir) => fs.existsSync(dir))
  .flatMap(collectJavaScriptFiles);

let hasError = false;

for (const file of files) {
  const result = spawnSync(process.execPath, ["--check", file], {
    cwd: projectRoot,
    encoding: "utf8"
  });

  if (result.status !== 0) {
    hasError = true;
    console.error(`Syntax error: ${path.relative(projectRoot, file)}`);
    if (result.stderr) console.error(result.stderr.trim());
    if (result.stdout) console.error(result.stdout.trim());
  }
}

if (hasError) {
  process.exitCode = 1;
} else {
  console.log(`Syntax OK (${files.length} file JS dicek).`);
}
