# The Legislated Majority

Static data-journalism site: how US immigration and naturalization law kept certain races/ethnicities out, and why America is majority white today. Data 1790 → today → projections 2065.

## Files
- `index.html` — five chapters: The Majority (animated stacked-area), The Gate (filterable law cards + citizenship matrix), The Peoples (arrivals bar-chart race, 1924 quota dumbbells, before/after slopes), The Reversal (origins 1960 vs 2023, foreign-born share), The Future (projections to 2065, removals, ICE detention)
- `about.html` — purpose, methods, caveats, sources
- `style.css` — ink navy / parchment, serif display, responsive, sticky nav, scroll progress
- `data.js` — all chart data as anchor points with source comments
- `app.js` — vanilla JS charts (canvas/SVG/DOM), no libraries, no external requests
- `favicon.svg`

## Deploy (GitHub Pages)
Push all files to the repo root, enable Pages (Deploy from branch: `main`, `/root`). All paths are relative, so it works at `flushingledger.github.io/legislated-majority/` or any subpath. No build step.

## Data notes
Anchor years are cited figures (Census, DHS Yearbook, Pew, MPI, TRAC); values between anchors are interpolated for animation. See `about.html` for caveats (Native undercount pre-1900, Hispanic category from 1970, projection assumptions, 2025 detention provisional).
