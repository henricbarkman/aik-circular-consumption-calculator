// Reads a list of products and counts the way a shop is likely to have one:
// saved from Excel (semicolons, sometimes Windows-1252), exported from a till
// system with a header row, or typed by hand. Pure, so the tests run it as is.
//
// A line is matched to a product type by how its words END. A Swedish compound
// names its kind last: a "matbord" is a table and a "bordslampa" is a lamp.
// Every line is reported back with what it was counted as, so a wrong match is
// visible instead of silently in the total.

// Words per product type. A leading '=' means the whole word must match, for
// words too short or too common to trust as the end of a compound ("tv" would
// otherwise also match the end of nothing useful, "mobil" the end of "snömobil").
const WORDS = {
  klader: ['kläder', 'klädesplagg', 'plagg', 'tröja', 'tröjor', 'byxa', 'byxor', 'jeans', 'jacka', 'jackor', 'klänning', 'klänningar', 'kjol', 'kjolar', 'skjorta', 'skjortor', 'tshirt', 'tshirts', 'blus', 'blusar', 'kavaj', 'kavajer', 'blazer', 'blazers', 'kostym', 'kostymer', 'dräkt', 'dräkter', 'rock', 'rockar', 'kappa', 'kappor', 'overall', 'overaller', 'shorts', 'kofta', 'koftor', 'cardigan', 'cardigans', 'hoodie', 'hoodies', 'linne', 'linnen', 'väst', 'västar', 'mössa', 'mössor', 'halsduk', 'halsdukar', 'vantar', 'strumpor', 'pyjamas'],
  skor: ['skor', 'sko', 'stövel', 'stövlar', 'känga', 'kängor', 'sneakers', 'sandal', 'sandaler', 'toffla', 'tofflor', 'pumps', 'loafers'],
  stolar: ['stol', 'stolar', 'pall', 'pallar'],
  soffor: ['soffa', 'soffor'],
  bord: ['bord'],
  inredning: ['inredning', 'inredningsdetalj', 'inredningsdetaljer', 'prydnad', 'prydnader', 'prydnadssak', 'prydnadssaker', '=vas', '=vaser', 'blomvas', 'blomvaser', 'golvvas', 'golvvaser', 'ljusstake', 'ljusstakar', 'ljuslykta', 'ljuslyktor', 'kruka', 'krukor', 'gardin', 'gardiner', 'kudde', 'kuddar', 'kuddfodral', 'pläd', 'plädar', '=duk', '=dukar', 'bordsduk', 'bordsdukar', 'handduk', 'handdukar', 'hemtextil', 'hemtextilier', 'porslin', '=glas', 'dricksglas', 'vinglas', 'snapsglas', 'ölglas', 'tallrik', 'tallrikar', '=kopp', '=koppar', 'kaffekopp', 'kaffekoppar', 'tekopp', 'tekoppar', '=mugg', '=muggar', 'kaffemugg', 'kaffemuggar', '=skål', '=skålar', 'fruktskål', 'fruktskålar', 'servis', 'serviser', 'husgeråd', 'köksgeråd'],
  lampor: ['lampa', 'lampor', '=armatur', '=armaturer', 'taklampsarmatur', 'lampett', 'lampetter'],
  mobiler: ['=mobil', '=mobiler', 'mobiltelefon', 'mobiltelefoner', 'telefon', 'telefoner', 'smartphone', 'smartphones', 'iphone', 'iphones'],
  datorer: ['=dator', '=datorer', 'laptop', 'laptops', 'macbook', 'macbooks', 'chromebook', 'chromebooks'],
  tv: ['=tv', '=tvar', '=tvn', '=teve', 'tvapparat', 'tvapparater'],
  surfplattor: ['surfplatta', 'surfplattor', 'ipad', 'ipads', '=tablet', '=tablets'],
  borr: ['=borr', 'slagborr', 'slagborrar', 'borrmaskin', 'borrmaskiner', 'skruvdragare', 'borrskruvdragare', 'elverktyg', 'sticksåg', 'sticksågar', 'cirkelsåg', 'cirkelsågar', 'tigersåg', 'tigersågar', 'excenterslip', 'excenterslipar', 'planslip', 'planslipar', 'bandslip', 'bandslipar', 'vinkelslip', 'vinkelslipar', 'slipmaskin', 'slipmaskiner', 'putsmaskin', 'putsmaskiner', 'multiverktyg', 'multimaskin', 'multimaskiner'],
  skidor: ['skida', 'skidor'],
  skridskor: ['skridsko', 'skridskor'],
  cyklar: ['cykel', 'cyklar'],
  elcyklar: ['elcykel', 'elcyklar'],
  bocker: ['bok', 'böcker', 'pocket', 'pocketar'],
  kok: ['köksapparat', 'köksapparater', 'småapparat', 'småapparater', 'hushållsapparat', 'hushållsapparater', 'köksmaskin', 'köksmaskiner', 'mixer', 'mixrar', 'brödrost', 'brödrostar', 'vattenkokare', 'kaffebryggare', 'kaffemaskin', 'kaffemaskiner', 'elvisp', 'elvispar', 'våffeljärn', 'matberedare', 'juicepress'],
  dammsugare: ['dammsugare', 'dammsugarna', 'handdammsugare'],
  barnklader: ['barnplagg', 'barnskläder', 'babyplagg', 'bebisplagg', 'babybody', 'babybodys', 'barnbody', 'barnbodys', 'sparkdräkt', 'sparkdräkter'],
  leksaker: ['leksak', 'leksaker', 'dockkläder', 'nallekläder', 'gosedjur', 'mjukisdjur', 'kramdjur', 'nalle', 'nallar', 'nallebjörn', 'nallebjörnar', 'teddybjörn', 'teddybjörnar', '=docka', '=dockor', 'babydocka', 'babydockor', 'dockhus', 'dockvagn', 'dockvagnar', 'pussel', 'brädspel', 'sällskapsspel', '=klossar', 'byggkloss', 'byggklossar', '=lego', '=duplo', 'leksaksbil', 'leksaksbilar', 'bilbana', 'bilbanor', 'tågbana', 'tågbanor', 'leksakståg', 'actionfigur', 'actionfigurer', 'gunghäst', 'gunghästar', 'skallra', 'skallror'],
};

