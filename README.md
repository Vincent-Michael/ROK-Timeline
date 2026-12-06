# RoK Timeline

A multi-story KvK timeline hub. `index.html` lists available and planned stories. `march-of-the-legions.html` is the complete S22 calculator.

## Add another KvK

1. Create a separate self-contained HTML calculator in the repository root with its own verified or clearly estimated timing rules and unique localStorage settings key.
2. Add its relative HTML route to the matching story in the `stories` registry in `index.html`.
3. Include a link back to `./index.html`. The GitHub Pages workflow automatically copies root HTML files.

Planned entries are intentionally not clickable until their individual data is integrated. Shared links from the former S22 homepage redirect to the S22 page with the original query parameters.

## Compare Timelines

Open `compare.html` to compare up to five variants. The comparison engines are extracted from the three calculators by `node scripts/generate-compare.cjs` during deployment. The comparison shows eleven key milestones. March of the Legions uses Lv. 6 Pass for Pass 5, Lv. 7 Pass for Pass 6, and Large Civitas Lv. 4 for Pass 7. Export PNG, CSV or print/PDF.
