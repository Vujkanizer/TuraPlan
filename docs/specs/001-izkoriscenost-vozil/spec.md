# US-13 – Pregled izkoriščenosti vozil

- **Funkcionalnost:** F-13
- **Vloga:** Disponent, Administrator
- **Vir:** `docs/05-uporabniske-zgodbe.md`, zgodba US-13

## Zahteva

Disponent vidi, kako polna so bila vozila po dnevih, da pri naslednjih turah bolje izkoristi vozila. Isti pregled lahko odpre administrator. Voznik ga ne vidi.

## Sprejemni kriteriji

1. Za izbrano obdobje so za vsako vozilo in vsak dan s turo prikazani odstotek nosilnosti in odstotek paletnih mest. Brez izbire je obdobje zadnjih 7 dni, vključno z danes.
2. Upoštevane so samo ture s statusom `CONFIRMED`, `IN_DELIVERY` ali `COMPLETED`. Osnutek ni v pregledu.
3. Odstotek pod 50 je označen. Vrednost, ki je točno 50, ni označena.
4. Za vsako vozilo je prikazano povprečje odstotkov po dnevih, ko je imelo turo v izbranem obdobju.
5. `GET /api/vehicle-utilization/` vrne 200 disponentu in administratorju, 403 vozniku in 401 neprijavljenemu uporabniku.
6. Napačen datum ali obdobje, kjer je začetek za koncem, vrne 400.

## Izven obsega

Urejanje tur s te strani, nova vozila in opozorila iz US-14 in US-15.
