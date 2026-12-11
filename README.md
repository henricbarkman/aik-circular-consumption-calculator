# CCC, Circular Consumption Calculator

A transparent calculator for the climate benefit of circular consumption: second-hand, rental and lending instead of buying new. Every number in the calculation can be opened, traced to its source and replaced with your own. By Henric Barkman.

## Run it

The app is static, with no build step. Serve `app/` with any web server:

```
cd app && python3 -m http.server 8765
```

Tests: `node --test tests/*.test.mjs`

## Embed it

Add `inbaddad=1` to any link and the page fits inside another site: no site header or footer, no sources table or method section, and a line at the bottom that opens the same calculation on the full page, where the sources are. The calculation, every step and the editable numbers stay.

```html
<iframe src="https://ccc.henricbarkman.se/?inbaddad=1&rader=klader.1200&hur=secondhand"
        title="CCC, klimatnyttan av cirkulär konsumtion"
        width="100%" height="900" style="border:0"
        allow="clipboard-write" loading="lazy"></iframe>
```

`rader` and `hur` set what the calculator opens with (any link copied from the page works, add `inbaddad=1` to it). Without `rader` the calculator opens empty, with one blank product to fill in and no result until it has a count and a type; `vad=<type>` without `antal` opens with the type chosen and the count left blank. Give the frame a fixed height and let it scroll: on a wide frame the answer then stays in view beside the steps, as on the full page. `allow="clipboard-write"` lets the copy buttons work inside the frame. Links copied from an embedded page point to the full page. The table per product type shows in an embedded page too; under 40rem it drops the avoided and trips columns.

## Method in brief

