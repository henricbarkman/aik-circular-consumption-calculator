// The table per product type: its order, and the spreadsheet it downloads as.
// Pure, so the tests run it as is; app.js draws the table and builds the cells.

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