// A garment word with a child's prefix is children's clothes: "barntröja",
// "babyjacka". The longer word wins over the clothes word it ends with.
for (const prefix of ['barn', 'baby', 'bebis', 'junior']) {
  for (const raw of WORDS.klader) WORDS.barnklader.push(prefix + raw.replace(/^=/, ''));
}

// "Kläder barn" or "Tröjor, barn": a separate word that makes clothes children's.
// With an adult word in the same line ("Kläder dam/barn") the line is both, and
// is reported as such instead of guessed.
const CHILD = new Set(['barn', 'barns', 'barnens', 'barnets', 'barnavd', 'barnavdelning', 'barnavdelningen', 'baby', 'bebis', 'babys', 'junior']);
const ADULT = new Set(['vuxen', 'vuxna', 'vuxenkläder', 'dam', 'damer', 'herr', 'herrar', 'damkläder', 'herrkläder']);

// Real words that end like a product type but are something else.
const NOT = new Set(['motorcykel', 'motorcyklar', 'elsparkcykel', 'elsparkcyklar', 'sparkcykel', 'sparkcyklar', 'motionscykel', 'motionscyklar', 'disko', 'snömobil', 'snömobiler', 'lastpall', 'lastpallar', 'rullskridsko', 'rullskridskor', 'glödlampa', 'glödlampor', 'ledlampa', 'ledlampor', 'lågenergilampa', 'lågenergilampor', 'ficklampa', 'ficklampor', 'pannlampa', 'pannlampor', 'cykellampa', 'cykellampor', 'robotdammsugare', 'bromskloss', 'bromsklossar', 'hundleksak', 'hundleksaker', 'kattleksak', 'kattleksaker']);

// A line that adds up the others. Shown as such, so it is never mistaken for a
// product type the tool lacks.
const TOTAL = /^(summa|delsumma|totalsumma|slutsumma|totalt?|totals|sum|summering)$/;

const HEAD_COUNT = /^(antal|antalsålda|sålda|st|styck|stycken|kvantitet|qty|quantity|count|antalst)$/;
const HEAD_NAME = /(sort|kategori|produkt|artikel|namn|vara|varor|benämning|typ|beskrivning)/;

