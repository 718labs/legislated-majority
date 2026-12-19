# The Legislated Majority — SPEC

Live: https://718labs.github.io/legislated-majority/

## Purpose / audience
Static data-journalism site: how US immigration and naturalization law kept certain races/ethnicities out, and why America is majority white today. Data 1790 → today → projections to 2065. Audience: general readers; shareable explainer.

## Feature set (as built)
- Five chapters: The Majority (animated stacked-area), The Gate (filterable law cards + citizenship heatmap), The Peoples (arrivals bar-chart race at 4 years/second, 1924 quota dumbbells, before/after slopes), The Reversal (origins 1960 vs 2023, foreign-born share), The Future (projections to 2065, removals, ICE detention).
- `about.html`: purpose, methods, caveats, sources. Approximations flagged in methods; 2025 detention figure provisional and labeled.
- Verified anchor fixes: Chinese 39,579 (1882) → 279 (1884); Japanese 30,824 (1907) → 3,275 (1909); Italian 283,738 (1914) → 6,203 (1925). Projections: White non-Hispanic 57.8% (2020) → ~44% (2065), plurality crossover ~2044–45.
- Design: ink navy / parchment, serif display, responsive, sticky nav, scroll progress. (Deliberately not the dark Grid look; it is a story, not a tool.)

## Design / UX rules (718labs family)
- Responsive, modern, clean design; phone-first.
- PNG favicon/apple-touch-icon (Safari ignores SVG-only favicons).
- No horizontal scrolling for code/content on a 360px phone; short code lines (<=41 chars) where code is shown.
- Content voice: plain, specific, no AI tells. Banned: "wearing a costume", "wearing [x]'s clothes", "in disguise" and that cute-metaphor family; verbal tics ("here's the thing", "the whole ___", "sit with that"); em-dash overuse; antithesis as a default move.

## Tech constraints
- Static site, vanilla JS, no build step, zero external requests.
- Deploy: GitHub Pages from `main` root under 718labs; relative paths only.

## Data rules
Anchor years are cited figures (Census, DHS Yearbook, Pew, MPI, TRAC) with source comments in `data.js`; values between anchors are interpolated for animation and must stay labeled as such. Verify exact DHS figures before wide promotion.

## Monetization stance
Free, no ads planned. Audience/credibility asset.

## Open / next
- TinyURL `tinyurl.com/legislated-majority` still points at the dead flushingledger URL; Akito to repoint.
