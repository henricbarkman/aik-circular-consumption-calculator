import test from 'node:test';
import assert from 'node:assert/strict';
import { csvText, decimal, orderRows } from '../app/table.js';
import { figureFromLink, figureTone, comparisons, pictogram, PERSON_YEAR_KG, EARTH_KM } from '../app/state.js';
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

test('figure ways: 0 by default, 1 to 4 on the preview', () => {
  assert.equal(figureFromLink(''), '0');
  assert.equal(figureFromLink('?siffra=1'), '1');
  assert.equal(figureFromLink('?rader=klader.1&siffra=4'), '4');
  assert.equal(figureFromLink('?siffra=5'), '0');
  assert.equal(figureFromLink('?vy=2'), '0');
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

test('the pictogram fits the far end in fifty figures', () => {
  assert.deepEqual(pictogram(PERSON_YEAR_KG * 12, PERSON_YEAR_KG * 30), { per: 1, filled: 12, reach: 30 });
  const big = pictogram(PERSON_YEAR_KG * 120, PERSON_YEAR_KG * 400);
  assert.equal(big.per, 10);
  assert.ok(big.reach <= 50 && Math.abs(big.filled - 12) < 1e-9);
  assert.equal(pictogram(PERSON_YEAR_KG * 0.4, PERSON_YEAR_KG * 0.9).per, 1);
  assert.equal(pictogram(-PERSON_YEAR_KG * 2, -PERSON_YEAR_KG * 5).reach, 5);
});