const norm = (s) => s.toLowerCase().replace(/[^a-zåäöéüæø]/g, '');

/** The product type one word names, or null. Longest matching word wins. */
function typeOfWord(word) {
  const w = norm(word);
  if (!w || NOT.has(w)) return null;
  let best = null;
  for (const [id, words] of Object.entries(WORDS)) {
    for (const raw of words) {
      const exact = raw.startsWith('=');
      const k = exact ? raw.slice(1) : raw;
      // A compound needs at least two letters in front: "elcykel", "matbord".
      const hit = w === k || (!exact && w.endsWith(k) && w.length - k.length >= 2);
      if (hit && (!best || k.length > best.len)) best = { id, len: k.length };
    }
  }
  return best?.id ?? null;
}

/** Every product type a line's name mentions. */
export function typesOf(name) {
  // "El cykel" written as two words is still an e-bike, not a bike.
  const joined = name.replace(/(^|[\s/&+])el\s+(cykel|cyklar)/gi, '$1el$2');
  let types = joined.split(/[\s/&+,()]+/).map(typeOfWord).filter(Boolean);
  const plain = joined.split(/[\s/&+,.:;()-]+/).map(norm);
  if (types.includes('klader') && plain.some((w) => CHILD.has(w))) {
    types = types.map((t) => (t === 'klader' ? 'barnklader' : t));
  }
  // "Barnkläder dam" or "Vuxen- och barnkläder" names both: report, never guess.
  if (types.includes('barnklader') && plain.some((w) => ADULT.has(w))) types.push('klader');
  return [...new Set(types)];
}

/** A count as people write it: "1200", "1 200", "1.200", "300 st". Null if it is not one. */
export function parseAmount(cell) {
  let s = String(cell).trim().replace(/[\s  ]/g, '').replace(/(st|st\.|stycken|pcs)$/i, '');
  // Grouped thousands, "1.200" or "1,200": a count is a whole number, and
  // reading "1,000" as one would lose three zeros without a word.
  if (/^[1-9]\d{0,2}([.,]\d{3})+$/.test(s)) s = s.replace(/[.,]/g, '');
  if (!/^\d+([.,]\d+)?$/.test(s)) return null;
  return Number(s.replace(',', '.'));
}

function splitLine(line, sep) {
  if (!sep) {
    // No delimiter: "Tröjor 300" or "300 tröjor".
    const tail = line.match(/^(.*?\D)\s+(\d[\d\s .,]*?)\s*(st\.?|stycken)?$/i);
    if (tail) return [tail[1], tail[2]];
    const head = line.match(/^(\d[\d\s .,]*?)\s*(st\.?|stycken)?\s+(\D.*)$/i);
    if (head) return [head[3], head[1]];
    return [line];
  }
  const cells = [];
  let cur = '';
  let quoted = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (quoted && line[i + 1] === '"') { cur += '"'; i++; } else quoted = !quoted;
    } else if (ch === sep && !quoted) { cells.push(cur); cur = ''; } else cur += ch;
  }
  cells.push(cur);
  return cells.map((c) => c.trim());
}

// A separator is one most lines have. A single comma inside a name ("Tröjor,
// barn 100") must not turn the whole file into comma-separated cells.
function guessSeparator(lines) {
  const sample = lines.slice(0, 20);
  for (const ch of ['\t', ';', ',']) {
    if (sample.filter((l) => l.includes(ch)).length >= Math.max(1, sample.length * 0.6)) return ch;
  }
  return null;
}

/** Bytes from a file, as text. Excel on Windows still saves CSV as Windows-1252. */
export function decodeList(bytes) {
  // Excel's "Unicode text" is UTF-16 with a byte order mark.
  if (bytes[0] === 0xff && bytes[1] === 0xfe) return new TextDecoder('utf-16le').decode(bytes.subarray(2));
  if (bytes[0] === 0xfe && bytes[1] === 0xff) return new TextDecoder('utf-16be').decode(bytes.subarray(2));
  try {
    return new TextDecoder('utf-8', { fatal: true }).decode(bytes).replace(/^﻿/, '');
  } catch {
    return new TextDecoder('windows-1252').decode(bytes);
  }
}

