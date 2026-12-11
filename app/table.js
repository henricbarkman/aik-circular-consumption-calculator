// The table per product type: its order, and the spreadsheet it downloads as.
// Pure, so the tests run it as is; app.js draws the table and builds the cells.
// Also the table of all categories, with where each number comes from.

import { num } from './calc.js?v=dev';

/**
 * A number as a Swedish spreadsheet reads it: a decimal comma, no grouping, a
 * plain hyphen for minus. Excel in Swedish reads "1234,5" as a number; "1 234,5"
 * with a space would be text.
 * @param {number} x
 * @param {number} digits  decimals at most
 */
export function decimal(x, digits = 1) {
  const f = 10 ** digits;
  // Halves away from zero, as a person rounds: -12,25 is -12,3.
  const r = (Math.sign(x) * Math.round(Math.abs(x) * f)) / f;
  // Trailing zeros go only after the decimal point, so 100 stays 100. A
  // rounding to zero reads 0, not "-0".
  return (r === 0 ? 0 : r).toFixed(digits).replace(/(\.\d*?)0+$/, '$1').replace(/\.$/, '').replace('.', ',');
}

const cell = (v) => {
  const s = v == null ? '' : String(v);
  return /[;"\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};

/**
 * Rows of cells as CSV the way Excel in Sweden opens it with a double click:
 * semicolons, a byte order mark so å, ä and ö survive, Windows line ends.
 * @param {(string|number|null)[][]} matrix
 */
export function csvText(matrix) {
  return `﻿${matrix.map((row) => row.map(cell).join(';')).join('\r\n')}\r\n`;
}

const KEYS = {
  name: (r) => r.name,
  count: (r) => r.count,
  avoided: (r) => r.avoided,
  costs: (r) => r.costs,
  net: (r) => r.net,
  perItem: (r) => r.perItem,
};

/**
 * The rows in the order asked for. 'list' keeps the order they were entered in.
 * A row without a count has no results yet and always goes last, in list order.
 * Ties keep list order, so the table does not shuffle between equal rows.
 * @param {{name: string, count: number|null}[]} rows
 * @param {'list'|'name'|'count'|'avoided'|'costs'|'net'|'perItem'} by
 * @param {1|-1} dir  1 ascending, -1 descending
 */
export function orderRows(rows, by, dir) {
  const indexed = rows.map((r, i) => ({ r, i }));
  const key = KEYS[by];
  const blank = (x) => x.r.count == null;
  indexed.sort((a, b) => {
    if (blank(a) !== blank(b)) return blank(a) ? 1 : -1;
    if (!key || blank(a)) return a.i - b.i;
    const x = key(a.r);
    const y = key(b.r);
    const c = typeof x === 'string' ? x.localeCompare(y, 'sv') : x - y;
    return c * dir || a.i - b.i;
  });
  return indexed.map((x) => x.r);
}

// "Källor: <a>title</a>, org year; ..." with the links, as the steps and tables show it.
export function sourceList(sources) {
  const list = sources.map((s) => `<a href="${s.url}" target="_blank" rel="noopener">${s.title}</a>, ${s.org} ${s.year}`).join('; ');
  return `<span class="kind">${sources.length > 1 ? 'Källor' : 'Källa'}:</span> ${list}.`;
}

const loanShare = (v) => (v === 1 ? 'ett helt nyköp' : `1/${num(v)} av ett nyköp`);

// One number's provenance: the sources and how they were read, or the
// reasoning behind an assumption, said as one.
function catPart(title, def) {
  const what = def.kind === 'source' && def.sources?.length
    ? `${def.typical ? `${def.typical} ` : ''}${def.note ?? ''} ${sourceList(def.sources)}`
    : `<span class="kind">Antagande i metoden, ingen källa mäter det.</span> ${def.why ?? ''}`;
  return `<p class="cat-part"><b>${title}</b> ${what}</p>`;
}

function catDetail(c) {
  const l = c.lca;
  const emission = l.kind === 'source' && l.sources?.length
    ? `<p class="cat-part"><b>Typiskt värde, ${num(l.value)} kg.</b> ${l.typical ?? ''}</p>
       <p class="cat-part"><b>Källornas spann, ${num(l.low)}–${num(l.high)} kg.</b> ${l.note ?? ''} ${sourceList(l.sources)}</p>`
    : catPart(`Typiskt värde, ${num(l.value)} kg.`, l);
  return `<div class="cat-prov">${emission}
    ${catPart(`Per besök, ${num(c.itemsPerTrip.value)}.`, c.itemsPerTrip)}
    ${catPart(`Ett lån eller en uthyrning ersätter ${loanShare(c.loansPerPurchase.value)}.`, c.loansPerPurchase)}
  </div>`;
}

/**
 * The table of every category. Each row opens, like a number in the steps, to
 * where its numbers come from; an assumption says so in words.
 * @param {Array<object>} categories  CATEGORIES from factors.js
 */
export function categoriesHtml(categories) {
  return `<thead><tr><th scope="col">Kategori</th><th scope="col">Typiskt värde</th><th scope="col">Källornas spann</th><th scope="col">Per besök</th><th scope="col">Ett lån eller en uthyrning ersätter</th></tr></thead><tbody>${
    categories.map((c) => `<tr class="sort-row cat-row">
      <th scope="row"><button type="button" class="sort-toggle" data-toggle-cat="${c.id}" aria-expanded="false" aria-controls="cat-detail-${c.id}"><span class="sort-caret" aria-hidden="true"></span>${c.plural}</button></th>
      <td class="num">${num(c.lca.value)} kg</td><td class="num">${num(c.lca.low)}–${num(c.lca.high)} kg</td><td class="num">${num(c.itemsPerTrip.value)}</td><td class="num">${loanShare(c.loansPerPurchase.value)}</td>
    </tr><tr class="sort-detail cat-detail" id="cat-detail-${c.id}" hidden><td colspan="5">${catDetail(c)}</td></tr>`).join('')
  }</tbody>`;
}
