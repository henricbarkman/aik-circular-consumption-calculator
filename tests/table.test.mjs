import test from 'node:test';
import assert from 'node:assert/strict';
import { csvText, decimal, orderRows } from '../app/table.js';
import { variantFromLink, shortSentence, MANY } from '../app/state.js';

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

test('layouts for many product types: a by default, the short sentence from MANY in b and c', () => {
  assert.equal(variantFromLink(''), 'a');
  assert.equal(variantFromLink('?vy=b'), 'b');
  assert.equal(variantFromLink('?vy=c&rader=klader.1'), 'c');
  assert.equal(variantFromLink('?vy=x'), 'a');
  assert.equal(shortSentence('a', 20), false);
  assert.equal(shortSentence('b', MANY - 1), false);
  assert.equal(shortSentence('b', MANY), true);
  assert.equal(shortSentence('c', MANY), true);
});
