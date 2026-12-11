// The page's rules for typed values and links, run without a page.
import test from 'node:test';
import assert from 'node:assert/strict';
import { counted, listPerVisit, pruneOverrides, methodFromLink, embedFromLink, grouped } from '../app/state.js';
import { METHODS, CATEGORIES, GROUPS } from '../app/factors.js';

test('every product type has a group the lists name, and grouping keeps every type once', () => {
  for (const c of CATEGORIES) assert.ok(GROUPS.includes(c.group), `${c.id} has group ${c.group}`);
  const flat = grouped(CATEGORIES, GROUPS).flatMap((g) => g.cats.map((c) => c.id));
  assert.deepEqual([...flat].sort(), CATEGORIES.map((c) => c.id).sort());
});

test('old links with borr open small power tools, the id kept on purpose', () => {
  const borr = CATEGORIES.find((c) => c.id === 'borr');
  assert.equal(borr.plural, 'små elverktyg');
  assert.equal(borr.lca.value, 23.5); // the drill's value, so old results do not move
});

test('a group the order does not name comes last, and a type without one lands under Annat', () => {
  const cats = [{ id: 'a', group: 'Ny' }, { id: 'b', group: 'Först' }, { id: 'c' }, { id: 'd', group: 'Först' }];
  assert.deepEqual(grouped(cats, ['Först', 'Tom']), [
    { label: 'Först', cats: [cats[1], cats[3]] },
    { label: 'Ny', cats: [cats[0]] },
    { label: 'Annat', cats: [cats[2]] },
  ]);
});

test('a row counts only with both a count and a type: the page opens with neither', () => {
  // The page opens with one blank row (Henric 2026-12-11), and nothing is counted.
  assert.deepEqual(counted([{ category: null, count: null }]), []);
  // A count typed before the type is chosen is not counted yet either.
  assert.deepEqual(counted([{ category: null, count: 40 }]), []);
  // A type chosen from vad= without antal waits for its count.
  assert.deepEqual(counted([{ category: 'stolar', count: null }]), []);
  assert.deepEqual(counted([{ category: 'stolar', count: 40 }]), [{ category: 'stolar', count: 40 }]);
});

test('a row without a type never makes a list, nor holds its value', () => {
  // listPerVisit and pruneOverrides use the same rule as the page: a row with a
  // count but no type is not a second counted row.
  const rows = [{ category: 'skidor', count: 100 }, { category: null, count: 50 }];
  assert.equal(listPerVisit(rows, { itemsPerVisit: 2 }), null);
  const overrides = { itemsPerVisit: 2 };
  pruneOverrides(rows, overrides);
  assert.deepEqual(overrides, {});
});

test('items per visit for the whole list applies only to two or more counted types', () => {
  const two = [{ category: 'skidor', count: 100 }, { category: 'skridskor', count: 100 }];
  assert.equal(listPerVisit(two, { itemsPerVisit: 2 }), 2);
  assert.equal(listPerVisit(two, {}), null);
  assert.equal(listPerVisit([two[0]], { itemsPerVisit: 2 }), null);
  // A row added with "+ fler" has no count yet and does not make a list.
  assert.equal(listPerVisit([two[0], { category: 'klader', count: null }], { itemsPerVisit: 2 }), null);
});

test('removing a type down to one counted row drops the list value, even with a blank row left', () => {
  // Found in review 2026-10-01: two counted rows with 2 per visit, "+ fler", then
  // one counted row removed. The blank row kept the value, and typing a count
  // into it applied 2 per visit to a list it was never typed for.
  const overrides = { itemsPerVisit: 2, 'lca:skidor': 30 };
  pruneOverrides([{ category: 'skidor', count: 100 }, { category: 'klader', count: null }], overrides);
  assert.deepEqual(overrides, { 'lca:skidor': 30 });
});

test('a value typed for a type that left the sentence is dropped; a blank row keeps its own', () => {
  const overrides = { 'lca:skidor': 30, 'lca:klader': 8, 'per:skridskor': 2, km: 5, itemsPerVisit: 3 };
  pruneOverrides([{ category: 'skidor', count: 100 }, { category: 'skridskor', count: 50 }, { category: 'klader', count: null }], overrides);
  assert.deepEqual(overrides, { 'lca:skidor': 30, 'lca:klader': 8, 'per:skridskor': 2, km: 5, itemsPerVisit: 3 });
  pruneOverrides([{ category: 'skidor', count: 100 }], overrides);
  assert.deepEqual(overrides, { 'lca:skidor': 30, km: 5 });
});

test('hur= in a link: rent keeps 50 %, borrow opens lending at 25 %, anything else changes nothing', () => {
  assert.equal(methodFromLink('rent', METHODS, 'secondhand'), 'rent');
  assert.equal(METHODS[methodFromLink('rent', METHODS, 'secondhand')].replacementShare.value, 50);
  assert.equal(methodFromLink('borrow', METHODS, 'secondhand'), 'borrow');
  assert.equal(METHODS[methodFromLink('borrow', METHODS, 'secondhand')].replacementShare.value, 25);
  assert.equal(methodFromLink('onsite', METHODS, 'secondhand'), 'onsite');
  assert.equal(methodFromLink('repair', METHODS, 'secondhand'), 'repair');
  for (const how of [null, '', 'lånat', 'hyrt', 'toString', '__proto__', 'constructor']) {
    assert.equal(methodFromLink(how, METHODS, 'secondhand'), 'secondhand', String(how));
  }
});

test('only inbaddad=1 opens the embedded page', () => {
  assert.equal(embedFromLink('?inbaddad=1&rader=skidor.500&hur=borrow'), true);
  assert.equal(embedFromLink('?rader=skidor.500&inbaddad=1'), true);
  assert.equal(embedFromLink('?rader=skidor.500'), false);
  assert.equal(embedFromLink(''), false);
  // Any other value is the full page, so a typo never hides the sources.
  assert.equal(embedFromLink('?inbaddad=0'), false);
  assert.equal(embedFromLink('?inbaddad=ja'), false);
  assert.equal(embedFromLink('?inbaddad'), false);
});

test('the inline script in index.html uses the same rule as embedFromLink', async () => {
  // The page sets the class before app.js loads, so the two must not drift.
  const { readFile } = await import('node:fs/promises');
  const html = await readFile(new URL('../app/index.html', import.meta.url), 'utf8');
  assert.match(html, /new URLSearchParams\(location\.search\)\.get\('inbaddad'\) === '1'/);
});
