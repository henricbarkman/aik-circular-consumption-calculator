// ?v=dev: stamped at deploy, see the note in index.html. Only this file imports
// the modules, so each still loads once.
import { CATEGORIES, GROUPS, METHODS, SHARED } from './factors.js?v=dev';
import { calculate, breakEvenCarPct, visitWeightedCarPct, num, mass, massRange } from './calc.js?v=dev';
import { parseList, decodeList, templateCsv } from './list.js?v=dev';
import { counted as countedOf, listPerVisit as listPerVisitOf, pruneOverrides as pruneTyped, methodFromLink, embedFromLink, figureTone, comparisons, grouped } from './state.js?v=dev';
import { csvText, decimal, orderRows, sourceList, categoriesHtml } from './table.js?v=dev';

const $ = (id) => document.getElementById(id);
const esc = (s) => String(s).replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
const catById = Object.fromEntries(CATEGORIES.map((c) => [c.id, c]));
const cap = (s) => s[0].toUpperCase() + s.slice(1);

// ---------- State ----------

const state = {
  // The page opens empty: one blank token in the sentence, no count and no
  // product type, until someone fills it in or a link does (Henric 2026-12-11).
  rows: [{ category: null, count: null }],
  method: 'secondhand',
  transportOn: true,
  opsOn: true,
  // key -> value the user typed. Shared keys are plain ('km'); keys that belong
  // to one product type carry it ('lca:klader').
  overrides: {},
};

// Every editable number that is the same for all product types.
const FIELDS = {
  replacementPct: { label: () => 'Andel som ersätter ett nyköp', unit: '%', get: () => METHODS[state.method].replacementShare ?? SHARED.replacementShare, chip: (v) => `${num(v)} %`, min: 0, max: 100 },
  carPct: { label: () => 'Andel av besöken som görs med bil', unit: '%', get: carShareDefault, chip: (v) => `${num(v)} %`, min: 0, max: 100 },
  tripPct: { label: () => 'Andel av resan som räknas på besöket', unit: '%', get: () => SHARED.tripShare, chip: (v) => `${num(v)} %`, min: 0, max: 100 },
  trips: { label: () => 'Enkelresor per besök', unit: 'resor', get: () => METHODS[state.method].tripsPerCirculation, chip: (v) => `${num(v)} ${v === 1 ? 'resa' : 'resor'}`, min: 0, max: 100 },
  // No value until someone types one: each product type then keeps its own.
  itemsPerVisit: { label: () => 'Föremål per besök, för hela listan', unit: 'st', get: () => SHARED.itemsPerVisitList, chip: (v) => (v == null ? 'per sort' : num(v)), min: 0.1, max: 1000, step: 0.5 },
  km: { label: () => 'Avstånd en väg', unit: 'km', get: () => SHARED.kmPerTrip, chip: (v) => `${num(v)} km`, min: 0, max: 10000 },
  carEf: { label: () => 'Utsläpp per bilkilometer', unit: 'kg per km', get: () => SHARED.carEf, chip: (v) => `${num(v)} kg per km`, min: 0, max: 10, step: 0.01 },
  // The Myrorna figure is measured for clothes shops only; for anything else it is an assumption.
  opEf: { label: () => 'Driftens utsläpp per föremål', unit: 'kg', get: opEfDefault, chip: (v) => `${num(v)} kg`, min: 0, max: 10000, step: 0.1 },
};

function opEfDefault() {
  if (isRepair()) return SHARED.opEfRepair;
  // Clothes and children's clothes: the Myrorna figure is per garment sorted.
  return counted().every((r) => CATEGORIES.find((c) => c.id === r.category)?.clothes) ? SHARED.opEfPerItem : SHARED.opEfPerItemOther;
}

// Books that are lent are lent by a library, and people live close to theirs.
// With books and other things in one list, each gets its own share, weighted by
// its visits, so one more row nudges the share instead of flipping it. Rented
// books are not a library's, so the rule is for lending only.
function carShareDefault() {
  if (!METHODS[state.method].libraryCarShare) return SHARED.carShare;
  const rows = counted();
  const books = rows.filter((r) => r.category === 'bocker').length;
  if (!books) return SHARED.carShare;
  if (books === rows.length) return SHARED.carShareLibrary;
  const lib = SHARED.carShareLibrary.value;
  const other = SHARED.carShare.value;
  const mixed = visitWeightedCarPct(rows.map((r) => ({
    count: r.count,
    itemsPerTrip: perVisitOf(r),
    carPct: r.category === 'bocker' ? lib : other,
  })));
  return {
    value: Math.round(mixed ?? other),
    kind: 'assumption',
    why: `Ett snitt viktat efter antalet besök: ${num(lib)} % bil för boklånen, som till ett bibliotek (Novus för Svensk biblioteksförening 2018), och ${num(other)} % för resten, som för andra ärenden och inköp (Trafikanalys 2025).`,
  };
}

const isRepair = () => state.method === 'repair';
// Renting, lending and lending on the spot: a loan replaces part of a purchase.
const isLoan = () => METHODS[state.method].loan === true;
const isOnsite = () => state.method === 'onsite';

// The words for one circulation in the steps: a rental is not a loan.
const LOAN_WORDS = {
  rent: { one: 'uthyrning', ett: 'en uthyrning', many: 'uthyrningar', the: 'uthyrningarna', each: 'var och en', who: 'den som hyrde', service: 'uthyrningen' },
  lend: { one: 'lån', ett: 'ett lån', many: 'lån', the: 'lånen', each: 'vart och ett', who: 'den som lånade', service: 'utlåningen' },
};
const loanWords = () => (state.method === 'rent' ? LOAN_WORDS.rent : LOAN_WORDS.lend);

// The items per visit for the whole list, or null when each type keeps its own.
const listPerVisit = () => listPerVisitOf(state.rows, state.overrides);
const perVisitOf = (row) => listPerVisit() ?? field(`itemsPerTrip:${row.category}`).value;

// Editable numbers that differ per product type. share and repairKg are used
// only when the method is repair, loans only when it is renting or lending.
const ROW_FIELDS = {
  lca: { label: (c) => `Utsläpp från ${c.singular}`, unit: 'kg koldioxidekvivalenter', get: (c) => c.lca, chip: (v) => `${num(v)} kg`, min: 0, max: 100000, step: 'any' },
  itemsPerTrip: { label: (c) => `${cap(c.plural)} per besök`, unit: 'st', get: (c) => c.itemsPerTrip, chip: (v) => num(v), min: 0.1, max: 1000, step: 0.5 },
  share: { label: (c) => `Andel lagade ${c.plural} som ersätter ett nyköp`, unit: '%', get: (c) => c.repairShare, chip: (v) => `${num(v)} %`, min: 0, max: 100 },
  repairKg: { label: (c) => `Utsläpp från en lagning av ${c.plural}`, unit: 'kg koldioxidekvivalenter', get: (c) => c.repairKg, chip: (v) => `${num(v)} kg`, min: 0, max: 10000, step: 'any' },
  // Typed as the number of loans that make one purchase; read everywhere as "1/9 av ett nyköp".
  // The same number for renting and both kinds of lending: it is about how much an owner uses the thing.
  loans: { label: (c) => `${cap(c.plural)}: så många ${loanWords().many} motsvarar ett nyköp`, unit: 'st', get: (c) => c.loansPerPurchase, chip: (v) => `1/${num(v)}`, min: 1, max: 10000, step: 'any',
    span: (lo, hi) => `Källorna ger ${num(lo)} till ${num(hi)} ${loanWords().many} per nyköp, beroende på hur mycket den som har en egen använder den och hur länge ${loanWords().ett} varar.` },
};

const MAX_COUNT = 100000000;

function spec(key) {
  const [name, catId] = key.split(':');
  return catId ? { d: ROW_FIELDS[name], c: catById[catId], name, catId } : { d: FIELDS[name], name };
}

function field(key) {
  const { d, c } = spec(key);
  const def = d.get(c);
  const has = Object.hasOwn(state.overrides, key);
  return { value: has ? state.overrides[key] : def.value, kind: has ? 'user' : def.kind, def, key };
}

// One check for a typed or linked value, so a link can never hold a number the
// editor would refuse. Returns an error message, or '' when the value is fine.
// Plain decimals only: Number() would also accept ' ', '0x10' and '1e3'.
const DECIMAL = /^\d*\.?\d+$/;

function problem(key, raw) {
  const { d } = spec(key);
  if (!d) return 'Okänt fält.';
  const v = Number(raw);
  if (raw == null || !DECIMAL.test(String(raw)) || v < d.min || v > d.max) {
    return `Skriv ett tal från ${num(d.min)} till ${num(d.max)}.`;
  }
  return '';
}

function parseCount(raw) {
  if (raw == null || !DECIMAL.test(String(raw))) return null;
  const n = Math.round(Number(raw));
  return Number.isFinite(n) && n >= 1 && n <= MAX_COUNT ? n : null;
}

// A row added with "+ fler" has no count until someone types one, and until
// then it is not part of the calculation. Nor is the blank row the page opens
// with until it has a product type.
const counted = () => countedOf(state.rows);
// Nothing to calculate yet: the result, the steps and the tables show an empty state.
const isEmpty = () => !counted().length;

// The value a row uses for one of its fields. The span swaps this for the ends
// of the sources' ranges.
const current = (name, row) => field(`${name}:${row.category}`).value;

function rowInputs(pick = current) {
  return counted().map((row) => ({
    category: row.category,
    count: row.count,
    lca: pick('lca', row),
    itemsPerTrip: field(`itemsPerTrip:${row.category}`).value,
    ...(isRepair() ? {
      replacementPct: field(`share:${row.category}`).value,
      repairKg: pick('repairKg', row),
    } : {}),
    ...(isLoan() ? { loansPerPurchase: pick('loans', row) } : {}),
  }));
}

function inputs(pick) {
  return {
    rows: rowInputs(pick),
    replacementPct: field('replacementPct').value,
    transportOn: state.transportOn,
    carPct: field('carPct').value,
    tripPct: field('tripPct').value,
    trips: field('trips').value,
    newTrips: SHARED.newPurchaseTrips.value,
    km: field('km').value,
    carEf: field('carEf').value,
    itemsPerVisit: listPerVisit(),
    opsOn: state.opsOn,
    opEf: field('opEf').value,
  };
}

// The same calculation at the low and high end of each source's span. A value
// the user typed is their own and does not move. A repair's cost and the loans
// per purchase run the other way: the lowest net pairs the cheapest new item
// with the costliest repair and the most loans per purchase.
function spanOfResult() {
  const end = (which) => {
    const other = which === 'low' ? 'high' : 'low';
    return calculate(inputs((name, row) => {
      const key = `${name}:${row.category}`;
      if (Object.hasOwn(state.overrides, key)) return state.overrides[key];
      const def = ROW_FIELDS[name].get(catById[row.category]);
      return def[name === 'lca' ? which : other] ?? def.value;
    })).net;
  };
  return { low: end('low'), high: end('high') };
}

// ---------- URL: a calculation is a link ----------

const URL_KEYS = { replacementPct: 'r', carPct: 'bil', tripPct: 'resandel', trips: 'resor', km: 'km', carEf: 'ef', itemsPerVisit: 'perbesok', opEf: 'drift' };
const ROW_URL = { lca: 'kg', itemsPerTrip: 'per', share: 'r', repairKg: 'lag', loans: 'lan' };

function readUrl() {
  const q = new URLSearchParams(location.search);
  const rows = [];
  for (const part of (q.get('rader') ?? '').split(',')) {
    const [id, n] = part.split('.');
    const count = parseCount(n);
    if (Object.hasOwn(catById, id ?? '') && count && !rows.some((r) => r.category === id)) rows.push({ category: id, count });
  }
  // Links from the first version carried one product as vad + antal.
  if (!rows.length && Object.hasOwn(catById, q.get('vad') ?? '')) {
    // Without a count the type is chosen and the count is left to fill in.
    rows.push({ category: q.get('vad'), count: parseCount(q.get('antal')) });
    if (q.has('per') && !q.has(`per.${q.get('vad')}`)) q.set(`per.${q.get('vad')}`, q.get('per'));
  }
  if (rows.length) state.rows = rows;
  state.method = methodFromLink(q.get('hur'), METHODS, state.method);
  if (q.get('resor_med') === '0') state.transportOn = false;
  if (q.get('drift_med') === '0') state.opsOn = false;
  for (const [name, key] of Object.entries(URL_KEYS)) {
    if (q.has(key) && !problem(name, q.get(key))) state.overrides[name] = Number(q.get(key));
  }
  for (const row of state.rows) {
    for (const [name, prefix] of Object.entries(ROW_URL)) {
      const k = `${prefix}.${row.category}`;
      const key = `${name}:${row.category}`;
      if (q.has(k) && !problem(key, q.get(k))) state.overrides[key] = Number(q.get(k));
    }
  }
  pruneOverrides();
}

// Number to text without exponent: String(1e-8) is "1e-8", which readUrl refuses.
const plain = (v) => (Number.isInteger(v) ? String(v) : v.toFixed(12).replace(/\.?0+$/, ''));

