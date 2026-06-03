# Lessons

## Public Portal Regression Checks

- Before treating a frontend issue as only visual, scan public Markdown and data for placeholders, local paths, raw artifact labels, wave labels, and build-process language.
- Markdown pages must be verified as rendered editorial prose, not just present as generated text blocks.
- Route verification should fail on visible placeholder copy so regressions are caught before deploy.
- When adding QA skills or scripts, keep the goal anchored on the actual Astro wiki outcome: inspect live rendered pages and fix reader-facing defects, not just prove the new checks pass.
