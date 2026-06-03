#!/usr/bin/env node
import { readFileSync } from 'node:fs';
import { extname, join } from 'node:path';

const artifactsData = JSON.parse(readFileSync(join('src', 'data', 'artifacts.json'), 'utf8'));

const EXPECTED_TYPES = {
  '.mp3': ['audio/'],
  '.mp4': ['video/'],
  '.pdf': ['application/pdf'],
  '.png': ['image/png'],
  '.csv': ['text/csv', 'application/octet-stream', 'binary/octet-stream'],
  '.json': ['application/json', 'application/octet-stream', 'binary/octet-stream'],
  '.md': ['text/', 'markdown', 'application/octet-stream', 'binary/octet-stream'],
};

function isRemoteUrl(value) {
  return /^https?:\/\//.test(value || '');
}

function expectedContentTypes(url) {
  const pathname = new URL(url).pathname;
  return EXPECTED_TYPES[extname(pathname).toLowerCase()] || [];
}

async function checkUrl(url, label) {
  const expected = expectedContentTypes(url);
  const response = await fetch(url, { method: 'HEAD', redirect: 'follow' });
  const contentType = response.headers.get('content-type') || '';
  const cacheControl = response.headers.get('cache-control') || '';
  const contentLength = Number(response.headers.get('content-length') || '0');
  const errors = [];
  const warnings = [];

  if (!response.ok) {
    errors.push(`${label}: HTTP ${response.status} for ${url}`);
  }

  if (expected.length > 0 && !expected.some((type) => contentType.toLowerCase().includes(type))) {
    errors.push(`${label}: content-type "${contentType || 'missing'}" does not match ${expected.join(' or ')}`);
  }

  if (contentLength > 1024 * 1024 && !cacheControl) {
    warnings.push(`${label}: large artifact has no cache-control header (${url})`);
  }

  return { errors, warnings };
}

const errors = [];
const warnings = [];
let checked = 0;

for (const artifact of artifactsData.artifacts || []) {
  const urls = [
    { url: artifact.href, label: `${artifact.title || artifact.id} href` },
    { url: artifact.thumbnail, label: `${artifact.title || artifact.id} thumbnail` },
  ].filter((item) => isRemoteUrl(item.url));

  for (const item of urls) {
    checked++;
    try {
      const result = await checkUrl(item.url, item.label);
      errors.push(...result.errors);
      warnings.push(...result.warnings);
    } catch (error) {
      errors.push(`${item.label}: ${error.message}`);
    }
  }
}

console.log(`Checked ${checked} remote artifact URLs.`);

if (warnings.length > 0) {
  console.warn(`\nR2 artifact warnings (${warnings.length}):`);
  for (const warning of warnings) {
    console.warn(`- ${warning}`);
  }
}

if (errors.length > 0) {
  console.error(`\nR2 artifact verification failed (${errors.length}):`);
  for (const error of errors) {
    console.error(`- ${error}`);
  }
  process.exit(1);
}

console.log('R2 artifact verification passed.');
