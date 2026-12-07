---
name: api-endpoint
description: Doda novo Django REST končno točko v TuraPlan po obstoječem vzorcu (storitev, pogled, url, klic na frontendu). Uporabi pri novem API-ju, novi poti, endpointu ali ko uporabnik omeni DRF, views.py ali urls.py.
---

# Nova API končna točka

1. Preberi sprejemne kriterije v `docs/05-uporabniske-zgodbe.md` ali v `docs/specs/`.
2. Poslovno pravilo zapiši kot funkcijo v `backend/tours/services.py`. Pogled naj samo preveri vnos in pokliče to funkcijo.
3. V `backend/tours/views.py` dodaj pogled. Pravice so `IsDispatcher`, `IsDriver` ali `IsAdmin` iz `users/permissions.py`.
4. Pot dodaj v `backend/tours/urls.py`. Parametri datuma se imenujejo `date_from` in `date_to`, kot pri `GET /api/tours/`.
5. V `frontend/src/api/client.js` dodaj eno funkcijo, ki kliče `apiRequest`. Stran naj ne kliče `fetch` neposredno.
6. Napiši teste po skillu `pytest-api`.
7. V `frontend` zaženi `npm run lint`. V `backend` zaženi `ruff check .` in `pytest` za novo testno datoteko.
