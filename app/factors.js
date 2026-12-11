// Factor table for the calculator. Every value the user sees comes from here,
// and every value carries its provenance:
//   kind: 'source'      published figures, listed in `sources`, with `note` on how they were read
//   kind: 'assumption'  a default the method sets, with the reasoning in `why`
//   kind: 'example'     a placeholder until a source is added; shown as such in the UI
// Change a number here and the page, the copied text and the source table follow.
// Research behind every figure: docs/research-factors-2026-09-30.md.

// ADEME's product values, from Base Carbone. The year is the one the value was
// made, which differs between products; Impact CO2 shows the same values today.
const baseCarbone = (year) => ({
  title: 'Base Carbone',
  org: 'ADEME (franska miljömyndigheten)',
  year,
  url: 'https://data.ademe.fr/datasets/base-carboner',
});
const BC_2014 = baseCarbone(2014);
const BC_2018 = baseCarbone(2018);
const BC_2019 = baseCarbone(2019);
const IMPACT_CLOTHES = { title: 'Impact CO2, kläder', org: 'ADEME (franska miljömyndigheten)', year: 2018, url: 'https://impactco2.fr/outils/habillement' };
// Phones, laptops and TVs were recalculated by ADEME and Arcep in 2025.
const IMPACT_DIGITAL = { title: 'Impact CO2, digitala produkter', org: 'ADEME och Arcep', year: 2025, url: 'https://impactco2.fr/outils/numerique' };
const IVL_IT = { title: 'Klimatfördelar med återbruk av IT-produkter', org: 'IVL Svenska Miljöinstitutet', year: 2020, url: 'https://ivl.diva-portal.org/smash/get/diva2:1552248/FULLTEXT01.pdf' };
const MISTRA = { title: 'Environmental assessment of Swedish clothing consumption', org: 'Mistra Future Fashion, RISE och Chalmers', year: 2019, url: 'https://research.chalmers.se/publication/514322/file/514322_Fulltext.pdf' };
const ECF = { title: 'Cycle more often 2 cool down the planet', org: 'European Cyclists’ Federation', year: 2011, url: 'https://www.bizkaia.eus/fitxategiak/07/Mediateka/5_ECF_Quantifying%20CO2%20saving%20of%20cycling.pdf' };
const RISE_FRITIDSBANKEN = { title: 'Utvärdering av fritidsbanker', org: 'RISE', year: 2020, url: 'https://www.fritidsbanken.se/wp-content/uploads/2020/01/Utvardering-av-fritidsbanker_RISE_rapport.pdf' };
// How long furniture and electronics are used by their first owner, for rentals of a year or more.
const RISE_MOBEL = { title: 'Hållbarhetsanalys av cirkulära möbelflöden', org: 'RISE', year: 2017, url: 'https://www.diva-portal.org/smash/get/diva2:1171159/FULLTEXT01.pdf' };
const WIESER = { title: 'The consumers’ desired and expected product lifetimes', org: 'Wieser, Tröger och Hübner, PLATE-konferensen', year: 2015, url: 'https://vbn.aau.dk/ws/files/242237356/PLATE_2015_proceedings.pdf' };
const EEB = { title: 'Coolproducts don’t cost the earth', org: 'European Environmental Bureau', year: 2019, url: 'https://eeb.org/wp-content/uploads/2019/09/Coolproducts-report.pdf' };
const UBA_2016 = { title: 'Einfluss der Nutzungsdauer von Produkten auf ihre Umweltwirkung', org: 'Umweltbundesamt, Tysklands miljömyndighet', year: 2016, url: 'https://www.uba.de/system/files/medien/378/publikationen/texte_11_2016_einfluss_der_nutzungsdauer_von_produkten_obsoleszenz.pdf' };
// Uses per owned bike, worked out from national totals.
const NV_ELCYKEL = { title: 'Elcykling, vem, hur och varför?', org: 'Naturvårdsverket', year: 2019, url: 'https://www.naturvardsverket.se/globalassets/media/publikationer-pdf/6800/978-91-620-6894-3.pdf' };
const BIKE_SALES = { title: 'Antal sålda cyklar och elcyklar', org: 'Svensk Cykling, i Miljöbarometern', year: 2017, url: 'https://2030.miljobarometern.se/nationella-indikatorer/bilen/antal-salda-cyklar-och-elcyklar-b1l/table/' };
const SCHIBSTED_2023 = { title: 'The Second Hand Effect Report', org: 'Schibsted', year: 2023, url: 'https://assets.ctfassets.net/9qowtvvo5be7/77HjGUIilek5wIlvIeGkhg/df89f84ef9549d595ca0521a01db97d2/Public_Schibsted-The-Second-Hand-Effect-Report-2023_14-june2024.pdf' };
const JOHNSON_PLEPYS = { title: 'Product-Service Systems and Sustainability: Analysing the Environmental Impacts of Rental Clothing', org: 'Johnson och Plepys, Lunds universitet, Sustainability', year: 2021, url: 'https://doi.org/10.3390/su13042118' };
const KAU_2023 = { title: 'Fritidsbankens betydelse för barns och ungas idrott och fritid', org: 'Karlstads universitet', year: 2023, url: 'https://www.fritidsbanken.se/wp-content/uploads/2023/04/Presentation-fritidsbanker-24-april-2023.pdf' };
const CICERO_2021 = { title: 'Bærekraftig deling i norske kommuner: status og nye muligheter', org: 'CICERO, Julsrud', year: 2021, url: 'https://hdl.handle.net/11250/2737245' };
const VESTBLAD = { title: 'Cirkulerande återanvändning av sportartiklar', org: 'Vestblad, Karlstads universitet', year: 2016, url: 'https://kau.diva-portal.org/smash/get/diva2:940899/FULLTEXT01.pdf' };
// Added 2026-12-11 with small power tools, smaller furnishings, lamps, vacuum
// cleaners and tablets. Research: docs/research-categories-2026-12-11.md.
const IMPACT_APPLIANCES = { title: 'Impact CO2, elektriska apparater', org: 'ADEME (franska miljömyndigheten)', year: 2018, url: 'https://impactco2.fr/outils/electromenager' };
const RESTART = { title: 'Restarters.net, utsläpp per sorts produkt', org: 'The Restart Project', year: 2021, url: 'https://github.com/TheRestartProject/restarters.net/blob/master/database/migrations/2021_08_13_000439_update_lca_unpowered_categories.php' };
const LOT_IMPACT = { title: 'How we calculate our impact', org: 'Library of Things, London', year: 2023, url: 'https://www.libraryofthings.co.uk/blog/how-we-calculate-our-impact' };
const LOT_NESTA = { title: 'Library of Things: Independent evaluation', org: 'Lewis, Jones och Davis för Nesta', year: 2019, url: 'https://media.nesta.org.uk/documents/Library_of_Things_-_Evaluation_Report.pdf' };
const RK_DK_2025 = { title: 'Klimaeffekten af genbrug', org: 'Norion för Røde Kors Danmark', year: 2025, url: 'https://www.rodekors.dk/sites/rodekors.dk/files/2025-09/Fortr%C3%A6ngt%20CO2e_R%C3%B8deKors_Rapport.pdf' };
const NV_TEXTIL = { title: 'Klimatdata för textilier', org: 'Roos och Larsson, Swerea IVF, för Naturvårdsverket', year: 2018, url: 'https://www.naturvardsverket.se/globalassets/amnen/textil/rapport-klimatdata-for-textilier-swerea-2018.pdf' };
const CASAMAYOR = { title: 'Comparative life cycle assessment of LED lighting products', org: 'Casamayor, Su och Ren, Lighting Research & Technology', year: 2018, url: 'https://eprints.whiterose.ac.uk/id/eprint/163488/7/PubSub9107_Su.pdf' };
const LEDVANCE = { title: 'Product Environmental Profile LEDV-00082', org: 'Ledvance', year: 2026, url: 'https://ledvance.com/media/resource/original/asset-13395733.pdf' };
// Added 2026-12-11 with children's clothes and toys.
const HENRIKSEN = { title: 'Life Cycle Assessment: small scale and large scale manufacturing of textile toys', org: 'Malin Henriksen, projektarbete vid SLU', year: 2024, url: 'https://stud.epsilon.slu.se/19762/1/henriksen-m-20240307.pdf' };

