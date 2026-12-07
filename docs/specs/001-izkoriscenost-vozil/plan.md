# Načrt: izkoriščenost vozil

## Pristop

Izračun je v `vehicle_utilization(date_from, date_to)` v `backend/tours/services.py`. Uporabi obstoječi `tour_load`, da sta teža in palete enaki kot na strani ture.

Odstotek je `uporabljeno / zmogljivost * 100`, zaokrožen na eno decimalko. Oznaka `weight_low` oziroma `pallets_low` je true samo, če je odstotek strogo manjši od 50.

Povprečje vozila je povprečje dnevnih odstotkov v obdobju. Dan brez ture se v povprečje ne šteje. Vozilo brez upoštevane ture v obdobju v odgovoru ni.

## API

`GET /api/vehicle-utilization/?date_from=2020-06-01&date_to=2020-06-07`

Pravice: `IsDispatcher | IsAdmin`.

Če parametrov ni, je `date_from` danes minus 6 dni in `date_to` danes. Datuma se bereta z obstoječim `parse_date`.

Odgovor:

```json
{
  "date_from": "2020-06-01",
  "date_to": "2020-06-07",
  "vehicles": [
    {
      "id": 1,
      "registration_number": "MB UT-013",
      "days": [
        {
          "date": "2020-06-01",
          "tour_id": 10,
          "status": "CONFIRMED",
          "weight_percent": "50.0",
          "pallets_percent": "50.0",
          "weight_low": false,
          "pallets_low": false
        }
      ],
      "average_weight_percent": "50.0",
      "average_pallets_percent": "50.0"
    }
  ]
}
```

## Frontend

Stran `/utilization` za vlogi `DISPATCHER` in `ADMIN`. Obdobje izbere obstoječi `DateRangePicker`. Podatke bere `getVehicleUtilization` iz `client.js`. Odstotek pod 50 je izpisan rdeče z besedilom »pod 50 %«.

## Testi

`backend/tours/tests/test_utilization_api.py` pokrije kriterije iz `spec.md`. Novih knjižnic ni. Migracij ni, ker se shema baze ne spremeni.
