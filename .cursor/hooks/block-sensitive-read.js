const fs = require("fs");
const path = require("path");

const raw = fs.readFileSync(0, "utf8");
const input = JSON.parse(raw || "{}");
const filePath = String(input.file_path || "");
const name = path.basename(filePath).toLowerCase();

function deny() {
  process.stdout.write(JSON.stringify({
    permission: "deny",
    user_message: "Branje te datoteke je prepovedano, ker lahko vsebuje skrivnost.",
  }));
}

function allow() {
  process.stdout.write(JSON.stringify({ permission: "allow" }));
}

const envFile = name === ".env" || (name.startsWith(".env.") && !name.endsWith(".example"));
const keyFile = name.endsWith(".pem") || name.endsWith(".key") || name === "id_rsa" || name === "id_ed25519";
const credentials = name === "credentials.json";

if (envFile || keyFile || credentials) deny();
else allow();