// Share of circulations that replace a new purchase, one per method. Henric
// 2026-10-01: renting and lending are asked differently and answer differently,
// so they are separate methods again. Research: docs/research-factors-2026-09-30.md, section 7.
const SHARE_SECONDHAND = {
  value: 50,
  kind: 'source',
  sources: [
    SCHIBSTED_2023,
    { title: 'The Second-hand Effect Report 2025', org: 'Vend', year: 2025, url: 'https://via.tt.se/files/3235399/4570156/434939/sv' },
  ],
  note: '50 procent är Blockets mätning 2023: hälften av köpen ersatte ett nyköp. För möbler och hem var det 41 procent. I mätningen 2025 var snittet 40 procent (s. 16), med en något ändrad fråga.',
  why: 'Alla second hand-köp ersätter inte ett nyköp. Något är billigare och köps därför i onödan, något hade aldrig köpts alls.',
};
const SHARE_RENT = {
  value: 50,
  kind: 'assumption',
  why: 'Hälften, som för second hand, eftersom mätningarna för uthyrning spretar. Hos en uthyrare av festklänningar i Stockholm sa kunderna att 70 procent av hyrorna ersatte ett köp, men företagets egna siffror gav 33 procent (Johnson och Plepys 2021, 57 svar). Library of Things i London, som hyr ut verktyg och apparater per dag, räknade med 25 procent och höjde till 50 procent 2024 efter en ny enkät, utan att redovisa hur den gjordes. Svenska studier av uthyrning mellan privatpersoner antar 25 till 50 procent (Martin m.fl. 2019).',
};
const SHARE_BORROW = {
  value: 25,
  kind: 'source',
  sources: [KAU_2023, RISE_FRITIDSBANKEN, CICERO_2021],
  note: 'Mätt bland dem som lånar gratis. I en enkät 2022 bland 427 unga låntagare på 52 fritidsbanker sa 25 procent att de annars hade köpt utrustningen, och 48 procent att de hade låtit bli aktiviteten (Karlstads universitet, bild 14). I RISE utvärdering av Fritidsbanken svarade 30 procent att de annars hade köpt (s. 22). I Norge svarade ungefär 83 personer som lånat gratis att de annars hade köpt nytt (23 procent), köpt begagnat (29), lånat av någon de känner (33), hyrt någon annanstans (11) eller låtit bli (34), med flera svar möjliga (CICERO 2021, tabell 3.12). Bara den norska frågan skiljer på nytt och begagnat.',
};
const SHARE_ONSITE = {
  value: 25,
  kind: 'assumption',
  why: 'Ingen har mätt hur ofta ett lån på plats ersätter ett köp. Samma andel som för lån att ta med hem används (Karlstads universitet 2023, RISE 2020). En skridskodag med skolan ersätter troligen fler köp än en prova på-dag, där många aldrig hade köpt något alls.',
};

export const METHODS = {
  secondhand: {
    id: 'secondhand',
    label: 'köpts second hand',
    replacementShare: SHARE_SECONDHAND,
    tripsPerCirculation: {
      value: 2,
      kind: 'assumption',
      why: 'En resa dit och en hem. Den som köper second hand gör en tur och retur per köp.',
    },
  },
  // Renting and lending were one method from 2026-09-30 to 2026-10-01. The id
  // stays 'rent', so old links with hur=rent keep the share they had.
  rent: {
    id: 'rent',
    label: 'hyrts ut',
    loan: true,
    replacementShare: SHARE_RENT,
    tripsPerCirculation: {
      value: 4,
      kind: 'assumption',
      why: 'Två turer och returer: en för att hämta, en för att lämna tillbaka.',
    },
  },
  borrow: {
    id: 'borrow',
    label: 'lånats ut',
    loan: true,
    // Books lent are lent by a library, which people live close to.
    libraryCarShare: true,
    replacementShare: SHARE_BORROW,
    tripsPerCirculation: {
      value: 4,
      kind: 'assumption',
      why: 'Två turer och returer: en för att hämta, en för att lämna tillbaka.',
    },
  },
  // Loans used where they are lent: skates at the rink, life jackets at the
  // beach, Fritidsbanken's snabblån (used where lent; its ordinary loans are
  // taken home, so 'borrow') and school loans.
  onsite: {
    id: 'onsite',
    label: 'lånats ut på plats',
    loan: true,
    replacementShare: SHARE_ONSITE,
    tripsPerCirculation: {
      value: 0,
      kind: 'assumption',
      why: 'Den som lånar på plats är redan där, på isbanan, stranden eller skolans idrottsdag. Lånet ger ingen extra resa.',
    },
  },
  // Research and the choice of shares: docs/research-repair-2026-09-30.md.
  repair: {
    id: 'repair',
    label: 'lagats',
    tripsPerCirculation: {
      value: 4,
      kind: 'assumption',
      why: 'Två turer och returer: en för att lämna in, en för att hämta. Ingen källa mäter resorna till en lagningsverkstad. På ett reparationskafé väntar man ofta medan det lagas, och då blir det två.',
    },
  },
};

const WRAP_2025 = { title: 'Displacement Rates Untangled', org: 'WRAP', year: 2025, url: 'https://www.wrap.ngo/sites/default/files/2025-02/WRAP-Textiles-2030-Displacement-rate-report-REV1.pdf' };
const IVL_2025 = { title: 'Environmental impact of circular e-businesses in the clothing sector', org: 'IVL Svenska Miljöinstitutet', year: 2025, url: 'https://ivl.diva-portal.org/smash/get/diva2:1960643/FULLTEXT02.pdf' };
const PRIVETT = { title: 'Potential impact of UK Repair Cafés on the mitigation of greenhouse gas emissions', org: 'University of Surrey', year: 2018, url: 'https://frc.cfsd.org.uk/wp-content/uploads/2019/11/Impact-of-UK-Repair-Cafe%CC%81s-on-GHG-emissions_v15_SP.pdf' };
const FAIRPHONE = { title: 'Life Cycle Assessment of the Fairphone 5', org: 'Fraunhofer IZM', year: 2024, url: 'https://www.fairphone.com/wp-content/uploads/2024/09/Fairphone5_LCA_Report_2024.pdf' };
const JRC_PHONES = { title: 'Guidance for the Assessment of Material Efficiency: Application to Smartphones', org: 'EU-kommissionens forskningscentrum JRC', year: 2020, url: 'https://publications.jrc.ec.europa.eu/repository/bitstream/JRC116106/jrc116106_jrc_e4c_task2_smartphones_final_publ_id.pdf' };

