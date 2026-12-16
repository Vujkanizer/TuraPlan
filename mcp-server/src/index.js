import { createMcpExpressApp } from "@modelcontextprotocol/express";
import { toNodeHandler } from "@modelcontextprotocol/node";
import { createMcpHandler, McpServer } from "@modelcontextprotocol/server";
import * as z from "zod/v4";

const MODEL = `TuraPlan hrani dostave v SQLite bazi, ki jo bere Django API.

- Customer: stranka z regijo, naslovom in koordinatami.
- Order: naročilo stranke. Status je NEW, PLANNED, DELIVERED ali NOT_DELIVERED. Ima težo v kg in palete.
- Vehicle: vozilo z nosilnostjo in številom paletnih mest.
- Tour: ena vožnja enega vozila in enega voznika na datum. Status je DRAFT, CONFIRMED, IN_DELIVERY ali COMPLETED.
- Stop: naročilo v turi, z zaporedjem in razlogom nedostave.

Nerazporejeno naročilo ima status NEW ali NOT_DELIVERED. Zamuda pomeni, da je rok odpreme pred današnjim dnem.`;

function apiBase() {
  return (process.env.TURAPLAN_API_URL || "https://turaplan.onrender.com/api").replace(/\/$/, "");
}

let accessToken = null;

async function login(force = false) {
  if (accessToken && !force) return accessToken;
  const email = process.env.TURAPLAN_AGENT_EMAIL || "";
  const password = process.env.TURAPLAN_AGENT_PASSWORD || "";
  if (!email || !password) {
    throw new Error("Manjkata TURAPLAN_AGENT_EMAIL in TURAPLAN_AGENT_PASSWORD.");
  }
  const response = await fetch(`${apiBase()}/auth/login/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  const data = await response.json().catch(() => null);
  if (!response.ok) {
    throw new Error(data?.detail || "Prijava agenta na backend ni uspela.");
  }
  accessToken = data.access;
  return accessToken;
}

async function api(path, { method = "GET", body } = {}, retry = true) {
  const token = await login();
  const response = await fetch(`${apiBase()}${path}`, {
    method,
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (response.status === 401 && retry) {
    accessToken = null;
    await login(true);
    return api(path, { method, body }, false);
  }
  const data = await response.json().catch(() => null);
  if (!response.ok) {
    const detail = data?.detail || (data ? JSON.stringify(data) : `Napaka ${response.status}`);
    throw new Error(detail);
  }
  return data;
}

function ok(value) {
  const text = typeof value === "string" ? value : JSON.stringify(value, null, 2);
  return { content: [{ type: "text", text }] };
}

function fail(error) {
  return { isError: true, content: [{ type: "text", text: error.message }] };
}

function buildServer() {
  const server = new McpServer({ name: "turaplan", version: "1.0.0" });

  server.registerTool(
    "list_regions",
    {
      description: "Prebere nerazporejena naročila, združena po regijah, s seštevkom teže in palet. Ni argumentov.",
      inputSchema: z.object({}).strict(),
    },
    async () => {
      try {
        return ok(await api("/orders/by-region/"));
      } catch (error) {
        return fail(error);
      }
    },
  );

  server.registerTool(
    "search_orders",
    {
      description: "Poišče naročilo po celotni številki ali po delu naziva stranke. Samo bere.",
      inputSchema: z.object({
        query: z.string().trim().min(1).max(100).describe("Številka naročila ali vsaj 3 znaki naziva stranke"),
      }).strict(),
    },
    async ({ query }) => {
      try {
        return ok(await api(`/orders/search/?q=${encodeURIComponent(query)}`));
      } catch (error) {
        return fail(error);
      }
    },
  );

  server.registerTool(
    "add_order_to_tour",
    {
      description: "Doda nerazporejeno naročilo v osnutek ture. To spremeni podatke.",
      inputSchema: z.object({
        tour_id: z.number().int().positive().describe("Številka ture"),
        order_id: z.number().int().positive().describe("Številka naročila"),
      }).strict(),
    },
    async ({ tour_id, order_id }) => {
      try {
        return ok(await api(`/tours/${tour_id}/stops/`, { method: "POST", body: { order: order_id } }));
      } catch (error) {
        return fail(error);
      }
    },
  );

  server.registerResource(
    "data-model",
    "turaplan://model",
    {
      title: "Podatkovni model TuraPlan",
      description: "Kratka razlaga stranke, naročila, vozila, ture in postanka.",
      mimeType: "text/plain",
    },
    async (uri) => ({
      contents: [{ uri: uri.href, mimeType: "text/plain", text: MODEL }],
    }),
  );

  return server;
}

function requireToken(req, res, next) {
  const expected = process.env.MCP_AUTH_TOKEN || "";
  if (!expected) {
    res.status(503).json({ error: "MCP_AUTH_TOKEN ni nastavljen." });
    return;
  }
  if (req.get("authorization") !== `Bearer ${expected}`) {
    res.status(401).json({ error: "Napačen žeton." });
    return;
  }
  next();
}

const hosts = new Set(["localhost", "127.0.0.1"]);
if (process.env.RENDER_EXTERNAL_HOSTNAME) hosts.add(process.env.RENDER_EXTERNAL_HOSTNAME);

const app = createMcpExpressApp({ host: "0.0.0.0", allowedHosts: [...hosts] });
const nodeHandler = toNodeHandler(createMcpHandler(buildServer));

app.get("/", (_req, res) => {
  res.json({ ok: true });
});
app.get("/health", (_req, res) => {
  res.json({ ok: true });
});
app.all("/mcp", requireToken, (req, res) => {
  void nodeHandler(req, res, req.body);
});

// Render port ne vidi, če se proces veže samo na 0.0.0.0. Brez naslova Node odpre ::.
const port = Number(process.env.PORT || 3000);
const server = app.listen(port, () => {
  const address = server.address();
  console.log(`TuraPlan MCP posluša na ${address.address}:${address.port}`);
});