// Embedded on another site (inbaddad=1). Only the address bar keeps the flag, so
// a reload stays embedded; copied links and the link to the full page drop it.
const embedded = embedFromLink(location.search);
// The result panel sticks beside the steps on wide screens. A panel taller than
// the window sticks by its bottom edge instead of its top, so the buttons at the
// bottom stay reachable. The CSS reads --stick; on narrow screens it is unused.
const resultPanel = document.querySelector('.result');
const fitPanel = () => resultPanel.style.setProperty('--stick', `${Math.min(24, innerHeight - resultPanel.offsetHeight - 24)}px`);
new ResizeObserver(fitPanel).observe(resultPanel);
addEventListener('resize', fitPanel);

function linkForState({ embed = false } = {}) {
  const q = new URLSearchParams();
  // Before anything is counted, a chosen type still follows the link, as vad=.
  if (!isEmpty()) q.set('rader', counted().map((r) => `${r.category}.${r.count}`).join(','));
  else if (state.rows[0]?.category) q.set('vad', state.rows[0].category);
  q.set('hur', state.method);
  if (embed) q.set('inbaddad', '1');
  if (!state.transportOn) q.set('resor_med', '0');
  if (!state.opsOn) q.set('drift_med', '0');
  for (const [key, v] of Object.entries(state.overrides)) {
    const { name, catId } = spec(key);
    q.set(catId ? `${ROW_URL[name]}.${catId}` : URL_KEYS[name], plain(v));
  }
  return `${location.origin}${location.pathname}?${q}`;
}

// Typed values that no longer apply are dropped; the rules are in state.js.
// An editor or an opened table row for a product type that is gone closes too,
// so it does not come back open when the type is added again.
function pruneOverrides() {
  pruneTyped(state.rows, state.overrides);
  const inUse = new Set(state.rows.map((r) => r.category));
  for (const cat of openSorts) if (!inUse.has(cat)) openSorts.delete(cat);
  const cat = open?.key.split(':')[1];
  if (cat && !inUse.has(cat)) open = null;
}

// ---------- The sentence ----------

const sentence = $('sentence-rows');
const inMethod = $('in-method');
const addBtn = $('btn-add-row');
const askEl = document.querySelector('.ask');
const templateUrl = URL.createObjectURL(new Blob([templateCsv(CATEGORIES)], { type: 'text/csv;charset=utf-8' }));

// The counts as they came, from the link or from a file. The table shows a
// count that differs from it, so a number changed by mistake can be seen and
// put back.
let baseline = new Map();
const setBaseline = () => { baseline = new Map(counted().map((r) => [r.category, r.count])); };

function optionsFor(rowIndex) {
  const taken = new Set(state.rows.filter((_, i) => i !== rowIndex).map((r) => r.category));
  // The blank row asks for a type; the prompt cannot be chosen back once one is.
  const blank = state.rows[rowIndex].category == null ? '<option value="" selected disabled>välj sort</option>' : '';
  return blank + groupedOptions(CATEGORIES.filter((c) => !taken.has(c.id)), state.rows[rowIndex].category);
}

// The types to choose from, under their headings (GROUPS in factors.js).
function groupedOptions(cats, chosen) {
  return grouped(cats, GROUPS).map((g) => `<optgroup label="${esc(g.label)}">${g.cats
    .map((c) => `<option value="${c.id}"${c.id === chosen ? ' selected' : ''}>${c.plural}</option>`).join('')}</optgroup>`).join('');
}
const allTaken = () => state.rows.length >= CATEGORIES.length;
// "+ fler" once the first product type is counted: before that the one blank
// token is all there is to fill in.
const showAdd = () => { addBtn.hidden = allTaken() || isEmpty(); };

const removeBtn = (i, c) => `<button type="button" class="row-remove" data-remove="${i}" aria-label="Ta bort ${c.plural}"${canRemove(i) ? '' : ' hidden'}>×</button>`;
const countIn = (i, c, cls) => `<input class="${cls}" type="number" inputmode="numeric" min="1" step="1" data-row="${i}" aria-label="${c ? `Antal ${c.plural}` : 'Antal'}" placeholder="antal" value="${state.rows[i].count ?? ''}">`;
const sortSel = (i, cls) => `<select class="${cls}" data-row="${i}" aria-label="${state.rows.length > 1 ? `Sort ${i + 1} av ${state.rows.length}` : 'Vilken sorts produkt'}">${optionsFor(i)}</select>`;

function fillSentence() {
  const n = state.rows.length;
  inMethod.innerHTML = Object.values(METHODS).map((m) => `<option value="${m.id}">${m.label}</option>`).join('');
  inMethod.value = state.method;
  // Each product type a token, smaller than the sentence it sits in.
  sentence.innerHTML = state.rows.map((row, i) => {
    const c = catById[row.category];
    return `<span class="tok${c ? '' : ' is-blank'}">${countIn(i, c, 'slot tok-n')}<span class="tok-gap"> </span>${sortSel(i, 'slot tok-sort')}${n > 1 ? removeBtn(i, c) : ''}</span>`;
  }).join('');
  showAdd();
  sizeSlots();
}

// ---------- Typing in the rows ----------

// The last row with a count cannot be removed while a blank row is left, so
// there is always something to calculate. Typing a count changes that without
// redrawing the sentence, so this runs on both.
function updateRemovable() {
  for (const b of askEl.querySelectorAll('[data-remove]')) b.hidden = !canRemove(Number(b.dataset.remove));
}

const measureCtx = document.createElement('canvas').getContext('2d');
function textWidth(el, text) {
  const cs = getComputedStyle(el);
  measureCtx.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
  return measureCtx.measureText(text).width;
}
// Size each slot to its own text, so the sentence reads as a sentence and not a form.
function sizeSlots() {
  for (const el of $('ask-h1').querySelectorAll('.slot')) {
    const em = parseFloat(getComputedStyle(el).fontSize);
    if (el.tagName === 'INPUT') el.style.width = `${textWidth(el, String(el.value || el.placeholder || '0')) + em * 0.2}px`;
    else if (el.tagName === 'SELECT') el.style.width = `${textWidth(el, el.options[el.selectedIndex]?.text ?? '') + em * 0.72}px`;
  }
}

// A count changed somewhere else, in the table: show it here too, except in the
// field being typed in.
function syncSentence() {
  let moved = false;
  for (const el of askEl.querySelectorAll('input[data-row]')) {
    const want = String(state.rows[Number(el.dataset.row)]?.count ?? '');
    if (el !== document.activeElement && el.value !== want) { el.value = want; moved = true; }
  }
  if (moved) sizeSlots();
}

// A row without a count can always go. A row with one can go while another
// row has a count too, so there is always something to calculate.
const canRemove = (i) => state.rows.length > 1 && (state.rows[i].count == null || counted().length > 1);

askEl.addEventListener('input', (e) => {
  const i = Number(e.target.dataset.row);
  if (e.target.tagName !== 'INPUT' || !state.rows[i]) return;
  const n = parseCount(e.target.value);
  if (n) { state.rows[i].count = n; updateRemovable(); render(); }
  sizeSlots();
});
askEl.addEventListener('change', (e) => {
  const i = Number(e.target.dataset.row);
  if (!state.rows[i]) return;
  // Leaving a blank or half-typed count shows the number the calculation uses.
  if (e.target.tagName === 'INPUT') { e.target.value = state.rows[i].count ?? ''; sizeSlots(); return; }
  if (e.target.tagName !== 'SELECT' || !e.target.value) return;
  state.rows[i].category = e.target.value;
  pruneOverrides(); fillSentence(); render();
  // A type chosen before its count: the count is what is left to fill in.
  askEl.querySelector(`${state.rows[i].count == null ? 'input' : 'select'}[data-row="${i}"]`)?.focus();
});
askEl.addEventListener('click', (e) => {
  const b = e.target.closest('[data-remove]');
  if (!b) return;
  const i = Number(b.dataset.remove);
  if (!removeRow(i)) return;
  // Focus stays with the rows: on adding a product type, or on the row that
  // took the removed one's place.
  const next = askEl.querySelector(`input[data-row="${Math.min(i, state.rows.length - 1)}"]`);
  (!addBtn.hidden ? addBtn : next)?.focus();
});
addBtn.addEventListener('click', () => {
  const taken = new Set(state.rows.map((r) => r.category));
  const next = CATEGORIES.find((c) => !taken.has(c.id));
  if (!next) return;
  // No made-up count: the new row counts once someone types how many.
  state.rows.push({ category: next.id, count: null });
  fillSentence(); render();
  sentence.querySelector(`select[data-row="${state.rows.length - 1}"]`)?.focus();
});

// Removing a product type can be undone for a while: the row comes back where
// it was, with its count and the numbers typed for it.
function removeRow(i) {
  if (!state.rows[i] || !canRemove(i)) return false;
  const row = { ...state.rows[i] };
  const cat = row.category;
  const before = { ...state.overrides };
  state.rows.splice(i, 1);
  openSorts.delete(cat);
  if (open?.key.endsWith(`:${cat}`)) open = null;
  pruneOverrides(); fillSentence(); render();
  toast(`${cap(catById[cat].plural)} togs bort`, {
    label: 'Ångra',
    run: () => {
      if (state.rows.some((r) => r.category === cat)) return;
      state.rows.splice(Math.min(i, state.rows.length), 0, row);
      for (const [k, v] of Object.entries(before)) {
        if (k.endsWith(`:${cat}`) || (k === 'itemsPerVisit' && !Object.hasOwn(state.overrides, k))) state.overrides[k] = v;
      }
      pruneOverrides(); fillSentence(); render();
      toast(`${cap(catById[cat].plural)} är tillbaka`);
    },
  });
  return true;
}

// ---------- A list instead of the sentence ----------

const REASON = {
  unknown: 'Inte med: sorten finns inte i verktyget',
  total: 'Inte med: ser ut som en summarad',
  nocount: 'Inte med: inget antal',
  numbers: 'Inte med: flera tal på raden. Ge kolumnen med antal rubriken Antal.',
  decimal: 'Inte med: antalet är inte ett heltal',
  toomany: `Inte med: fler än ${MAX_COUNT.toLocaleString('sv-SE')} av samma sort`,
};

$('dl-template').href = templateUrl;
$('btn-list').addEventListener('click', () => $('in-list').click());
$('in-list').addEventListener('change', (e) => {
  const file = e.target.files?.[0];
  e.target.value = ''; // the same file again should load again
  if (file) readListFile(file);
});

const ask = askEl;
ask.addEventListener('dragover', (e) => {
  if (![...(e.dataTransfer?.types ?? [])].includes('Files')) return;
  e.preventDefault();
  ask.classList.add('is-dropping');
});
ask.addEventListener('dragleave', (e) => { if (!ask.contains(e.relatedTarget)) ask.classList.remove('is-dropping'); });
ask.addEventListener('drop', (e) => {
  ask.classList.remove('is-dropping');
  const file = e.dataTransfer?.files?.[0];
  if (!file) return;
  e.preventDefault();
  readListFile(file);
});

const MAX_LIST_BYTES = 2 * 1024 * 1024;
const MAX_LIST_LINES_SHOWN = 200;
let listRead = 0;

// The spreadsheet reader is nearly a megabyte, so it loads only when someone
// actually reads in an Excel or LibreOffice file.
let spreadsheetLib = null;
function loadSpreadsheetLib() {
  spreadsheetLib ??= new Promise((resolve, reject) => {
    const s = document.createElement('script');
    s.src = 'vendor/xlsx.full.min.js?v=dev';
    s.onload = () => {
      if (window.XLSX) resolve(window.XLSX);
      else { spreadsheetLib = null; reject(new Error('empty')); }
    };
    s.onerror = () => { spreadsheetLib = null; reject(new Error('load')); };
    document.head.append(s);
  });
  return spreadsheetLib;
}

// .xlsx and .ods are zip archives ("PK"); old .xls is an OLE file.
const isZip = (b) => b[0] === 0x50 && b[1] === 0x4b;
const isOle = (b) => b[0] === 0xd0 && b[1] === 0xcf && b[2] === 0x11 && b[3] === 0xe0;

/** The first sheet with anything in it, as the same text a CSV would give. */
async function spreadsheetText(bytes) {
  const X = await loadSpreadsheetLib();
  const wb = X.read(bytes, { type: 'array' });
  const filled = wb.SheetNames.filter((n) => X.utils.sheet_to_csv(wb.Sheets[n], { blankrows: false }).trim());
  if (!filled.length) return { text: '', sheet: null, others: [] };
  // Raw numbers: "1 200" formatted for Sweden or "1,200" for the US both come out as 1200.
  const text = X.utils.sheet_to_csv(wb.Sheets[filled[0]], { FS: ';', rawNumbers: true, blankrows: false });
  return { text, sheet: filled[0], others: filled.slice(1) };
}

