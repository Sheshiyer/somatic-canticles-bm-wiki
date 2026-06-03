<p align="center">
  <img src="public/readme/somatic-canticles-reader-presskit-header.jpg" alt="Somatic Canticles visual world: trilogy books, character posters, brand systems, and press-kit imagery" width="100%" />
</p>

<h1 align="center">Somatic Canticles Reader & Press Kit</h1>

<p align="center">
  Three books. Thirteen systems. One map of consciousness.
</p>

<p align="center">
  <a href="https://github.com/Sheshiyer/somatic-canticles-bm-wiki"><img alt="GitHub repo" src="https://img.shields.io/badge/GitHub-Sheshiyer%2Fsomatic--canticles--bm--wiki-0A1628?style=flat-square&logo=github" /></a>
  <img alt="Astro" src="https://img.shields.io/badge/Astro-5-C4873B?style=flat-square&logo=astro" />
  <img alt="NotebookLM artifacts" src="https://img.shields.io/badge/NotebookLM-23%20artifacts-4A7C59?style=flat-square" />
  <img alt="Cloudflare R2" src="https://img.shields.io/badge/Cloudflare%20R2-playable%20media-F38020?style=flat-square&logo=cloudflare" />
</p>

## What This Is

This is the public-facing brand wiki for **Somatic Canticles**, shaped as a reader and press-kit portal rather than a developer project. It gathers the trilogy premise, visual language, campaign copy, reader-facing summaries, press assets, and NotebookLM research artifacts into one navigable static site.

Use it when someone needs to understand the world quickly: what the books are, how the visual system behaves, what assets are available, and which research outputs can support interviews, launch pages, social campaigns, retail conversations, or reader onboarding.

## Enter The Portal

- **Reader path:** start at `Product Overview`, then move into the trilogy, story pillars, and research reports.
- **Press path:** use the brand system, visual guidelines, press-kit panels, and campaign copy for coverage or launch planning.
- **Research path:** open the NotebookLM artifact browser for reports, decks, infographics, tables, audio, and video.
- **Asset path:** browse the generated artwork library for hero images, book surfaces, campaign cards, press visuals, and launch material.

## Visual World

Somatic Canticles uses a **tech-solarpunk, Art Nouveau, Art Deco** visual language: dark architectural depth, bioluminescent systems, bronze rulework, living anatomy, and premium literary-object presentation.

Featured local asset groups:

| Asset Group | Purpose | Path |
|---|---|---|
| Brand wiki imagery | Brandmint-generated hero, poster, catalog, and campaign visuals | `public/images/` |
| Reader press kit | Brand mark, palette, visual language, tone board, type specimen | `public/press-kit/` |
| Trilogy surfaces | Box set, product group, wide hero, book presentation surfaces | `public/brand-assets/trilogy/` |
| Book heroes | Campaign, product, and window-poster art for each book | `public/brand-assets/heroes/` |
| Marketing assets | Announcements, email panels, launch promos, event graphics | `public/brand-assets/marketing/` |
| Bookmarks | Reader-facing bookmark artwork for the trilogy | `public/brand-assets/bookmarks/` |

The broader production library contains hundreds of generated source assets. This repo curates the reader/press-kit subset so the public repository stays usable while still showing the brand system clearly.

## NotebookLM Research Library

The NotebookLM artifacts are intentionally **not committed as heavy local binaries**. They are stored in Cloudflare R2 and linked from the wiki so audio/video/PDF artifacts can open or play from the browser.

R2 public base:

```text
https://pub-7e65dd6f36384956ac26156bd9081cc5.r2.dev/notebooklm/
```

Representative artifacts:

| Type | Artifact | Link |
|---|---|---|
| Audio | Short audio brief | [Play MP3](https://pub-7e65dd6f36384956ac26156bd9081cc5.r2.dev/notebooklm/audio-brief-short.mp3) |
| Video | Video explainer | [Play MP4](https://pub-7e65dd6f36384956ac26156bd9081cc5.r2.dev/notebooklm/video-explainer.mp4) |
| Deck | Detailed full deck | [Open PDF](https://pub-7e65dd6f36384956ac26156bd9081cc5.r2.dev/notebooklm/deck-detailed-full.pdf) |
| Infographic | Landscape visual summary | [Open PNG](https://pub-7e65dd6f36384956ac26156bd9081cc5.r2.dev/notebooklm/infographic-landscape.png) |
| Report | Brand/story report | [Read Markdown](https://pub-7e65dd6f36384956ac26156bd9081cc5.r2.dev/notebooklm/report-blog.md) |

## Launch Copy

**Short positioning**

Somatic Canticles is a consciousness epic told through the body: a trilogy where memory, heart, dissolution, and return become living systems.

**Reader hook**

For readers drawn to metaphysical fiction, speculative systems, and mythic transformation, Somatic Canticles turns the inner life into architecture: chambers, organs, thresholds, diagrams, and luminous rites of becoming.

**Press hook**

Somatic Canticles is built as both a literary trilogy and a visual world. The launch system combines premium book-object design, symbolic anatomy, research-backed audience framing, and campaign-ready assets for readers, reviewers, booksellers, and cultural press.

## Site Map

- `/en/` opens the main reader/press-kit portal.
- `/en/docs/product/overview/` introduces the trilogy and product story.
- `/en/docs/brand/visual-guidelines/` defines the visual and voice system.
- `/en/docs/brand/visual-assets/` surfaces generated visuals and media-library context.
- `/en/docs/marketing/campaign-copy/` collects launch copy and campaign language.
- `/en/docs/research/notebooklm-artifacts/` opens the R2-backed research artifact browser.

## Stewardship

This is a static Astro site. Most readers do not need these commands, but maintainers can verify the portal locally:

```bash
bun install
bun run verify:data
bun run build
bun run verify:routes
```

The site is English-only for this pass. French fallback routes were intentionally removed until real translated Markdown exists.

## Credits

Built from the Somatic Canticles Brandmint flow, generated visual assets, and NotebookLM research outputs.
