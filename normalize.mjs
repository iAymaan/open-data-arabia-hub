import { countries } from './sources.mjs';

export function normalizeCsv(text, firstYear = 2000) {
  const lines = text.replace(/^\uFEFF/, '').trim().split(/\r?\n/);
  if (lines.shift() !== 'Country Name,Country Code,Year,Value') throw new Error('Unexpected CSV schema.');
  const data = new Map();
  for (const line of lines) {
    // Tail-anchored fields permit commas in the quoted country name.
    const fields = line.match(/^("(?:[^"]|"")*"|[^,]*),([A-Z]{3}),(\d{4}),([^,]*)$/);
    if (!fields) throw new Error('Malformed source CSV.');
    const [, , code, year, value] = fields;
    if (!Object.hasOwn(countries, code) || !value.trim() || Number(year) < firstYear) continue;
    const number = Number(value);
    if (!Number.isFinite(number) || number < 0) throw new Error('Invalid source value.');
    const key = `${code}:${year}`;
    if (data.has(key)) throw new Error('Duplicate country/year in source.');
    data.set(key, [code, Number(year), number]);
  }
  if (!data.size) throw new Error('No country observations found.');
  return [...data.values()].sort((a, b) => a[0].localeCompare(b[0]) || a[1] - b[1]);
}

export function gdpPerPerson(gdp, population) {
  const totals = new Map(population.map(([code, year, value]) => [`${code}:${year}`, value]));
  return gdp.flatMap(([code, year, value]) => {
    const people = totals.get(`${code}:${year}`);
    return people > 0 ? [[code, year, Math.round(value / people * 100) / 100]] : [];
  });
}

export function compareObservations(previous, current) {
  if (!previous) return null;
  const old = new Map(previous.map(([code, year, value]) => [`${code}:${year}`, value]));
  let added = 0, revised = 0;
  for (const [code, year, value] of current) {
    const key = `${code}:${year}`;
    if (!old.has(key)) added++;
    else if (old.get(key) !== value) revised++;
    old.delete(key);
  }
  return { added, revised, removed: old.size };
}
