# TuraPlan – navodila za agenta

Cursor bere to datoteko. Pravila po vrsti datotek so v `.cursor/rules/`.

## Ukazi

Ukaze poženi iz korena repozitorija. Python je 3.12, Node je tisti iz `frontend/`.

Namestitev in zagon frontenda:

```bash
cd frontend
npm install
npm run dev
```

Namestitev in zagon backenda:

```bash
cd backend
python -m venv .venv
```

Aktivacija: Windows `.venv\Scripts\activate`, macOS/Linux `source .venv/bin/activate`. Nato:

```bash
pip install -r requirements.txt
python manage.py migrate
python manage.py seed_data
python manage.py runserver
```

Z Dockerjem, če teče Docker Desktop: `docker compose up --build`, nato `docker compose exec backend python manage.py seed_data`.

Lint:

```bash
cd frontend && npm run lint
cd backend && ruff check .
```

Testi:

```bash
cd frontend && npm test
cd backend && pytest
```

Pokritost, kot v cevovodu: v `frontend` `npm run test:coverage`, v `backend` `pytest --cov=users --cov=tours --cov-report=term-missing --cov-report=xml:coverage.xml`.

Frontend: http://localhost:5173. API: http://localhost:8000/api/health/.

## Struktura

- `frontend/` je React (Vite). Strani so v `src/pages/`, klici API samo v `src/api/client.js`, vloge v `src/auth/roles.js`.
- `backend/` je Django. Aplikacija `users` je prijava in vloge, `tours` so poslovna pravila. Pravila so v `tours/services.py`, pogledi v `tours/views.py`, testi v `tours/tests/`.
- `docs/` je dokumentacija. `docs/adr/` so arhitekturne odločitve. `docs/specs/` so specifikacije novih funkcij.
- `.github/workflows/ci-cd.yml` je cevovod. `.cursor/` so pravila, skilli, hooki in MCP.

## Kdaj prebrati dokumentacijo

- Pred spremembo obnašanja preberi zgodbo v `docs/05-uporabniske-zgodbe.md` in obseg v `docs/02-funkcionalnosti-in-obseg.md`.
- Pred novo funkcionalnostjo preberi `docs/specs/<številka>/spec.md`, nato `plan.md` in `tasks.md`.
- Pred odločitvijo o ogrodju, bazi, prijavi ali zunanji storitvi preberi `docs/adr/`. Nov ADR piši po `docs/adr/adr-template.md`: slovenščina, kontekst, možnosti, odločitev, posledice.
- Pred novo stranjo preberi `docs/06-wireframes.md`.

## Konvencije

- Besedila v vmesniku so slovenska. Imena testov so angleška, kot v obstoječih datotekah (`test_driver_cannot_...`).
- Poslovno pravilo gre v `services.py`. Pogled ostane tanek in kliče storitev.
- Nova API pot gre v `backend/tours/urls.py`, funkcija zanjo pa v `frontend/src/api/client.js`.
- Knjižnic ne dodajaj brez potrditve uporabnika.
- Komentar samo tam, kjer koda sama ne pove namena.

## Pred oddajo

Po spremembi kode zaženi lint in teste za del, ki si ga spremenil. Ne zaključi, če lint ali testi padejo. Na pull requestu morajo ostati zeleni jobi `lint`, `build` in `test`.

## Brez izrecne potrditve ne spreminjaj

- `backend/**/migrations/**`
- `.github/workflows/**`
- `.env`, skrivnosti, zasebne ključe in `DJANGO_SECRET_KEY`
- `backend/tours/management/commands/seed_data.py` (ukaz zbriše ture, naročila, stranke in vozila)
- `package-lock.json` in `requirements.txt`, razen ko uporabnik odobri novo knjižnico

## Varnost in orodja Cursorja

- Hook `beforeReadFile` zavrne branje `.env` (ne pa `.env.example`), datotek `*.pem`, `*.key`, `id_rsa`, `id_ed25519` in `credentials.json`.
- Hook `beforeShellExecution` zavrne `rm -rf`, `rm -fr`, `git push --force`, `git push -f`, `git push --force-with-lease` in PowerShell `Remove-Item -Recurse`.
- Hook `afterFileEdit` na spremenjeni `.js`/`.jsx` datoteki zažene oxlint, na `.py` datoteki pa Ruff, če je Ruff nameščen.
- MCP strežnik Playwright je v `.cursor/mcp.json`. Žetonov v datoteki ni.
- Skilli so v `.cursor/skills/api-endpoint/` in `.cursor/skills/pytest-api/`.