For each product type, a number of circulated items N and the emissions of one new item (a typical value per type; the low and high ends of the sources' span are shown beside the result, not used as the headline):

- **Avoided purchases**: N × the share that replaces a new purchase (50 % for second hand and renting, 25 % for lending and lending on the spot, per product type for repair). For a loan or a rental, divided by L, the loans that together make one purchase: someone who owns the thing uses it many times, so a loan replaces 1/L of a purchase (skis 1/9, books 1/1). Second hand and repair replace whole purchases.
- **Avoided**: avoided purchases × new-item emissions
- **Minus trips**: every visit's car trips (N divided by the items per visit), minus one shop visit, there and back, for each avoided purchase. A trip costs the car share (68 %) × trips × km × the car factor, and half of it is charged to the visit, for the trips charged and the shop trips credited alike. Items per visit are set per product type, or once for the whole list when several types are fetched together.
- **Minus operations**: (N − avoided purchases) × the service's operating emissions per item

A new purchase would have caused a shop visit and gone through a shop too, so those are subtracted for every avoided purchase. This assumes the shop trip and the shop's emissions per item are the same size as the service's. With whole purchases it is the same as charging the non-replacing share in full and the replacing share for the trips beyond one shop visit, which is how the page counted until the loan change.

New-item emissions run from raw material to the shop wherever the sources allow; the note on each factor says where they do not.

Five methods: bought second hand (two one-way trips), rented out and lent out (four each: fetch and return), lent out on the spot (none: the borrower is already there, as at an ice rink, a beach or a school's sports day) and repaired (four: drop off and pick up). Links from 30 September with `hur=rent` open renting at the 50 % they had; `hur=borrow` opens lending at 25 %.

Repair differs in two ways. The share that replaces a new purchase is set per product type (82 % for clothes, 50 % for the rest). The repair's own emissions (spare parts, material) are subtracted for every repaired item, not only for the share that does not replace a purchase: the parts are new material either way. Only completed repairs should be counted. Research: [docs/research-repair-2026-09-30.md](docs/research-repair-2026-09-30.md).

Several product types can be entered in the sentence, or read from a list with a product and a count per line (`app/list.js`): CSV, or Excel/ODS (`.xlsx`, `.xls`, `.ods`) read in the browser with the vendored SheetJS build (`app/vendor/`, Apache 2.0, loaded only when a spreadsheet is chosen; the first sheet with content is read, and the report names any other sheets). Every line of the list is shown with what it was counted as; lines the tool does not recognise are listed and left out, never guessed.

All factors and their sources: [app/factors.js](app/factors.js) and [docs/research-factors-2026-09-30.md](docs/research-factors-2026-09-30.md). The original step-by-step method: [docs/PROMPT.md](docs/PROMPT.md).

## Method decisions

Decisions on how the tool calculates, kept so they can be reviewed or presented later. Newest first.

- **2026-12-11, children's clothes as their own type, and toys** (Henric: "Ja, låt det bli en egen sort"). Reverses "no separate children's category" of 2026-10-01 for clothes; the advice to lower L for children's sports gear stands. Research: [docs/research-categories-2026-12-11.md](docs/research-categories-2026-12-11.md), section 8.
  - Why: the 2026-10-01 decision was for lack of data. Røde Kors Danmark 2025 has a value per children's garment, 2.8 kg (41 sampled garments, 215 g on average), so children's clothes no longer have to borrow the adult 9 kg.
  - Children's clothes (`barnklader`, group Kläder och skor): typical 2.8 kg. The span 2.8 to 12.7 kg is **derived**: ADEME's T-shirt (5.2) and jeans (23.2) scaled by the weight of a children's garment against an adult one in the same sample (215 g against 389 to 397 g, about 55 %). Repair share (82 %), repair material (0.1 kg), items per visit (2.5) and the operations figure (Myrorna, per garment sorted) follow adult clothes. L stays 8, as an assumption: no source measures how often a children's garment is worn before it is outgrown, and the page says to lower L when it is outgrown quickly.
  - Toys (`leksaker`, group Fritid och sport): typical 7.8 kg (Røde Kors, 16 samples, 1.45 kg on average), span 0.6 to 10.4: a 42 g soft toy (Henriksen 2024, an SLU student project, 0.63 kg) to a powered toy (Restart Project, 10.4 kg). L = 10 and 2.5 items per visit are assumptions; repair as for other things (50 %).
  - The list reader: "barnkläder", "barnplagg" and any garment word with the prefix barn, baby, bebis or junior are children's clothes, as is a garment line with a separate word such as barn, barnens, baby or junior ("Tröjor, barn"). A line naming both children and adults ("Kläder dam/barn", "Barnkläder dam") is reported as both, not guessed. Doll clothes are toys. Short toy words (docka, klossar, Lego, Duplo) match only as whole words; bromsklossar and pet toys are not toys.
  - Rejected: one clothes type for all ages (overstates a children's garment about threefold).

- **2026-12-11, small power tools, smaller furnishings, lamps, vacuum cleaners and tablets** (Henric asked for the first two; the method is unchanged). Research: [docs/research-categories-2026-12-11.md](docs/research-categories-2026-12-11.md).
  - Cordless drills became small power tools. The id stays `borr`, so old links open the new type, and the typical value is still the drill's 23.5 kg; the span is now ADEME's drill to jigsaw, 23.5 to 31.7 kg, instead of the drill's own ±50 %.
  - Smaller furnishings (`inredning`: decor, glass and porcelain, home textiles) from Røde Kors Danmark 2025: 3.5 kg typical, 2.2 to 6.9. Rugs, mirrors and pictures are left out, for lack of a value.
  - Lamps (`lampor`) are their own type because they sit about four times higher (Restart Project 15 kg, a study's two LED table lamps 16 and 129 kg).
  - Vacuum cleaners and tablets: ADEME values, and ADEME's years of use give L (8 and 3).
  - Proposed, not built: toys and children's clothes (Røde Kors has values; children's clothes reopens the 2026-10-01 decision; both built later the same day), beds, speakers, lawnmowers, games consoles.
  - List words match short endings ("glas", "skål", "kopp") only as whole words, so "plexiglas" or "toalettskål" are reported as unknown, never counted.

- **2026-12-10, the net per product type** (Demi; the method itself is unchanged).
  - The table "Vad varje sort bidrar med" shows each row's avoided emissions, trips and operations, and net. The shared costs are already sums over rows: each row's trips come from its own visits and shop visits, its operations from its own items. Split that way, the rows add up exactly to the total net; the table rounds to whole kilos, so its sum can differ by a kilo or two and the page says so.
  - One exception, and the table notes it: when books are lent alongside other things, the car share is one visit-weighted average for the whole list (see 2026-09-30), so a book row carries the average, not 38 %.
  - Each row's own numbers (new-item emissions, share, L, items per visit, repair) can be changed in the table, and are the same fields as in the steps. Shared numbers (trip length, car factor, operations) stay in the steps.
  - The spreadsheet download (`;`-separated CSV with a decimal comma, for Excel) carries the same table, every number used with its unit and origin, and the link.

- **2026-10-01, renting, lending and lending on the spot are three forms** (Henric). Reverses "renting and borrowing are one method" of 2026-09-30.
  - Why: measured shares differ by about a factor of two. Paid rental: 70 % self-reported and 33 % from company data (Johnson and Plepys 2021), 25 % then 50 % at Library of Things London. Free lending: 25 % (Karlstads universitet 2023), 30 % (RISE 2020), and 23 % would have bought new in Norway (CICERO 2021). One number cannot serve both.
  - Renting keeps id `rent` and 50 %, as an assumption. Lending (`borrow`) gets 25 %, from the sources. Lending on the spot (`onsite`) gets 25 % as an assumption and no trips. Second hand stays at 50 %, repair keeps its shares per product type.
  - L applies to all three forms. The library car share (38 % for books) applies to lending only.
  - What it affects: the method selector, the replacement share, the trips, the wording in the steps ("uthyrning" or "lån"), old links (`hur=rent` keeps 50 %, `hur=borrow` drops from 50 to 25 %).
  - Rejected: one merged form with 50 % (overstates free lending) or 25 % (understates paid rental).
- **2026-10-01, snabblån count, as lending on the spot** (Henric). Reverses the page's earlier note that equipment used only on the spot does not count.
  - Why: a loan on the spot can replace a purchase too; it just costs no trip. A school skating day probably replaces more purchases than a try-it event. Nobody has measured it, so the page says so and suggests lowering L when the would-be buyer would rarely use their own.
  - School loans (168,649 in 2024) belong here too: the school lends Fritidsbanken's gear to pupils during breaks, on the school grounds. Reasoning in the research doc, section 7e.
  - Rejected: leaving snabblån out (they are most of Fritidsbanken's loans in summer, and some do replace purchases).
- **2026-10-01, half of each trip is charged to the visit** (Henric). Replaces "every trip counts as if made only for the visit".
  - Why: about half of trips are made for the visit alone. 52 % of Swedes fetching something bought second hand (Schibsted 2023), 45 % at a dress-rental store (Johnson and Plepys 2021); RISE 2020 allocated 50 % to Fritidsbanken. The rest go with errands that would happen anyway.
  - The same half applies to the shop trips credited for avoided purchases, so the comparison stays like for like. Editable, with its own URL key `resandel`.
  - Rejected: counting the detour of a combined trip (no source measures it). The page lists it under what the tool leaves out.
- **2026-10-01, car share 68 %** (Henric). Replaces 75 %, which had no source of its own.
  - Source: Trafikanalys, Resvanor i Sverige 2024 (Statistik 2025:17), table 1: 363,730 of 536,748 thousand trips for service and shopping by car. RISE measured 72 % to Fritidsbanken; Mistra Future Fashion assumed 50 % for clothes shopping.
- **2026-10-01, items per visit for the whole list** (Henric). Optional; by default each product type keeps its own number, so a single row does not change.
  - Why: skis, boots and poles fetched together are one visit, and per-row numbers counted it three times. No source measures items per visit.
  - When set it replaces every row's number, and the steps say so. URL key `perbesok`.
- **2026-10-01, no separate children's category; skates as a labelled lower bound** (Henric).
  - Children: 54 % of Fritidsbanken's users are 0 to 15, but no LCA of children's gear and no measured seasons before they outgrow it were found. The page tells the user to lower L instead.
  - Skates: only the materials of one adult pair have been measured (Vestblad 2016), 11.8 kg. The page uses that and calls it a lower bound; the span goes to about 20 kg, the ratio between materials and whole product for skis.

- **2026-09-30, a loan replaces 1/L of a new purchase** (Henric: "Varför inte tänka att ett lån ersätter 1 åttondels nyköp?").
  - Why: someone who owns a pair of skis uses it 7.5 to 10 times (RISE 2020, p. 22). Counting each loan as a whole avoided purchase made loans look far better than they are.
  - L per product type, with its source or reasoning in `app/factors.js`. Henric suggested about 1/6 for skis. The source gives 1/7.5 to 1/10, so the page uses 1/9 and he can change it.
  - L comes on top of the 50 % share: the share asks whether the borrower would otherwise have owned one, L how much of a purchase one loan is. For skis, 1/18 of a purchase per loan. RISE's own best case is about 1/25.
  - A loan is defined per product type where it varies: a month for clothes, two weeks for bikes, e-bikes and tools.
  - Consequence: loans of durable things usually come out negative with the default trips, because a loan takes whole trips and saves a small part of a product. Every library-of-things method found credits a whole product per loan, so their results are 10 to 40 times higher than this page's.
  - Trips and operations were rewritten to one form for all methods: every visit and every item is charged, and one shop visit and one shop's operations are subtracted per avoided purchase. For second hand and repair the numbers are unchanged.
  - Rejected: counting loans per item in the lending (needs the number of loans per item, which a user rarely has), and a whole purchase per loan (the libraries-of-things convention).
- **2026-09-30, books 0.56 kg, and a library's car share of 38 %** (Henric: "Ja", and "bibliotek ligger ofta i närheten så andelen bilresor är antagligen betydligt lägre").
  - 0.56 kg: an average book from a Swedish publisher to the bookshop, Bokbranschens klimatinitiativ 2025, pp. 21 and 22. The report's own 534 g stops at the publisher; the 24 g to the bookshop is added to match the other factors. A book from a foreign publisher, 1.32 kg, is the top of the span.
  - 38 %: Novus for Svensk biblioteksförening 2018, 35 % by car and 8 % don't know. Used when books are all that is borrowed, the same way Myrorna's operations figure is used when clothes are all that is counted.
  - A list with books and other things gets a car share weighted by visits: 38 % for the book loans, 75 % for the rest (68 % from 2026-10-01). That equals giving each row its own share for the trips. Rejected: 38 % only when every row is books, because one garment in a list of a thousand books then moved every book loan to 75 % (found in review 2026-09-30).
  - A bought book is read by one person (KTH 2009), so a library loan replaces a whole purchase (L = 1).
  - Not counted: that a library buys its books new. A library book is lent about 18 times (KB 2024, derived), so each loan carries about 1/18 of a new book.
- **2026-09-30, repair counts as a replacement share, 82 % for clothes and 50 % for the rest** (Henric).
  - Why 82 % for clothes: WRAP measured it in 2025 among 721 customers of clothing repair services, and IVL uses the same figure.
  - Why 50 % for the rest: nothing has been measured for other products. Half matches the second-hand default and the Restart Project's method.
  - How long the repaired item lasts: not asked as a separate question. WRAP's 82 % counts avoided purchases only and leaves the item's remaining life out; IVL uses the same share in a worked example and assumes the repaired item lasts as long as a new one. The page says so.
  - Rejected: 50 % for everything (more conservative, but ignores the only measurement there is), and a life-extension model (it needs the item's age and remaining life, which users do not know).
  - What it affects: the replacement share, a new cost for the repair itself (charged to all repaired items), and the method "lagats" in the sentence.
- **2026-09-30, trips beyond one shop visit are charged to every loan and repair** (Demi, a correction after the method review).
  - Why: the rule that the replacing share pays no trips rested on "a new purchase would have caused a shop trip too". That covers one visit, two one-way trips. A loan or a repair takes four, so two were never offset.
  - What it affects: renting, borrowing and repair. 100 drill loans go from 984 to 895 kg net. Second hand is unchanged.
  - Rejected for now: charging every trip and all operations to every circulation (WRAP's formula). It is the more common method in the literature, but it assumes the new purchase's shop trip is inside the new-item factor, which ADEME's production-to-shop values are not.
- **2026-09-30, renting and borrowing are one method** (reversed 2026-10-01, see above). Both assumed four one-way trips, so they gave identical results under two names. Old `hur=borrow` links opened as the merged method.
- **2026-09-30, a replacement share of 50 % and a car factor of 0.17 kg per km** (Henric).
  - 50 %: Blocket's 2023 measurement. The 2025 figure, 40 %, is shown in the note.
  - 0.17 kg per km: Naturvårdsverket's figure including fuel production. The rejected alternative was 0.138.

## License

To be decided.
