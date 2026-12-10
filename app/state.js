// The page's rules for typed values and links that need no page, so the tests
// can run them. app.js holds the state and calls these with it.

const counted = (rows) => rows.filter((r) => r.count != null);

/**
 * Items per visit for the whole list, or null when each product type keeps its
 * own. A single product type has its own number for that already.
 * @param {{category: string, count: number|null}[]} rows
 * @param {Record<string, number>} overrides
 */
export function listPerVisit(rows, overrides) {
  if (counted(rows).length < 2 || !Object.hasOwn(overrides, 'itemsPerVisit')) return null;
  return overrides.itemsPerVisit;
}

/**
 * Drops typed values that no longer apply, in place. A number typed for a
 * product type that is no longer in the sentence goes, so it cannot come back
 * unseen when the type is added again. Items per visit for the whole list goes
 * once fewer than two types are counted: a row without a count does not hold it
 * for a list it was never typed for.
 * @param {{category: string, count: number|null}[]} rows
 * @param {Record<string, number>} overrides  keys 'name' or 'name:category'
 */
export function pruneOverrides(rows, overrides) {
  const inUse = new Set(rows.map((r) => r.category));
  for (const key of Object.keys(overrides)) {
    const catId = key.split(':')[1];
    if (catId && !inUse.has(catId)) delete overrides[key];
  }
  if (counted(rows).length < 2) delete overrides.itemsPerVisit;
}

/**
 * Whether the link opens the page to sit inside another site's page
 * (inbaddad=1): no site header, footer, sources or method section, and a link
 * to the full page instead. The inline script in index.html applies the same
 * rule before the page is drawn, so the hidden parts never flash.
 * @param {string} search  location.search
 */
export function embedFromLink(search) {
  return new URLSearchParams(search).get('inbaddad') === '1';
}

/**
 * The method a link's hur= names, or the current one when it names none. From
 * 2026-09-30 to 2026-10-01 hur=borrow opened the merged "hyrts eller lånats";
 * it is lending again, and hur=rent is renting with the share it had.
 * @param {string|null} how
 * @param {object} methods  METHODS from factors.js
 * @param {string} current
 */
export function methodFromLink(how, methods, current) {
  return Object.hasOwn(methods, how ?? '') ? how : current;
}

/** The input variants on the preview, while Henric chooses between them. */
export const VARIANTS = ['a', '1', '2', '3', '4'];

/**
 * Which input variant the link asks for (vy=1..4), 'a' when none. A: the whole
 * sentence, as on the live page. 1: the sentence with each product type as a
 * small token. 2: a summing sentence over an editable list. 3: a summing
 * sentence over a text box and a file box side by side. 4: a summing sentence
 * over a grid of tiles. The inline script in index.html applies the same rule.
 * @param {string} search  location.search
 */
export function variantFromLink(search) {
  const v = new URLSearchParams(search).get('vy');
  return VARIANTS.includes(v ?? '') ? v : 'a';
}

/**
 * Whether the sentence names the product types one by one (a and 1), or sums
 * them up over a list, a text box or tiles of its own (2, 3, 4).
 * @param {string} variant
 */
export function summingSentence(variant) {
  return variant === '2' || variant === '3' || variant === '4';
}

/**
 * The list as text for the text box in variant 3: one product type per line,
 * name and count, the way the list reader reads it back. Rows without a count
 * are left out: they have nothing to say yet.
 * @param {{category: string, count: number|null}[]} rows
 * @param {Record<string, {plural: string}>} catById
 */
export function rowsAsText(rows, catById) {
  return counted(rows).map((r) => `${catById[r.category].plural} ${r.count}`).join('\n');
}

/**
 * Whether two lists hold the same product types with the same counts, in order.
 * @param {{category: string, count: number|null}[]} a
 * @param {{category: string, count: number|null}[]} b
 */
export function sameRows(a, b) {
  const x = counted(a);
  const y = counted(b);
  return x.length === y.length && x.every((r, i) => r.category === y[i].category && r.count === y[i].count);
}
