# RoK Timeline

A multi-story KvK timeline hub. `index.html` lists available and planned stories. The separate calculators are `march-of-the-legions.html`, `heroic-anthem.html`, and `tides-of-war.html`.

## Add another KvK

1. Create a separate self-contained HTML calculator in the repository root with its own verified or clearly estimated timing rules and unique localStorage settings key.
2. Add its relative HTML route to the matching story in the `stories` registry in `index.html`.
3. Include a link back to `./index.html`. The GitHub Pages workflow automatically copies root HTML files.

Planned entries are intentionally not clickable until their individual data is integrated. Shared links from the former S22 homepage redirect to the S22 page with the original query parameters.

## Regression checks

Run `node tests/timeline-regression.cjs` from the repository root (Node.js 20+; no dependencies). The suite compiles the embedded scripts and checks all seven story variants, UTC input validation, chapter continuity, pass timing, version labels, and known unresolved events. It uses existing calculator data and public timeline offsets; no external sheet access is required. This is a calculation and source-level test, not a browser or in-game verification.
