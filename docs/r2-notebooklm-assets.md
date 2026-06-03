# NotebookLM Assets on Cloudflare R2

NotebookLM media is hosted outside the Git repository so the public wiki remains lightweight while audio, video, deck, image, table, quiz, flashcard, and report files remain directly playable or downloadable.

- Bucket: `somatic-canticles-bm-wiki`
- Public base URL: `https://pub-7e65dd6f36384956ac26156bd9081cc5.r2.dev/notebooklm/`
- Local source before upload: `Brandmint/wiki-site/public/notebooklm/`
- Repo policy: do not commit heavy NotebookLM media into `public/notebooklm/`; update `src/data/artifacts.json` and `src/data/site-data.json` with R2 URLs instead.

Representative checks:

```text
https://pub-7e65dd6f36384956ac26156bd9081cc5.r2.dev/notebooklm/audio-brief-short.mp3
https://pub-7e65dd6f36384956ac26156bd9081cc5.r2.dev/notebooklm/video-explainer.mp4
https://pub-7e65dd6f36384956ac26156bd9081cc5.r2.dev/notebooklm/deck-detailed-full.pdf
https://pub-7e65dd6f36384956ac26156bd9081cc5.r2.dev/notebooklm/infographic-landscape.png
https://pub-7e65dd6f36384956ac26156bd9081cc5.r2.dev/notebooklm/report-blog.md
```