// Share of repairs that replace a new purchase. Henric 2026-09-30: 82 % for
// clothes, where it is measured, and 50 % for everything else, where it is not.
// Neither figure accounts for how long the repaired item then lasts.
const REPAIR_SHARE_CLOTHES = {
  value: 82, kind: 'source', sources: [WRAP_2025, IVL_2025],
  note: 'WRAP frågade 721 kunder hos tre brittiska lagningsföretag för kläder 2024: 82 procent av lagningarna ersatte ett nyköp (s. 27). IVL använder samma andel i ett räkneexempel. Mätningen frågar om köpet, inte om hur länge det lagade plagget sedan håller. En tidigare enkät från WRAP 2022 gav 51 procent.',
};
const REPAIR_SHARE_OTHER = {
  value: 50, kind: 'assumption',
  why: 'Hälften är samma andel som för second hand, och samma som reparationskaférörelsens beräkningar (Restart Project) använder. Den enda mätningen utanför kläder, på brittiska reparationskaféer (Privett 2018), gav 88 procent, men räknade inte med att en lagad sak kan hålla kortare tid än en ny.',
};

// kg CO2e for the repair itself: spare parts and material. Charged to every
// repaired item, because the parts are new material that buying new would not
// have added. The workshop's premises and energy are in operations, not here.
const repairSmall = (what, extra = '') => ({
  value: 0.2, kind: 'assumption',
  why: `Snittet för en lagning på brittiska reparationskaféer (Privett 2018), där hälften av lagningarna inte behövde några reservdelar alls. Ingen källa mäter lagning av ${what}. Byts en skärm, ett nätaggregat eller en motor blir det 4 till 5,5 kg: ändra då värdet.${extra}`,
});

const perVisit = (value, why) => ({ value, kind: 'assumption', why });

