#!/usr/bin/env node
import fs from 'node:fs/promises';
import path from 'node:path';

const DIST_DIR = path.join(process.cwd(), 'dist');

async function walkHtml(dir) {
  const entries = await fs.readdir(dir, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...(await walkHtml(full)));
    } else if (entry.name.endsWith('.html')) {
      files.push(full);
    }
  }
  return files;
}

async function pathExists(p) {
  try {
    const st = await fs.stat(p);
    return st.isFile();
  } catch {
    return false;
  }
}

async function resolveDistTarget(urlPath) {
  const clean = decodeURIComponent(urlPath.split('#')[0].split('?')[0]);
  if (!clean.startsWith('/')) return true;

  const rel = clean.replace(/^\/+/, '');
  if (!rel) return pathExists(path.join(DIST_DIR, 'index.html'));

  const direct = path.join(DIST_DIR, rel);
  if (await pathExists(direct)) return true;
  if (await pathExists(path.join(direct, 'index.html'))) return true;
  if (await pathExists(`${direct}.html`)) return true;
  return false;
}

async function main() {
  const htmlFiles = await walkHtml(DIST_DIR);
  const broken = [];
  let checkedCount = 0;

  for (const file of htmlFiles) {
    const html = await fs.readFile(file, 'utf8');
    const relFile = path.relative(DIST_DIR, file);
    const attrMatches = html.matchAll(/\b(?:href|src)=(["'])(\/[^"']*)\1/gi);

    for (const m of attrMatches) {
      const target = m[2];
      if (target.startsWith('//')) continue;
      checkedCount++;
      const ok = await resolveDistTarget(target);
      if (!ok) {
        broken.push({ file: relFile, target });
      }
    }
  }

  if (broken.length > 0) {
    console.error(`[check-links] Found ${broken.length} broken internal link(s):`);
    for (const b of broken) {
      console.error(`  - ${b.file} -> ${b.target}`);
    }
    process.exit(1);
  }

  console.log(`[check-links] Checked ${checkedCount} internal links across ${htmlFiles.length} HTML files — all valid.`);
}

main().catch((err) => {
  console.error('[check-links] Failed:', err.message);
  process.exit(1);
});
