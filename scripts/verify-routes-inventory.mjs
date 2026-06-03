#!/usr/bin/env node
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';

const DIST_DIR = 'dist';
const EXPECTED_ROUTES = [
  '/en/',
  '/en/docs/index/',
  '/en/docs/product/overview/',
  '/en/docs/brand/visual-guidelines/',
  '/en/docs/marketing/campaign-copy/',
  '/en/docs/research/notebooklm-artifacts/',
];

function findHtmlFiles(dir, files = []) {
  for (const item of readdirSync(dir)) {
    const path = join(dir, item);
    const stat = statSync(path);
    if (stat.isDirectory()) {
      findHtmlFiles(path, files);
    } else if (item.endsWith('.html')) {
      files.push(path);
    }
  }
  return files;
}

function routeForFile(file) {
  const relative = file.replace(`${DIST_DIR}/`, '');
  if (relative === 'index.html') return '/';
  if (relative.endsWith('/index.html')) return `/${relative.slice(0, -'index.html'.length)}`;
  return `/${relative}`;
}

function extractLinks(html) {
  const links = [];
  const hrefRegex = /href="([^"]+)"/g;
  let match;
  while ((match = hrefRegex.exec(html)) !== null) {
    links.push(match[1]);
  }
  return links;
}

function isExternal(href) {
  return /^(https?:|mailto:|tel:|#)/.test(href);
}

function isStaticAsset(href) {
  const path = href.split('#')[0].split('?')[0];
  return path.startsWith('/_astro/') || /\.[a-z0-9]{2,8}$/i.test(path);
}

function resolveInternalLink(href, sourceFile) {
  const hrefWithoutHash = href.split('#')[0];
  if (!hrefWithoutHash) return null;

  if (hrefWithoutHash.startsWith('/')) {
    return hrefWithoutHash.endsWith('/') ? hrefWithoutHash : `${hrefWithoutHash}/`;
  }

  const sourceRoute = sourceFile.replace(`${DIST_DIR}/`, '').replace(/index\.html$/, '');
  const resolved = resolve('/', sourceRoute, hrefWithoutHash);
  return resolved.endsWith('/') ? resolved : `${resolved}/`;
}

function pathExistsForRoute(route) {
  const normalized = route.replace(/^\//, '');
  return existsSync(join(DIST_DIR, normalized, 'index.html')) || existsSync(join(DIST_DIR, `${normalized}.html`));
}

if (!existsSync(DIST_DIR)) {
  console.error(`${DIST_DIR}/ does not exist. Run "bun run build" first.`);
  process.exit(1);
}

const htmlFiles = findHtmlFiles(DIST_DIR);
const generatedRoutes = new Set(htmlFiles.map(routeForFile));
const errors = [];
const internalLinks = new Set();

for (const route of EXPECTED_ROUTES) {
  if (!generatedRoutes.has(route)) {
    errors.push(`Expected route not generated: ${route}`);
  }
}

for (const file of htmlFiles) {
  const html = readFileSync(file, 'utf8');
  for (const href of extractLinks(html)) {
    if (isExternal(href)) continue;
    if (isStaticAsset(href)) continue;
    const route = resolveInternalLink(href, file);
    if (!route) continue;
    internalLinks.add(route);
    if (!pathExistsForRoute(route)) {
      errors.push(`Broken generated route link in ${file.replace(`${DIST_DIR}/`, '')}: ${href} -> ${route}`);
    }
  }
}

console.log(`Generated routes: ${generatedRoutes.size}`);
console.log(`Internal route links: ${internalLinks.size}`);
console.log(`Expected routes: ${EXPECTED_ROUTES.length}`);

if (errors.length > 0) {
  console.error(`\nRoute inventory verification failed (${errors.length}):`);
  for (const error of errors) {
    console.error(`- ${error}`);
  }
  process.exit(1);
}

console.log('Route inventory verification passed.');
