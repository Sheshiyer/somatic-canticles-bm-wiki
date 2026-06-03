#!/usr/bin/env node
/**
 * Route Smoke Test
 * 
 * Validates that built HTML pages contain expected content,
 * have no broken links, and surface artifacts correctly.
 * 
 * Usage: bun run build && node scripts/smoke-routes.mjs
 */

import { readFileSync, readdirSync, statSync, existsSync } from 'fs';
import { join, resolve } from 'path';

const DIST_DIR = 'dist';
const siteData = JSON.parse(readFileSync(join('src', 'data', 'site-data.json'), 'utf8'));
const REQUIRED_ROUTES = [
  'en/index.html',
  'en/docs/product/overview/index.html',
  'en/docs/research/notebooklm-artifacts/index.html',
  'en/docs/brand/visual-guidelines/index.html',
  'en/docs/marketing/campaign-copy/index.html'
];

let exitCode = 0;
const errors = [];
const warnings = [];

function assert(condition, message, isWarning = false) {
  if (!condition) {
    if (isWarning) {
      warnings.push(`⚠️  ${message}`);
    } else {
      errors.push(`❌ ${message}`);
      exitCode = 1;
    }
  } else {
    console.log(`✅ ${message}`);
  }
}

function findHtmlFiles(dir, files = []) {
  const items = readdirSync(dir);
  for (const item of items) {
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

function extractLinks(html) {
  const links = [];
  const hrefRegex = /href="([^"]+)"/g;
  let match;
  while ((match = hrefRegex.exec(html)) !== null) {
    links.push(match[1]);
  }
  return links;
}

function visibleText(html) {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<style[\s\S]*?<\/style>/gi, '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/\s+/g, ' ')
    .trim();
}

function checkLink(href, sourceFile) {
  // Skip external links and anchors
  if (href.startsWith('http') || href.startsWith('#') || href.startsWith('mailto:')) {
    return { valid: true, external: true };
  }
  
  // Get relative source directory from dist
  const relativeSource = sourceFile.replace(DIST_DIR + '/', '');
  const sourceDir = relativeSource.substring(0, relativeSource.lastIndexOf('/'));
  
  // Resolve relative paths
  let resolvedPath;
  if (href.startsWith('/')) {
    // Absolute path from dist root
    resolvedPath = href.slice(1);
  } else {
    // Relative path - resolve from source file directory
    resolvedPath = resolve(DIST_DIR, sourceDir, href).replace(DIST_DIR + '/', '');
  }
  
  // Check if file exists in dist
  try {
    const fullPath = join(DIST_DIR, resolvedPath);
    statSync(fullPath);
    return { valid: true };
  } catch {
    // Try with /index.html appended
    try {
      const fullPath = join(DIST_DIR, resolvedPath, 'index.html');
      statSync(fullPath);
      return { valid: true };
    } catch {
      return { valid: false, path: resolvedPath };
    }
  }
}

console.log('🔍 Running route smoke tests...\n');

// Check if dist exists
assert(existsSync(DIST_DIR), 'dist/ directory exists');

if (exitCode !== 0) {
  console.error('\n❌ Build output not found. Run "bun run build" first.');
  process.exit(1);
}

// Find all HTML files
const htmlFiles = findHtmlFiles(DIST_DIR);
console.log(`📄 Found ${htmlFiles.length} HTML files\n`);

// Check required routes
console.log('━━ Required Routes ━━');
for (const route of REQUIRED_ROUTES) {
  const exists = htmlFiles.some(f => f.endsWith(route));
  assert(exists, `Route exists: ${route}`);
}

// Check home page content
console.log('\n━━ Home Page Content ━━');
const homePath = htmlFiles.find(f => f.endsWith('en/index.html'));
if (homePath) {
  const homeHtml = readFileSync(homePath, 'utf8');
  
  assert(
    homeHtml.includes(siteData.brandName),
    'Home page contains brand name'
  );
  
  assert(
    homeHtml.includes(siteData.heroTitle) || homeHtml.includes(siteData.tagline),
    'Home page contains hero title'
  );
  
  assert(
    homeHtml.includes('/notebooklm/') || homeHtml.includes('notebooklm-artifacts'),
    'Home page references NotebookLM artifacts'
  );
  
  assert(
    !homeHtml.includes('📄') && !homeHtml.includes('🎵') && !homeHtml.includes('🎨'),
    'Home page has no emoji UI icons'
  );
} else {
  errors.push('❌ Home page not found');
  exitCode = 1;
}

// Check artifact page content
console.log('\n━━ Artifact Page Content ━━');
const artifactPath = htmlFiles.find(f => f.includes('/en/docs/research/notebooklm-artifacts'));
if (artifactPath) {
  const artifactHtml = readFileSync(artifactPath, 'utf8');
  
  assert(
    artifactHtml.includes('/notebooklm/'),
    'Artifact page references NotebookLM files'
  );
  
  assert(
    artifactHtml.includes('report') || artifactHtml.includes('deck') || artifactHtml.includes('audio'),
    'Artifact page mentions artifact types'
  );
} else {
  errors.push('❌ Artifact page not found');
  exitCode = 1;
}

// Check all internal links
console.log('\n━━ Link Validation ━━');
let totalLinks = 0;
let brokenLinks = 0;
const checkedPaths = new Set();

