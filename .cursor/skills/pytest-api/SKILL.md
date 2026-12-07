---
name: pytest-api
description: Piše pytest teste za TuraPlan API po obstoječih konvencijah (fixture dispatcher_client, en test na obnašanje, 401 in 403). Uporabi pri novih testih, pytest datotekah, sprejemnih kriterijih ali ko uporabnik omeni test_*.py.
---

# Testi API-ja

Datoteka: `backend/tours/tests/test_<funkcija>_api.py`.

- Ime testa opisuje obnašanje: `test_draft_tour_is_excluded`, `test_driver_cannot_open_utilization`.
- Prijavljenega disponenta da fixture `dispatcher_client`, voznika `driver_client`. Oba naložita `seed_data`.
- En test preveri eno pravilo. Podatke za ta test sestavi v fixtureu ali pomožni funkciji v isti datoteki.
- Turo, ki potrebuje naročila, najprej ustvari kot osnutek, naročilo dodaj z `add_stop`, šele nato nastavi status. `add_stop` osnutek zahteva.
- Za datum zunaj testnih tur iz `seed_data` uporabi fiksni dan, npr. `date(2020, 6, 1)`, in novo vozilo z lastno registrsko številko.
- Neprijavljen klic mora vrniti 401, tuja vloga 403, napačen datum 400.
- Ne kliči Nominatim ali OSRM. Zamenjavo že naredi `conftest.py`.
- Zaženi `pytest tours/tests/test_<funkcija>_api.py` iz mape `backend`.
