# Open Data Arabia Hub

A bilingual catalog of public indicators for the 22 Arab League countries. The first snapshot contains World Bank GDP and population observations and a derived GDP-per-person dataset from 2000 onward. Data availability varies by country and year.

[Explore the catalog](https://iaymaan.github.io/open-data-arabia-hub/) · [API catalog](api/catalog.json)

## Static API

These paths are relative to the project URL, including on GitHub Pages. No token or API key is required.

- `/api/catalog.json` lists indicators, country labels, retrieval dates and observation counts.
- `/api/datasets/{id}.json` contains metadata and observations in `[ISO3, year, value]` tuples.
- `/api/datasets/{id}.csv` provides the same tuples as rows.
- `/datasets/{id}/` is a shareable HTML page with the latest available values.

Missing observations are omitted. GDP is in current US dollars. The derived ratio uses the two source series for the same year and may differ from the official per-capita series linked for reference. Charts summarize snapshots and should not be used as forecasts.

## Refresh

Run `node sync.mjs` using Node.js 22+ and curl to fetch the two listed mirrors and rebuild the API and detail pages. For an offline build, save the upstream files as `population.csv` and `gdp.csv` and pass `--input path/to/sources`. The generator records source hashes and counts of added, revised and removed observations compared with the prior checked-in snapshot. The weekly workflow uploads refreshed files for review before you commit them. It does not replace the public snapshot automatically.

## Attribution

Data credit goes to the World Bank, World Development Indicators, with source and mirror URLs in [the catalog](api/catalog.json). See [World Bank dataset terms](https://www.worldbank.org/en/about/legal/terms-of-use-for-datasets). The MIT license covers project code. Source data retains its applicable terms.

## بالعربي

اختار المؤشر والدولة والفترة، واستعرض القيم أو نزّل البيانات. كل مؤشر له صفحة مستقلة ورابط مصدر وملفات JSON وCSV. شغّل `node --test` للاختبارات أو `python3 -m http.server 3000` للمعاينة.
