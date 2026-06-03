#!/usr/bin/env node
import { spawn } from 'node:child_process';

const PORT = 4323;
const BASE_URL = `http://127.0.0.1:${PORT}`;
const ROUTES = [
  '/en/',
  '/en/docs/product/overview/',
  '/en/docs/research/notebooklm-artifacts/',
];
const VIEWPORTS = [
  { width: 320, height: 740 },
  { width: 390, height: 844 },
  { width: 768, height: 1024 },
  { width: 1024, height: 900 },
  { width: 1440, height: 1000 },
];

async function loadPlaywright() {
  try {
    return await import('playwright');
  } catch {
    console.error('Playwright is required for verify:browser. Install it with "bun add -d playwright" or "npm install -D playwright".');
    process.exit(1);
  }
}

function waitForServer(url, timeoutMs = 30000) {
  const deadline = Date.now() + timeoutMs;
  return new Promise((resolvePromise, rejectPromise) => {
    async function tick() {
      try {
        const response = await fetch(url);
        if (response.ok || response.status < 500) {
          resolvePromise();
          return;
        }
      } catch {
        // Server not ready yet.
      }
      if (Date.now() > deadline) {
        rejectPromise(new Error(`Timed out waiting for ${url}`));
        return;
      }
      setTimeout(tick, 250);
    }
    tick();
  });
}

function startPreview() {
  return spawn('bun', ['run', 'preview', '--host', '127.0.0.1', '--port', String(PORT)], {
    stdio: ['ignore', 'pipe', 'pipe'],
  });
}

async function collectOverflow(page) {
  return page.evaluate(() => {
    const offenders = [];
    const docWidth = document.documentElement.clientWidth;
    const ignoredSelector = [
      '[aria-hidden="true"]',
      '[data-layout-ignore]',
      '.pixel-media-layer',
      '.pixel-media-layer *',
      'script',
      'style',
      'noscript',
    ].join(',');

    for (const element of document.querySelectorAll('body *')) {
      if (element.matches(ignoredSelector) || element.closest(ignoredSelector)) continue;
      const style = window.getComputedStyle(element);
      if (style.position === 'fixed' || style.visibility === 'hidden' || style.display === 'none') continue;
      const rect = element.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) continue;
      let horizontalOverflow = rect.left < -2 || rect.right > docWidth + 2;
      if (horizontalOverflow) {
        let parent = element.parentElement;
        while (parent && parent !== document.body && parent !== document.documentElement) {
          const parentStyle = window.getComputedStyle(parent);
          const clipsInlineAxis = ['hidden', 'clip', 'auto', 'scroll'].includes(parentStyle.overflowX);
          if (clipsInlineAxis) {
            const parentRect = parent.getBoundingClientRect();
            if (parentRect.left >= -2 && parentRect.right <= docWidth + 2) {
              horizontalOverflow = false;
              break;
            }
          }
          parent = parent.parentElement;
        }
      }
      const text = (element.textContent || '').replace(/\s+/g, ' ').trim();
      const hasOnlyText = element.children.length === 0 && text.length > 0;
      const isInline = style.display === 'inline';
      const clipsInlineAxis = ['hidden', 'clip', 'auto', 'scroll'].includes(style.overflowX);
      const clippedText = hasOnlyText && !isInline && clipsInlineAxis && element.scrollWidth > element.clientWidth + 2;
      if (horizontalOverflow || clippedText) {
        offenders.push({
          tag: element.tagName.toLowerCase(),
          className: element.className?.toString?.() || '',
          text: text.slice(0, 80),
          rect: {
            left: Math.round(rect.left),
            right: Math.round(rect.right),
            width: Math.round(rect.width),
          },
          docWidth,
          horizontalOverflow,
          clippedText,
        });
      }
    }
    return offenders.slice(0, 20);
  });
}

const { chromium } = await loadPlaywright();
const server = startPreview();
const errors = [];

try {
  await waitForServer(BASE_URL);
  const browser = await chromium.launch({ headless: true });

  for (const viewport of VIEWPORTS) {
    const page = await browser.newPage({ viewport });
    const consoleErrors = [];
    const failedRequests = [];

    page.on('console', (message) => {
      if (message.type() === 'error') {
        consoleErrors.push(message.text());
      }
    });

    page.on('requestfailed', (request) => {
      failedRequests.push(`${request.failure()?.errorText || 'failed'} ${request.url()}`);
    });

    for (const route of ROUTES) {
      const response = await page.goto(`${BASE_URL}${route}`, { waitUntil: 'networkidle' });
      if (!response || !response.ok()) {
        errors.push(`${viewport.width}px ${route}: HTTP ${response?.status() || 'no response'}`);
      }

      const overflow = await collectOverflow(page);
      if (overflow.length > 0) {
        errors.push(`${viewport.width}px ${route}: layout overflow ${JSON.stringify(overflow.slice(0, 5))}`);
      }
    }

    if (consoleErrors.length > 0) {
      errors.push(`${viewport.width}px console errors: ${consoleErrors.slice(0, 5).join(' | ')}`);
    }

    if (failedRequests.length > 0) {
      errors.push(`${viewport.width}px failed requests: ${failedRequests.slice(0, 5).join(' | ')}`);
    }

    await page.close();
  }

  await browser.close();
} finally {
  server.kill('SIGTERM');
}

if (errors.length > 0) {
  console.error(`Browser layout verification failed (${errors.length}):`);
  for (const error of errors) {
    console.error(`- ${error}`);
  }
  process.exit(1);
}

console.log(`Browser layout verification passed for ${ROUTES.length} routes across ${VIEWPORTS.length} viewports.`);
