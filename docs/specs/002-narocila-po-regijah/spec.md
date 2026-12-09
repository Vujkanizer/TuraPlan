# US-09 – Nerazporejena naročila po regijah

- **Funkcionalnost:** F-09
- **Vloga:** Disponent
- **Vir:** `docs/05-uporabniske-zgodbe.md`, zgodba US-09

## Zahteva

Disponent vidi nerazporejena naročila, združena po regiji stranke, s seštevkom teže in palet, da oceni, koliko vozil potrebuje posamezna regija.

## Sprejemni kriteriji

1. Prikazana so samo naročila s statusom `NEW` ali `NOT_DELIVERED`, združena po regiji.
2. Za vsako regijo so prikazani število naročil, skupna teža in skupno število palet.
3. Naročilo, katerega rok odpreme je pred današnjim dnem, je označeno z `is_late` in v vmesniku rdeče z besedo »zamuda«.
4. Nedostavljeno naročilo ima oznako »nedostavljeno« in razlog zadnje nedostave. Novo naročilo razloga nima.
5. `GET /api/orders/by-region/` vrne 200 disponentu, 403 vozniku in 401 neprijavljenemu uporabniku.

## Izven obsega

Urejanje naročil s te strani in dodajanje v turo. To ostane na strani sestavljanja ture.
