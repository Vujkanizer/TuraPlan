---
name: api-endpoint
description: "Doda novo Django REST končno točko v TuraPlan: funkcija v services.py, tanek pogled, pot v urls.py in klic v client.js. Uporabi se pri novem API-ju, novi poti, endpointu, DRF pogledu ali spremembi views.py in urls.py."
---

# Nova API končna točka

Vzorec, ki mu sledi: `VehicleUtilizationView`, pot `vehicle-utilization/` in `getVehicleUtilization` v `client.js`.

## Vrstni red

1. Preberi sprejemne kriterije v `docs/05-uporabniske-zgodbe.md` ali v `docs/specs/`.
2. Poslovno pravilo zapiši kot funkcijo v `backend/tours/services.py`. Pogled pravil ne računa sam. Tudi seštevke in skupine vrne ta funkcija, ne pogled.
3. V `backend/tours/views.py` dodaj pogled. Pravice so iz `users/permissions.py`: `IsDispatcher`, `IsDriver` ali `IsAdmin`. Več vlog združi z `|`.
4. Pot dodaj v `backend/tours/urls.py`. Ime poti je z vezaji. Datumska parametra sta `date_from` in `date_to`. Napačen datum gre skozi `parse_date` in vrne 400.
5. V `frontend/src/api/client.js` dodaj eno funkcijo, ki kliče `apiRequest`. Stran ne kliče `fetch` neposredno.
6. Teste napiši po skillu `pytest-api`.
7. V mapi `frontend` zaženi `npm run lint`. V mapi `backend` zaženi `ruff check .` in `pytest` za novo datoteko.

## Oblika pogleda

```python
class VehicleUtilizationView(APIView):
    permission_classes = [IsDispatcher | IsAdmin]

    def get(self, request):
        return Response(vehicle_utilization(date_from, date_to))
```

## Oblika klica

```javascript
export function getVehicleUtilization(dateFrom, dateTo) {
  const params = new URLSearchParams();
  if (dateFrom) params.set("date_from", dateFrom);
  if (dateTo) params.set("date_to", dateTo);
  const query = params.toString();
  return apiRequest(`/vehicle-utilization/${query ? `?${query}` : ""}`);
}
```

Novih knjižnic ni. Migracij ni, če se shema baze ne spremeni.
