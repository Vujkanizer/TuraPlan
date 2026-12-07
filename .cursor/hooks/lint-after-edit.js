const { spawnSync } = require("child_process");
const fs = require("fs");
const path = require("path");

const raw = fs.readFileSync(0, "utf8");
const input = JSON.parse(raw || "{}");
const filePath = input.file_path || "";
const ext = path.extname(filePath).toLowerCase();
const root = path.resolve(__dirname, "..", "..");

function finish(message) {
  if (message) process.stdout.write(JSON.stringify({ additional_context: message }));
  process.exit(0);
}

if (!filePath || !fs.existsSync(filePath)) finish("");

const npx = process.platform === "win32" ? "npx.cmd" : "npx";
let result = null;

if (ext === ".js" || ext === ".jsx") {
  result = spawnSync(npx, ["oxlint", filePath], {
    cwd: path.join(root, "frontend"),
    encoding: "utf8",
    timeout: 20000,
  });
} else if (ext === ".py") {
  const ruff = process.platform === "win32" ? "ruff.exe" : "ruff";
  result = spawnSync(ruff, ["check", filePath], {
    cwd: path.join(root, "backend"),
    encoding: "utf8",
    timeout: 20000,
  });
  if (result.error && result.error.code === "ENOENT") {
    finish("Ruff ni nameščen, zato hook po urejanju Python datoteke ni pognal linterja.");
  }
} else {
  finish("");
}

if (!result || result.error) finish("");
if (result.status === 0) finish("");

const output = `${result.stdout || ""}${result.stderr || ""}`.trim();
finish(`Linter je na ${filePath} našel napake:\n${output}`);
