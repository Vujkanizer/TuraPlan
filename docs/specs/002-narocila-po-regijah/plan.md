# Načrt: naročila po regijah

## Pristop

Združevanje je funkcija `orders_by_region` v `backend/tours/services.py`. Uporabi obstoječi `unassigned_orders` in `not_delivered_reason`, da sta status in razlog enaka kot pri iskanju naročila.

`is_late` je true samo, če je rok odpreme strogo pred današnjim dnem. Seštevka sta vsota teže in palet naročil v regiji. Planirano ali dostavljeno naročilo v seznam ne pride, ker ga `unassigned_orders` že izpusti.

## API

`GET /api/orders/by-region/`

Pravica: `IsDispatcher`.

Odgovor:

```json
{
  "regions": [
    {
      "region": "Podravska",
      "order_count": 2,
      "total_weight_kg": "30.00",
      "total_pallets": "1.25",
      "orders": [
        {
          "id": 1,
          "number": "N-003",
          "customer": "Pekarna",
          "dispatch_deadline": "2026-12-01",
          "weight_kg": "20.00",
          "pallets": "0.25",
          "status": "NOT_DELIVERED",
          "is_late": true,
          "not_delivered_reason": "Stranka zaprta"
        }
      ]
    }
  ]
}
```

Regije so po abecedi, naročila v regiji po roku odpreme.

## Frontend

Stran `/orders/regions` samo za disponenta. Podatke bere `getOrdersByRegion` iz `client.js`. Zamujeno naročilo je v rdeči vrstici z besedo »zamuda«. Nedostavljeno izpiše razlog.

## Testi

`backend/tours/tests/test_regions_api.py`. Novih knjižnic in migracij ni.

## Dopolnilo skillu

Skill `api-endpoint` prej ni povedal, da tudi seštevke računa `services.py`. Dodana je ena poved, ker je US-09 zbirni pregled, ne kopija obstoječega seznama.
