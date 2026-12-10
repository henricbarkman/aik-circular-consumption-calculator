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

/** The ways of drawing the result figure on the preview, while Henric chooses. */
export const FIGURE_WAYS = ['0', '1', '2', '3', '4'];

/**
 * Which way of drawing the result figure the link asks for (siffra=1..4), '0'
 * for the figure as on the live page. 1: larger, counted up, the span as a
 * ruler. 2: comparisons that make the amount tangible. 3: people, one figure
 * per Swede's year. 4: a coloured plate.
 * @param {string} search  location.search
 */
export function figureFromLink(search) {
  const v = new URLSearchParams(search).get('siffra');
  return FIGURE_WAYS.includes(v ?? '') ? v : '0';
}

/**
 * How the result may be framed. 'loss' when the typical net adds emissions,
 * 'unsure' when it avoids some but the sources' span reaches zero or below,
 * 'gain' only when even the low end of the span avoids emissions. A loss or an
 * unsure result must never look like a win.
 * @param {number} net  kg, the typical net
 * @param {number} low  kg, the net at one end of the span
 * @param {number} high kg, the net at the other end
 */
export function figureTone(net, low, high) {
  // A calculation that broke must not get the colours of a win.
  if (!Number.isFinite(net)) return 'unsure';
  if (net < 0) return 'loss';
  if (net === 0 || Math.min(low, high) <= 0) return 'unsure';
  return 'gain';
}

/** One Swede's consumption-based emissions in a year, kg CO2e (Naturvårdsverket, 2024). */
export const PERSON_YEAR_KG = 7500;
/** Once around the Earth at the equator, km. */
export const EARTH_KM = 40075;

/**
 * An amount of emissions as things people know: Swedes' years (or one Swede's
 * days, under a year), and driving a petrol car (mil, or laps around the Earth
 * from two laps up). Returns null for amounts too small to say anything with.
 * @param {number} kg  the amount, not its sign
 * @param {number} carKgPerKm  the car factor the tool uses
 */
export function comparisons(kg, carKgPerKm) {
  const a = Math.abs(kg);
  if (!(a > 0) || !(carKgPerKm > 0)) return null;
  const years = a / PERSON_YEAR_KG;
  const km = a / carKgPerKm;
  return {
    people: years >= 1 ? { kind: 'years', value: years } : { kind: 'days', value: years * 365 },
    car: km >= 2 * EARTH_KM ? { kind: 'laps', value: km / EARTH_KM } : { kind: 'mil', value: km / 10 },
  };
}

/**
 * A row of people for the amount: how many Swedes' years each figure stands
 * for (1, 10, 100, ...) so that the far end fits in at most `max` figures, and
 * how many figures the typical amount and the far end fill, as fractions.
 * @param {number} kg  the typical amount, not its sign
 * @param {number} farKg  the far end of the span, not its sign
 * @param {number} [max]
 */
export function pictogram(kg, farKg, max = 50) {
  const top = Math.max(Math.abs(kg), Math.abs(farKg)) / PERSON_YEAR_KG;
  let per = 1;
  while (top / per > max) per *= 10;
  return { per, filled: Math.abs(kg) / PERSON_YEAR_KG / per, reach: top / per };
}
