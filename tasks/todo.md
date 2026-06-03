# Frontend Narrative Regression Pass

- [x] Separate home hero typography from document-page typography so docs no longer render as oversized clipped words.
- [x] Rework document pages into a readable editorial layout with Markdown prose, lists, tables, links, images, blockquotes, and code styled intentionally.
- [x] Add GSAP ScrollTrigger narrative motion with cleanup and `prefers-reduced-motion` protection.
- [x] Apply scroll/reveal hooks to portal, docs, navigation, artifact browser, and prose sections.
- [x] Verify all generated endpoints with data/build/route checks and a local browser pass.
- [ ] Commit and push the update to `Sheshiyer/somatic-canticles-bm-wiki`.

## Review

- Replaced placeholder Markdown pages with reader and press-kit copy across product, brand, audience, market, marketing, and research docs.
- Added GSAP ScrollTrigger narrative reveals, parallax, pinned panels, cleanup hooks, and reduced-motion fallback.
- Updated smoke tests to fail on raw Markdown syntax, placeholder copy, local paths, wave labels, and stale build/run phrasing.
- Verified `bun run verify:data`, `bun run build`, `bun run verify:routes`, and local browser routes at desktop/mobile widths.
