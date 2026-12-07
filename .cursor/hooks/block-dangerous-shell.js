const fs = require("fs");

const raw = fs.readFileSync(0, "utf8");
const input = JSON.parse(raw || "{}");
const command = String(input.command || "");
const compact = command.replace(/\s+/g, " ").trim();

function deny(reason) {
  process.stdout.write(JSON.stringify({
    permission: "deny",
    user_message: reason,
    agent_message: reason,
  }));
}

function allow() {
  process.stdout.write(JSON.stringify({ permission: "allow" }));
}

const rmFlags = compact.match(/(?:^|\s)-[a-zA-Z]+/g) || [];
const rmLetters = rmFlags.join("");
const recursiveRemove = /\brm\b/.test(compact) && rmLetters.includes("r") && rmLetters.includes("f");
const forcePush = /\bgit\s+push\b/.test(compact) && /(?:^|\s)(?:--force\b|-f\b)/.test(compact);
const powershellWipe = /\bRemove-Item\b/i.test(compact) && /-Recurse\b/i.test(compact);

if (recursiveRemove) {
  deny("Ukaz rm -rf je prepovedan. Datoteke briši posamično in samo, če uporabnik to potrdi.");
} else if (forcePush) {
  deny("git push --force je prepovedan.");
} else if (powershellWipe) {
  deny("Remove-Item -Recurse je prepovedan. Datoteke briši posamično in samo, če uporabnik to potrdi.");
} else {
  allow();
}