for (const file of htmlFiles) {
  const html = readFileSync(file, 'utf8');
  const links = extractLinks(html);
  
  for (const link of links) {
    const cacheKey = `${file}::${link}`;
    if (checkedPaths.has(cacheKey)) continue;
    checkedPaths.add(cacheKey);
    
    const result = checkLink(link, file);
    totalLinks++;
    
    if (!result.valid) {
      brokenLinks++;
      const relativeFile = file.replace(DIST_DIR + '/', '');
      errors.push(`❌ Broken link in ${relativeFile}: ${link} (resolved to: ${result.path})`);
      exitCode = 1;
    }
  }
}

assert(
  brokenLinks === 0,
  `All internal links valid (${totalLinks} checked, ${brokenLinks} broken)`
);

// Check for empty content areas
console.log('\n━━ Content Validation ━━');
// Only check actual locale pages, skip redirect pages at root level
const contentPages = htmlFiles.filter(f => f.includes('/en/docs/'));
let emptyPages = 0;

for (const page of contentPages) {
  const html = readFileSync(page, 'utf8');
  // Check if body has meaningful content (not just nav/footer)
  const bodyMatch = html.match(/<body[^>]*>([\s\S]*?)<\/body>/i);
  if (bodyMatch) {
    // Remove script and style tags before calculating content
    let bodyContent = bodyMatch[1];
    bodyContent = bodyContent.replace(/<script[\s\S]*?<\/script>/gi, '');
    bodyContent = bodyContent.replace(/<style[\s\S]*?<\/style>/gi, '');
    bodyContent = bodyContent.replace(/<[^>]+>/g, '').trim();
    if (bodyContent.length < 100) {
      const relativePage = page.replace(DIST_DIR + '/', '');
      warnings.push(`⚠️  Page may have minimal content: ${relativePage}`);
      emptyPages++;
    }
  }
}

assert(
  emptyPages === 0,
  `All content pages have substantial content`
);

console.log('\n━━ Locale Regression ━━');
const frenchPages = htmlFiles.filter(f => f.includes('/fr/'));
assert(
  frenchPages.length === 0,
  'No French fallback routes are generated while localized Markdown is disabled'
);

console.log('\n━━ Markdown Rendering Regression ━━');
const markdownCheckedPages = contentPages.filter(page => !page.includes('/notebooklm-artifacts/'));
const rawMarkdownMarkers = [
  { label: 'bold emphasis marker', pattern: /\*\*/ },
  { label: 'markdown link marker', pattern: /\]\(/ },
  { label: 'fenced code marker', pattern: /```/ },
  { label: 'frontmatter delimiter', pattern: /^---\s/m },
];
const publicCopyBans = [
  { label: 'placeholder source copy', pattern: /No source outputs were available/i },
  { label: 'placeholder structured copy', pattern: /No structured content available/i },
  { label: 'internal raw artifact label', pattern: /Raw artifact path/i },
  { label: 'local filesystem path', pattern: /\/Volumes\/madara/i },
  { label: 'internal wave label', pattern: /Wave\s+[0-9]+/i },
  { label: 'internal Brandmint output label', pattern: /Brandmint outputs/i },
  { label: 'internal current run label', pattern: /current run/i },
  { label: 'stale launch build label', pattern: /current launch build/i },
  { label: 'stale launch run label', pattern: /latest launch run/i },
  { label: 'stale generated artifact label', pattern: /generated artifacts/i },
];
let rawMarkdownFailures = 0;
let publicCopyFailures = 0;

for (const page of markdownCheckedPages) {
  const text = visibleText(readFileSync(page, 'utf8'));
  for (const marker of rawMarkdownMarkers) {
    if (marker.pattern.test(text)) {
      rawMarkdownFailures++;
      const relativePage = page.replace(DIST_DIR + '/', '');
      errors.push(`❌ Raw ${marker.label} visible in ${relativePage}`);
      exitCode = 1;
    }
  }
}

for (const page of contentPages) {
  const text = visibleText(readFileSync(page, 'utf8'));
  for (const banned of publicCopyBans) {
    if (banned.pattern.test(text)) {
      publicCopyFailures++;
      const relativePage = page.replace(DIST_DIR + '/', '');
      errors.push(`❌ Public copy regression (${banned.label}) in ${relativePage}`);
      exitCode = 1;
    }
  }
}

assert(
  rawMarkdownFailures === 0,
  `No raw Markdown syntax visible in English inside doc pages (${markdownCheckedPages.length} checked, NotebookLM artifact browser excluded)`
);

assert(
  publicCopyFailures === 0,
  `No placeholder or internal build language visible in public doc pages (${contentPages.length} checked)`
);

// === SUMMARY ===
console.log('\n━━ Summary ━━');
console.log(`HTML files: ${htmlFiles.length}`);
console.log(`Links checked: ${totalLinks}`);
console.log(`Broken links: ${brokenLinks}`);

if (warnings.length > 0) {
  console.log(`\n⚠️  Warnings (${warnings.length}):`);
  warnings.forEach(w => console.log(`  ${w}`));
}

if (errors.length > 0) {
  console.log(`\n❌ Errors (${errors.length}):`);
  errors.forEach(e => console.log(`  ${e}`));
  console.log('\n❌ Route smoke tests FAILED');
  process.exit(1);
} else {
  console.log('\n✅ Route smoke tests PASSED');
  process.exit(0);
}
