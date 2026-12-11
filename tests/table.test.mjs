import test from 'node:test';
import assert from 'node:assert/strict';
import { csvText, decimal, orderRows, categoriesHtml } from '../app/table.js';
import { figureTone, comparisons, PERSON_YEAR_KG, EARTH_KM } from '../app/state.js';
import { parseList } from '../app/list.js';
import { CATEGORIES } from '../app/factors.js';

test('numbers for a Swedish spreadsheet: decimal comma, no grouping, no -0', () => {
  assert.equal(decimal(1234.56), '1234,6');
  assert.equal(decimal(1234.04), '1234');
  assert.equal(decimal(-12.25, 1), '-12,3');
  assert.equal(decimal(0.004, 2), '0');
  assert.equal(decimal(-0.004, 2), '0');
  assert.equal(decimal(4821.6), '4821,6');
  assert.equal(decimal(10, 2), '10');
  assert.equal(decimal(100, 0), '100');
  assert.equal(decimal(1200), '1200');
  assert.equal(decimal(0.5, 0), '1');
});

test('CSV opens in Swedish Excel: BOM, semicolons, quotes only where needed', () => {
  const t = csvText([['Sort', 'Antal'], ['kläder', 1200], ['a;b', 'säger "hej"'], []]);
  assert.ok(t.startsWith('﻿'));
  assert.equal(t, '﻿Sort;Antal\r\nkläder;1200\r\n"a;b";"säger ""hej"""\r\n\r\n');
});

const rows = [
  { name: 'kläder', count: 1200, net: 4800, perItem: 4 },
  { name: 'böcker', count: 3000, net: 60, perItem: 0.02 },
  { name: 'soffor', count: null, net: null, perItem: null },
  { name: 'cyklar', count: 35, net: 2100, perItem: 60 },
  { name: 'stolar', count: 170, net: 2100, perItem: 12 },
];

test('rows order by a column, blank rows last, ties in list order', () => {
  assert.deepEqual(orderRows(rows, 'net', -1).map((r) => r.name), ['kläder', 'cyklar', 'stolar', 'böcker', 'soffor']);
  assert.deepEqual(orderRows(rows, 'net', 1).map((r) => r.name), ['böcker', 'cyklar', 'stolar', 'kläder', 'soffor']);
  assert.deepEqual(orderRows(rows, 'perItem', -1).map((r) => r.name), ['cyklar', 'stolar', 'kläder', 'böcker', 'soffor']);
  assert.deepEqual(orderRows(rows, 'name', 1).map((r) => r.name), ['böcker', 'cyklar', 'kläder', 'stolar', 'soffor']);
  assert.deepEqual(orderRows(rows, 'list', 1).map((r) => r.name), ['kläder', 'böcker', 'cyklar', 'stolar', 'soffor']);
  // The input is not reordered in place.
  assert.equal(rows[0].name, 'kläder');
});

test('a loss or a span reaching zero never reads as a win', () => {
  assert.equal(figureTone(500, 100, 900), 'gain');
  assert.equal(figureTone(500, -20, 900), 'unsure');
  assert.equal(figureTone(500, 0, 900), 'unsure');
  assert.equal(figureTone(0, 0, 0), 'unsure');
  assert.equal(figureTone(-30, -80, 40), 'loss');
  assert.equal(figureTone(-30, -80, -10), 'loss');
  assert.equal(figureTone(NaN, 10, 20), 'unsure');
});

test('comparisons switch unit where the number gets silly', () => {
  const c = comparisons(PERSON_YEAR_KG * 3, 0.17);
  assert.equal(c.people.kind, 'years');
  assert.ok(Math.abs(c.people.value - 3) < 1e-9);
  assert.equal(comparisons(750, 0.17).people.kind, 'days');
  assert.ok(Math.abs(comparisons(750, 0.17).people.value - 36.5) < 1e-9);
  assert.equal(comparisons(170, 0.17).car.kind, 'mil');
  assert.ok(Math.abs(comparisons(170, 0.17).car.value - 100) < 1e-9);
  const far = comparisons(0.17 * EARTH_KM * 3, 0.17);
  assert.equal(far.car.kind, 'laps');
  assert.ok(Math.abs(far.car.value - 3) < 1e-9);
  // The sign is the caption's job.
  assert.deepEqual(comparisons(-750, 0.17), comparisons(750, 0.17));
  assert.equal(comparisons(0, 0.17), null);
});

// The detail row of one category, as drawn.
const detailOf = (html, id) => html.split(`id="cat-detail-${id}"`)[1].split('</tr>')[0];

test('all categories: no Typ column, every row opens to its own sources', () => {
  const html = categoriesHtml(CATEGORIES);
  assert.ok(!html.includes('>Typ</th>'), 'the Typ column is gone');
  const controls = [...html.matchAll(/aria-controls="([^"]+)"/g)].map((m) => m[1]);
  const ids = [...html.matchAll(/ id="([^"]+)"/g)].map((m) => m[1]);
  assert.equal(controls.length, CATEGORIES.length);
  assert.equal(new Set(ids).size, ids.length, 'no id repeats');
  for (const id of controls) assert.ok(ids.includes(id), `${id} has a detail row`);
  for (const c of CATEGORIES) {
    const detail = detailOf(html, c.id);
    for (const s of c.lca.sources ?? []) assert.ok(detail.includes(s.url), `${c.id}: ${s.title} is linked`);
    const assumed = [c.lca, c.itemsPerTrip, c.loansPerPurchase].some((d) => d.kind === 'assumption');
    assert.equal(detail.includes('Antagande i metoden'), assumed, `${c.id}: an assumption is named as one`);
  }
});

test('all categories: a typical value at the middle of the span says it is a method choice', () => {
  assert.match(detailOf(categoriesHtml(CATEGORIES), 'skor'), /Mitten är ett val i metoden/);
});
