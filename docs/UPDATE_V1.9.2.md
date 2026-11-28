# v1.9.2 — Delivery refinements

Baseline: PageSpeed screenshots from 28 November 2026: mobile performance 98, desktop 100, accessibility 96 on both, SEO and best practices 100 on both. No field data available.

Changes: recompressed responsive portrait assets (360/480/720/900 pixels), refined hero sizes, early main-module discovery, strengthened light-theme accent/muted/signature colours and dark-panel accent, removed layout-changing path-control transition and unnecessary animated shadows/borders. Updated runtime cache version. Existing design, content, domain, production SEO and IndexNow workflow retained.

Validation: run `python3 tests/static.py`, `python3 tests/seo.py`, and all `tests/*.mjs`. Build production with `--url https://shaquilbrito.me/` and confirm public IndexNow key and dry-run. A full browser and new PageSpeed measurement are still required. Exact failing contrast elements and render-blocking URLs were not supplied; contrast changes are preventive and not a verified fix for every reported element. GitHub Pages cache headers are unchanged. The IndexNow script still sends all sitemap URLs after deployment.

Publish by overlaying the archive onto the existing Git working tree (keep .git), reviewing git status/diff, then committing and pushing. No DNS changes are needed.
