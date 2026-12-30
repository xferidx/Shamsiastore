# Google-readable pages

`node tools/seo/build.js` reads the live site (products, dealers, installers, the datasheet library) and writes plain HTML pages that Google can read:

| Folder | Page |
|---|---|
| `p/<brand-model>/` | one model: dealer prices with WhatsApp, the 6 key-spec tiles, other specs, datasheet summary |
| `brand/<brand>/` | every model of a brand |
| `c/<category>/`, `c/` | a category with size and brand-logo buttons; `c/` is the catalogue hub with the product finder (category, size, brand and search buttons, run by `c/seo.js` from `tools/seo/finder.js`) |
| `city/<city>/` | dealers and installers in a city |
| `co/<id>/` | a company with its products and prices |
| `sitemap.xml` | all of the above, for Google Search Console |

Only files whose content changed are rewritten, and pages that disappeared are removed (`seo-pages.json` lists the last run).
It runs with the scheduled price-board task. `SITE=http://localhost:8765/` reads a local copy instead of the live site.
