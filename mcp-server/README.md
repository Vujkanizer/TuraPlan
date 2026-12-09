# TuraPlan MCP

Strežnik, prek katerega kodirni agent bere in spreminja TuraPlan. Sam ne hrani podatkov: prijavi se na obstoječi Django API in kliče njegove poti.

## Zagon lokalno

V mapi `mcp-server`:

```bash
npm install
```

Spremenljivke nastavi v lupini, ne v datoteki, ki gre v git:

```bash
$env:TURAPLAN_API_URL = "https://turaplan.onrender.com/api"
$env:TURAPLAN_AGENT_EMAIL = "agent@turaplan.si"
$env:TURAPLAN_AGENT_PASSWORD = "geslo-iz-renderja"
$env:MCP_AUTH_TOKEN = "dolg-nakljucen-zeton"
npm start
```

Strežnik posluša na `PORT` (privzeto 3000). Zdravje: http://localhost:3000/health. MCP: http://localhost:3000/mcp.

## Zagon na Renderju

Nov Web Service iz istega repozitorija kot backend.

- Root Directory: `mcp-server`
- Build Command: `npm install`
- Start Command: `npm start`
- Ime storitve: `turaplan-mcp`, da je naslov `https://turaplan-mcp.onrender.com`

Okolje na tem servisu:

| Spremenljivka | Pomen |
|---|---|
| `TURAPLAN_API_URL` | `https://turaplan.onrender.com/api` |
| `TURAPLAN_AGENT_EMAIL` | e-pošta disponenta, ki ga uporablja samo agent |
| `TURAPLAN_AGENT_PASSWORD` | geslo tega uporabnika |
| `MCP_AUTH_TOKEN` | žeton, s katerim se Cursor sploh sme pogovarjati s tem strežnikom |

Na **backend** servisu nastavi ista `DJANGO_AGENT_EMAIL` in `DJANGO_AGENT_PASSWORD`. Ob zagonu ju `ensure_agent_user` ustvari, če uporabnika še ni. Gesel ni v repozitoriju.

V `.cursor/mcp.json` je naslov `https://turaplan-mcp.onrender.com/mcp`. Žeton prebere iz `MCP_AUTH_TOKEN` na računalniku, kjer teče Cursor.

## Orodja

| Orodje | Beri ali piši | Argumenti | Kaj naredi |
|---|---|---|---|
| `list_regions` | bere | nobenih | `GET /api/orders/by-region/` |
| `search_orders` | bere | `query`, niz od 1 do 100 znakov | `GET /api/orders/search/?q=` |
| `add_order_to_tour` | piše | `tour_id` in `order_id`, pozitivni celi števili | `POST /api/tours/{id}/stops/` |

Napačen argument zavrne shema, preden klic doseže backend. Prazen `query` ali `tour_id` manjši od 1 je neveljaven.

## Vir

`turaplan://model` je besedilo o stranki, naročilu, vozilu, turi in postanku. Agent ga prebere, preden kliče orodja.

## Primer z agentom

Agent, povezan na ta strežnik, je naredil dve orodji zaporedoma:

1. `search_orders` z `query` `N-003` je prebral naročilo Okrepčevalnica Bograč, status `NOT_DELIVERED`, razlog »Stranka zaprta«.
2. `add_order_to_tour` z `tour_id` 999999 in `order_id` 999999 je zadel pisno pot. Tura ne obstaja, zato se ni nič spremenilo in orodje je vrnilo napako.

Prazen `query` shema zavrne, še preden pride do API-ja. `list_regions` kliče novo pot `/api/orders/by-region/` in začne vračati podatke, ko je na Renderju tudi nova različica backenda. Vir `turaplan://model` vrne besedilo o modelu.
