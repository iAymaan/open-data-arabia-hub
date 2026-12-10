const get = id => document.getElementById(id);
const words = {
  headline: ['اكتشف البيانات المفتوحة', 'Explore open data'],
  intro: ['ابحث في بيانات عامة موثّقة، وقارن المؤشرات عبر السنوات.', 'Explore sourced public data and compare indicators over time.'],
  'catalog-title': ['دليل المؤشرات', 'Indicator catalog'],
  'search-label': ['ابحث عن مؤشر', 'Search indicators'],
  'dataset-label': ['المؤشر', 'Indicator'],
  'country-label': ['الدولة', 'Country'],
  'year-label': ['من سنة', 'Starting year'],
  'column-year': ['السنة', 'Year'],
  'column-value': ['القيمة', 'Value'],
  'trend-title': ['التغير عبر السنوات', 'Trend over time'],
  'values-title': ['القيم', 'Observations'],
  detail: ['صفحة المؤشر ↗', 'Dataset page ↗'],
  source: ['المصدر ↗', 'Source ↗'],
};
const params = new URLSearchParams(location.search);
let en = params.get('lang') === 'en';
const tr = (ar, english) => en ? english : ar;
let catalog, active, selection = params.get('dataset') ?? 'population';
let country = 'EGY', year = '', generation = 0;
const number = (value, compact = false) => new Intl.NumberFormat(en ? 'en' : 'ar', {
  notation: compact ? 'compact' : 'standard', maximumFractionDigits: 2,
}).format(value);

function renderLanguage() {
  document.documentElement.lang = tr('ar', 'en');
  document.documentElement.dir = tr('rtl', 'ltr');
  for (const [id, choices] of Object.entries(words)) get(id).textContent = tr(...choices);
  get('language').textContent = tr('English', 'العربية');
  get('language').lang = tr('en', 'ar');
}

function stat(title, value) {
  const block = document.createElement('div');
  const strong = document.createElement('strong');
  strong.textContent = value;
  block.append(strong, title);
  return block;
}

function renderData() {
  if (!active) return;
  get('result').hidden = false;
  get('name').textContent = tr(active.ar, active.en);
  get('description').textContent = tr(active.descriptionAr, active.descriptionEn);
  const countryCodes = [...new Set(active.observations.map(row => row[0]))];
  if (!countryCodes.includes(country)) country = countryCodes[0];
  const english = en ? 1 : 0;
  const options = countryCodes.map(code => new Option(catalog.countries[code][english], code));
  options.sort((a, b) => a.label.localeCompare(b.label, en ? 'en' : 'ar'));
  get('country').replaceChildren(...options);
  get('country').value = country;
  const countryRows = active.observations.filter(row => row[0] === country);
  if (!countryRows.some(row => String(row[1]) === year)) year = '';
  get('year').replaceChildren(new Option(tr('أقدم سنة متاحة', 'All available years'), ''), ...countryRows.map(row => new Option(row[1], row[1])));
  get('year').value = year;
  const rows = countryRows.filter(row => !year || row[1] >= Number(year));
  const latest = rows.at(-1);
  get('stats').replaceChildren(stat(tr('أحدث قيمة', 'Latest value'), number(latest[2], true) + ' ' + active.unit),
    stat(tr('آخر سنة متاحة', 'Latest year'), latest[1]), stat(tr('الدول المشمولة', 'Countries covered'), active.countryCount));
  const change = active.changes;
  get('changes').textContent = change ? tr(`مقارنةً بالنسخة السابقة: ${change.added} إضافة · ${change.revised} تعديل · ${change.removed} حذف`,
    `Since previous snapshot: ${change.added} added · ${change.revised} revised · ${change.removed} removed`) : tr('أول لقطة منشورة للمؤشر.', 'First published snapshot.');
  get('rows').replaceChildren();
  for (const [, y, value] of [...rows].reverse()) {
    const row = get('rows').insertRow();
    row.insertCell().textContent = y;
    row.insertCell().textContent = number(value);
  }
  const chart = get('chart');
  chart.replaceChildren();
  const maximum = Math.max(1, ...rows.map(row => row[2]));
  for (const [, y, value] of rows) {
    const line = document.createElement('div');
    line.className = 'trend-row';
    const label = document.createElement('span');
    label.textContent = y;
    const track = document.createElement('span');
    const bar = document.createElement('i');
    bar.style.width = `${value / maximum * 100}%`;
    track.append(bar);
    line.append(label, track);
    chart.append(line);
  }
  chart.setAttribute('aria-hidden', 'true');
  get('detail').href = `datasets/${active.id}/`;
  get('source').href = active.origin;
  get('json').href = `api/datasets/${active.id}.json`;
  get('csv').href = `api/datasets/${active.id}.csv`;
}

async function choose(id) {
  selection = id;
  const current = ++generation;
  active = undefined;
  get('result').hidden = true;
  if (!id) return;
  try {
    const response = await fetch(`./api/datasets/${id}.json`);
    if (!response.ok) throw new Error();
    const data = await response.json();
    if (current !== generation) return;
    active = data;
    renderData();
  } catch {
    if (current === generation) get('status').textContent = tr('تعذّر تحميل المؤشر.', 'Could not load the selected dataset.');
  }
}

function renderCatalog() {
  const query = get('search').value.trim().toLowerCase();
  const entries = catalog.datasets.filter(item => [item.ar, item.en, item.id, item.code ?? ''].some(field => field.toLowerCase().includes(query)));
  if (!entries.some(item => item.id === selection)) selection = entries[0]?.id ?? '';
  get('dataset').replaceChildren(...entries.map(item => new Option(tr(item.ar, item.en), item.id)));
  get('dataset').value = selection;
  const updated = new Date(catalog.retrievedAt).toISOString().slice(0, 10);
  get('status').textContent = tr(`${entries.length} مؤشرات · تاريخ جلب البيانات ${updated}`, `${entries.length} dataset(s) · snapshot retrieved ${updated}`);
  if (selection !== active?.id) choose(selection);
  else renderData();
}
get('language').onclick = () => { en = !en; renderLanguage(); if (catalog) renderCatalog(); };
get('search').oninput = () => { if (catalog) renderCatalog(); };
get('dataset').onchange = event => choose(event.target.value);
get('country').onchange = event => { country = event.target.value; renderData(); };
get('year').onchange = event => { year = event.target.value; renderData(); };
renderLanguage();
try {
  const response = await fetch('./api/catalog.json');
  if (!response.ok) throw new Error();
  catalog = await response.json();
  renderCatalog();
} catch { get('status').textContent = tr('تعذّر تحميل دليل المؤشرات.', 'Could not load the dataset catalog.'); }