// LCA is kg CO2e for one newly produced item. `value` is the typical item the
// calculation uses; `low` and `high` are the span the sources give, shown next to
// the result so the uncertainty stays visible without making the headline a range.
// Categories without a citable per-item figure (tents, bookshelves, prams, rugs,
// mirrors) are left out rather than guessed. Proposals that were not built, and
// why: docs/research-categories-2026-12-11.md.
//
// `group` is the heading the type stands under in the lists that choose a type.
// The lists show the groups in GROUPS order; a group not named there comes
// last, so a new type needs only its own group line, never a change to the page.
export const GROUPS = ['Kläder och skor', 'Möbler och inredning', 'Elektronik', 'Hem och verktyg', 'Fritid och sport', 'Böcker'];
export const CATEGORIES = [
  {
    id: 'klader', group: 'Kläder och skor', plural: 'kläder', singular: 'ett nytt klädesplagg',
    lca: {
      value: 9, low: 5.2, high: 23.2, kind: 'source',
      sources: [
        { title: 'Hållbarhetsrapport 2025', org: 'Myrorna', year: 2025, url: 'https://www.myrorna.se/app/uploads/hallbarhetsrapport-2025.pdf' },
        { title: 'Vårt miljöuppdrag', org: 'Erikshjälpen', year: 2025, url: 'https://erikshjalpen.se/en/about-erikshjalpen-second-hand/our-commitments/vart-miljouppdrag/' },
        IMPACT_CLOTHES,
        MISTRA,
      ],
      typical: 'Svenska second hand-kedjors schablon per plagg (Myrorna, Erikshjälpen), som de hänvisar till Naturskyddsföreningen. Vad siffran räknar med anges inte.',
      note: 'Spannet är ADEME:s värden från råvara till butik: en t-shirt 5,2 och ett par jeans 23,2 kg. Tyngre plagg ligger över, en kappa 85,8 kg. Mistra Future Fashion anger 1 kg för ett par strumpor till 20 kg för en jacka, men räknar då med hela livet, tvätt och resor till butiken inräknade.',
    },
    itemsPerTrip: {
      value: 2.5, kind: 'source',
      sources: [MISTRA],
      note: 'Studien räknar med två till tre plagg per besök (s. 54). Här används mitten.',
    },
    loansPerPurchase: {
      value: 8, low: 5, high: 24, kind: 'source', sources: [IVL_2025, MISTRA],
      typical: 'Mitten av de fyra plaggen.',
      note: 'Ett lån räknas som en månad, som i IVL:s exempel på en hyrtjänst för vardagskläder: en klänning används 4 gånger under lånet, en t-shirt 6, ett par jeans 10 och en jacka 15 (s. 16). Ett eget plagg används i Sverige 26 gånger om det är en klänning, 30 en t-shirt, 140 en jacka och 240 ett par jeans (Mistra, s. 55). Ett lån blir då 1/5 till 1/24 av ett köp.',
    },
    repairShare: REPAIR_SHARE_CLOTHES,
    repairKg: { value: 0.1, kind: 'source', sources: [IVL_2025, PRIVETT], note: 'Tråd och knappar väger några gram enligt IVL. En ny dragkedja är 0,35 kg och en lapp 0,08 kg enligt Privett. 0,1 kg är ett avrundat mellanläge.' },
    spread: 'En t-shirt och ett par jeans hamnar långt ifrån varandra, och en kappa ännu längre. Material och vikt avgör mest.',
    clothes: true,
  },
  {
    // Henric 2026-12-11: "Ja, låt det bli en egen sort", reversing the
    // 2026-10-01 decision against a children's category. Repair share, loans
    // and operations follow adult clothes, where no source says otherwise.
    id: 'barnklader', group: 'Kläder och skor', plural: 'barnkläder', singular: 'ett nytt barnplagg',
    lca: {
      value: 2.8, low: 2.8, high: 12.7, kind: 'source', sources: [RK_DK_2025, BC_2018],
      typical: 'Röda Korsets värde för ett barnplagg, i snitt 215 gram.',
      note: 'Tillverkning och frakt till butik, uträknat ur stickprov i Röda Korsets butiker i Danmark: 41 barnplagg i 21 underkategorier vägde i snitt 215 gram och gav 2,8 kg per plagg (s. 14 och 22). Tillverkningen räknas där som samma tillägg för varje gram, så värdet följer mest vikten. Ett vuxenplagg i samma stickprov vägde 389 till 397 gram, så ett barnplagg väger ungefär 55 procent av ett vuxenplagg. Spannet är ADEME:s t-shirt (5,2 kg) och jeans (23,2 kg) skalade med den andelen: ungefär 2,8 och 12,7 kg. Det är en uträkning, inte en mätning av barnplagg.',
    },
    itemsPerTrip: {
      value: 2.5, kind: 'source',
      sources: [MISTRA],
      note: 'Samma tal som för kläder: studien räknar med två till tre plagg per besök (s. 54). Ingen källa mäter det för barnkläder.',
    },
    loansPerPurchase: {
      value: 8, kind: 'assumption',
      why: 'Samma tal som för vuxenkläder, där ett lån räknas som en månad och ersätter 1/5 till 1/24 av ett köp (IVL 2025 och Mistra Future Fashion 2019). Ingen källa mäter hur många gånger ett barnplagg används innan barnet växer ur det. Växer barnet ur ett eget plagg efter några månader används det färre gånger, och då ersätter ett lån en större del av ett köp: sänk då talet.',
    },
    repairShare: REPAIR_SHARE_CLOTHES,
    repairKg: { value: 0.1, kind: 'source', sources: [IVL_2025, PRIVETT], note: 'Samma som för kläder. Tråd och knappar väger några gram enligt IVL. En ny dragkedja är 0,35 kg och en lapp 0,08 kg enligt Privett. 0,1 kg är ett avrundat mellanläge.' },
    spread: 'Spannet går från en t-shirt till ett par jeans i barnstorlek. Vikten avgör mest: lättare plagg som bodys ligger troligen under spannet, en vinteroverall över.',
    clothes: true,
  },
  {
    id: 'skor', group: 'Kläder och skor', plural: 'par skor', singular: 'ett nytt par skor',
    lca: { low: 13.4, high: 18.7, kind: 'source', sources: [BC_2018], note: 'Tillverkning fram till butik. Läderskor 13,4, textilskor 17,3 och sportskor 18,7 kg.' },
    itemsPerTrip: perVisit(1, 'Skor köps oftast ett par i taget.'),
    loansPerPurchase: {
      value: 10, kind: 'assumption',
      why: 'Skor som hyrs eller lånas är oftast sådana man sällan behöver: pjäxor, bowlingskor, finskor till en fest. Ett eget par sådana används kanske tio gånger, ungefär som ett par egna skidor (RISE: 7,5 till 10 gånger). Ingen källa mäter det. Vardagsskor används omkring 100 dagar per par enligt EU:s beräkningsregler för skor och kläder (PEFCR 2025).',
    },
    repairShare: REPAIR_SHARE_OTHER,
    repairKg: repairSmall('skor'),
    spread: 'Läderskor ligger lägst och sportskor högst.',
  },
  {
    id: 'stolar', group: 'Möbler och inredning', plural: 'stolar', singular: 'en ny stol',
    lca: { value: 24.8, typical: 'ADEME:s värde för en trästol med klädsel, mitt i spannet.', low: 18.6, high: 34.4, kind: 'source', sources: [BC_2018], note: 'Tillverkning fram till butik. Trästol 18,6, trä med klädsel 24,8 och plaststol 34,4 kg.' },
    itemsPerTrip: perVisit(2, 'Stolar hämtas ofta två eller fler åt gången.'),
    loansPerPurchase: {
      value: 10, low: 3, high: 15, kind: 'source', sources: [RISE_MOBEL],
      typical: 'En stol som används i tio år.',
      note: 'Ett lån räknas som en hyra på ett år, den kortaste som möbler och elektronik brukar hyras ut för. En kontorsstol slängs efter ungefär tio år, och i offentlig verksamhet används den i 15 (s. 11 och 12). En hyra på tre år ersätter ungefär 1/3 av ett köp. Hyr ni ut stolar till fester över en dag är ett lån en mycket mindre del: ändra då talet.',
    },
    repairShare: REPAIR_SHARE_OTHER,
    repairKg: repairSmall('stolar'),
    spread: 'En enkel trästol ligger lägst, en plaststol högst.',
  },
  {
    id: 'soffor', group: 'Möbler och inredning', plural: 'soffor', singular: 'en ny soffa',
    lca: { low: 179, high: 198, kind: 'source', sources: [BC_2018], note: 'Tillverkning fram till butik. Textilklädd 179, läder 182 och bäddsoffa 198 kg.' },
    itemsPerTrip: perVisit(1, 'En soffa är alltid en egen resa.'),
    loansPerPurchase: {
      value: 9, low: 5, high: 15, kind: 'source', sources: [WIESER, RISE_MOBEL],
      typical: 'En soffa som används i 8,6 år.',
      note: 'Ett lån räknas som en hyra på ett år, den kortaste som möbler och elektronik brukar hyras ut för. En soffa används i 8,6 år innan den ställs undan, lämnas vidare eller slängs, enligt en österrikisk enkät (Wieser m.fl., s. 389). RISE räknar i ett exempel med 5 år (s. 5), andra studier med 15.',
    },
    repairShare: REPAIR_SHARE_OTHER,
    repairKg: repairSmall('soffor', ' Att klä om en soffa ingår inte, och kan bli betydligt mer.'),
    spread: 'Stomme, stoppning och klädsel står för det mesta. En bäddsoffa ligger högst.',
  },
  {
    id: 'bord', group: 'Möbler och inredning', plural: 'bord', singular: 'ett nytt bord',
    lca: {
      value: 60.1, low: 60.1, high: 80.2, kind: 'source',
      typical: 'Ett representativt bord enligt ADEME.',
      sources: [BC_2018],
      note: 'Tillverkning fram till butik. Ett representativt bord 60,1 och ett massivt träbord 80,2 kg.',
    },
    itemsPerTrip: perVisit(1, 'Ett bord är oftast en egen resa.'),
    loansPerPurchase: {
      value: 9, low: 7, high: 15, kind: 'source', sources: [WIESER, RISE_MOBEL],
      typical: 'Ett skrivbord, som används i 8,8 år.',
      note: 'Ett lån räknas som en hyra på ett år, den kortaste som möbler och elektronik brukar hyras ut för. Ingen källa mäter hur länge ett matbord används. Ett skrivbord används i 8,8 år enligt en österrikisk enkät (Wieser m.fl., s. 389), och RISE räknar med ungefär sju år för kontorsmöbler (s. 13).',
    },
    repairShare: REPAIR_SHARE_OTHER,
    repairKg: repairSmall('bord'),
    spread: 'Ett massivt träbord ligger högre än ett genomsnittligt.',
  },
  {
    // Henric 2026-12-11: "mindre inredning borde vara med". Bounded by what the
    // one source carries: decor, glass and porcelain, home textiles. Lamps are
    // their own type, rugs, mirrors and pictures have no value yet.
    id: 'inredning', group: 'Möbler och inredning', plural: 'inredningsdetaljer', singular: 'en ny inredningsdetalj',
    lca: {
      value: 3.5, low: 2.2, high: 6.9, kind: 'source', sources: [RK_DK_2025, NV_TEXTIL],
      typical: 'Röda Korsets värde för prydnadssaker och annat till hemmet, i snitt 633 gram.',
      note: 'Prydnadssaker, glas och porslin, hemtextilier som gardiner, dukar och kuddar. Tillverkning och frakt till butik, uträknat ur stickprov i Röda Korsets butiker i Danmark: köksgeråd som glas och porslin 2,2 kg (466 gram i snitt), prydnadssaker och annat till hemmet 3,5 kg och hemtextilier 6,9 kg (537 gram) (s. 14 och 22). Lampor är en egen sort. Mattor, speglar och tavlor räknas inte hit, för dem finns inget värde. Svenska beräkningar av hemtextil ger mer, omkring 24 kg per kilo textil (Naturvårdsverket 2018, figur 8), alltså ungefär 13 kg för en gardin på ett halvt kilo.',
    },
    itemsPerTrip: perVisit(2.5, 'Samma tal som för kläder, där en studie räknar med två till tre plagg per besök (Mistra Future Fashion 2019). Ingen källa mäter det för inredning.'),
    loansPerPurchase: {
      value: 10, kind: 'assumption',
      why: 'Ett lån räknas som en hyra på ett år, som för möbler. Ingen källa mäter hur länge prydnadssaker, porslin och hemtextilier används. Tio år är samma som för en lampa. Hyrs dukar, vaser eller ljusstakar till en fest över en dag är ett lån en mycket mindre del: ändra då talet.',
    },
    repairShare: REPAIR_SHARE_OTHER,
    repairKg: repairSmall('inredning'),
    spread: 'Röda Korset lägger samma tillägg för tillverkningen på varje gram, så värdena följer mest vikten. En tung kruka eller en stor gardin ligger högre än en vas.',
  },
  {
    id: 'lampor', group: 'Möbler och inredning', plural: 'lampor', singular: 'en ny lampa',
    lca: {
      value: 15, low: 15, high: 129, kind: 'source', sources: [RESTART, CASAMAYOR],
      typical: 'Reparationskaférörelsens värde för en lampa på 2,68 kg, 14,96 kg avrundat (Restart Project).',
      note: 'Bord-, golv- och taklampor. Tillverkning. I en studie av två bordslampor med LED gav den ena 16,4 kg (2,1 kg tung) och den andra 129 kg (4,4 kg tung) (Casamayor m.fl. 2018, tabell 3).',
    },
    itemsPerTrip: perVisit(1, 'En lampa i taget.'),
    loansPerPurchase: {
      value: 10, kind: 'assumption',
      why: 'Ett lån räknas som en hyra på ett år, som för möbler. Ingen källa mäter hur länge en lampa i ett hem används. Tio år är ett antagande: en tillverkare räknar med tio års drift för en spotlight i en butik (Ledvance 2026, tabell 2).',
    },
    repairShare: REPAIR_SHARE_OTHER,
    repairKg: repairSmall('lampor'),
    spread: 'Vikten och elektroniken avgör mest. Spannet är brett: den tyngre lampan i studien gav åtta gånger så mycket som den lättare.',
  },
  {
    id: 'mobiler', group: 'Elektronik', plural: 'mobiltelefoner', singular: 'en ny mobiltelefon',
    lca: {
      value: 55, typical: 'IVL:s värde för en ny smarttelefon (s. 21), en svensk källa mitt i spannet.',
      low: 32.7, high: 79.3, kind: 'source', sources: [IVL_IT, FAIRPHONE, IMPACT_DIGITAL],
      note: 'Tillverkning fram till butik. Lågt: Fairphone 5, en telefon byggd för att släppa ut lite. Högt: ADEME:s och Arcep:s genomsnitt från 2025.',
    },
    itemsPerTrip: perVisit(1, 'En telefon i taget.'),
    loansPerPurchase: {
      value: 1.5, low: 1, high: 3, kind: 'source',
      sources: [EEB, { title: 'Nu lanseras Samsung Flex', org: 'Samsung Sverige', year: 2023, url: 'https://news.samsung.com/se/nu-lanseras-samsung-flex' }],
      typical: 'En hyra på två år av en telefon som används i tre.',
      note: 'Ett lån räknas som en hyra på två år, som när en mobil hyrs med abonnemang. En mobil används ungefär tre år (EEB, s. 18, och Apple räknar likadant). En hyra på två år ersätter då 2/3 av ett köp, alltså 1/1,5. Ett år ger 1/3, och tre år eller mer ett helt köp.',
    },
    repairShare: REPAIR_SHARE_OTHER,
    repairKg: { value: 3, low: 0.6, high: 14, kind: 'source', sources: [FAIRPHONE, JRC_PHONES, IVL_IT], typical: 'Ungefär en ny skärm enligt JRC:s tal.', note: 'Ett nytt batteri 0,6 kg och en hel skärmmodul 7,5 kg, med delen, frakten och omhändertagandet (Fairphone 5). Ur JRC:s tal blir en skärm ungefär 3 kg. IVL anger 14 kg för en telefonskärm.' },
    spread: 'Nästan allt kommer från tillverkningen av chip och skärm. Större och nyare modeller ligger högre.',
  },
  {
    id: 'datorer', group: 'Elektronik', plural: 'bärbara datorer', singular: 'en ny bärbar dator',
    lca: {
      value: 182, typical: 'ADEME:s och Arcep:s genomsnitt för en bärbar dator från 2025.',
      low: 89, high: 280, kind: 'source',
      sources: [{ title: 'MacBook Air (M4) Product Environmental Report', org: 'Apple', year: 2025, url: 'https://www.apple.com/environment/pdf/products/notebooks/M4_MacBook_Air_PER_March2025.pdf' }, IMPACT_DIGITAL, IVL_IT],
      note: 'Tillverkning fram till butik. Lågt: minsta MacBook Air, Apples 120 kg för hela livet utan användningen, som är ungefär en fjärdedel. Högt: IVL:s genomsnitt för bärbara datorer (s. 21).',
    },
    itemsPerTrip: perVisit(1, 'En dator i taget.'),
    loansPerPurchase: {
      value: 4.5, low: 1.5, high: 5, kind: 'source', sources: [EEB, UBA_2016],
      typical: 'En hyra på ett år av en dator som används i 4,5.',
      note: 'Ett lån räknas som en hyra på ett år, den kortaste som möbler och elektronik brukar hyras ut för. En bärbar dator används ungefär 4,5 år (EEB, s. 14), enligt tyska miljömyndigheten 5,1 år (s. 123). Företag hyr ofta i tre år, och då ersätter ett lån 1/1,5 av ett köp.',
    },
    repairShare: REPAIR_SHARE_OTHER,
    repairKg: {
      value: 8, low: 0.2, high: 60, kind: 'source', sources: [IVL_IT, PRIVETT],
      typical: 'Ungefär ett nytt batteri. Ingen källa mäter vilken lagning som är vanligast.',
      note: 'IVL anger ett nytt batteri 8, ett tangentbord 3, en laddare 3 och en skärm 60 kg (s. 21). Lägst: snittet på reparationskaféer, där hälften av lagningarna inte behövde reservdelar.',
    },
    spread: 'Skärmstorlek, minne och grafikkort styr. Tillverkningen står för det mesta.',
  },
  {
    id: 'tv', group: 'Elektronik', plural: 'tv-apparater', singular: 'en ny tv',
    lca: {
      value: 328, typical: 'ADEME:s och Arcep:s genomsnitt för en tv från 2025.',
      low: 328, high: 500, kind: 'source', sources: [IMPACT_DIGITAL, BC_2018],
      note: 'Tillverkning fram till butik. De äldre värdena från 2018 går efter skärmstorlek, 340 till 500 kg, där 500 kg gäller 49 tum och större.',
    },
    itemsPerTrip: perVisit(1, 'En tv i taget.'),
    loansPerPurchase: {
      value: 7, low: 2, high: 8, kind: 'source', sources: [WIESER, UBA_2016, IMPACT_DIGITAL],
      typical: 'En tv som används i sju år.',
      note: 'Ett lån räknas som en hyra på ett år, den kortaste som möbler och elektronik brukar hyras ut för. En tv används 7,3 år enligt en österrikisk enkät (Wieser m.fl., s. 389), 5,6 år enligt tyska miljömyndigheten (s. 25) och 8 år enligt ADEME. En hyra på tre år ersätter ungefär 1/2 av ett köp.',
    },
    repairShare: REPAIR_SHARE_OTHER,
    repairKg: { value: 5.5, low: 0.2, high: 5.5, kind: 'source', sources: [PRIVETT], typical: 'Ett nytt nätaggregat.', note: 'Ett nytt nätaggregat 5,5 kg. Lägst: snittet på reparationskaféer, där hälften av lagningarna inte behövde reservdelar.' },
    spread: 'Skärmstorleken avgör nästan allt.',
  },
  {
    id: 'surfplattor', group: 'Elektronik', plural: 'surfplattor', singular: 'en ny surfplatta',
    lca: {
      value: 83.9, typical: 'ADEME:s och Arcep:s genomsnitt för en surfplatta från 2025.',
      low: 40.9, high: 83.9, kind: 'source', sources: [IMPACT_DIGITAL, BC_2018],
      note: 'Tillverkning fram till butik. ADEME:s äldre värden från 2018: en liten surfplatta 40,9, en vanlig 63,2 och en med löstagbart tangentbord 82,2 kg, med en osäkerhet på 50 procent.',
    },
    itemsPerTrip: perVisit(1, 'En surfplatta i taget.'),
    loansPerPurchase: {
      value: 3, kind: 'source', sources: [IMPACT_DIGITAL],
      typical: 'En hyra på ett år av en surfplatta som används i tre.',
      note: 'Ett lån räknas som en hyra på ett år, den kortaste som möbler och elektronik brukar hyras ut för. ADEME räknar med att en surfplatta används i tre år. Lånas den ut en termin är ett lån en mindre del: ändra då talet.',
    },
    repairShare: REPAIR_SHARE_OTHER,
    repairKg: repairSmall('surfplattor'),
    spread: 'Skärmstorleken avgör mest: en liten surfplatta ligger på ungefär hälften av en stor.',
  },
  {
    // Henric 2026-12-11: cordless drills widened to small power tools. The id
    // stays 'borr', so old links with rader=borr.N keep working and open this type.
    id: 'borr', group: 'Hem och verktyg', plural: 'små elverktyg', singular: 'ett nytt litet elverktyg',
    lca: {
      value: 23.5, low: 23.5, high: 31.7, kind: 'source', sources: [BC_2019, RESTART, LOT_IMPACT],
      typical: 'ADEME:s värde för en sladdlös borrskruvdragare.',
      note: 'Handhållna elverktyg: borrmaskiner, skruvdragare, sticksågar, sliprar. Tillverkning fram till butik. ADEME anger 23,5 kg för en sladdlös borrskruvdragare och 31,7 kg för en sticksåg på 720 W, båda med en osäkerhet på 50 procent. Reparationskaférörelsen räknar med 26,65 kg för ett elverktyg i snitt (Restart Project), och Library of Things i London med 24 kg för en borrmaskin. Sliprar, vinkelslipar och cirkelsågar har inga egna värden. Större maskiner som gräsklippare ligger högre och räknas inte hit.',
    },
    itemsPerTrip: perVisit(1, 'Ett verktyg per lån är det vanliga.'),
    loansPerPurchase: {
      value: 20, low: 5, high: 100, kind: 'source',
      sources: [{ title: 'Assessing the environmental potential of collaborative consumption', org: 'Martin, Lazarevic och Gullström, Sustainability', year: 2019, url: 'https://doi.org/10.3390/su11010190' }, LOT_NESTA],
      typical: 'Studiens antagande att ett lån räcker till fem användningar.',
      note: 'Studien räknar med att en egen borrskruvdragare används 20 gånger om året i fem år, alltså 100 gånger, och att den som hyr en använder den 5 till 20 gånger (s. 5 till 7). Ett lån ersätter då 1/5 till 1/20 av ett köp, och 1/100 om det bara används en gång. Hos Library of Things i London var ett lån av en borrmaskin i snitt en dag (Nesta 2019, s. 31). Ingen har mätt hur ofta ett elverktyg används: påståendet att en borrmaskin bara används 13 minuter under hela sitt liv har ingen källa.',
    },
    repairShare: REPAIR_SHARE_OTHER,
    repairKg: repairSmall('verktyg'),
    spread: 'Råvarorna står för ungefär två tredjedelar: 15 av 23,5 kg för borrskruvdragaren och 18 av 31,7 kg för sticksågen.',
  },
  {
    id: 'skidor', group: 'Fritid och sport', plural: 'par skidor', singular: 'ett nytt par skidor',
    lca: {
      value: 29, typical: 'RISE värde för ett par slalomskidor för vuxna, från utvärderingen av Fritidsbanken.',
      low: 15, high: 29, kind: 'source',
      sources: [RISE_FRITIDSBANKEN, BC_2014],
      note: 'RISE anger 29 kg för ett par slalomskidor för vuxna (s. 21). ADEME:s värde, 15 kg, är från 2014, har en osäkerhet på 80 procent och anger ingen källa.',
    },
    itemsPerTrip: perVisit(1, 'Ett par skidor per besök.'),
    loansPerPurchase: {
      value: 9, low: 7.5, high: 10, kind: 'source', sources: [RISE_FRITIDSBANKEN],
      typical: 'Mitten av spannet.',
      note: 'RISE räknar med att ett par egna slalomskidor håller i fem år och används 1,5 till 2 gånger om året, enligt enkäter bland anställda på RISE och IVL (s. 22). Det blir 7,5 till 10 gånger, så ett lån ersätter 1/7,5 till 1/10 av ett köp.',
    },
    repairShare: REPAIR_SHARE_OTHER,
    repairKg: repairSmall('skidor'),
    spread: 'Bara två källor finns, och ADEME:s lägre värde säger inte vad det gäller.',
  },
  {
    // Henric 2026-10-01: skates were his example of a loan used on the spot. No
    // source measures a whole skate, so the value is a lower bound and says so.
    id: 'skridskor', group: 'Fritid och sport', plural: 'par skridskor', singular: 'ett nytt par skridskor',
    lca: {
      value: 11.8, low: 11.8, high: 20, kind: 'source',
      typical: 'Bara materialen i ett par hockeyskridskor för vuxna, storlek 43/44. Det är en undre gräns.',
      sources: [VESTBLAD, RISE_FRITIDSBANKEN],
      note: 'Materialen i ett par, plast 0,40 kg, stål 0,27 kg, läder 0,53 kg och nylon 0,61 kg, ger 11,8 kg koldioxid när de framställs (uträknat ur Vestblad, tabell 2 och 5). Själva tillverkningen av skridskorna, förpackningen och frakten saknas, så det verkliga värdet är högre. För skidor ger samma studie 17,2 kg för materialen, mot 29 kg för hela tillverkningen enligt RISE (s. 21). Samma skillnad ger skridskorna ungefär 20 kg, spannets övre ände. Ingen källa har mätt ett helt par skridskor.',
    },
    itemsPerTrip: perVisit(1, 'Ett par skridskor per besök.'),
    loansPerPurchase: {
      value: 9, kind: 'assumption',
      why: 'Samma tal som för skidor, där ett par egna används 7,5 till 10 gånger (RISE 2020, s. 22). Ingen källa mäter hur ofta egna skridskor används. Ett barn som växer ur sina skridskor efter en eller två gånger använder dem mycket mindre: sänk då talet.',
    },
    repairShare: REPAIR_SHARE_OTHER,
    repairKg: repairSmall('skridskor', ' Att slipa skridskor kräver inga reservdelar alls.'),
    spread: 'Bara en källa finns, och den räknar bara materialen.',
  },
  {
    id: 'cyklar', group: 'Fritid och sport', plural: 'cyklar', singular: 'en ny cykel',
    lca: {
      low: 96, high: 150, kind: 'source',
      sources: [ECF, PRIVETT],
      note: 'Cyklar utan motor. Lågt: uträknat ur 5 gram per kilometer över 19 200 kilometer, underhåll inräknat (ECF). Högt: 150 kg enligt Privett (s. 52).',
    },
    itemsPerTrip: perVisit(1, 'En cykel i taget.'),
    loansPerPurchase: {
      value: 60, low: 50, high: 340, kind: 'source', sources: [NV_ELCYKEL, BIKE_SALES, ECF],
      typical: 'Uträknat ur svensk statistik.',
      note: 'Ett lån räknas som två veckor, ungefär 8 dagar på cykeln. Svenskar cyklar ungefär 2 miljarder km om året, 7 km om dagen per cyklist (Naturvårdsverket, s. 24), och ungefär 590 000 cyklar säljs per år. En cykel används då ungefär 490 dagar, alltså 60 lån. Med ECF:s antagande, 2 400 km om året i åtta år, blir det ungefär 2 700 dagar och 340 lån.',
    },
    repairShare: REPAIR_SHARE_OTHER,
    repairKg: { value: 0.3, kind: 'source', sources: [PRIVETT], note: 'En ny eker 0,27 kg. Att laga en punktering ger nästan inget.' },
    spread: 'Bara två källor finns, och de räknar olika. Ramens material och vikt avgör mest.',
  },
  {
    id: 'elcyklar', group: 'Fritid och sport', plural: 'elcyklar', singular: 'en ny elcykel',
    lca: {
      low: 134, high: 261, kind: 'source',
      sources: [ECF, BC_2019],
      note: 'Lågt: uträknat ur 7 gram per kilometer över 19 200 kilometer, underhåll inräknat (ECF). Högt: ADEME:s värde för en elcykel, tillverkning fram till butik.',
    },
    itemsPerTrip: perVisit(1, 'En elcykel i taget.'),
    loansPerPurchase: {
      value: 120, low: 90, high: 210, kind: 'source',
      sources: [ECF, { title: 'Comparative LCA of electric bikes for commuting in the UK', org: 'University of Leeds', year: 2022, url: 'https://eprints.whiterose.ac.uk/id/eprint/184093/' }, { title: 'Elcyklist, uppföljning av samtliga omgångar', org: 'Göteborgs stad', year: 2024, url: 'https://goteborg.se/wps/wcm/connect/69d56291-4cdd-49a5-b9a8-1fb6ad4549cb/Uppf%C3%B6ljning+alla+omg%C3%A5ngar+%E2%80%93+extern++14mars2024.pdf?MOD=AJPERES' }],
      typical: 'En elcykel som håller 15 000 km och ett lån på ungefär 125 km.',
      note: 'Ett lån räknas som två veckor, som när kommuner lånar ut elcyklar på prov. En elcykel håller 15 000 till 19 200 km och cyklas ungefär 2 400 km om året, alltså 90 till 160 km på två veckor. Obs: i Göteborgs provcykling hade 7 till 25 procent av låntagarna köpt en egen elcykel åtta månader senare. Ett lån kan alltså leda till ett köp i stället för att ersätta ett, och det syns inte i uträkningen.',
    },
    repairShare: REPAIR_SHARE_OTHER,
    repairKg: repairSmall('elcyklar', ' Ett nytt batteri ger betydligt mer.'),
    spread: 'Batteriet och motorn gör skillnaden mot en vanlig cykel.',
  },
  {
    // Henric 2026-12-11, with children's clothes. Research:
    // docs/research-categories-2026-12-11.md, section 8.
    id: 'leksaker', group: 'Fritid och sport', plural: 'leksaker', singular: 'en ny leksak',
    lca: {
      value: 7.8, low: 0.6, high: 10.4, kind: 'source', sources: [RK_DK_2025, HENRIKSEN, RESTART],
      typical: 'Röda Korsets värde för en leksak, i snitt 1 452 gram.',
      note: 'Tillverkning och frakt. Röda Korset räknade ut 7,8 kg per leksak, fram till butik, ur 16 stickprov i sina butiker i Danmark, som vägde 1,45 kg i snitt (s. 14 och 22). Lågt: ett gosedjur på 42 gram, sytt för hand i Sri Lanka och flygfraktat till Örebro, 0,63 kg; ett liknande på 50 gram från storskalig tillverkning i Kina gav 1,06 kg (Henriksen 2024, tabell 3, ett projektarbete vid SLU). Högt: reparationskaférörelsens värde för en ny leksak med batteri eller sladd, 0,93 kg tung, 10,4 kg (Restart Project).',
    },
    itemsPerTrip: perVisit(2.5, 'Samma tal som för kläder, där en studie räknar med två till tre plagg per besök (Mistra Future Fashion 2019). Ingen källa mäter det för leksaker.'),
    loansPerPurchase: {
      value: 10, kind: 'assumption',
      why: 'Ett lån räknas som några veckor, som på ett leksaksbibliotek. Ingen källa mäter hur länge ett barn leker med en egen leksak. Tio är ett antagande: en leksak som används till och från under ett år eller två. Leker barnet med den bara några veckor ersätter ett lån en större del av ett köp: sänk då talet.',
    },
    repairShare: REPAIR_SHARE_OTHER,
    repairKg: repairSmall('leksaker'),
    spread: 'Vikten avgör mest. Ett litet gosedjur ligger långt under det typiska värdet, en leksak med batteri eller motor högst.',
  },
  {
    id: 'bocker', group: 'Böcker', plural: 'böcker', singular: 'en ny bok',
    // Henric 2026-09-30: the Swedish figure.
    lca: {
      value: 0.56, low: 0.56, high: 1.32, kind: 'source',
      typical: 'En genomsnittlig bok från ett svenskt förlag 2024, fram till bokhandeln.',
      sources: [{ title: 'Bokbranschens klimatpåverkan 2024', org: 'Bokbranschens klimatinitiativ', year: 2025, url: 'https://forlaggare.se/wp-content/uploads/2025/10/BBKI-Bokbranschens-klimatinitiativ-Rapport.pdf' }],
      note: 'Tryck och papper 411 g, frakt från tryckeriet 123 g och frakt till bokhandeln 24 g (s. 21 och 22). Rapportens egen siffra, 534 g, slutar vid förlaget. En bok från ett utländskt förlag, ungefär var femte bok som säljs i Sverige, ger 1,32 kg, mest för att den fraktas längre.',
    },
    itemsPerTrip: perVisit(3, 'Böcker lånas och köps ofta flera åt gången.'),
    loansPerPurchase: {
      value: 1, low: 1, high: 3, kind: 'source',
      sources: [{ title: 'Pappersbok och elektronisk bok på läsplatta', org: 'KTH', year: 2009, url: 'https://www.diva-portal.org/smash/get/diva2:355954/FULLTEXT01.pdf' }, { title: 'Printed scholarly books and e-book reading devices', org: 'University of Michigan', year: 2003, url: 'https://css.umich.edu/sites/default/files/css_doc/CSS03-04.pdf' }],
      typical: 'En köpt bok läses av en person.',
      note: 'En bok som köps läses i snitt av en person, eftersom en del köpta böcker aldrig läses alls (KTH, s. 8 och 18). Ett lån ersätter då ett helt köp. Läses den köpta boken av två eller tre personer blir det 1/2 till 1/3 (Michigan, s. 98).',
    },
    repairShare: REPAIR_SHARE_OTHER,
    repairKg: repairSmall('böcker'),
    spread: 'Papperet och frakten avgör mest. En bok från ett utländskt förlag fraktas längre.',
  },
  {
    id: 'kok', group: 'Hem och verktyg', plural: 'små köksapparater', singular: 'en ny liten köksapparat',
    lca: {
      value: 36.6, typical: 'Medianen av sex apparater: mitt emellan en kaffebryggare på 31,9 och en matberedare på 41,3 kg.',
      low: 9.9, high: 98, kind: 'source', sources: [BC_2018, BC_2019],
      note: 'Tillverkning fram till butik. Vattenkokare 9,9, kaffebryggare 22,5 till 47,6, matberedare 41,3 och mikrovågsugn 98 kg.',
    },
    itemsPerTrip: perVisit(1, 'En apparat i taget.'),
    loansPerPurchase: {
      value: 20, kind: 'assumption',
      why: 'Apparater som lånas är oftast sådana man sällan använder: våffeljärn, glassmaskin, raclette. En sådan används kanske två gånger om året, och en liten hushållsapparat håller i ungefär nio år (EU:s miljöbyrå EEA). Då ersätter ett lån ungefär 1/20 av ett köp. Ingen källa mäter hur ofta. En matberedare som används varje vecka lånas sällan, och för den vore ett lån en mycket mindre del.',
    },
    repairShare: REPAIR_SHARE_OTHER,
    repairKg: { value: 1.2, low: 0.2, high: 2.2, kind: 'source', sources: [PRIVETT], typical: 'Mitten av spannet.', note: 'Lågt: snittet för en lagning på reparationskafé, där hälften inte behövde reservdelar. Högt: ett nytt värmeelement. En ny motor ger 4,8 kg.' },
    spread: 'En vattenkokare ligger lägst, en mikrovågsugn högst.',
  },
  {
    // The item repair cafés see most often (Open Repair Data, 2026).
    id: 'dammsugare', group: 'Hem och verktyg', plural: 'dammsugare', singular: 'en ny dammsugare',
    lca: {
      value: 47.3, low: 47.3, high: 52.4, kind: 'source', sources: [BC_2018, IMPACT_APPLIANCES],
      typical: 'ADEME:s värde för en dammsugare med påse.',
      note: 'Hushållsdammsugare, inte robotdammsugare. Tillverkning fram till butik. Med påse 47,3 och utan påse 52,4 kg, med en osäkerhet på 30 procent. Impact CO2 visar samma värde.',
    },
    itemsPerTrip: perVisit(1, 'En dammsugare i taget.'),
    loansPerPurchase: {
      value: 8, kind: 'source', sources: [IMPACT_APPLIANCES],
      typical: 'En dammsugare som används i åtta år.',
      note: 'Ett lån räknas som en hyra på ett år, den kortaste som möbler och elektronik brukar hyras ut för. ADEME räknar med att en dammsugare används i åtta år. Lånas den några dagar till en flyttstädning är ett lån en mycket mindre del: ändra då talet.',
    },
    repairShare: REPAIR_SHARE_OTHER,
    repairKg: repairSmall('dammsugare'),
    spread: 'Råvarorna står för ungefär 20 av 47 kg, monteringen och frakten för 17.',
  },
];

