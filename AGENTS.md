# TuraPlan – navodila za agenta

Cursor bere to datoteko. Dodatna pravila so v `.cursor/rules/`. Skilli so v `.agents/skills/`.

## Ukazi

Vsak blok zaženi v svoji lupini, iz navedene mape. Ne veriži ukazov z `&&`. Python je 3.12. `dev` in `runserver` pusti teči, lint in teste zaženi posebej.

Frontend, mapa `frontend`:

```bash
npm install
npm run dev
npm run lint
npm test
```

Pokritost frontenda: `npm run test:coverage`.

Backend, mapa `backend`:

```bash
python -m venv .venv
```

Aktivacija: Windows `.venv\Scripts\activate`, macOS/Linux `source .venv/bin/activate`. Nato:

```bash
pip install -r requirements.txt
python manage.py migrate
python manage.py seed_data
python manage.py runserver
ruff check .
pytest
```

Pokritost backenda: `pytest --cov=users --cov=tours --cov-report=term-missing --cov-report=xml:coverage.xml`.

Docker, iz korena, če teče Docker Desktop:

```bash
docker compose up --build
docker compose exec backend python manage.py seed_data
```

Frontend: http://localhost:5173. API: http://localhost:8000/api/health/.

## Struktura

- `frontend/` je React in Vite. Strani so v `src/pages/`, komponente v `src/components/`, klici API samo v `src/api/client.js`, vloge v `src/auth/roles.js`.
- `backend/` je Django. `users` je prijava in vloge, `tours` so dostave. Pravila so v `tours/services.py`, pogledi v `tours/views.py`, poti v `tours/urls.py`, testi v `tours/tests/`.
- `docs/05-uporabniske-zgodbe.md` so uporabniške zgodbe. `docs/adr/` so arhitekturne odločitve. `docs/specs/` so specifikacije novih funkcij.
- `.github/workflows/ci-cd.yml` je cevovod. `.cursor/` so pravila, hooki in MCP. `mcp-server/` je lasten MCP strežnik, ki kliče API. Gesla bere iz okolja.

## Kdaj prebrati dokumentacijo

- Pred spremembo obnašanja preberi zgodbo v `docs/05-uporabniske-zgodbe.md` in obseg v `docs/02-funkcionalnosti-in-obseg.md`.
- Pred novo funkcijo preberi `docs/specs/<številka>/spec.md`, nato `plan.md` in `tasks.md`.
- Pred odločitvijo o ogrodju, bazi, prijavi ali zunanji storitvi preberi `docs/adr/`. Nov ADR piši po `docs/adr/adr-template.md`.
- Pred novo stranjo preberi `docs/06-wireframes.md`.
- Pred novo API točko preberi `.agents/skills/api-endpoint/SKILL.md`. Pred novimi testi preberi `.agents/skills/pytest-api/SKILL.md`.

## Konvencije

- Besedila v vmesniku so slovenska. Komentar je slovenski in samo tam, kjer namen ni očiten.
- Python: funkcije in moduli so `snake_case`, razredi `PascalCase`, pogled se konča z `View`.
- Testi: datoteka `test_<podrocje>_api.py`, funkcija `test_<kaj_se_zgodi>`.
- React: stran je `ImePage.jsx` v `src/pages/`, komponenta je `PascalCase` v `src/components/`.
- Pot API je z malimi črkami in vezaji, npr. `vehicle-utilization`.
- Knjižnic ne dodajaj brez potrditve uporabnika.

## Pred oddajo

Po spremembi kode zaženi lint in teste za del, ki si ga spremenil. Ne zaključi, če lint ali testi padejo. Na pull requestu morajo biti zeleni jobi `lint`, `build` in `test`.

## Brez izrecne potrditve ne spreminjaj

- `backend/**/migrations/**`
- `.github/workflows/**`
- `.env`, skrivnosti, zasebne ključe in `DJANGO_SECRET_KEY`
- `backend/tours/management/commands/seed_data.py` (ukaz zbriše ture, naročila, stranke in vozila)
- `package-lock.json` in `requirements.txt`, razen ko uporabnik odobri novo knjižnico

## Varnost

- Hook `beforeReadFile` zavrne `.env`, `*.pem`, `*.key`, `id_rsa`, `id_ed25519` in `credentials.json`. `.env.example` je dovoljen.
- Hook `beforeShellExecution` zavrne `rm -rf`, `git push --force`, `git push -f` in `Remove-Item -Recurse`.
- Hook `afterFileEdit` na `.js` in `.jsx` zažene oxlint, na `.py` pa Ruff, če je nameščen.
- Playwright MCP je v `.cursor/mcp.json`, brez žetonov. Strežnik `turaplan` v isti datoteki kliče `https://turaplan-mcp.onrender.com/mcp`. Žeton je okoljska spremenljivka `MCP_AUTH_TOKEN`.