async function readListFile(file) {
  // Only the file picked last may change the sentence, however the reads finish.
  const mine = ++listRead;
  if (file.size > MAX_LIST_BYTES) {
    return listReport(`<p><b>${esc(file.name)}</b> är större än 2 MB. En lista med sort och antal per rad brukar vara några kilobyte: kontrollera att det är rätt fil.</p>`);
  }
  let bytes;
  try {
    bytes = new Uint8Array(await file.arrayBuffer());
  } catch {
    if (mine !== listRead) return;
    return listReport(`<p><b>${esc(file.name)}</b> gick inte att läsa. Försök igen, eller spara om filen.</p>`);
  }
  if (mine !== listRead) return;
  let text;
  let sheetNote = '';
  if (isZip(bytes) || isOle(bytes)) {
    let sheet;
    // The reader is nearly a megabyte the first time; say so instead of looking dead.
    if (!window.XLSX) listReport(`<p>Läser <b>${esc(file.name)}</b>…</p>`, false);
    try {
      sheet = await spreadsheetText(bytes);
    } catch {
      if (mine !== listRead) return;
      return listReport(`<p><b>${esc(file.name)}</b> gick inte att läsa som kalkylark. Spara den som CSV och läs in den igen.</p>`);
    }
    if (mine !== listRead) return;
    if (!sheet.sheet) return listReport(`<p><b>${esc(file.name)}</b> har inga ifyllda celler.</p>`);
    text = sheet.text;
    sheetNote = ` (bladet ${esc(sheet.sheet)}${sheet.others.length ? `; ${sheet.others.length === 1 ? 'bladet' : 'bladen'} ${sheet.others.map(esc).join(', ')} lästes inte` : ''})`;
  } else {
    text = decodeList(bytes);
  }
  const { rows, lines } = parseList(text, MAX_COUNT);
  const left = lines.filter((l) => l.reason !== 'ok');
  if (!rows.length) {
    return listReport(`<p>Ingen rad i <b>${esc(file.name)}</b>${sheetNote} gick att räkna, så meningen är oförändrad. Varje rad behöver en sort och ett antal, till exempel <i>Tröjor;300</i>.</p>${unknownHint(lines)}${lineTable(lines)}`);
  }
  // An undo from before belongs to the list this one replaces.
  dismissUndo();
  state.rows = rows;
  setBaseline();
  // Items per visit for the whole list was typed for the list this one replaces.
  delete state.overrides.itemsPerVisit;
  pruneOverrides(); fillSentence(); render();
  const total = rows.reduce((a, r) => a + r.count, 0).toLocaleString('sv-SE');
  const n = rows.length;
  listReport(`<p>Från <b>${esc(file.name)}</b>${sheetNote}: ${total} produkter i ${n} ${n === 1 ? 'sort' : 'sorter'}, som lades in ovan.${left.length ? ` <b>${left.length} ${left.length === 1 ? 'rad räknas' : 'rader räknas'} inte med.</b>` : ''}</p>${unknownHint(lines)}
    <details${left.length ? ' open' : ''}><summary>Så läste vi listan</summary>${lineTable(lines)}</details>`);
}

// Lines the tool did not recognise can still be counted by hand, as one of the
// types it knows.
function unknownHint(lines) {
  if (!lines.some((l) => l.reason === 'unknown')) return '';
  const names = CATEGORIES.map((c) => c.plural);
  return `<p>Sorterna verktyget känner till är ${names.slice(0, -1).join(', ')} och ${names.at(-1)}. Passar en rad som inte kom med någon av dem, ge den det namnet i listan och läs in den igen.</p>`;
}

function lineTable(all) {
  if (!all.length) return '';
  // Lines left out first: they are the ones that need reading.
  const sorted = [...all.filter((l) => l.reason !== 'ok'), ...all.filter((l) => l.reason === 'ok')];
  const lines = sorted.slice(0, MAX_LIST_LINES_SHOWN);
  const more = sorted.length - lines.length;
  const what = (l) => {
    if (l.reason === 'ok') return esc(catById[l.category].plural);
    if (l.reason === 'ambiguous') return `Inte med: passar både ${l.types.map((t) => esc(catById[t].plural)).join(' och ')}. Dela upp raden.`;
    return REASON[l.reason];
  };
  return `<div class="table-scroll"><table class="list-lines"><thead><tr><th>Rad i listan</th><th>Antal</th><th>Räknas som</th></tr></thead><tbody>${
    lines.map((l) => `<tr${l.reason === 'ok' ? '' : ' class="is-left"'}><td>${esc(l.name)}</td><td class="num">${l.count == null ? '' : l.count.toLocaleString('sv-SE')}</td><td>${what(l)}</td></tr>`).join('')
  }</tbody></table></div>${more ? `<p>Och ${more.toLocaleString('sv-SE')} rader till.</p>` : ''}`;
}

function listReport(html, closable = true) {
  const box = $('list-report');
  box.innerHTML = `${html}${closable ? '<button type="button" class="linkbtn list-close">Dölj</button>' : ''}`;
  box.hidden = false;
  box.querySelector('.list-close')?.addEventListener('click', () => { box.hidden = true; $('btn-list').focus(); });
}

inMethod.addEventListener('change', () => {
  state.method = inMethod.value;
  // These defaults depend on the method, so a number typed for one method does
  // not follow into another unseen. A typed car share and share of the trip
  // stay: they say how people get to the place, whatever they do there. Loans
  // per purchase stay too: they say how much an owner uses the thing.
  delete state.overrides.trips;
  delete state.overrides.opEf;
  delete state.overrides.replacementPct;
  sizeSlots(); render();
});

// ---------- Rendering ----------

// The one editor open, and where: in the steps or in the table per product
// type. The same number has a chip in both, and only the one clicked opens.
let open = null;
// The result last drawn, for the editor's line on what a change did.
let shownRes = null;
const isOpen = (key, where) => open?.key === key && open.where === where;
const idOf = (key, where) => `${where}-${key.replace(':', '-')}`;
const atEditor = (key, where) => `[data-editor="${key}"][data-where="${where}"]`;
const atChip = (key, where) => `.chip[data-field="${key}"][data-where="${where}"]`;

function chip(key, where = 'steps') {
  const f = field(key);
  const { d, c } = spec(key);
  return `<button type="button" class="chip" data-field="${key}" data-where="${where}" data-kind="${f.kind}" aria-expanded="${isOpen(key, where)}" aria-controls="editor-${idOf(key, where)}" aria-label="${d.label(c)}: ${d.chip(f.value)}. Öppna för källa och ändra.">${d.chip(f.value)}</button>`;
}

function editor(key, where = 'steps') {
  const f = field(key);
  const { d, c } = spec(key);
  const hidden = isOpen(key, where) ? '' : 'hidden';
  const id = idOf(key, where);
  // The field and Klar first, then what the change did, the source last: on a
  // phone a long source pushed Klar below the keyboard (persona test
  // 2026-12-11), and a line that appears while typing must not push it again.
  const effect = isOpen(key, where) ? effectText(key) : '';
  return `<div class="editor" id="editor-${id}" data-editor="${key}" data-where="${where}" ${hidden}>
    <label for="in-${id}">${d.label(c)}</label>
    <div class="editor-fields"><span>${d.unit}<input id="in-${id}" data-keep="editor:${where}:${key}" type="number" min="${d.min}" max="${d.max}" step="${d.step ?? 1}" value="${f.value ?? ''}"></span></div>
    <p class="editor-msg" role="alert"></p>
    <div class="editor-actions">
      <button type="button" class="btn" data-reset="${key}" ${f.kind === 'user' ? '' : 'disabled'}>Återställ</button>
      <button type="button" class="btn btn--solid" data-close="${key}">Klar</button>
    </div>
    <p class="editor-effect">${effect}</p>
    <p class="editor-source">${provenanceText(f)}</p>
  </div>`;
}

// What the number just typed did to the result: the result now against the
// same calculation with this one number as it was when the box was opened, so
// a toggle or a count changed meanwhile is not put on the number. The figure at the top is rounded (82 ton), so a change of a few
// hundred kg in the trips left it as it was and read as if the change had not
// taken (persona test 2026-12-11). Said every time the result moves, with the
// size of the part this number belongs to, so the reason shows: trips are a
// small part of what is avoided, and the bar shows it.
const PARTS = {
  trip: { name: 'Resorna', kg: (r) => r.transportKg },
  ops: { name: 'Driften', kg: (r) => r.opsKg },
  repair: { name: 'Lagningen', kg: (r) => r.repairKg },
};
const PART_OF = {
  carPct: 'trip', trips: 'trip', km: 'trip', carEf: 'trip', tripPct: 'trip',
  itemsPerTrip: 'trip', itemsPerVisit: 'trip', opEf: 'ops', repairKg: 'repair',
};
function netWith(key, value) {
  const had = Object.hasOwn(state.overrides, key);
  const kept = state.overrides[key];
  if (value === undefined) delete state.overrides[key];
  else state.overrides[key] = value;
  try { return calculate(inputs()).net; } finally {
    if (had) state.overrides[key] = kept;
    else delete state.overrides[key];
  }
}
function effectText(key) {
  const res = shownRes;
  if (!res || !open || !('start' in open)) return '';
  const was = netWith(key, open.start);
  const diff = res.net - was;
  if (Math.abs(diff) < 1e-9) return '';
  const size = Math.abs(diff) < 0.5 ? 'under 1 kg' : mass(Math.abs(diff));
  // Said as emissions, which reads right whichever side of zero the result is:
  // "higher" for a loss that shrank would read as the wrong way round. The share
  // only while the result keeps its sign; across zero a percentage says nothing.
  const sameSide = was !== 0 && Math.sign(res.net) === Math.sign(was);
  let text = `Med det här värdet blir utsläppen ${size} ${diff > 0 ? 'lägre' : 'högre'}${sameSide ? `, och resultatet ändras med ${pct(Math.abs(diff), Math.abs(was))}` : ''}.`;
  if (mass(res.net) === mass(was)) text += ` Det syns inte i det stora resultatet, som är avrundat till ${mass(Math.abs(res.net))}.`;
  const part = PARTS[PART_OF[key.split(':')[0]]];
  const kg = part?.kg(res);
  if (part && kg > 0 && res.avoided > 0) {
    text += ` ${part.name} är ${mass(kg)}, ${pct(kg, res.avoided)} av det som undveks. <a href="#flow-h">Stapeln</a> visar hur stora delarna är.`;
  }
  return text;
}

// Redraws a part of the page and puts back the number field being typed in, as
// it was, text and caret included. A number field cannot hand back "1." as
// text, so rebuilding it would lose the dot. Only a field still on screen after
// the redraw comes back: after Klar or Escape the editor is closing.
function redraw(container, html) {
  const active = document.activeElement;
  const typing = active?.tagName === 'INPUT' && active.dataset.keep && container.contains(active) ? active : null;
  const caret = typing ? (() => { try { return typing.selectionStart; } catch { return null; } })() : null;
  container.innerHTML = html;
  if (!typing) return;
  const fresh = container.querySelector(`[data-keep="${CSS.escape(typing.dataset.keep)}"]`);
  if (!fresh || fresh.closest('[hidden]')) return;
  fresh.replaceWith(typing);
  typing.focus();
  try { if (caret != null) typing.setSelectionRange(caret, caret); } catch { /* number inputs have no selection API */ }
}

function provenanceText(f) {
  const def = f.def;
  const { d } = spec(f.key);
  const spread = d.span ? d.span(def.low, def.high) : `Källorna anger ${num(def.low)} till ${num(def.high)} kg, beroende på vad det är.`;
  const span = def.low != null ? ` ${spread} ${def.typical ?? ''}` : '';
  const base = (() => {
    if (def.kind === 'source' && def.sources?.length) {
      return `${sourceList(def.sources)}${span}${def.note ? ` ${def.note}` : ''}`;
    }
    if (def.kind === 'assumption') return `<span class="kind">Antagande i metoden.</span> ${def.why ?? ''}`;
    return `<span class="kind">Exempelvärde.</span> Här ska en källa in innan verktyget publiceras.${def.why ? ` ${def.why}` : ''}`;
  })();
  if (f.kind === 'user') return `<span class="kind">Du har ändrat värdet.</span> Utgångsläget var ${def.value == null ? 'att räkna varje sort för sig' : num(def.value)}. ${base}`;
  return base;
}

function render() {
  const empty = isEmpty();
  document.documentElement.classList.toggle('is-empty', empty);
  if (empty) renderEmpty();
  else {
    const res = calculate(inputs());
    shownRes = res;
    renderResult(res);
    renderBars(res);
    renderSteps(res);
    renderSorts(res);
    renderTables();
    $('sticky-figure').textContent = mass(res.net);
  }
  showAdd();
  syncSentence();
  $('method-note').hidden = !isLoan();
  $('method-note').innerHTML = methodNote();
  // The address bar always holds the calculation on screen, without piling up history.
  history.replaceState(null, '', linkForState({ embed: embedded }));
  if (embedded) $('embed-full').href = linkForState();
}

// Nothing counted yet. The parts that show a result are cleared, not left with
// a zero that reads like one; the CSS shows a line in their place (is-empty).
// The figure forgets what it showed, so the first result counts up from zero.
function renderEmpty() {
  cancelAnimationFrame(countFrame);
  shownKg = null;
  resultPanel.classList.remove('tone-gain', 'tone-loss', 'tone-unsure');
  delete document.querySelector('.stickysum').dataset.tone;
  $('out-figure').innerHTML = '';
  $('out-kicker').hidden = true;
  $('out-span').innerHTML = '';
  $('out-cmp').innerHTML = '';
  $('out-src').textContent = '';
  $('out-note').innerHTML = '';
  $('out-negative').hidden = true;
  $('sticky-figure').textContent = '';
  $('flow-intro').textContent = '';
  $('legend').innerHTML = '';
  $('bars').innerHTML = '';
  $('persort').hidden = true;
  order = [];
  open = null;
  $('steps').innerHTML = '';
  $('src-table').innerHTML = '';
}

