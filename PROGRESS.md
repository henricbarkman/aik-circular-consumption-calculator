# PROGRESS — CCC, Circular Consumption Calculator

## 2026-12-11 (Klar överst, och vad ändringen gjorde)
- Demi, de två sakerna kvar från persona-testet: rutan för ett tal har nu fältet och Klar/Återställ överst, sedan en rad om vad ändringen gjorde, källtexten sist (avskild med en tunn linje). På mobil hamnade Klar förut under en lång källtext.
- Raden om ändringen, när resultatet rör sig: "Med det här värdet blir utsläppen 116 kg högre, och resultatet ändras med under 1 %. Det syns inte i det stora resultatet, som är avrundat till 22 ton. Resorna är 925 kg, 4,1 % av det som undveks. Stapeln visar hur stora delarna är." Mäts mot samma uträkning med bara det här talet som när rutan öppnades, så en bockruta som slås på under tiden skylls inte på talet. Delen (resor, drift, lagning) nämns för tal som hör till den; procenten bara så länge resultatet håller sitt tecken. Ingen tröskel för "liten ändring": raden står varje gång resultatet rör sig, i källtextens storlek och färg. Skärmläsare får raden via en dold levande region.
- Provat i Chromium och Firefox, dator och mobil: Klar ligger 14 px under fältet och ovanför den klistrade resultatlisten i alla fem testade rutor.
- Granskat: code-reviewer (mätning mot fel utgångsläge, skärmläsarraden, tomt felmeddelande som lämnade ett mellanrum, ordval efter Återställ, flyttalsjämförelse). Alla lagade.
- Mergat (PR #9), publicerat (v=334d978a70), provat live i Chromium och Firefox, dator och mobil.
- → Nästa: inget i den här tråden. Kvar sedan förut: sängar, högtalare, gräsklippare, spelkonsoler; licens, engelska.

## 2026-12-11 (hur byter man sina värden?)
- Henric förstod inte meningen under rubriken ("Alla tal i uträkningen går att öppna, se källan till och byta mot era egna") och frågade hur man byter sina värden. Meningen beskrev en funktion utan att visa var den fanns, och inget syntes vara klickbart.
- Demi: meningen säger nu "Klicka på ett tal i uträkningen nedan för att se var det kommer ifrån och skriva in ert eget värde", med länk till Så räknade vi (visas bara när en produkt är inlagd). Under rubriken Så räknade vi står samma sak kort. Varje tal som går att ändra har samma lilla pil som valen i meningen överst, och pilen vänds när talet är öppet. Rutan med källa och fält öppnas direkt under raden med talet (i steg 3 hamnade den förut sex rader och två förklaringar längre ner), och sidan rullar så att hela rutan syns utan att talet försvinner upptill, även med mobiltangentbordet uppe.
- Persona-test (miljöstrateg på dator och mobil, granskare): alla tre hittade och bytte tal utan hjälp. Fyndet: ett decimalkomma i en webbläsare på engelska försvann tyst, så "0,2" blev 2. Nu blir komma punkt när man skriver eller klistrar in. Provat i Chromium och Firefox, engelska och svenska.
- Granskat: code-reviewer två rundor (rutan kunde hamna under mobiltangentbordet; kommat kunde försvinna där execCommand inte fungerar; mobiltangentbord skickar ingen keydown; inklistrat "1,234.5" tömde fältet). Alla lagade.
- Mergat (PR #8), publicerat (v=2251b0bd27), röktestat live i Chromium och Firefox, dator och mobil.
- → Nästa: inget i den här tråden. Kvar från persona-testet, inte gjort: Klar hamnar under en lång källtext på mobil (fältet fungerar ändå direkt); att egna resdata knappt rör resultatet förklaras inte. Kvar sedan förut: sängar, högtalare, gräsklippare, spelkonsoler; licens, engelska.

## 2026-12-11 (lånats ut mot lånats ut på plats)
- Henric undrade vad skillnaden är mellan sätten "lånats ut" och "lånats ut på plats"; namnet förklarar inte sig självt.
- Demi: noten under meningen börjar nu med vad det valda sättet betyder, i mörkare text och samma storlek: lånats ut = tas med hem, som skidor från Fritidsbanken, hämtning och återlämning räknas; på plats = används där de lånas, som skridskor vid isbanan, inga extra resor. Varje not pekar på det andra sättet. Etiketterna står kvar (längre etiketter spräckte rubrikraden på mobilen), id:n och metoden orörda, gamla länkar som förut.
- Provat i Chromium: dator, mobil 390 px, inbäddat 420 px, tomt läge, byte mellan sätt.
- Granskat: code-reviewer, inga fel; "inga resor" blev "inga extra resor" (resorna går att ändra), och factors.js-kommentaren om Fritidsbankens snabblån förtydligad.
- Mergat (PR #7), publicerat (v=3495455a6d), röktestat live.
- → Nästa: inget i den här tråden. Kvar som förslag: sängar, högtalare, gräsklippare, spelkonsoler; licens, engelska.

## 2026-12-11 (kategoriernas källor, inga tomma rubriker)
- Henric: "Kategorin Källa, vad innebär den? Det är en grön prick, men inget att trycka på." Och om tomt startläge: "de här två rubrikerna har ju inget innehåll."
- Demi: kolumnen Typ i Alla kategorier är borta (alla rader var källa). Varje rad går att öppna, som tabellen per sort, och visar typiskt värde och spann med källornas not (sidnummer där noten har dem) och länkar, plus var Per besök och lånets andel kommer ifrån; ett antagande står som "Antagande i metoden". Mittenvärdet säger nu att mitten är ett val i metoden. Så räknade vi och Källor och antaganden är helt dolda, rubrikerna också, tills en produkt är inlagd; Alla kategorier är ett eget avsnitt och står kvar. Tabellen byggs i table.js (`categoriesHtml`) med test.
- Provat i Chromium: dator, mobil 390 px, inbäddat 420 px, tomt, en och tolv sorter, tomt till ifyllt.
- Granskat: code-reviewer, inga fel; test för tabellen saknades, nu tillagt och mutationsprovat.
- Mergat (PR #6), publicerat (v=64da0254d4), röktestat live.
- → Nästa: inget i den här tråden. Kvar som förslag: sängar, högtalare, gräsklippare, spelkonsoler; licens, engelska.

## 2026-12-11 (barnkläder och leksaker)
- Henric: "Ja, låt det bli en egen sort" om barnkläder (ändrar oktoberbeslutet, nytt beslut i README Method decisions), plus leksaker. Ja till produktion.
- Demi: barnkläder (`barnklader`, Kläder och skor) 2,8 kg, spann 2,8 till 12,7 (uträknat: ADEME:s t-shirt och jeans skalade med barnplaggens vikt, 215 mot ~393 g). Lagningsandel 82 %, lagningsmaterial, plagg per besök och driften (Myrorna) som vuxenkläder, via flaggan `clothes`; L = 8 som antagande. Leksaker (`leksaker`, Fritid och sport) 7,8 kg, spann 0,6 (gosedjur, Henriksen 2024, SLU) till 10,4 (leksak med batteri, Restart). Listinläsningen: barn-/baby-/bebis-/junior-ord och "Tröjor, barn" blir barnkläder, rader med både barn och vuxen ("Barnkläder dam") rapporteras som tvetydiga; korta leksaksord som hela ord, bromsklossar och djurleksaker räknas inte. Underlag: research-categories, avsnitt 8.
- Granskat: code-reviewer (blandade rader räknades tyst som barnkläder, "Barnens kläder" och "Juniorjackor" som vuxenkläder; lagat med test), fact-verifier (alla tal stämde; källan för Restarts beskrivning och Carter's-meningen rättade).
- Mergat (PR #5), publicerat (v=e4918203a5), röktestat live och inbäddat i 420 px.
- → Nästa: inget i den här tråden. Kvar som förslag: sängar, högtalare, gräsklippare, spelkonsoler; licens, engelska.

## 2026-12-11 (panel A, tätare brickor, nya sorter)
- Henric valde panel A ("A blir bra!") och sa att radavståndet mellan brickorna var för stort. Samma dag: "Borrskruvdragare - ge den ett bredare begrepp ... Mindre inredning borde vara med också", och fundera på kategorierna i stort.
- Panelen: B, C och `?panel` är borta, A:s regler gäller utan prefix. Meningen: "Hos oss har", brickorna och "+ fler" ligger i en flexrad (`.sentence-flow`) med 10 px mellan raderna och 9 px mellan brickorna, i stället för rubrikens radhöjd (~55 px). Provat med 1, 3, 12 och 19 sorter, dator, mobil och inbäddat.
- Sorterna: borrskruvdragare blev små elverktyg (id `borr` kvar, gamla länkar ger samma tal). Nya: inredningsdetaljer, lampor, dammsugare, surfplattor. Källor och förslag som inte byggdes: `docs/research-categories-2026-12-11.md`.
- Granskat: code-reviewer (korta ordslut i listtolken matchade plexiglas, toalettskål, kökarmatur; nu hela ord, med test), fact-verifier (Nesta-sidan, Ledvance-värdet, "brittisk" studie rättade).
- → Väntar på Henric: förslagen (leksaker, barnkläder, sängar, högtalare, gräsklippare, spelkonsoler).

## 2026-12-11 (lugnare resultatpanel, stilad sortlista)
- Henric: resultatpanelen känns rörig, många storlekar. Använd frontend-design. Tillägg samma morgon: sortväljarens lista ser konstig ut (systemblått, ingen luft); egen stil, gärna grupperad, och nya sorter ska gå att lägga till utan designändring.
- Demi: tre storlekar i panelen (siffran, 18 px, 14 px) och två textfärger; jämförelsen med talet först i textstorlek, nollan som axeletikett under linjalen, flaggan i linjalens bildtext, spannet sagt en gång (noten säger vad spannet gäller). Vänsterspalten i en storlek och färg, tunnare fokusring, i meningen visar brickans kant fokus. Tre panelvarianter på förhandsadressen med `?panel=a|b|c` (bara i adressfältet): A trappan (en spalt, jämförelsen som mening), B två ytor (svaret på mörkt, resten på en ljus yta tonad efter resultatet), C liggaren (talen i en högerställd kolumn).
- Sortlistorna: `group` per sort och `GROUPS` i factors.js, `grouped()` i state.js (okänd grupp hamnar sist, ingen grupp blir Annat), `<optgroup>` i meningen och i tabellens lägg-till-lista. Stilen med `appearance: base-select` (Chrome/Edge 135+, Safari 27); Firefox visar sin vanliga lista, grupperad.
- Granskat: code-reviewer, inga fel; parameterläsningen gjord robust.
- Förhandsadress: https://lugn-panel.ccc-cqo.pages.dev, branch `feature/calm-panel`, inte mergad.
- → Väntar på Henric: A, B, C eller en blandning, och ja till produktion.
- → Nästa: efter hans val, ta bort de andra varianterna och `panel`, merga, publicera, röktesta inbäddningen. Ett annat jobb byter borrskruvdragare och lägger till mindre inredning efter det här; nya sorter behöver bara en `group`.

## 2026-12-11 (tom start)
- Henric: "Är det förinlagt så att sidan alltid startar med 1200 kläder inlagt? Ta bort det isf tycker jag." Ja, det var förinlagt (state.rows och `?vad=` utan antal).
- Demi: sidan utan `rader` startar tom. Meningen har en streckad bricka att fylla i (tomt antal, "välj sort"); resultatpanelen säger "Resultatet visas här", stegen och källtabellen har en rad om att de visas när en produkt är inlagd. Ingen siffra, inga nollor, ingen uppräkning förrän både antal och sort finns; då räknas resultatet upp från noll som förut. "+ fler" syns först när något räknas. Väljs sorten först flyttas markören till antalet. `?vad=` utan antal: sorten förvald, antalet tomt, och sorten följer med i adressen (`vad=`) tills antalet finns. Länkar med `rader` som förut. Alla kategorier-tabellen står kvar i tomt läge.
- Provat i Chromium: dator, mobil 390 px, inbäddat i en iframe på 420 px (tomt och ifyllt), sort före antal, gamla `vad`+`antal`-länkar, tolv sorter. Inga NaN, inget sidled.
- Granskat: code-reviewer, inga krascher. Tre fynd lagade: live-regionen för resultatet doldes helt i tomt läge (skärmläsare kunde missa första resultatet), `state.js` och `app.js` hade olika regel för vilka rader som räknas (nu en, `counted` i state.js), och test för tomt läge saknades.
- → Nästa: inget i den här tråden. Kvar sedan förut: licens, engelska.

## 2026-12-10 (resultatsiffran 1+2, ut i produktion)
- Henric valde "Kombinera 1 och 2! Stor siffra + kontextualisering/jämförelse" och sa ja till produktion när han valt.
- Resultatsiffran är nu stor och tung och räknas upp, med källornas spann som en linjal från noll och jämförelserna (svenskars klimatavtryck per år, 7,5 ton enligt Naturvårdsverket 2024; mil eller varv runt jorden med bensinbil, verktygets egen bilfaktor). Färgreglerna står kvar: mint bara när även källornas lägsta värden ger nytta, lavendel vid mer utsläpp, neutral när spannet når noll. Sätten 0, 3 och 4 och parametern `siffra` är borta ur koden.
- Rättat på vägen: på dator blev resultatpanelen högre än fönstret och fick en egen rullning; nu följer den sidan tills nederkanten syns och stannar där. Raden längst ner på mobilen var mintgrön även vid mer utsläpp, nu följer den färgreglerna. Spannet i dagar avrundas som huvudtalet, och ett negativt netto avrundas som sin storlek (−69,5 kg visade 70 i stora siffran men −69 på mobilraden).
- Granskat: code-reviewer två rundor (spanntexten under en dag, falsk flaggtext vid netto exakt 0, död kod från inmatningsvarianterna, panelens rullning).
- Mergat (PR #2) och publicerat på ccc.henricbarkman.se, röktestat på dator, mobil och inbäddat.

## 2026-12-10 (resultatsiffran, runda 1)
- Henric valde inmatning 1 (brickor i meningen) och vill att resultatsiffran ska ge mer wow-känsla, utan att ärligheten går förlorad.
- Inmatning 1 är nu den enda; A, 2, 3, 4 och `vy` är borta ur koden.
- Fyra sätt att visa resultatsiffran på förhandsadressen med `?siffra=1..4` (bara i adressfältet, aldrig i kopierade länkar): 1 stor tung siffra som räknas upp plus spannet som en linjal från noll, 2 jämförelser (svenskars klimatavtryck per år, 7,5 ton enligt Naturvårdsverket 2024; mil eller varv runt jorden med bensinbil, verktygets egen bilfaktor), 3 figurer där varje figur är en svensks år, fyllda för det typiska värdet och svaga ut till källornas högsta, 4 hela panelen som en färgplatta.
- Ärligheten: mint bara när även källornas lägsta värden ger nytta. Negativt netto: lavendel och etiketten "Mer utsläpp, inte mindre". Spann som når noll: neutral färg och "Osäkert resultat". Räkningen respekterar minskad rörelse, och skärmläsare får bara slutvärdet.
- Granskat: code-reviewer (fem fynd lagade: "1,4 dag", räkningen hoppade vid ändring mitt i, slutvärdet kunde läsas upp två gånger, en kvarglömd väljare, NaN gav vinstfärg).
- → Väntar på Henric: vilket sätt (0 som förut, 1-4 eller en blandning), och ja till produktion.
- → Nästa: efter hans val, ta bort de andra sätten och `siffra`, merga, publicera produktion, röktesta inbäddningen.

## 2026-12-10 (inmatningen överst, runda 2)
- Henric valde variant A (hela meningen, tabellen under stapeln) och bad om varianter av översta delen, där man lägger in produkterna. Skärmdump från mobilen: ×-knappen på "små köksapparater" hamnade utanför skärmen.
- A är nu grunden; b och c är borta. Fyra inmatningsvarianter på förhandsadressen med `?vy=1..4` (bara i adressfältet, aldrig i kopierade länkar): 1 brickor i meningen, 2 meningen summerar + redigerbar lista i spalter, 3 meningen summerar + textruta (skriv eller klistra in, en sort per rad, samma tolk som filerna) bredvid en jämbördig filruta, 4 meningen summerar + rutnät av brickor.
- De två kvarvarande fynden från UX-granskningen: tabellen visar "var 2 355" under ett ändrat antal (knapp som sätter tillbaka) och "tillagd" för en sort som lagts till för hand, räknat mot länken eller filen sidan öppnades med. Att ta bort en sort ger "Ångra" i en ruta längst ner i åtta sekunder (eller Ctrl+Z).
- Rättat: på mobil kunde en rad i meningen gå ut över kanten (×-knappen), och sidan gick att rulla i sidled när tabellen fanns (en dold etikett låg utanför rullrutan). Punkten efter metoden hamnar inte längre ensam på en rad.
- Granskat: code-reviewer (två fynd rättade: textrutan kunde tappa det man skrivit om man klickade bort direkt, och Ångra kunde sätta tillbaka en rad i en lista som ersatts).
- → Väntar på Henric: vilken inmatning (A, 1-4 eller en blandning), och ja till produktion.
- → Nästa: efter hans val, ta bort de andra varianterna och `vy`, merga, publicera produktion, röktesta inbäddningen.

## 2026-12-10 (många sorter)
- Henric: "snyggt men ett snäpp mer praktiskt, särskilt om man har många olika produkter". Metoden oförändrad.
- Demi gick igenom sidan med en butikslista på 28 rader (12 sorter). Före: meningen blev sju rader i rubrikstil, steg 3 en lång rad, inget netto per sort, ingen export utöver kopierad text, och en sorts tal låg utspridda i stegen.
- Byggt: tabellen "Vad varje sort bidrar med" (netto per sort, sorterbar, antal ändras direkt, en sort fälls ut med sina egna tal och kan återställas, sorter läggs till och tas bort), en rad per sort i stegen, nedladdning för Excel med alla tal och källor, och för många sorter en kort mening ("6 449 produkter i 12 sorter") i två av tre varianter. Variant a: meningen som förut, tabellen under stegen. b: kort mening. c: kort mening och tabellen före stegen. Välj med `?vy=a|b|c`, som aldrig följer med i kopierade länkar.
- Publiceringsracet från 10-16 åtgärdat: `deploy.sh` väntar tills sajten ger de nya filerna, och sidan hämtar om och laddar om sig själv om en fil är gammal. `--preview <namn>` publicerar till en förhandsadress.
- Granskat: code-reviewer (sex fynd, alla rättade), UX-persona "butiksansvarig som ska rapportera årets siffror" (föredrog c; tog fram etiketterna och kg genomgående).
- Förhandsadress: https://manga-sorter.ccc-cqo.pages.dev (`?vy=a`, `b`, `c`). Branch `feature/many-products`, inte mergad: main är det som går till produktion.
- → Väntar på Henric: vilken variant (eller blandning), och ja till produktion.
- → Nästa: efter hans val, ta bort de andra varianterna och `vy`, merga, publicera produktion, röktesta inbäddningen. Kvar från UX-granskningen: markera ändrade antal i tabellen och en ångra när en sort tas bort.

## 2026-10-16 (inbäddning, natt)
- Henric (kort HENRIC-3498): "Gör färdigt CCC och ge till Bertil och SK". Bertil = Bertil Ahlin, Arvika kommun; SK = Smarta Kartan, Vasco Keppel Hesselink på Kollaborativ ekonomi Göteborg.
- Demi: inbäddningsläge. `?inbaddad=1` döljer sidhuvud, sidfot, källtabell och metodavsnitt och visar en rad med länk till samma uträkning på hela sidan; uträkningen, stegen och de ändringsbara talen står kvar. Kopierade länkar pekar på hela sidan. iframe-raden står i README under "Embed it". Provat i en iframe på en värdsida och på 420 px bredd, granskat (inga fynd), publicerat.
- Fynd vid publiceringen: första hämtningen av den nya `state.js?v=…` en minut efter `wrangler pages deploy` gav den gamla filen, medan HTML:en redan var ny. Sidan kraschade i den webbläsaren, och webbläsaren sparar filen i fyra timmar. Någon minut senare gav samma adress rätt fil. Stämpeln skyddar alltså inte mot att Pages inte hunnit sprida filerna. Inte åtgärdat; se Nästa.
- `feature/webapp` mergad till `main`, så att GitHub-länken i sidfoten visar koden.
- → Väntar på Henric: licens (README säger "To be decided", sidan säger "öppen kod"), och om något av besluten nedan ska ändras innan Bertil och Vasco får länken.
- → Nästa: `bin/deploy.sh` ska vänta tills varje stämplad fil på ccc.henricbarkman.se har det nya innehållet innan den säger klart (eller publicera filerna före HTML:en). Sedan engelska, och den norska skidlånestudien om Henric laddar upp den.

## 2026-10-01 (hyrt, lånat, på plats)
- Henric: dela upp hyrt och lånat igen och lägg till lån på plats. Hälften av resan räknas på besöket. Bilandel 68 % ur resvaneundersökningen. Föremål per besök för hela listan. Snabblånen ska räknas. Ingen barnkategori; skridskor om det går att säga ärligt.
- Demi: fem sätt i meningen: köpts second hand 50 %, hyrts ut 50 % (antagande), lånats ut 25 % (Karlstads universitet, RISE, CICERO), lånats ut på plats 25 % utan resor, lagats. Nytt steg "Andel av resan som räknas på besöket", 50 % (Schibsted 2023, Johnson och Plepys 2021, RISE 2020), som också gäller butiksresorna som dras av. Bil 68 % (Trafikanalys 2025). Föremål per besök för hela listan när listan har flera sorter; stegen säger när det gäller i stället för sortens eget tal. Snabblån och skollån räknas som lån på plats. Skridskor 11,8 kg som undre gräns (Vestblad 2016). Utredningen i `docs/research-factors-2026-09-30.md`, avsnitt 7; besluten i README.
- Talen: ett skidlån −2,10 → −1,03 kg; familj som hade köpt +8,83; hyrt −0,20; på plats +0,56. Startsidan 4,8 → 5,1 ton. 1 000 begagnade böcker −143 → +20 kg; 1 000 lånade böcker −297 → −311 kg.
- → Nästa: läs den norska skidlånestudien (J. Cleaner Production 2025) om Henric laddar upp den; sedan inbäddning för Arvika och Smarta Kartan.

## 2026-09-30 (lån)
- Henric: böcker ja, men biblioteken ligger nära så bilandelen är lägre. Ett lån räknas som en del av ett nyköp: "ett lån ersätter 1 åttondels nyköp", kanske närmare en sjättedel. Kolla Fritidsbankens rapporter om hur mycket ett lån ersätter.
- Demi: ett lån ersätter 1/L av ett nyköp, med L per sort ur källor (skidor 9 enligt RISE, inte 6: egna skidor används 7,5 till 10 gånger). Böcker 0,56 kg (Bokbranschens klimatinitiativ 2025), bilandel 38 % till biblioteket (Novus 2018), viktat efter besök när listan blandar böcker och annat. Korta lån blir minus med utgångsvärdena; sidan visar vid vilken bilandel det vänder. Granskad: den viktade bilandelen, texten när det blir minus och spannet med egna värden rättade. Provat i Firefox och Chromium.
- Fritidsbanken: skidornas 1/9 stöds (1,7 lån per par och år). Låntagarna själva säger 25 % (n = 427, Karlstads universitet 2023) och 30 % (RISE 2020) att de annars hade köpt, mot 50 % i verktyget. Står i källtexten; värdet oändrat.
- → Väntar på Henric: ska andelen för lån sänkas från 50 % till 30 %?
- → Sedan: föremål per besök.

## 2026-09-30 (granskning)
- Henric: kör flera granskare, kod, användare, metod och klimatfaktorerna. Alla delar ska vara tipp topp.
- Demi: fem granskare (kod, användare, metod, faktorer i två delar). Rättat:
  - Metod: hyrt, lånat och lagat betalar nu resorna utöver ett butiksbesök även för den del som ersätter ett nyköp (loggat i README). Texterna om lagningsandelen, driften och vad som inte räknas stämmer nu med källorna.
  - Faktorer: kläder 5,2–23,2 kg (ADEME, råvara till butik) i stället för Mistras hela livet; mobiler 55 kg (IVL), datorer 182 kg (ADEME/Arcep 2025) med 89 kg som lägst; tv 328 kg; skidor 29 kg (RISE); köksapparater 36,6 kg; bord 60,1–80,2 kg; elcyklar som egen sort. Lagning av datorer och tv har källsatta värden. ADEME-källorna har rätt årtal.
  - Användare: "+ fler" hittar inte på ett antal, summarader och okända sorter förklaras, redigeringsrutan och skärmläsare fungerar bättre, förklaring av koldioxidekvivalenter.
  - Kod: publiceringsskriptet stoppar varje ostämplad filadress.
- → Väntar på Henric: böcker (svensk källa 0,53 kg gör böcker negativa med standardresorna) och om ett lån ska räknas som ett halvt nyköp (RISE räknar per sak i utlåningen, inte per lån).
- → Sedan: föremål per besök.

## 2026-09-30 (natt)
- Henric: kan CCC inte läsa Excel direkt? Lånat och hyrt ger samma resultat, en kategori. Saknar lagat.
- Demi: Excel (.xlsx, .xls) och .ods läses direkt i webbläsaren; läsaren laddas bara när ett kalkylark väljs, och rapporten säger vilket blad som lästes. Hyrt och lånat är ett sätt, "hyrts eller lånats"; gamla länkar med lånat fungerar. Provat i Firefox och Chrome.
- Henric (senare): 82 % för lagning av kläder är rimligt.
- Demi: "lagats" som tredje sätt. Andelen som ersätter ett nyköp sätts per sort: 82 % för kläder (WRAP 2025, IVL), 50 % för resten. Själva lagningen blir ett eget steg: reservdelar och material räknas för varje lagad sak (0,1 kg per plagg, 3 kg per mobil, 0,2 kg som antagande där källa saknas). Beslutet står under Method decisions i README. Utredningen finns i `docs/research-repair-2026-09-30.md`.
- → Nästa: föremål per besök (för lagning har Privett mätt 1,4 per besök på reparationskaféer).

## 2026-09-30 (sen kväll)
- Henric: knappen "Lägg till en sorts produkt" gick inte att trycka på, och rubrikerna syntes utan uträkning. Ja till att kunna ladda upp en lista.
- Demi: orsaken var cache, inte knappen. Domänen henricbarkman.se låter webbläsare spara .js i fyra timmar medan HTML alltid hämtas färsk, så ny HTML körde gammal JS och kraschade. `bin/deploy.sh` stämplar nu varje filadress med ett fingeravtryck, och allt som bygger på uträkningen är dolt tills den finns. Knappen är nu ett tomt fält i meningen ("+ fler"). Listinläsning (CSV, mall att hämta), där varje rad visas med vad den räknades som. Granskad, fem tysta tapp rättade. Publicerad och provad i Firefox och Chrome.
- → Nästa: utred föremål per besök. Fler sorter i verktyget om listorna visar vad butikerna faktiskt har (lampor, leksaker, husgeråd).

## 2026-09-30 (kväll)
- Henric: spannet i rubriken blir tokigt, utgå från ett mittenvärde (~10 kg per plagg) om användaren inte vet mer. Hur gör man med flera sorters produkter? Listan såg knäpp ut när den öppnades.
- Demi: ett typiskt värde per kategori (kläder 9 kg enligt Myrorna/Erikshjälpen, annars mitten av källans spann), spannet som en rad under resultatet. Meningen tar flera sorters produkter; resor räknas som besök per sort. Rättade listans upprepade pil och jättestora alternativ. Granskad, ett decimalfel i redigeringsrutorna rättat. Publicerad.
- → Nästa: utred föremål per besök. Uppladdning av en lista (CSV) för butiker med många sorter, om rad-för-rad blir för trögt.

## 2026-09-30 (eftermiddag)
- Henric: namnet CCC på ccc.henricbarkman.se, inget om Swinga, 50 % och 0,17 gäller. Prototypen kändes för mobilanpassad, den används mest på dator.
- Demi: datorlayout med resultatet i en fast panel bredvid frågan och stegen. Adversariell granskning: länkparametrar gick att få att krascha sidan eller ge fel resultat, avrundning dolde värdet som räknades; allt rättat och provat i webbläsare. Drift för annat än kläder märkt som antagande. Publicerad på Cloudflare Pages.
- → Nästa: utred antagandena om föremål per besök (Henric: "nästa steg"). Sedan inbäddningsläge för Arvika och Smarta Kartan, engelska, CSV-uppladdning.

## 2026-09-30
- Demi: utredde swinga.coop/calculator (AgentiveHub-skriptet 404, GPT-länken har 0 i stället för O). Ingen gammal kod finns.
- Henric: bygg nytt från formlerna, under henricbarkman.se, hans egen stil, transparent uträkning.
- Demi: statisk prototyp i `app/` (ingen byggprocess) på `feature/webapp`. Alla tal källsatta (`docs/research-factors-2026-09-30.md`); kategorier utan citerbar källa strukna.
- Fynd: kläder 1–20 kg per plagg ger lågt netto nära noll (22 kg för 1 200 plagg), resorna för den icke-ersättande andelen äter upp den låga nyttan.
- → Nästa: väntar på Henric: namn/adress (klimatnytta.henricbarkman.se), Swinga i sidfoten, ersättningsandel 50 % eller Blockets 40 %, bilfaktor 0,17 (NV, inkl. bränsleproduktion) eller 0,138. Sedan: tester mot handräknade exempel, granskning, deploy till Cloudflare Pages, inbäddningsläge.
