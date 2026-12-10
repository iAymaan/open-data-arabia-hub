import { mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import { resolve, join } from 'node:path';
import { parseArgs } from 'node:util';
import { createHash } from 'node:crypto';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { countries, sources } from './sources.mjs';
import { normalizeCsv, gdpPerPerson, compareObservations } from './normalize.mjs';

const { values } = parseArgs({ options: { input: { type: 'string' } } });
const base = new URL('./', import.meta.url);
const api = new URL('api/', base);
const datasets = new URL('datasets/', base);
const published = new URL('datasets/', api);
const run = promisify(execFile);
const credit = 'World Bank, World Development Indicators. Upstream terms and dataset attribution apply.';

async function download(source) {
  let raw;
  if (values.input) raw = await readFile(join(resolve(values.input), source.id + '.csv'), 'utf8');
  else {
    const transfer = await run('curl', ['--fail', '--silent', '--show-error', '--location',
      '--max-time', '30', '--retry', '1', source.mirror], { maxBuffer: 12 * 1024 * 1024 });
    raw = transfer.stdout;
  }
  return { observations: normalizeCsv(raw), sourceSha256: createHash('sha256').update(raw).digest('hex') };
}

function escape(value) {
  return String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"','&quot;');
}

function datasetPage(source, rows) {
  const latest = new Map();
  for (const row of rows) if (!latest.has(row[0]) || latest.get(row[0])[1] < row[1]) latest.set(row[0], row);
  const table = [...latest.values()].map(([code, year, value]) =>
    `<tr><td>${escape(countries[code][0])}</td><td lang="en">${escape(countries[code][1])}</td><td>${year}</td><td>${value.toLocaleString('en')}</td></tr>`
  ).join('');
  return `<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><meta name="description" content="${escape(source.descriptionAr)}"><title>${escape(source.ar)} | Open Data Arabia Hub</title><link rel="stylesheet" href="../../style.css"><link rel="icon" href="../../logo.png"></head><body><header><nav class="wrap"><a href="../../">Open Data Arabia Hub</a><a href="../../?dataset=${source.id}">عرض المؤشر التفاعلي ↗</a></nav></header><main class="wrap"><section class="hero"><h1>${escape(source.ar)}</h1><p>${escape(source.descriptionAr)}</p><p lang="en">${escape(source.en)}</p></section><section class="panel"><h2>آخر قيمة متاحة لكل دولة</h2><div class="table-scroll"><table><thead><tr><th>الدولة</th><th lang="en">Country</th><th>السنة</th><th>${escape(source.unit)}</th></tr></thead><tbody>${table}</tbody></table></div><p><a href="${escape(source.origin)}">مرجع البنك الدولي</a> · <a href="../../api/datasets/${source.id}.json">JSON</a> · <a href="../../api/datasets/${source.id}.csv">CSV</a></p></section></main></body></html>\n`;
}

async function update(url, text) {
  const temporary = new URL(url.pathname + '.tmp', url);
  await writeFile(temporary, text);
  await rename(temporary, url);
}

const input = sources.filter(source => source.mirror);
const originals = new Map(await Promise.all(input.map(async source => [source.id, await download(source)])));
const entries = [];
const payloads = [];
const retrievedAt = new Date().toISOString();
for (const source of sources) {
  const data = originals.get(source.id) ?? {
    observations: gdpPerPerson(originals.get('gdp').observations, originals.get('population').observations),
  };
  const datasetUrl = new URL(source.id + '.json', published);
  let previous;
  try { previous = JSON.parse(await readFile(datasetUrl, 'utf8')); }
  catch (error) { if (error.code !== 'ENOENT') throw error; }
  const observations = data.observations;
  if (!observations.length) throw new Error(`No observations available for ${source.id}; snapshot not changed.`);
  const years = observations.map(row => row[1]);
  const meta = {
    ...source, sourceSha256: data.sourceSha256, credit, retrievedAt,
    count: observations.length, firstYear: Math.min(...years), lastYear: Math.max(...years),
    countryCount: new Set(observations.map(row => row[0])).size,
    changes: compareObservations(previous?.observations, observations),
  };
  entries.push(meta);
  payloads.push([source, observations, datasetUrl, { ...meta, observations }]);
}

await mkdir(published, { recursive: true });
for (const [source, observations, datasetUrl, data] of payloads) {
  const page = new URL(source.id + '/', datasets);
  await mkdir(page, { recursive: true });
  await update(datasetUrl, JSON.stringify(data, null, 2) + '\n');
  await update(new URL(source.id + '.csv', published), 'country,year,value\n' + observations.map(row => row.join(',')).join('\n') + '\n');
  await update(new URL('index.html', page), datasetPage(source, observations));
}
await update(new URL('catalog.json', api), JSON.stringify({ version: 1, retrievedAt, countries, datasets: entries }, null, 2) + '\n');
console.log(entries.map(entry => `${entry.id}: ${entry.count} observations in ${entry.countryCount} countries`).join('\n'));