// What to count, under the sentence, for the three loan methods. Loans used on
// the spot counted for nothing until 2026-10-01; now they have their own method.
// The two loan methods differ only in the trips, and the names alone do not say
// so (Henric 2026-12-11), so each note opens with what its method means and an
// example, in the darker ink, and names the other one. Static text, no user input.
const meaning = (text) => `<span class="method-what">${text}</span> `;
function methodNote() {
  if (state.method === 'rent') return 'Räkna varje uthyrning för sig: en sak som hyrts ut tre gånger är tre uthyrningar.';
  if (isOnsite()) return `${meaning('På plats betyder att sakerna används där de lånas, som skridskor vid isbanan. Inga extra resor räknas: den som lånar är redan där. Tas sakerna med hem, som skidor från Fritidsbanken, välj lånats ut.')}Räkna varje lån för sig. Ingen har mätt hur ofta ett lån på plats ersätter ett köp. En skridskodag med skolan ersätter troligen fler köp än en prova på-dag. Hade den som annars köpt sällan använt sina egna, som ett barn som åker skridskor en gång om året och växer ur dem efter en eller två gånger, sänk antalet lån per nyköp i steg 2.`;
  return `${meaning('Lånats ut betyder att sakerna tas med hem, som skidor från Fritidsbanken. Resorna för att hämta och lämna tillbaka räknas. Används sakerna där de lånas, som skridskor vid isbanan, välj lånats ut på plats.')}Räkna varje lån för sig: en sak som lånats ut tre gånger är tre lån.`;
}

// Words for "the things" in the sentence: the product's own plural when there
// is one type, otherwise "produkter".
function things(n) {
  const rows = counted();
  return rows.length === 1 ? catById[rows[0].category].plural : (n === 1 ? 'produkt' : 'produkter');
}

function renderResult(res) {
  // A negative net is shown as its size; the caption carries the sign.
  renderFigure(res);
  $('out-caption').textContent = res.net < 0
    ? 'koldioxidekvivalenter mer än om ingenting hade cirkulerats.'
    : 'koldioxidekvivalenter som inte släpptes ut.';

  $('out-note').innerHTML = basisSentence(true, true);

  const neg = $('out-negative');
  neg.hidden = res.net >= 0;
  if (res.net < 0) neg.textContent = negativeNote(res);
}

// ---------- The result figure ----------
// Chosen by Henric 2026-12-10 out of four ways on the preview: the large figure
// counted up with the span as a ruler (1) and the amount as things people know
// (2). Mint only for a sure gain, lavender for a loss, plain when the span
// reaches zero.

const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
const sig2 = new Intl.NumberFormat('sv-SE', { maximumSignificantDigits: 2 });
const fixed = (d) => new Intl.NumberFormat('sv-SE', { minimumFractionDigits: d, maximumFractionDigits: d });

function figureHtml(kg) {
  const [figure, unit] = splitUnit(mass(kg));
  return `${figure}<span class="unit"> ${unit}</span>`;
}

// While counting, the figure keeps the unit and the decimals it ends on, so it
// never jumps from kg to ton halfway.
function countFormat(finalKg) {
  if (finalKg < 1000) return (v) => `${fixed(0).format(Math.round(v))}<span class="unit"> kg</span>`;
  const t = finalKg / 1000;
  const f = fixed(t >= 10 ? 0 : t >= 1 ? 1 : 2);
  return (v) => `${f.format(v / 1000)}<span class="unit"> ton</span>`;
}

// Counts the figure up to its value: from zero when the page opens, then
// quickly from the number on screen as numbers change. A screen reader gets
// the final value once (the hidden text in the live region changes once per
// value); the counting digits are hidden from it. With reduced motion the
// figure just shows.
let shownKg = null; // the number on screen right now, mid-count too
let countFrame = 0;
function countTo(el, kg) {
  cancelAnimationFrame(countFrame);
  if (!el.querySelector('.fig-said')) el.innerHTML = '<span aria-hidden="true" class="fig-count"></span><span class="visually-hidden fig-said"></span>';
  const out = el.querySelector('.fig-count');
  const said = el.querySelector('.fig-said');
  if (said.textContent !== mass(kg)) said.textContent = mass(kg);
  const from = shownKg ?? 0;
  if (reduceMotion.matches || from === kg) { shownKg = kg; out.innerHTML = figureHtml(kg); return; }
  const fmt = countFormat(kg);
  const ms = shownKg == null ? 1500 : 380;
  const t0 = performance.now();
  const step = (t) => {
    const p = Math.min(1, (t - t0) / ms);
    if (p >= 1) { shownKg = kg; out.innerHTML = figureHtml(kg); return; }
    shownKg = from + (kg - from) * (1 - (1 - p) ** 4);
    out.innerHTML = fmt(shownKg);
    countFrame = requestAnimationFrame(step);
  };
  out.innerHTML = fmt(from);
  countFrame = requestAnimationFrame(step);
}

// Days as said: the number shown decides between "dag" and "dagar".
function daysText(d) {
  const n = sig2.format(d);
  return `${n} ${n === '1' ? 'dag' : 'dagar'}`;
}

// Said whenever the sources' span reaches zero: the typical value avoids
// emissions, but not every source agrees that it does. One sentence in the
// ruler's caption, next to the span it explains.
function unsureFlag(span) {
  const lo = Math.min(span.low, span.high);
  return ` <span class="fig-flag">Med de lägsta värdena blir det ${lo < 0 ? 'mer utsläpp, inte mindre' : 'ingen nytta alls'}.</span>`;
}

// The span as a ruler from zero, with the typical value marked on it. The zero
// is an axis label under the line, where a reader looks for one; the caption
// says the span number first, like the comparisons below it.
function rulerHtml(net, span, tone, flag) {
  const lo = Math.min(span.low, span.high);
  const hi = Math.max(span.low, span.high);
  const min = Math.min(0, lo, net);
  const max = Math.max(0, hi, net);
  const at = (v) => (max === min ? 0 : ((v - min) / (max - min)) * 100);
  const zero = at(0);
  // The label hangs from the tick, turned inward at either end so it never
  // pokes out past the panel's edge.
  const edge = zero < 4 ? ' is-start' : zero > 96 ? ' is-end' : '';
  return `<div class="ruler ruler--${tone}" aria-hidden="true">
      <span class="ruler-zero${edge}" style="left:${zero}%"><i>0</i></span>
      <span class="ruler-band" style="left:${at(lo)}%;width:${Math.max(at(hi) - at(lo), 0.6)}%"></span>
      <span class="ruler-dot" style="left:${at(net)}%"></span>
    </div>
    <p class="ruler-say"><b>${massRange(lo, hi)}</b> är källornas spann. Punkten är det typiska värdet.${flag}</p>`;
}

// The amount as Swedes' years and as driving, with the people's span.
function compareHtml(net, span, tone) {
  const c = comparisons(net, SHARED.carEf.value);
  if (!c) return '';
  const lo = Math.min(span.low, span.high);
  const hi = Math.max(span.low, span.high);
  // Number first, and the number keeps its word: "250 dagar" never breaks apart,
  // and the words after it line up in the ledger layout.
  const item = (n, rest) => `<b class="cmp-n">${n}</b> <span class="cmp-w">${rest}</span>`;
  const people = c.people.kind === 'years'
    ? item(`${c.people.value >= 10 ? sig2.format(c.people.value) : fixed(1).format(c.people.value)} svenskars`, 'klimatavtryck under ett helt år')
    : item(c.people.value < 1 ? 'under en dag' : daysText(c.people.value), 'av en svensks klimatavtryck');
  const car = c.car.kind === 'laps'
    ? item(`${fixed(c.car.value >= 10 ? 0 : 1).format(c.car.value)} varv`, 'runt jorden med bensinbil')
    : item(`${sig2.format(c.car.value)} mil`, 'med bensinbil');
  // The people's span, when the whole span is on the same side of zero.
  const sameSide = (lo > 0 && hi > 0) || (lo < 0 && hi < 0);
  const [near, farther] = [Math.abs(lo), Math.abs(hi)].sort((a, b) => a - b);
  const say = (kg) => {
    const p = comparisons(kg, SHARED.carEf.value).people;
    if (p.kind === 'years') return [p.value >= 10 ? sig2.format(p.value) : fixed(1).format(p.value), 'år'];
    // Under a day says so, like the typical value above it, instead of rounding up to one.
    if (p.value < 1) return ['under 1', 'dag'];
    // Rounded like the typical value above it, so the typical value sits inside the range.
    const n = sig2.format(p.value);
    return [n, n === '1' ? 'dag' : 'dagar'];
  };
  const [a, ua] = say(near);
  const [b, ub] = say(farther);
  const range = sameSide && `${a} ${ua}` !== `${b} ${ub}` ? `<p class="cmp-range">Med källornas lägsta och högsta värden: ${ua === ub && a !== 'under 1' ? a : `${a} ${ua}`} till ${b} ${ub}.</p>` : '';
  return `<p class="cmp-lead">${tone === 'loss' ? 'Lika mycket extra som' : 'Lika mycket som'}</p>
    <ul class="cmp">
      <li>${people}</li>
      <li><span class="cmp-or">eller</span> ${car}</li>
    </ul>
    ${range}`;
}

// Where the comparisons' numbers come from, for the small print.
function compareSource() {
  return `En svensk orsakar 7,5 ton per år med all konsumtion (Naturvårdsverket, 2024). Bilen räknas med ${num(SHARED.carEf.value)} kg per km, samma som resorna i uträkningen.`;
}

function renderFigure(res) {
  const span = spanOfResult();
  const tone = figureTone(res.net, span.low, span.high);
  const panel = document.querySelector('.result');
  panel.classList.remove('tone-gain', 'tone-loss', 'tone-unsure');
  panel.classList.add(`tone-${tone}`);
  // The net line that follows the page on a phone takes the same colour.
  document.querySelector('.stickysum').dataset.tone = tone;
  const kicker = $('out-kicker');
  kicker.hidden = tone === 'gain';
  kicker.textContent = tone === 'loss' ? 'Mer utsläpp, inte mindre' : tone === 'unsure' ? 'Osäkert resultat' : '';
  const fig = $('out-figure');
  fig.style.setProperty('--len', splitUnit(mass(Math.abs(res.net)))[0].length);
  countTo(fig, Math.abs(res.net));
  // The flag only when the span really reaches zero; an exact zero net with a
  // span above zero is unsure by the kicker alone, since the flag's words would be false.
  const flag = tone === 'unsure' && Math.min(span.low, span.high) <= 0 ? unsureFlag(span) : '';
  $('out-span').innerHTML = rulerHtml(res.net, span, tone, flag);
  const cmp = compareHtml(res.net, span, tone);
  $('out-cmp').innerHTML = cmp;
  $('out-src').textContent = cmp ? compareSource() : '';
}

// Why the net is negative, and what would turn it: the car share when fewer car
// trips would do it, the other costs when not even zero car trips would.
function negativeNote(res) {
  const inp = inputs();
  const costs = [isRepair() && res.repairKg > 0 && 'lagningen', res.transportKg > 0 && 'resorna', res.opsKg > 0 && 'driften'].filter(Boolean);
  const cause = costs.length > 1 ? `${costs.slice(0, -1).join(', ')} och ${costs.at(-1)}` : costs[0] ?? 'kostnaderna';
  const w = loanWords();
  const trips = isOnsite() ? ', och resorna som lagts till väger tyngre' : ' men kräver resor för att hämta och lämna tillbaka';
  const lead = `${cap(cause)} ger mer utsläpp än de nyköp som undveks.${isLoan() && res.transportKg > 0 ? ` ${cap(w.ett)} ersätter bara en del av ett nyköp${trips}.` : ''}`;
  const be = breakEvenCarPct(inp);
  if (be > 0) {
    const look = isRepair()
      ? ' Titta på vad en lagning kostar i steg 3 och på andelen som ersätter ett nyköp, sedan på antagandena om bil och avstånd.'
      : isLoan()
        ? ' Titta på antagandena om bil och avstånd: går eller cyklar de flesta, sänk andelen bil. Hämtas flera saker vid samma besök, höj talet per besök.'
        : ' Titta på antagandena om bil och avstånd, eller räkna utan driften om den redan finns av andra skäl.';
    return `${lead}${look} Det blir positivt om högst ${num(Math.floor(be))} % av besöken görs med bil.`;
  }
  const other = isRepair()
    ? 'titta på vad en lagning kostar och på andelen som ersätter ett nyköp'
    : isLoan()
      ? `titta på driften och på hur stor del av ett nyköp ${w.ett} ersätter`
      : 'titta på driften, eller räkna utan den om den redan finns av andra skäl';
  return `${lead} Även helt utan bilresor blir det negativt: ${other}.`;
}