/**
 * @param {string} text
 * @param {number} maxCount  largest count one product type may reach
 * @returns {{rows: {category: string, count: number}[], lines: {name: string, count: number|null, category: string|null, reason: string, types?: string[]}[]}}
 *   rows: one per product type, counts added up, in order of first appearance.
 *   lines: every line that was counted or needs the reader's attention.
 *   reason: 'ok' | 'unknown' | 'total' | 'ambiguous' | 'nocount' | 'numbers' | 'decimal' | 'toomany'
 */
export function parseList(text, maxCount = 1e8) {
  const raw = text.split(/\r\n|\r|\n/).map((l) => l.trim()).filter(Boolean);
  const sep = guessSeparator(raw);
  let table = raw.map((l) => splitLine(l, sep));

  // A first line is a header when it has no numbers and names a column. A first
  // line like "Tröjor;" is data, and is reported like any other.
  let nameCol = null;
  let countCol = null;
  const looksLikeHeader = (cells) => cells.every((c) => parseAmount(c) == null)
    && cells.some((c) => HEAD_COUNT.test(norm(c)) || HEAD_NAME.test(norm(c)));
  if (table.length && looksLikeHeader(table[0])) {
    const head = table[0].map(norm);
    const c = head.findIndex((h) => HEAD_COUNT.test(h));
    if (c >= 0) {
      countCol = c;
      // "Artikelnr" names a column, but one of numbers: the name is where the text is.
      const body = table.slice(1);
      const isName = (h, i) => i !== c && HEAD_NAME.test(h) && body.some((r) => r[i] && parseAmount(r[i]) == null);
      const ids = /(nr|nummer|kod|id)$/;
      const n = [...head.keys()].sort((a, b) => ids.test(head[a]) - ids.test(head[b])).find((i) => isName(head[i], i));
      if (n != null) nameCol = n;
    }
    table = table.slice(1);
  }

  const lines = [];
  const totals = new Map();
  for (const cells of table) {
    const nums = cells.map((c, i) => [i, parseAmount(c)]).filter(([, v]) => v != null);
    const name = (nameCol != null ? cells[nameCol] : cells.find((c) => c && parseAmount(c) == null)) ?? '';
    const types = name ? typesOf(name) : [];

    let amount = null;
    let reason = 'ok';
    if (countCol != null) amount = parseAmount(cells[countCol] ?? '');
    else if (nums.length === 1) amount = nums[0][1];
    else if (nums.length > 1) reason = 'numbers';

    if (reason === 'ok' && amount == null) {
      // A known type followed by empty cells is a template line the shop left
      // blank. Anything else without a count is shown, so nothing vanishes.
      const blank = cells.length > 1 && cells.every((c, i) => i === cells.indexOf(name) || !c.trim());
      if (types.length === 1 && blank) continue;
      reason = 'nocount';
    }
    if (reason === 'ok' && !Number.isInteger(amount)) reason = 'decimal';
    const count = amount;
    if (reason === 'ok' && count === 0) continue; // none of them: nothing to count or to lose
    // "Summa kläder" and "Kläder totalt" add up lines above; counting them would double the clothes.
    if (reason === 'ok' && name.split(/[\s/&+:,.-]+/).some((w) => TOTAL.test(norm(w)))) reason = 'total';
    if (reason === 'ok' && types.length === 0) reason = 'unknown';
    if (reason === 'ok' && types.length > 1) reason = 'ambiguous';

    const category = reason === 'ok' ? types[0] : null;
    if (category) {
      const sum = (totals.get(category) ?? 0) + count;
      if (sum > maxCount) reason = 'toomany';
      else totals.set(category, sum);
    }
    lines.push({ name: name || cells.join(' '), count, category: reason === 'ok' ? category : null, reason, types });
  }

  return { rows: [...totals].map(([category, count]) => ({ category, count })), lines };
}

/** A file to fill in: every product type, one per line, count left blank. */
export function templateCsv(categories) {
  return `﻿Sort;Antal\r\n${categories.map((c) => `${c.plural};`).join('\r\n')}\r\n`;
}
