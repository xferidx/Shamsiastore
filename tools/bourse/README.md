# بورصة الطاقة الشمسية في العراق — daily price boards

`node tools/bourse/make.js` reads today's listings from the live site (inverters, batteries, panels; kits are left out),
and writes 1080×1350 JPEG boards to `posts/bourse/YYYY-MM-DD-N.jpg` plus `latest.json`. Only the last 14 days are kept.

After pushing to `main`, the images are public at
`https://xferidx.github.io/Shamsiastore/posts/bourse/YYYY-MM-DD-N.jpg` and are posted as an Instagram carousel with Metricool.