// What the net rests on, in words: typical values, the user's own, or a mix,
// and the span from the sources for the rows that still use them. In the
// result panel the span's number already stands under the ruler (spanSaid), so
// there the sentence says what the span covers instead of saying it again.
function basisSentence(html, spanSaid = false) {
  const rows = counted();
  if (!rows.length) return 'Skriv hur många i meningen ovan.';
  const own = rows.filter((r) => Object.hasOwn(state.overrides, `lca:${r.category}`));
  const b = (t) => (html ? `<strong>${t}</strong>` : t);
  const span = spanOfResult();
  const spanLine = (what) => (spanSaid
    ? ` Spannet räknas med källornas lägsta och högsta värden ${what}.`
    : ` Med källornas lägsta och högsta värden ${what} blir nettot ${b(massRange(span.low, span.high))}.`);
  const part = `för hur stor del av ett nyköp ${loanWords().ett} ersätter`;
  if (own.length === rows.length) {
    // A loan's share of a purchase and a repair's cost still come from the sources.
    const still = isLoan() ? part : isRepair() ? 'för lagningarna' : '';
    const rest = still && span.low !== span.high ? spanLine(still) : '';
    return `Uträkningen bygger på era egna värden för utsläppen från nya produkter.${rest}`;
  }
  const one = rows.length === 1 ? catById[rows[0].category] : null;
  // The span moves only what the sources disagree on: new products, and for a repair the repair itself.
  const what = isRepair() ? 'för nya produkter och lagningar' : isLoan() ? `för nya produkter och ${part}` : 'för nya produkter';
  if (!own.length) {
    return `Uträkningen utgår från ${one ? `ett typiskt värde för ${one.singular}` : 'ett typiskt värde för varje sorts produkt'}.${spanLine(what)} Vet ni mer om era produkter, ändra värdet ${rows.length > 1 ? 'i tabellen per sort eller ' : ''}i steg 1.`;
  }
  const list = own.map((r) => catById[r.category].plural);
  const named = list.length > 1 ? `${list.slice(0, -1).join(', ')} och ${list.at(-1)}` : list[0];
  const whatRest = isRepair() ? 'för resten och för lagningarna' : isLoan() ? `för resten och ${part}` : 'för resten';
  return `Uträkningen använder era egna värden för ${named} och typiska värden för resten.${spanLine(whatRest)}`;
}

function pct(part, whole) {
  if (!whole) return '0 %';
  const p = (part / whole) * 100;
  if (p > 0 && p < 1) return 'under 1 %';
  return `${new Intl.NumberFormat('sv-SE', { maximumFractionDigits: p < 10 ? 1 : 0 }).format(p)} %`;
}

function splitUnit(s) {
  const i = s.lastIndexOf(' ');
  return [s.slice(0, i), s.slice(i + 1)];
}

const SEGMENTS = [
  { key: 'net', label: 'Netto, undvikna utsläpp', color: 'var(--mark-net)' },
  { key: 'trip', label: 'Resor', color: 'var(--mark-trip)' },
  { key: 'ops', label: 'Drift', color: 'var(--mark-ops)' },
  { key: 'repair', label: 'Lagningen', color: 'var(--mark-repair)' },
  { key: 'rest', label: 'Ersätter inte ett nyköp', color: 'var(--mark-rest)' },
];

function renderBars(res) {
  const costs = isRepair() ? 'lagning, resor och drift' : 'resor och drift';
  const w = loanWords();
  $('flow-intro').textContent = `Stapeln är hela nyttan om ${isLoan() ? `${w.each} av de ${res.count.toLocaleString('sv-SE')} ${w.the}` : `alla ${res.count.toLocaleString('sv-SE')} ${things(res.count)}`} hade ersatt ett nyköp. Färgerna visar hur stor del som blir kvar och vart resten tar vägen.${res.net < 0 ? ` Nettot är negativt, så det finns ingen grön del: ${costs} kostar mer än det som undveks, och stapeln blir längre än nyttan.` : ''}`;
  $('legend').innerHTML = SEGMENTS.filter((s) => s.key !== 'repair' || isRepair()).map((s) => `<li><span class="swatch" style="background:${s.color}"></span>${s.label}</li>`).join('');
  const parts = (res.net >= 0
    ? [['net', res.net], ['trip', res.transportKg], ['ops', res.opsKg], ['repair', res.repairKg], ['rest', res.notReplacingLost]]
    : [['trip', res.transportKg], ['ops', res.opsKg], ['repair', res.repairKg], ['rest', res.notReplacingLost]]).filter(([, v]) => v > 0);
  const width = $('bars').clientWidth || 600;
  const gap = 2;
  const scale = Math.max(1, parts.reduce((a, [, v]) => a + v, 0));
  const cost = res.transportKg + res.opsKg + res.repairKg;
  let x = 0;
  const rects = parts.map(([key, v], i) => {
    const seg = SEGMENTS.find((q) => q.key === key);
    const full = (v / scale) * width;
    const last = i === parts.length - 1;
    // A 2px surface gap between touching segments; a sliver still shows as 1px.
    const w = Math.max(1, full - (last ? 0 : gap));
    const d = last ? roundedEnd(x, 2, w, 24, Math.min(4, w)) : `M${x},2h${w}v24h${-w}z`;
    x += full;
    return `<path data-tip="${seg.label}: ${mass(v)}" d="${d}" fill="${seg.color}"></path>`;
  }).join('');
  $('bars').innerHTML = `<div class="bar-row">
      <p>${res.net >= 0 ? `Netto <b>${mass(res.net)}</b>` : `Netto minus <b>${mass(-res.net)}</b>`} av möjliga ${mass(res.potential)}.${cost > 0 ? ` ${cap(costs)} drar bort ${mass(cost)}${res.avoided > 0 ? `, ${pct(cost, res.avoided)} av det som undveks` : ''}.` : ''}</p>
      <svg role="img" viewBox="0 0 ${width} 28" aria-label="Netto ${mass(res.net)}, resor ${mass(res.transportKg)}, drift ${mass(res.opsKg)},${isRepair() ? ` lagningen ${mass(res.repairKg)},` : ''} ersätter inte ett nyköp ${mass(res.notReplacingLost)}">${rects}</svg>
    </div>`;
}

// Square at the baseline, 4px rounded at the data end.
function roundedEnd(x, y, w, h, r) {
  return `M${x},${y}h${w - r}a${r},${r} 0 0 1 ${r},${r}v${h - 2 * r}a${r},${r} 0 0 1 ${-r},${r}h${-(w - r)}z`;
}

const op = (s) => ` <span class="op">${s}</span> `;
const res$ = (s) => `<span class="res">${s}</span>`;
// One line per product type, set closer together than separate equations, so a
// long list reads as one column.
const eqRows = (lines) => `<div class="eq-rows">${lines.map((l) => `<p class="equation">${l}</p>`).join('')}</div>`;

// The trips step. The share of the trip is its own line, so it is seen and can
// be changed. A visit with no trips, as for a loan used on the spot, says so in
// one line instead of a column of zeros.
function transportStep(res, { visitBlock, shopBlock, listNote, perKeys, listPer }) {
  const toggle = `<label class="switch"><input type="checkbox" data-toggle="transportOn" ${state.transportOn ? 'checked' : ''}> Räkna med resorna</label>`;
  const step = { title: 'Resorna till och från', off: !state.transportOn };
  if (state.transportOn && field('trips').value === 0) {
    return {
      ...step,
      body: `${toggle}<p class="equation">${chip('trips')} per besök${op('=')}${res$('0 kg')}</p>
        <p>${isOnsite() ? 'Den som lånar på plats är redan där, så lånet ger inga extra resor. Gör de flesta en särskild resa för att låna, ändra antalet resor.' : 'Med noll resor per besök räknas inga resor.'}</p>`,
      editors: ['trips'],
    };
  }
  const body = state.transportOn ? `<p class="equation">${chip('carPct')} åker bil${op('×')}${chip('trips')}${op('×')}${chip('km')}${op('×')}${chip('carEf')}${op('=')}${num(res.perTripFullKg)} kg per besök för hela resan</p>
    <p class="equation">${num(res.perTripFullKg)} kg${op('×')}${chip('tripPct')} av resan räknas på besöket${op('=')}${num(res.perTripKg)} kg per besök</p>
    ${visitBlock}
    ${listNote}
    <p class="equation">${num(res.visits)} besök${op('×')}${num(res.perTripKg)} kg${op('=')}${res.tripsCredit > 0 ? mass(res.tripsGross) : res$(mass(res.transportKg))}</p>
    ${res.tripsCredit > 0 ? `${shopBlock}
    <p class="equation">${num(res.shopVisits)} butiksbesök${op('×')}${num(res.perShopKg)} kg för ${res.shopTrips === 1 ? 'en resa' : `${num(res.shopTrips)} resor`}${op('=')}${mass(res.tripsCredit)}</p>
    <p class="equation">${mass(res.tripsGross)}${op('−')}${mass(res.tripsCredit)}${op('=')}${res$(mass(res.transportKg))}</p>` : ''}` : '<p>Resorna räknas inte med.</p>';
  return {
    ...step,
    body: `${toggle}${body}
      <details class="why"><summary>Varför räknas bara en del av resan?</summary><p>Ungefär hälften av dem som hämtar något åker bara för det, och den resan räknas fullt. Resten passar på när de ändå är ute för andra ärenden, och då räknas inget av resan. I snitt räknas därför hälften. Gör de flesta en särskild resa hit, höj andelen.</p></details>
      <details class="why"><summary>Varför dras butiksbesök av?</summary><p>Den som hade köpt nytt i stället hade också åkt till en butik, dit och hem. För varje nyköp som undveks slipper den resan uppstå, så den dras av, med samma andel av resan. Att hyra, låna eller lämna in något att laga kräver fler resor än ett köp, och de resorna blir kvar även när ett nyköp undveks. Metoden antar att resan till butiken är lika lång som resan hit, och att lika många saker köps per besök. Flera saker som hämtas vid samma besök delar på resan.</p></details>`,
    editors: ['carPct', 'trips', 'km', 'carEf', 'tripPct', ...(listPer != null ? [] : perKeys), ...(counted().length > 1 ? ['itemsPerVisit'] : [])],
  };
}

