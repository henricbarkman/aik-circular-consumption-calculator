# Product types: small power tools, smaller furnishings, lamps, vacuum cleaners, tablets

Research date: 2026-12-11. Asked by Henric: widen "borrskruvdragare" to small power tools, add smaller furnishings ("mindre inredning"), and review the list of types against what second hand shops, Fritidsbanken, libraries and repair cafés actually handle. The method is unchanged. Every value below was read in a page, PDF or open dataset during the session; **derived** marks arithmetic on sourced numbers. Checked afterwards by a fact-verifier (see the end).

## 1. Small power tools (id `borr` kept)

The id stays `borr`, so links with `rader=borr.N` open the new type with the same numbers (the typical value is still the drill's 23.5 kg).

| Item | kg CO2e per new item | Boundary | Source |
|---|---|---|---|
| Cordless drill/driver | 23.5 (raw materials 15) | raw materials to distribution, unc. 50 % | Base Carbone BC 28317, ADEME / RDC Environment, Dec 2019 |
| Jigsaw 720 W | 31.7 (raw materials 18.3) | same | Base Carbone BC 28318 |
| "Power tool", category average, 1.65 kg | 26.65 | footprint of a new item | Restart Project, restarters.net migration `2021_08_13_000439_update_lca_unpowered_categories.php`, category 41 (named "Power tool" in the Fixometer category table) |
| Average power drill | 24 | materials and manufacturing | Library of Things London, "How we calculate our impact", 20 June 2023, citing WRAP 2010 |
| Drill, 2.5 kg | 27 | "lifecycle", boundary not stated | Nesta / m2, Library of Things evaluation, 2019, printed p. 31 |

Used: typical 23.5, span 23.5 to 31.7 (the two ADEME values). Restart's and Library of Things' figures fall inside the span. No value was found for sanders, angle grinders, circular saws or multitools; no manufacturer (Bosch, Makita, Milwaukee, Festool, Einhell, Husqvarna) publishes one for small tools, and the Hilti links are dead. Kingfisher's own LCA of a cordless drill says battery and charger are among the largest impacts, without a number.

Loans: unchanged, L = 20 from Martin, Lazarevic and Gullström 2019. Library of Things London: 4 drills, 221 loans, average loan one day (Nesta 2019, p. 31). The "13 minutes in its life" claim traces to quotes (Botsman 2010, Chesky 2013), not to a study.

## 2. Smaller furnishings (`inredning`)

Bounded by what the one per-item source carries: decor, glass and porcelain, home textiles. Lamps are their own type. Rugs, mirrors and pictures have no value and are left out; a spreadsheet line "Mattor" is reported as unknown, not guessed.

| Item | kg CO2e per new item | Avg. weight | Source |
|---|---|---|---|
| Køkkenudstyr (glass, porcelain, kitchenware) | 2.2 | 466 g | Norion for Røde Kors Danmark, *Klimaeffekten af genbrug*, 2025, p. 14 (EF table) and p. 22 (weights) |
| Tilbehør til bolig (decor) | 3.5 | 633 g | same |
| Boligtekstiler (home textiles) | 6.9 | 537 g | same |

These are emissions of an equivalent new product: materials from ecoinvent 3.9.1 plus one flat production figure of 0.003 kg CO2e per gram and 0.00019 per gram for 1000 km of truck transport (p. 14). The 0.9 quality rate on p. 22 is applied afterwards for the displaced share and is not part of the new-item value. Because the production figure is the same per gram for everything, the values follow weight more than material (the same method gives a book 2.7 kg, against 0.56 kg in the Swedish book industry's own study).

Cross-check for textiles: Naturvårdsverket / Swerea IVF 2018, *Klimatdata för textilier*, figure 8 (p. 21), home textile about 24 kg CO2e per kg (chart reading). For a 0.5 kg curtain about 13 kg (**derived**), above Røde Kors. Shown in the note, not in the span.

Used: typical 3.5, span 2.2 to 6.9. Items per visit 2.5 (the clothes figure, as an assumption). L = 10 as an assumption (a one-year rental, as for furniture; no source measures how long decor is kept).

## 3. Lamps (`lampor`)

| Item | kg CO2e | Source |
|---|---|---|
| Lamp, 2.68 kg | 14.96 | Restart Project, same migration, category 40 ("Lamp"); the 2018 value was 4.62 at 0.703 kg |
| LED table lamp L2, 2.13 kg | 16.4 (manufacturing) | Casamayor, Su and Ren, *Lighting Research & Technology* 50(6), 2018, table 3 |
| LED table lamp L1, 4.39 kg | 129 (manufacturing) | same |

Used: typical 15, span 15 to 129. L = 10 as an assumption; the only lifetime found is Ledvance's ten years of operation for a retail spotlight (PEP LEDV-00082, 2026, table 2), which the factor names as what it is. Light bulbs, torches, head torches and bike lights are excluded from the list words.

Repair: lamps are the second most common electrical item at repair cafés, 29,158 of 416,282 records (7.0 %), 70 % fixed (Open Repair Data, counted from the export to July 2026).

## 4. Vacuum cleaners (`dammsugare`)

Base Carbone BC 26990 (with bag) 47.3 and BC 26991 (bagless) 52.4 kg, ADEME 2018, unc. 30 %. Impact CO2 (`/thematiques/ecv/6`) shows the same 47.31, with raw materials 20.2 and assembly and distribution 17.45, and a default use of 8 years, used for L = 8. Robot vacuums are excluded. The most common electrical item at repair cafés (8.4 % of Open Repair Data records).

## 5. Tablets (`surfplattor`)

Impact CO2 (ADEME and Arcep, 2025) 83.93 kg, default use 3 years (L = 3). Base Carbone 2018: mini 40.9 (BC 27008), classic 63.2 (BC 27007), detachable 82.2 (BC 27009), unc. 50 %. Typical 83.9 as for laptops, span 40.9 to 83.9.

## 6. What the services handle

- Second hand: Myrorna collected 4,934 t textiles and 4,002 t interior goods in 2024 (pp. 17, 46), so furnishings are as large as clothes by weight. Erikshjälpen sold 1.1 million adult garments of 11.4 million items circulated in 2025 (p. 5): most of what they sell is housewares, books and children's things. Stadsmissionen and Röda Korset publish no split.
- Fritidsbanken: 2.2 million loans in 2025, no published list of most-lent items; RISE 2020 names slalom skis as the most lent (p. 9).
- Libraries: physical books are 90 % of lending (Förläggareföreningen 2025, from KB). No national figures for tools or sports gear.
- Repair cafés (Open Repair Data, 416,282 electrical records): vacuum 8.4 %, lamp 7.0 %, power tool 6.8 %, coffee maker 5.9 %, small home electrical 5.7 %, hi-fi 5.6 %, food processor 5.1 %, radio 4.4 %, laptop 4.1 %, sewing machine 3.9 %. Non-electrical: textile 50 %, household 30 %, bicycle 9 %.

## 7. Proposed, not built

| Type | What exists | Why not now |
|---|---|---|
| Beds | Base Carbone: frame 115, foam mattress 284, spring mattress 232, slatted base 44.2 | Clean source, but second hand mattresses are rare; needs a decision on frame only or frame plus mattress. |
| Speakers and stereos | Base Carbone: Bluetooth speaker 8.98, soundbar 40.2, stereo 123 | Hi-fi and radios are about 10 % of repair-café items; the span is very wide for one type. |
| Lawnmowers | Base Carbone 2019: electric 70.1, petrol 209, robot 110 | Lent by tool libraries; a different size class from small power tools. |
| Games consoles | Base Carbone: home 73.7, handheld 30.8 | Rare in the services (0.4 % of repairs). |
| Tents, sleeping bags, helmets, life jackets, prams, rugs, mirrors | Only commercial estimates or single manufacturers (Arbor, Decathlon, Bugaboo), ski helmet 1.2 kg (BC 20629, 2016) | No generic source. |
| Wardrobes and storage furniture | Base Carbone BC 26963, 907 kg | The stage split is out of pattern; the value needs its report checked. |

## 8. Children's clothes (`barnklader`) and toys (`leksaker`), built later the same day

Henric said yes to both on 2026-12-11 ("Ja, låt det bli en egen sort" for children's clothes).

| Item | kg CO2e per new item | Boundary | Source |
|---|---|---|---|
| Children's garment (Børnetøj), 41 samples in 21 subcategories, 215 g on average | 2.8 | materials (ecoinvent), a flat 0.003 kg CO2e per gram for production, 1,000 km by truck to the shop | Røde Kors DK 2025, p. 14 (EF table) and p. 22 (weights) |
| Adult garments in the same sample (Dametøj 389 g, Herretøj 397 g) | 5.9 and 7.5 | same | same |
| T-shirt / pair of jeans | 5.2 / 23.2 | production to distribution | Base Carbone BC 27044 (cotton T-shirt) and BC 27043 (cotton jeans), ADEME 2018 (research-factors-2026-09-30.md) |
| Toy (Legetøj), 16 samples in 6 subcategories, 1,452 g on average | 7.8 | materials plus production and transport to the shop | Røde Kors DK 2025, p. 14 and p. 22 |
| Soft toy, 42 g, handmade in Sri Lanka, air freight to Örebro | 0.63 (14.98 per kg) | cradle to gate plus transport | Henriksen 2024, SLU project work (15 credits), table 3 |
| Soft toy, 50 g, large-scale production in China (sold by H&M) | 1.06 (21.12 per kg) | same | same |
| Toy, powered, 0.93 kg | 10.4 | footprint of a new item | Restart Project, migration `2021_08_13_000439`, category 44 ("Toy"; described as "Any mains or battery powered toy" in `2022_02_04_132146_category_descriptions.php`); the 2018 value was 15 at 1.27 kg |

Children's clothes: typical 2.8. Span **derived**: 215 / 393 (the mean of 389 and 397) = 0.547; 5.2 × 0.547 = 2.8 and 23.2 × 0.547 = 12.7. Røde Kors puts the same production figure on every gram, so its values follow weight, and the scaling assumes the same holds for ADEME's garments. No LCA of a children's garment was found: ADEME's Base Carbone has none (searched "enfant", "bébé"), and a search summary says Carter's ran a preliminary LCA of a bodysuit five-pack without publishing the numbers (its page did not load, so unconfirmed). L stays 8 as an assumption; no source measures how often a children's garment is worn before it is outgrown.

Toys: typical 7.8, span 0.6 to 10.4. No toy value in Base Carbone (searched "jouet"; only a spending-based factor for "autres produits manufacturés"). The Røde Kors toy is heavy on average (1.45 kg), so small toys sit well below it. Henriksen is a student project, used only for the low end and named as such. L = 10 and 2.5 items per visit are assumptions.

## Review

Fact-verifier, 2026-12-11: Nesta page corrected (31, not 18); "British study" removed for Casamayor (the lamps are Spanish); Ledvance's ten years is the operation of a retail spotlight, now said so. Restart's category names were confirmed from the Fixometer category table (40 "Lamp", 41 "Power tool"). Røde Kors and Base Carbone values were read directly.
