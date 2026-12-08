---
name: pytest-api
description: "Piše pytest teste za TuraPlan API: datoteka test_*_api.py, en test na obnašanje, fixture dispatcher_client in driver_client, odgovori 401 in 403. Uporabi se pri novih testih, sprejemnih kriterijih ali datotekah test_*.py."
---

# Testi API-ja

Vzorec je `backend/tours/tests/test_utilization_api.py`. Fixture `dispatcher_client` in `driver_client` sta v `backend/tours/tests/conftest.py` in naložita `seed_data`.

## Pravila

- Datoteka: `backend/<app>/tests/test_<podrocje>_api.py`.
- Ime testa pove izid: `test_draft_tour_is_excluded`, `test_driver_cannot_open_utilization`.
- En test preveri eno pravilo.
- Neprijavljen klic vrne 401, prijavljena tuja vloga 403, napačen datum 400.
- `add_stop` zahteva osnutek. Naročilo dodaj, šele nato nastavi status ture.
- Za datum, ki ga `seed_data` ne zaseda, uporabi fiksni dan `date(2020, 6, 1)` in novo vozilo z lastno registrsko številko.
- Ne kliči Nominatim ali OSRM. Zamenjavo naredi `conftest.py`.
- Zaženi iz mape `backend`: `pytest tours/tests/test_<podrocje>_api.py`.

## Oblika

```python
def test_driver_cannot_open_utilization(driver_client):
    assert driver_client.get("/api/vehicle-utilization/").status_code == 403


def test_anonymous_user_cannot_open_utilization(seeded):
    assert APIClient().get("/api/vehicle-utilization/").status_code == 401
```

Administratorja, ki nima svojega fixturea, prijavi z `APIClient` in `force_authenticate` na `ana.novak@turaplan.si`.