function renderSteps(res) {
  const many = res.rows.length > 1;
  const total = res.count.toLocaleString('sv-SE');
  const lcaKeys = res.rows.map((r) => `lca:${r.category}`);
  const perKeys = res.rows.map((r) => `itemsPerTrip:${r.category}`);

  const w = loanWords();
  const listPer = res.itemsPerVisit;
  const potentialLines = eqRows(res.rows.map((r) => `${r.count.toLocaleString('sv-SE')} ${catById[r.category].plural}${op('×')}${chip(`lca:${r.category}`)}${op('=')}${res$(mass(r.potential))}`));
  // With items per visit for the whole list, one division replaces the one per
  // row. Several rows get a line each and a sum, instead of one long run-on.
  const visitBlock = listPer != null
    ? `<p class="equation">${total} föremål${op('÷')}${chip('itemsPerVisit')} per besök för hela listan${op('=')}${num(res.visits)} besök</p>`
    : many
      ? `${eqRows(res.rows.map((r) => `${r.count.toLocaleString('sv-SE')} ${catById[r.category].plural}${op('÷')}${chip(`itemsPerTrip:${r.category}`)} per besök${op('=')}${num(r.visits)} besök`))}
        <p class="equation">Tillsammans ${num(res.visits)} besök</p>`
      : `<p class="equation">${res.rows.map((r) => `${r.count.toLocaleString('sv-SE')} ${catById[r.category].plural}${op('÷')}${chip(`itemsPerTrip:${r.category}`)} per besök`).join('')}${op('=')}${num(res.visits)} besök</p>`;
  const shopBlock = listPer != null
    ? `<p class="equation">${num(res.purchasesAvoided)} nyköp${op('÷')}${num(listPer)} per besök${op('=')}${num(res.shopVisits)} butiksbesök som slapp göras</p>`
    : many
      ? `${eqRows(res.rows.map((r) => `${num(r.purchasesAvoided)} ${catById[r.category].plural}${op('÷')}${num(r.perVisitUsed)} per besök${op('=')}${num(r.shopVisits)}`))}
        <p class="equation">Tillsammans ${num(res.shopVisits)} butiksbesök som slapp göras</p>`
      : `<p class="equation">${res.rows.map((r) => `${num(r.purchasesAvoided)} ${catById[r.category].plural}${op('÷')}${num(r.perVisitUsed)} per besök`).join('')}${op('=')}${num(res.shopVisits)} butiksbesök som slapp göras</p>`;
  const listNote = !many ? ''
    : listPer != null
      ? '<p>Talet för hela listan gäller i stället för varje sorts eget tal per besök. Återställ det för att räkna varje sort för sig igen.</p>'
      : `<p>Hämtas flera sorter vid samma besök, till exempel skidor och pjäxor? Ange föremål per besök för hela listan: ${chip('itemsPerVisit')}</p>`;
  const shareWhy = {
    rent: 'Och alla som hyr hade inte haft en egen. Mätningarna för uthyrning spretar, från en tredjedel till sju av tio, så metodens utgångsläge är hälften.',
    borrow: 'Och alla som lånar hade inte haft en egen. När låntagare har fått frågan har ungefär en av fyra svarat att de annars hade köpt, och nästan hälften att de hade låtit bli. Metodens utgångsläge är därför en fjärdedel.',
    onsite: 'Och alla som lånar hade inte haft en egen. Ingen har mätt det för lån på plats, så metoden räknar med en fjärdedel, som för lån att ta med hem. En skridskodag med skolan ersätter troligen fler köp än en prova på-dag. Hade den som annars köpt sällan använt sina egna, som ett barn som växer ur sina skridskor efter en eller två gånger, sänk antalet lån per nyköp.',
  }[state.method];

  const steps = [
    {
      title: isLoan() ? `Om varje ${w.one} hade varit ett nyköp` : 'Om allt hade köpts nytt',
      body: `${potentialLines}
        ${many ? `<p class="equation">Tillsammans ${res$(mass(res.potential))}</p>` : ''}
        <p>Utsläppen från att tillverka lika många nya produkter. Det är den största möjliga nyttan, och den förutsätter att ${isLoan() ? `varje ${w.one} hade varit ett köp` : 'allt hade köpts nytt'} annars. Talen per produkt är typiska värden: klicka på dem för att se källan och spannet och byta mot era egna.</p>`,
      editors: lcaKeys,
    },
    isLoan() ? {
      title: `Men ${w.ett} ersätter bara en del av ett nyköp`,
      body: `<p class="equation">${chip('replacementPct')} av ${total} ${w.many}${op('=')}${num(res.replacing)} ${w.many} där ${w.who} annars hade haft en egen</p>
        ${eqRows(res.rows.map((r) => `${num(r.replacing)} ${catById[r.category].plural}${op('×')}${chip(`loans:${r.category}`)} av ett nyköp${op('×')}${num(r.lca)} kg${op('=')}${res$(mass(r.avoided))}`))}
        ${many ? `<p class="equation">Tillsammans ${res$(mass(res.avoided))} undvikna utsläpp</p>` : ''}
        <details class="why"><summary>Varför bara en del?</summary><p>Den som har en egen sak använder den många gånger, så ${w.ett} ersätter bara en del av ett köp. Används en egen sak nio gånger under sin livstid, motsvarar ${w.ett} en niondel av ett nyköp. ${shareWhy} Vet ni mer om dem som ${state.method === 'rent' ? 'hyr' : 'lånar'} hos er, ändra talen.</p></details>`,
      editors: ['replacementPct', ...res.rows.map((r) => `loans:${r.category}`)],
    } : isRepair() ? {
      title: 'Men alla lagningar ersätter inte ett nyköp',
      body: `${eqRows(res.rows.map((r) => `${chip(`share:${r.category}`)} av ${r.count.toLocaleString('sv-SE')} ${catById[r.category].plural}${op('×')}${num(r.lca)} kg${op('=')}${res$(mass(r.avoided))}`))}
        ${many ? `<p class="equation">Tillsammans ${res$(mass(res.avoided))} undvikna utsläpp</p>` : ''}
        <p>Räkna bara lagningar som blev klara. På reparationskaféer lyckas ungefär två av tre.</p>
        <details class="why"><summary>Varför inte alla?</summary><p>En del trasiga saker hade fått ligga kvar, eller ersatts av något begagnat. För kläder har WRAP frågat kunderna: 82 procent av lagningarna ersatte ett nyköp. För annat räknar metoden med hälften, som reparationskaféernas egna beräkningar gör. Mätningarna frågar om köpet, inte om hur länge den lagade saken håller, så en lagning som snart går sönder igen räknas som en hel. Vet ni mer, ändra andelen.</p></details>`,
      editors: res.rows.map((r) => `share:${r.category}`),
    } : {
      title: 'Men alla ersätter inte ett nyköp',
      body: `<p class="equation">${chip('replacementPct')} av ${total} ${things(res.count)}${op('=')}${num(res.replacing)} som ersätter ett nyköp</p>
        <p class="equation">${mass(res.potential)}${op('×')}${num(field('replacementPct').value)} %${op('=')}${res$(mass(res.avoided))} undvikna utsläpp</p>
        <details class="why"><summary>Varför inte alla?</summary><p>Begagnat är billigare, så en del köps som annars aldrig hade köpts. Metodens utgångsläge är att hälften ersätter ett nyköp. Vet ni mer om era besökare, ändra andelen.</p></details>`,
      editors: ['replacementPct'],
    },
    ...(isRepair() ? [{
      title: 'Själva lagningen',
      body: `${eqRows(res.rows.map((r) => `${r.count.toLocaleString('sv-SE')} ${catById[r.category].plural}${op('×')}${chip(`repairKg:${r.category}`)}${op('=')}${res$(mass(r.repair))}`))}
        ${many ? `<p class="equation">Tillsammans ${res$(mass(res.repairKg))}</p>` : ''}
        <p>Reservdelar och material. Räknas för varje lagning: ett nyköp hade inte behövt delarna, så de tillkommer oavsett. Verkstadens lokaler och el räknas i driften.</p>`,
      editors: res.rows.map((r) => `repairKg:${r.category}`),
    }] : []),
    transportStep(res, { visitBlock, shopBlock, listNote, perKeys, listPer }),
    {
      title: `Driften av ${isRepair() ? 'verkstaden' : isLoan() ? w.service : 'butiken'}`,
      off: !state.opsOn,
      body: `<label class="switch"><input type="checkbox" data-toggle="opsOn" ${state.opsOn ? 'checked' : ''}> Räkna med driften</label>
        ${state.opsOn ? `${res.purchasesAvoided > 0 ? `<p class="equation">${total} ${isLoan() ? w.many : things(res.count)}${op('−')}${num(res.purchasesAvoided)} nyköp som undveks${op('=')}${num(res.opsCount)}</p>` : ''}
        <p class="equation">${num(res.opsCount)}${op('×')}${chip('opEf')} per ${isLoan() ? w.one : 'styck'}${op('=')}${res$(mass(res.opsKg))}</p>` : '<p>Driften räknas inte med.</p>'}
        <p>${isRepair() ? 'Verkstadens egna utsläpp: lokaler, energi och transporter.' : `${cap(isLoan() ? w.service : 'butiken')}s egna utsläpp: insamling, transporter, lokaler och energi.`} Ett nyköp hade också gått genom en butik, så de nyköp som undveks dras av. Metoden antar att den butiken släpper ut lika mycket per sak.</p>`,
      editors: ['opEf'],
    },
    {
      total: true,
      title: 'Netto',
      body: `<p class="equation">${mass(res.avoided)}${isRepair() ? `${op('−')}${mass(res.repairKg)}` : ''}${op('−')}${mass(res.transportKg)}${op('−')}${mass(res.opsKg)}${op('=')}${res$(mass(res.net))}</p>`,
    },
  ];

  redraw($('steps'), editorsUnderChips(steps.map((s) => `<li class="step${s.total ? ' step--total' : ''}${s.off ? ' is-off' : ''}">
      <div class="step-body"><h3>${s.title}</h3>${s.body}${(s.editors ?? []).map((k) => editor(k)).join('')}</div>
    </li>`).join('')));
}

// Each editor goes right under the line its chip stands in, so the source and
// the field open where the click was, not after the rest of the step (in step 3
// that was six lines and two explanations further down). An editor whose chip
// is not drawn stays at the end of its step.
function editorsUnderChips(html) {
  const t = document.createElement('template');
  t.innerHTML = html;
  // Backwards, so editors that share a line keep their order under it.
  for (const ed of [...t.content.querySelectorAll('[data-editor]')].reverse()) {
    const line = ed.closest('.step')?.querySelector(atChip(ed.dataset.editor, ed.dataset.where))?.closest('p');
    line?.after(ed);
  }
  return t.innerHTML;
}

// Every number the calculation used, in the order the steps use them.
function sourceKeys() {
  const inUse = counted();
  return [
    ...inUse.map((r) => `lca:${r.category}`),
    ...(isRepair() ? inUse.flatMap((r) => [`share:${r.category}`, `repairKg:${r.category}`]) : ['replacementPct']),
    ...(isLoan() ? inUse.map((r) => `loans:${r.category}`) : []),
    // With no trips, only the number of trips says anything about them.
    ...(field('trips').value === 0 ? ['trips'] : [
      'carPct', 'tripPct', 'trips', 'km', 'carEf',
      ...(listPerVisit() != null ? ['itemsPerVisit'] : inUse.map((r) => `itemsPerTrip:${r.category}`)),
    ]),
    'opEf',
  ];
}

function renderTables() {
  const rows = sourceKeys().map((key) => {
    const f = field(key);
    const { d, c } = spec(key);
    return `<tr><td>${d.label(c)}</td><td class="num">${d.chip(f.value)}</td><td><span class="kindtag"><span class="mark mark--${f.kind}"></span>${kindName(f.kind)}</span></td><td>${provenanceText(f)}</td></tr>`;
  }).join('');
  $('src-table').innerHTML = `<thead><tr><th>Vad</th><th>Värde</th><th>Typ</th><th>Ursprung</th></tr></thead><tbody>${rows}</tbody>`;
}

// Every product type the tool knows. The same whatever is on screen, the empty
// page included, so it is drawn once (categoriesHtml in table.js).
const catTable = $('cat-table');
function renderCategories() {
  catTable.innerHTML = categoriesHtml(CATEGORIES);
}

// Opening a row only shows what is already drawn, so nothing is redrawn.
catTable.addEventListener('click', (e) => {
  const t = e.target.closest('[data-toggle-cat]');
  if (!t) return;
  const show = t.getAttribute('aria-expanded') !== 'true';
  t.setAttribute('aria-expanded', String(show));
  t.closest('tr').classList.toggle('is-open', show);
  $(`cat-detail-${t.dataset.toggleCat}`).hidden = !show;
});

function kindName(kind) {
  return { source: 'Källa', assumption: 'Antagande', user: 'Ditt värde', example: 'Exempelvärde' }[kind];
}

// ---------- The table per product type ----------
//
// What each product type adds to the net, side by side, with its count and its
// own numbers editable in its row. Trips and operations are shared costs; each
// type carries the part its visits and items cause (calc.js), so the rows add
// up to the net in the answer.

const sortsTable = $('sorts-table');
let sortBy = { key: 'net', dir: -1 };
// The order on screen. It stays put while someone types or edits in the table,
// so a row never jumps away from under the cursor; it catches up when they leave.
let order = [];
let holdOrder = false;
const openSorts = new Set();

// The numbers that belong to one product type, as the method uses them now.
function sortKeys(cat) {
  return [
    `lca:${cat}`,
    ...(isLoan() ? [`loans:${cat}`] : []),
    ...(isRepair() ? [`share:${cat}`, `repairKg:${cat}`] : []),
    ...(listPerVisit() == null && state.transportOn && field('trips').value > 0 ? [`itemsPerTrip:${cat}`] : []),
  ];
}
const ownKeys = (cat) => Object.keys(state.overrides).filter((k) => k.endsWith(`:${cat}`));
const nf0 = new Intl.NumberFormat('sv-SE', { maximumFractionDigits: 0 });
const kg = (x) => nf0.format(Math.round(x) || 0);
// Per item: two significant digits are as many as the sources carry.
const perItem = (x) => (Math.abs(x) >= 10 ? nf0.format(Math.round(x)) : new Intl.NumberFormat('sv-SE', { maximumSignificantDigits: 2 }).format(x));

function sortData(res) {
  const byCat = new Map(res.rows.map((r) => [r.category, r]));
  return state.rows.map((row) => {
    const r = byCat.get(row.category);
    return {
      category: row.category,
      name: catById[row.category].plural,
      count: row.count,
      avoided: r?.avoided ?? null,
      costs: r ? r.tripsKg + r.opsKg + r.repair : null,
      net: r?.net ?? null,
      perItem: r ? r.net / r.count : null,
    };
  });
}

// Under a count that is not the one the list or link came with: what it was,
// as a button that puts it back. A product type added by hand says so.
function wasNote(d) {
  if (!baseline.has(d.category)) return baseline.size ? '<span class="was">tillagd</span>' : '';
  const was = baseline.get(d.category);
  if (d.count === was) return '';
  return `<button type="button" class="was" data-was="${d.category}" aria-label="Ändrat. Sätt tillbaka antalet ${catById[d.category].plural} till ${was.toLocaleString('sv-SE')}">var ${was.toLocaleString('sv-SE')}</button>`;
}

