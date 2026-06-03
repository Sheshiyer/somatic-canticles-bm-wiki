# Frontend Narrative Regression Pass

- [x] Separate home hero typography from document-page typography so docs no longer render as oversized clipped words.
- [x] Rework document pages into a readable editorial layout with Markdown prose, lists, tables, links, images, blockquotes, and code styled intentionally.
- [x] Add GSAP ScrollTrigger narrative motion with cleanup and `prefers-reduced-motion` protection.
- [x] Apply scroll/reveal hooks to portal, docs, navigation, artifact browser, and prose sections.
- [x] Verify all generated endpoints with data/build/route checks and a local browser pass.
- [x] Add reusable Astro QA scripts for public HTML, route inventory, browser layout, and R2 artifact checks.
- [x] Wire the new scripts into `verify:all`.
- [x] Fix responsive portal and artifact-browser issues surfaced by the browser verifier.
- [x] Commit and push the update to `Sheshiyer/somatic-canticles-bm-wiki`.
- [x] Fix remaining reader-facing raw Markdown emphasis leaks in artifact cards and browser surfaces.

## Review

- Replaced placeholder Markdown pages with reader and press-kit copy across product, brand, audience, market, marketing, and research docs.
- Added GSAP ScrollTrigger narrative reveals, parallax, pinned panels, cleanup hooks, and reduced-motion fallback.
- Updated smoke tests to fail on raw Markdown syntax, placeholder copy, local paths, wave labels, and stale build/run phrasing.
- Verified `bun run verify:data`, `bun run build`, `bun run verify:routes`, and local browser routes at desktop/mobile widths.
- Added dedicated public HTML, route inventory, browser diagnostics, and R2 artifact verification scripts.
- Moved generic Markdown/public-copy bans out of the route smoke test into reusable `verify:html`.
- Verified the full chain with `bun run verify:all`.
- Sanitized artifact titles/descriptions at the UI boundary and strengthened `verify:html` to catch single-emphasis Markdown leaks.