// Where no source names a typical item, the calculation uses the middle of the
// span, and says so.
for (const c of CATEGORIES) {
  if (c.lca.value != null) continue;
  c.lca.value = Math.round((c.lca.low + c.lca.high) * 5) / 10;
  c.lca.typical = 'Mitten av källans spann, för när ni inte vet mer om era produkter. Mitten är ett val i metoden, inget värde någon källa anger.';
}

export const SHARED = {
  // Second hand's share, and the fallback for a method without its own.
  replacementShare: SHARE_SECONDHAND,
  // Henric 2026-10-01: measured for errands and shopping, replacing the 75 % assumption.
  carShare: {
    value: 68,
    kind: 'source',
    sources: [{ title: 'Resvanor i Sverige 2024 (Statistik 2025:17)', org: 'Trafikanalys', year: 2025, url: 'https://www.trafa.se/globalassets/statistik/resvanor/2025/resvanor-i-sverige-2024.xlsx' }],
    note: 'Resor för service och inköp i Sverige 2024: 363 730 av 536 748 tusen gjordes med bil som huvudsakligt färdsätt, 68 procent (tabell 1). RISE mätte 72 procent bil till Fritidsbanken 2020, och Mistra Future Fashion räknade med 50 procent för klädköp 2019.',
  },
  // Henric 2026-10-01: about half of the trips are made only for the visit and
  // count in full; the rest go with errands that would happen anyway and count
  // nothing. Multiplies both the trips charged and the shop trips credited.
  tripShare: {
    value: 50,
    kind: 'source',
    sources: [SCHIBSTED_2023, JOHNSON_PLEPYS, RISE_FRITIDSBANKEN],
    note: 'Ungefär hälften av resorna görs bara för besöket och räknas fullt. Resten görs ihop med ärenden som hade blivit av ändå och räknas inte. Bland svenskar som hämtar något de köpt begagnat åker 52 procent bara för det (Schibsted 2023, s. 17). Hos en uthyrare av festklänningar i Stockholm gjorde 45 procent resan bara för hyran och 55 procent kombinerade den med annat (Johnson och Plepys 2021, s. 10). RISE räknade hälften av bilkörningen till Fritidsbanken på lånet, som ett antagande (2020, s. 23). Att en kombinerad resa inte ger något alls är en förenkling: en omväg kan ge några kilometer.',
  },
  // Items fetched per visit for the whole list. null leaves each product type
  // with its own items per visit; the page offers it only for a list.
  itemsPerVisitList: {
    value: null,
    kind: 'assumption',
    why: 'Utgångsläget räknar besöken för varje sort för sig, med sortens eget tal per besök. Hämtar besökarna flera sorter vid samma besök, som skidor, pjäxor och stavar, räknas samma besök då flera gånger. Skriv i så fall hur många föremål ett besök brukar gälla, så räknas besöken för hela listan med det talet.',
  },
  // Used when the method is lending and books are all that is lent: a library,
  // which people live close to.
  carShareLibrary: {
    value: 38,
    kind: 'source',
    sources: [{ title: 'Novus-undersökning om biblioteken', org: 'Novus för Svensk biblioteksförening', year: 2018, url: 'https://biblioteksforeningen.se/wp-content/uploads/2018/05/novus-rapport-svensk-biblioteksforening-final.pdf' }],
    note: 'Så tar sig svenskar oftast till sitt bibliotek: 35 procent med bil, 33 procent till fots, 11 procent med cykel och 11 procent kollektivt. 8 procent svarade vet inte, så bland dem som svarade tar 38 procent bilen. Sex av tio har högst 3 km till biblioteket. I mindre orter och på landsbygden tar 51 procent bilen (s. 8 och 9).',
  },
  kmPerTrip: {
    value: 7,
    kind: 'assumption',
    why: 'Metodens utgångsläge för avståndet en väg. Mistra Future Fashion räknade med 8,5 km för klädköp 2019.',
  },
  carEf: {
    value: 0.17,
    kind: 'source',
    sources: [{ title: 'Beräkningsverktyg för resors klimatutsläpp, version 9', org: 'Naturvårdsverket', year: 2025, url: 'https://www.naturvardsverket.se/4b1060/contentassets/1224aae0cb7c48138c68f1b6c55e00d4/klimatberakningsverktyget-version-9-251215.xlsx' }],
    note: 'En bensinbil i Sverige, med tillverkningen av bränslet och dagens inblandning av biobränsle, men utan tillverkningen av bilen. En dieselbil ger 0,184 och en elbil 0,007 kg per km.',
  },
  opEfPerItem: {
    value: 0.25,
    kind: 'source',
    sources: [{ title: 'Hållbarhetsrapport 2025', org: 'Myrorna', year: 2025, url: 'https://www.myrorna.se/app/uploads/hallbarhetsrapport-2025.pdf' }],
    note: 'Uträknat ur rapporten: Myrornas hela verksamhet 2025, med insamling, transporter, sortering och butiker, 437 ton, delat på ungefär 1,75 miljoner plagg som sorterades för butikerna.',
  },
  // The same figure for everything that is not clothes: no source measures it,
  // so it is labelled as the assumption it is.
  opEfPerItemOther: {
    value: 0.25,
    kind: 'assumption',
    why: 'Samma tal som för kläder, uträknat ur Myrornas hållbarhetsrapport 2025 (437 ton delat på ungefär 1,75 miljoner plagg som sorterades för butikerna). Ingen källa mäter driften per styck för annat än kläder. För större föremål är den troligen högre, för små som böcker lägre. Byt gärna mot er egen siffra.',
  },
  // One shop visit, there and back: the trips a new purchase would have taken
  // anyway. Trips beyond it are charged even when the circulation replaces a purchase.
  newPurchaseTrips: {
    value: 2,
    kind: 'assumption',
    why: 'Ett nyköp kräver också en tur och retur till butiken.',
  },
  opEfRepair: {
    value: 0.25,
    kind: 'assumption',
    why: 'Ingen källa mäter driften av en lagningsverkstad per lagning. Samma tal som för en second hand-butik används. I IVL:s exempel på en lagningstjänst för kläder var tjänstens egna utsläpp, resor inräknade, några procent av nyttan.',
  },
};