function renderSorts(res) {
  const section = $('persort');
  section.hidden = state.rows.length < 2;
  if (section.hidden) { order = []; return; }

  const data = sortData(res);
  const cats = data.map((d) => d.category);
  // Safari does not focus a button on click, so a click in the table holds the
  // order for the redraw it causes, as focus does elsewhere.
  const working = sortsTable.contains(document.activeElement) || holdOrder;
  const same = order.length === cats.length && cats.every((c) => order.includes(c));
  if (!working || !same) order = orderRows(data, sortBy.key, sortBy.dir).map((d) => d.category);
  const byCat = new Map(data.map((d) => [d.category, d]));
  const shown = order.map((c) => byCat.get(c));

  const costLabel = isRepair() ? 'Lagning, resor och drift' : 'Resor och drift';
  const cols = [
    { key: 'name', label: 'Sort' },
    { key: 'count', label: isLoan() ? cap(loanWords().many) : 'Antal' },
    { key: 'avoided', label: 'Undvikna utsläpp', unit: 'kg', opt: true },
    { key: 'costs', label: isRepair() ? 'Lagning, resor, drift' : 'Resor, drift', unit: 'kg', opt: true },
    { key: 'net', label: 'Netto', unit: 'kg' },
    { key: 'perItem', label: 'Per styck', unit: 'kg netto' },
  ];
  const head = cols.map((c) => {
    const on = sortBy.key === c.key;
    const aria = on ? (sortBy.dir > 0 ? 'ascending' : 'descending') : 'none';
    return `<th scope="col" class="${c.key === 'name' ? '' : 'num'}${c.opt ? ' opt' : ''}" aria-sort="${aria}"><button type="button" class="sort-by${on ? ' is-on' : ''}" data-sort="${c.key}">${c.label}<span class="sort-arrow" aria-hidden="true">${on ? (sortBy.dir > 0 ? '↑' : '↓') : ''}</span>${c.unit ? `<span class="th-unit">${c.unit}</span>` : ''}</button></th>`;
  }).join('');

  const max = Math.max(1, ...data.map((d) => Math.abs(d.net ?? 0)));
  const body = shown.map((d) => {
    const c = catById[d.category];
    const i = state.rows.findIndex((r) => r.category === d.category);
    const own = ownKeys(d.category).length > 0;
    const isOpenRow = openSorts.has(d.category);
    const dash = '<span class="none">–</span>';
    const bar = d.net == null ? '' : `<span class="netbar${d.net < 0 ? ' is-neg' : ''}" style="width:${Math.max(1.5, (Math.abs(d.net) / max) * 100)}%"></span>`;
    const keys = sortKeys(d.category);
    const detail = `<tr class="sort-detail" id="sort-detail-${d.category}"${isOpenRow ? '' : ' hidden'}><td colspan="8">
        <div class="sort-fields">${keys.map((k) => {
          const { d: fd } = spec(k);
          return `<p class="sort-field"><span>${fd.label(c)}</span>${chip(k, 'sorts')}</p>`;
        }).join('')}</div>
        ${keys.map((k) => editor(k, 'sorts')).join('')}
        ${d.net != null ? `<p class="sort-sum">${d.count.toLocaleString('sv-SE')} ${c.plural}: ${mass(d.avoided)} undvikna utsläpp${op('−')}${mass(d.costs)} ${costLabel.toLowerCase()}${op('=')}<b>${mass(d.net)}</b> netto.</p>` : ''}
        ${own ? `<button type="button" class="linkbtn sort-reset" data-reset-sort="${d.category}">Återställ talen för ${c.plural}</button>` : ''}
      </td></tr>`;
    return `<tr class="sort-row${isOpenRow ? ' is-open' : ''}">
      <th scope="row"><button type="button" class="sort-toggle" data-toggle-sort="${d.category}" aria-expanded="${isOpenRow}" aria-controls="sort-detail-${d.category}"><span class="sort-caret" aria-hidden="true"></span>${c.plural}</button>${own ? '<span class="mark mark--user" role="img" aria-label="har egna värden"></span>' : ''}</th>
      <td class="num"><input class="count-in" type="number" inputmode="numeric" min="1" step="1" data-count="${d.category}" data-keep="count:${d.category}" aria-label="Antal ${c.plural}" placeholder="antal" value="${d.count ?? ''}">${wasNote(d)}</td>
      <td class="num opt">${d.avoided == null ? dash : kg(d.avoided)}</td>
      <td class="num opt">${d.costs == null ? dash : kg(d.costs)}</td>
      <td class="num net">${d.net == null ? dash : kg(d.net)}</td>
      <td class="num">${d.perItem == null ? dash : perItem(d.perItem)}</td>
      <td class="bar-cell opt" aria-hidden="true">${bar}</td>
      <td class="rm-cell">${canRemove(i) ? `<button type="button" class="row-remove" data-remove-sort="${d.category}" aria-label="Ta bort ${c.plural}">×</button>` : ''}</td>
    </tr>${detail}`;
  }).join('');

  const foot = `<tr><th scope="row">Tillsammans</th><td class="num">${res.count.toLocaleString('sv-SE')}</td><td class="num opt">${kg(res.avoided)}</td><td class="num opt">${kg(res.transportKg + res.opsKg + res.repairKg)}</td><td class="num net">${kg(res.net)}</td><td class="num">${res.count ? perItem(res.net / res.count) : ''}</td><td class="opt"></td><td></td></tr>`;

  redraw(sortsTable, `<thead><tr>${head}<th class="opt"><span class="visually-hidden">Andel av nettot</span></th><th><span class="visually-hidden">Ta bort</span></th></tr></thead><tbody>${body}</tbody><tfoot>${foot}</tfoot>`);

  $('persort-intro').textContent = `Alla tal i kilo koldioxidekvivalenter. Resor och drift delas mellan sorterna efter hur många besök och ${isLoan() ? loanWords().many : 'föremål'} var och en står för, så raderna blir tillsammans nettot, avrundat till hela kilo. Ändra antalet direkt i tabellen, eller öppna en sort för att se och ändra dess egna tal.`;
  const mixedCars = isLoan() && METHODS[state.method].libraryCarShare && counted().some((r) => r.category === 'bocker') && counted().some((r) => r.category !== 'bocker') && !Object.hasOwn(state.overrides, 'carPct');
  $('persort-note').textContent = mixedCars ? `Andelen bil är ett snitt för hela listan (${num(field('carPct').value)} %), så resorna för varje sort räknas med samma andel, också för böckerna.` : '';

  const left = CATEGORIES.filter((c) => !state.rows.some((r) => r.category === c.id));
  const add = $('sorts-add');
  add.hidden = !left.length;
  add.innerHTML = `<option value="">+ Lägg till en sort</option>${groupedOptions(left, null)}`;
}

sortsTable.addEventListener('click', () => {
  holdOrder = true;
  queueMicrotask(() => { holdOrder = false; });
}, true);
sortsTable.addEventListener('click', (e) => {
  const by = e.target.closest('[data-sort]');
  if (by) {
    const key = by.dataset.sort;
    sortBy = sortBy.key === key ? { key, dir: -sortBy.dir } : { key, dir: key === 'name' ? 1 : -1 };
    order = [];
    render();
    sortsTable.querySelector(`[data-sort="${key}"]`)?.focus();
    return;
  }
  const t = e.target.closest('[data-toggle-sort]');
  if (t) {
    const cat = t.dataset.toggleSort;
    if (openSorts.has(cat)) {
      openSorts.delete(cat);
      if (open?.where === 'sorts' && open.key.endsWith(`:${cat}`)) open = null;
    } else openSorts.add(cat);
    render();
    sortsTable.querySelector(`[data-toggle-sort="${cat}"]`)?.focus();
    return;
  }
  const rm = e.target.closest('[data-remove-sort]');
  if (rm) {
    const i = state.rows.findIndex((r) => r.category === rm.dataset.removeSort);
    if (i < 0 || !canRemove(i)) return;
    removeRow(i);
    ($('persort').hidden ? askEl.querySelector('input[data-row]') : $('persort-h'))?.focus();
    return;
  }
  const was = e.target.closest('[data-was]');
  if (was) {
    const cat = was.dataset.was;
    const row = state.rows.find((r) => r.category === cat);
    if (!row || !baseline.has(cat)) return;
    row.count = baseline.get(cat);
    updateRemovable(); render();
    sortsTable.querySelector(`[data-count="${cat}"]`)?.focus();
    return;
  }
  const reset = e.target.closest('[data-reset-sort]');
  if (reset) {
    const cat = reset.dataset.resetSort;
    for (const k of ownKeys(cat)) delete state.overrides[k];
    render();
    sortsTable.querySelector(`[data-toggle-sort="${cat}"]`)?.focus();
  }
});

sortsTable.addEventListener('input', (e) => {
  const cat = e.target.dataset.count;
  if (!cat) return;
  const row = state.rows.find((r) => r.category === cat);
  const n = parseCount(e.target.value);
  if (row && n) { row.count = n; updateRemovable(); render(); }
});
sortsTable.addEventListener('change', (e) => {
  const cat = e.target.dataset.count;
  // Leaving a blank or half-typed count shows the number the calculation uses.
  if (cat) e.target.value = state.rows.find((r) => r.category === cat)?.count ?? '';
});
// The rows take their new order once focus has left the table. Checked after the
// event: a redraw moves the field being typed in, and focus comes straight back.
sortsTable.addEventListener('focusout', () => {
  setTimeout(() => {
    if (sortsTable.contains(document.activeElement) || $('persort').hidden) return;
    const want = orderRows(sortData(calculate(inputs())), sortBy.key, sortBy.dir).map((d) => d.category);
    if (want.join() !== order.join()) { order = []; render(); }
  });
});

$('sorts-add').addEventListener('change', (e) => {
  const cat = e.target.value;
  if (!cat || state.rows.some((r) => r.category === cat)) return;
  // No made-up count: the new row counts once someone types how many.
  state.rows.push({ category: cat, count: null });
  pruneOverrides(); fillSentence(); render();
  sortsTable.querySelector(`[data-count="${cat}"]`)?.focus();
});

// ---------- The spreadsheet ----------

function sourceText(key) {
  const x = field(key);
  if (x.kind === 'user') return `Eget värde. Utgångsläget var ${x.def.value == null ? 'att räkna varje sort för sig' : num(x.def.value)}.`;
  if (x.kind === 'source' && x.def.sources?.length) return `Källa: ${x.def.sources.map((q) => `${q.org} ${q.year}, ${q.url}`).join('; ')}`;
  if (x.kind === 'assumption') return `Antagande i metoden. ${String(x.def.why ?? '').replace(/<[^>]+>/g, '')}`.trim();
  return 'Exempelvärde utan källa';
}

function spreadsheet() {
  const res = calculate(inputs());
  const repair = isRepair();
  const w = loanWords();
  const head = ['Sort', isLoan() ? `Antal ${w.many}` : 'Antal', 'Utsläpp från en ny (kg)', 'Om allt köpts nytt (kg)', 'Undvikna utsläpp (kg)',
    ...(repair ? ['Lagningen (kg)'] : []), 'Resor (kg)', 'Drift (kg)', 'Netto (kg)', 'Netto per styck (kg)'];
  const line = (name, r, lca) => [name, r.count, lca, decimal(r.potential), decimal(r.avoided),
    ...(repair ? [decimal(r.repair)] : []), decimal(r.tripsKg), decimal(r.opsKg), decimal(r.net), r.count ? decimal(r.net / r.count, 2) : ''];
  const total = { ...res, tripsKg: res.transportKg, repair: res.repairKg };
  const keys = sourceKeys();
  return [
    ['CCC, Circular Consumption Calculator'],
    [`${res.rows.length === 1 ? cap(catById[res.rows[0].category].plural) : 'Produkter'} som ${METHODS[state.method].label}, ${new Date().toLocaleDateString('sv-SE')}`],
    [res.net < 0 ? `Netto: ${mass(-res.net)} koldioxidekvivalenter mer än om ingenting hade cirkulerats.` : `Netto: ${mass(res.net)} koldioxidekvivalenter som inte släpptes ut.`],
    [basisSentence(false)],
    [],
    head,
    ...res.rows.map((r) => line(cap(catById[r.category].plural), r, decimal(r.lca, 2))),
    line('Tillsammans', total, ''),
    [],
    ['Alla tal i kilo koldioxidekvivalenter. Resor och drift är delade mellan sorterna efter hur många besök och föremål var och en står för.'],
    [],
    ['Tal i uträkningen', 'Värde', 'Enhet', 'Typ', 'Ursprung'],
    ...keys.map((key) => {
      const f = field(key);
      const { d, c } = spec(key);
      // The bare number, so Excel reads it as one: "1/9" would become a date
      // and "50 %" a percentage.
      return [d.label(c), decimal(f.value, 3), d.unit, kindName(f.kind), sourceText(key)];
    }),
    ...(state.transportOn ? [] : [['Resorna', 'räknas inte med']]),
    ...(state.opsOn ? [] : [['Driften', 'räknas inte med']]),
    [],
    ['Uträkningen', linkForState()],
  ];
}

$('btn-csv').addEventListener('click', () => {
  const url = URL.createObjectURL(new Blob([csvText(spreadsheet())], { type: 'text/csv;charset=utf-8' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = `ccc-${state.method}-${new Date().toLocaleDateString('sv-SE')}.csv`;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
  toast('Tabellen är nedladdad');
});

// ---------- Interaction in the steps ----------

// Scrolls just enough that the opened editor shows to its end (the source and
// Klar, not only the field), above the result bar that sticks to the bottom on
// a phone, but never so far that the chip's own line leaves the top. On a phone
// the keyboard opens after the field gets focus and shrinks only the visual
// viewport, so the space is measured there and measured again when it changes.
function showEditor(chipEl, ed) {
  if (!chipEl || !ed) return;
  const place = () => {
    if (!chipEl.isConnected || !ed.isConnected || ed.hidden) return;
    const gap = 16;
    const vv = window.visualViewport;
    const bottom = vv ? vv.offsetTop + vv.height : innerHeight;
    const bar = sticky.classList.contains('is-on') ? sticky.getBoundingClientRect().height : 0;
    const top = chipEl.getBoundingClientRect().top - gap;
    const over = ed.getBoundingClientRect().bottom - (bottom - bar - gap);
    const by = top < 0 ? top : Math.min(Math.max(over, 0), top);
    if (Math.abs(by) < 1) return;
    scrollBy({ top: by, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  };
  place();
  const vv = window.visualViewport;
  if (!vv) return;
  const again = () => place();
  vv.addEventListener('resize', again);
  setTimeout(() => vv.removeEventListener('resize', again), 1000);
}

// The editor is drawn anew on every change, and a live region drawn already
// filled is not read out, so a screen reader hears the effect from one that stays.
function announceEffect(key, where) {
  $('effect-live').textContent = document.querySelector(`${atEditor(key, where)} .editor-effect`)?.textContent ?? '';
}

// The chips and editors work the same in the steps and in the table.
function closeEditor() {
  const was = open;
  open = null; render();
  if (was) document.querySelector(atChip(was.key, was.where))?.focus();
}

for (const box of [$('steps'), $('sorts-table')]) {
  box.addEventListener('click', (e) => {
    const chipEl = e.target.closest('.chip');
    if (chipEl) {
      const { field: key, where } = chipEl.dataset;
      if (isOpen(key, where)) return closeEditor();
      // The number as it stands when the box opens, to measure changes from.
      open = { key, where, start: state.overrides[key] };
      render();
      // Opening moves focus into the editor, with the number selected so typing
      // replaces it; closing puts focus back on the chip.
      const input = document.querySelector(`${atEditor(key, where)} input`);
      input?.focus({ preventScroll: true });
      input?.select();
      showEditor(document.querySelector(atChip(key, where)), document.querySelector(atEditor(key, where)));
      return;
    }
    const reset = e.target.closest('[data-reset]');
    if (reset) {
      const key = reset.dataset.reset;
      const where = reset.closest('[data-editor]').dataset.where;
      delete state.overrides[key]; render();
      announceEffect(key, where);
      document.querySelector(`${atEditor(key, where)} input`)?.focus();
      return;
    }
    if (e.target.closest('[data-close]')) closeEditor();
  });

  // A Swedish decimal comma, typed or pasted, becomes a dot. A number field in a
  // browser set to English drops the comma without a word, so "0,2" became 2
  // and the result moved as if that was meant (persona test 2026-12-11). Every
  // browser's number field takes a dot. beforeinput, not keydown, because a
  // phone keyboard sends no usable key. The dot goes in first, and the comma is
  // stopped only if it did: where execCommand does nothing, the comma stays as
  // before rather than vanishing.
  const isEditorNumber = (t) => t.matches?.('.editor input[type="number"]');
  box.addEventListener('beforeinput', (e) => {
    if (e.inputType !== 'insertText' || e.data !== ',' || !isEditorNumber(e.target)) return;
    if (document.execCommand('insertText', false, '.')) e.preventDefault();
  });
  box.addEventListener('paste', (e) => {
    const text = (e.clipboardData?.getData('text') ?? '').replace(/\s/g, '');
    // "1,234.5" or "1.234,5" could mean either; left as it is.
    if (!text.includes(',') || /[.,].*[.,]/.test(text) || !isEditorNumber(e.target)) return;
    if (document.execCommand('insertText', false, text.replace(',', '.'))) e.preventDefault();
  });

  box.addEventListener('input', (e) => {
    const ed = e.target.closest('[data-editor]');
    if (!ed) return;
    const key = ed.dataset.editor;
    const msg = ed.querySelector('.editor-msg');
    if (e.target.validity?.badInput) return; // mid-number, like "1." on its way to "1.9"
    const err = problem(key, e.target.value);
    if (err) { msg.textContent = err; return; }
    state.overrides[key] = Number(e.target.value);
    msg.textContent = '';
    render();
    announceEffect(key, ed.dataset.where);
  });
}

$('steps').addEventListener('change', (e) => {
  const t = e.target.closest('[data-toggle]');
  if (!t) return;
  state[t.dataset.toggle] = t.checked;
  if (!t.checked) open = null;
  render();
  document.querySelector(`[data-toggle="${t.dataset.toggle}"]`)?.focus();
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && open) closeEditor();
});

// ---------- Chart tooltip ----------

const tip = $('tooltip');
$('bars').addEventListener('pointermove', (e) => {
  const r = e.target.closest('[data-tip]');
  if (!r) { tip.classList.remove('is-on'); return; }
  tip.textContent = r.dataset.tip;
  tip.style.left = `${Math.min(e.clientX + 14, innerWidth - 270)}px`;
  tip.style.top = `${e.clientY + 16}px`;
  tip.classList.add('is-on');
});
$('bars').addEventListener('pointerleave', () => tip.classList.remove('is-on'));

// ---------- Copy ----------

function plainText() {
  const res = calculate(inputs());
  const src = (key) => {
    const x = field(key);
    if (x.kind === 'user') return 'eget värde';
    if (x.kind === 'source' && x.def.sources?.length) return `källa: ${x.def.sources.map((q) => `${q.org} ${q.year}, ${q.url}`).join('; ')}`;
    if (x.kind === 'assumption') return 'antagande i metoden';
    return 'exempelvärde utan källa';
  };
  const f = (key) => field(key).value;
  const L = [];
  L.push(`CCC, Circular Consumption Calculator: ${res.rows.map((r) => `${r.count.toLocaleString('sv-SE')} ${catById[r.category].plural}`).join(', ')} som ${METHODS[state.method].label}`);
  L.push(`Netto: ${res.net < 0 ? `${mass(-res.net)} koldioxidekvivalenter mer än om ingenting hade cirkulerats` : `${mass(res.net)} koldioxidekvivalenter som inte släpptes ut`}.`);
  L.push(basisSentence(false));
  if (res.rows.length > 1) {
    const ranked = [...res.rows].sort((x, y) => y.net - x.net);
    L.push(`Netto per sort: ${ranked.map((r) => `${catById[r.category].plural} ${kg(r.net)} kg`).join(', ')}. Resor och drift är delade efter besök och antal.`);
  }
  L.push('');
  const w = loanWords();
  L.push(`1. ${isLoan() ? `Om varje ${w.one} hade varit ett nyköp` : 'Om allt hade köpts nytt'}:`);
  for (const r of res.rows) L.push(`   ${r.count.toLocaleString('sv-SE')} ${catById[r.category].plural} × ${num(r.lca)} kg (${src(`lca:${r.category}`)}) = ${mass(r.potential)}`);
  let n = 2;
  if (isRepair()) {
    L.push(`${n++}. Andel lagningar som ersätter ett nyköp:`);
    for (const r of res.rows) L.push(`   ${catById[r.category].plural}: ${num(r.replacementPct)} % (${src(`share:${r.category}`)}) = ${mass(r.avoided)}`);
    L.push(`   Undvikna utsläpp: ${mass(res.avoided)}. Bara lagningar som blev klara räknas.`);
    L.push(`${n++}. Själva lagningen:`);
    for (const r of res.rows) L.push(`   ${r.count.toLocaleString('sv-SE')} ${catById[r.category].plural} × ${num(r.repairKg)} kg (${src(`repairKg:${r.category}`)}) = ${mass(r.repair)}`);
  } else if (isLoan()) {
    L.push(`${n++}. ${cap(w.ett)} ersätter bara en del av ett nyköp. ${num(f('replacementPct'))} % av ${w.the} görs av någon som annars hade haft en egen (${src('replacementPct')}): ${num(res.replacing)} ${w.many}.`);
    for (const r of res.rows) L.push(`   ${catById[r.category].plural}: ${num(r.replacing)} × 1/${num(r.loansPerPurchase)} av ett nyköp (${src(`loans:${r.category}`)}) × ${num(r.lca)} kg = ${mass(r.avoided)}`);
    L.push(`   Undvikna utsläpp: ${mass(res.avoided)}`);
  } else {
    L.push(`${n++}. Andel som ersätter ett nyköp: ${num(f('replacementPct'))} % (${src('replacementPct')}). Undvikna utsläpp: ${mass(res.avoided)}`);
  }
  if (state.transportOn && f('trips') === 0) {
    L.push(`${n}. Resor: 0 enkelresor per besök (${src('trips')}), så inga resor räknas.`);
  } else if (state.transportOn) {
    L.push(`${n}. Resor: ${num(f('carPct'))} % med bil (${src('carPct')}), ${num(f('trips'))} enkelresor per besök (${src('trips')}), ${num(f('km'))} km (${src('km')}), ${num(f('carEf'))} kg per km (${src('carEf')}) = ${num(res.perTripFullKg)} kg per besök för hela resan.`);
    L.push(`   ${num(f('tripPct'))} % av resan räknas på besöket (${src('tripPct')}): ${num(res.perTripKg)} kg per besök.`);
    if (res.itemsPerVisit != null) L.push(`   ${num(res.itemsPerVisit)} föremål per besök för hela listan (${src('itemsPerVisit')}), ${num(res.visits)} besök`);
    else for (const r of res.rows) L.push(`   ${catById[r.category].plural}: ${num(r.itemsPerTrip)} per besök (${src(`itemsPerTrip:${r.category}`)}), ${num(r.visits)} besök`);
    L.push(`   ${num(res.visits)} besök × ${num(res.perTripKg)} kg = ${mass(res.tripsGross)}`);
    if (res.tripsCredit > 0) {
      L.push(`   Minus ${num(res.shopVisits)} butiksbesök som slapp göras × ${num(res.perShopKg)} kg = ${mass(res.tripsCredit)}`);
      L.push(`   Tillsammans ${mass(res.transportKg)}`);
    }
  } else L.push(`${n}. Resor: inte medräknade.`);
  n++;
  if (state.opsOn) L.push(`${n}. Drift: ${num(res.count)} ${isLoan() ? w.many : 'st'} − ${num(res.purchasesAvoided)} nyköp som undveks = ${num(res.opsCount)}. ${num(res.opsCount)} × ${num(f('opEf'))} kg per ${isLoan() ? w.one : 'styck'} (${src('opEf')}). Avdrag: ${mass(res.opsKg)}`);
  else L.push(`${n}. Drift: inte medräknad.`);
  L.push('');
  L.push(`Resor och drift räknas för allt som cirkulerat, minus det ett nyköp hade krävt: ett butiksbesök och butikens drift för varje nyköp som undveks.${isRepair() ? ' Själva lagningen räknas för varje lagning.' : ''}`);
  L.push(`Uträkningen: ${linkForState()}`);
  return L.join('\n');
}

// A short message at the bottom. With an action (Ångra) it stays longer and
// takes clicks; without one it lets them through to the page.
let toastTimer;
function toast(text, action) {
  const t = $('toast');
  t.textContent = text;
  if (action) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'toast-action';
    b.textContent = action.label;
    b.addEventListener('click', () => { toastAction = null; t.classList.remove('is-on', 'has-action'); action.run(); });
    t.append(' ', b);
  }
  toastAction = action ?? null;
  t.classList.toggle('has-action', !!action);
  t.classList.add('is-on');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { toastAction = null; t.classList.remove('is-on', 'has-action'); }, action ? 8000 : 2200);
}
let toastAction = null;
function dismissUndo() {
  if (!toastAction) return;
  toastAction = null;
  clearTimeout(toastTimer);
  $('toast').classList.remove('is-on', 'has-action');
}
// Ctrl+Z (Cmd+Z on a Mac) undoes too while the message shows, except in a text
// field, where it undoes the typing.
document.addEventListener('keydown', (e) => {
  if (!toastAction || e.key.toLowerCase() !== 'z' || !(e.ctrlKey || e.metaKey) || e.shiftKey) return;
  if (document.activeElement?.matches('input, textarea, select')) return;
  e.preventDefault();
  $('toast').querySelector('.toast-action')?.click();
});

async function copy(text, done) {
  try { await navigator.clipboard.writeText(text); toast(done); }
  catch { toast('Det gick inte att kopiera. Markera texten och kopiera för hand.'); }
}
$('btn-copy').addEventListener('click', () => copy(plainText(), 'Uträkningen är kopierad'));
$('btn-link').addEventListener('click', () => copy(linkForState(), 'Länken är kopierad'));

// ---------- Sticky net line ----------

const sticky = $('stickysum');
new IntersectionObserver(([entry]) => {
  const past = !entry.isIntersecting && entry.boundingClientRect.top < 0;
  sticky.classList.toggle('is-on', past);
}).observe(document.querySelector('.result'));

try {
  readUrl();
  setBaseline();
  fillSentence();
  // Shown before the first render, so the chart can measure its own width.
  // is-broken too: an unrelated error (an extension, say) during loading must
  // not leave the failure message above a working calculator.
  document.documentElement.classList.remove('is-pending', 'is-broken', 'is-healing');
  // Started: a later failure in this tab gets its own three tries.
  try { sessionStorage.removeItem('ccc-heal'); } catch { /* storage blocked, as in some embeds */ }
  renderCategories();
  render();
} catch (err) {
  document.documentElement.classList.add('is-pending', 'is-broken');
  throw err;
}
document.fonts?.ready.then(sizeSlots);
let resizeTimer;
addEventListener('resize', () => {
  sizeSlots();
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(() => { if (!isEmpty()) renderBars(calculate(inputs())); }, 120);
});
