#!/usr/bin/env node
import fs from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const ROOT = process.cwd();
const GENERATED_PATH = path.join(ROOT, 'src/data/generated-repos.json');
const AVATAR_PATH = path.join(ROOT, 'public/avatar.png');
const HEIXIU_PATH = path.join(ROOT, 'public/heixiu.png');
const SITE_OG_PATH = path.join(ROOT, 'public/og-image.png');
const REPO_OG_DIR = path.join(ROOT, 'public/og');

function escXml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function wrapText(text, maxChars = 46, maxLines = 2) {
  const words = String(text || '').replace(/\s+/g, ' ').trim().split(' ');
  const lines = [];
  let curr = '';
  for (const w of words) {
    if ((curr + ' ' + w).trim().length > maxChars) {
      if (curr) lines.push(curr.trim());
      curr = w;
      if (lines.length === maxLines) break;
    } else {
      curr = curr ? `${curr} ${w}` : w;
    }
  }
  if (curr && lines.length < maxLines) lines.push(curr.trim());
  if (lines.length === maxLines && words.join(' ').length > lines.join(' ').length) {
    lines[maxLines - 1] = lines[maxLines - 1].slice(0, maxChars - 1) + '…';
  }
  return lines;
}

async function createRoundedAvatar(size) {
  const buf = await sharp(AVATAR_PATH).resize(size, size).png().toBuffer();
  const mask = Buffer.from(
    `<svg width="${size}" height="${size}"><circle cx="${size / 2}" cy="${size / 2}" r="${size / 2}" fill="#fff"/></svg>`
  );
  return sharp(buf).composite([{ input: mask, blend: 'dest-in' }]).png().toBuffer();
}

async function createHeixiuMark(height) {
  return sharp(HEIXIU_PATH).resize({ height }).png().toBuffer();
}

async function generateSiteOg(avatar180, heixiu48) {
  const svg = Buffer.from(`
    <svg width="1200" height="630" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#229954" stop-opacity="0.11"/>
          <stop offset="100%" stop-color="#4cd97b" stop-opacity="0.06"/>
        </linearGradient>
      </defs>
      <rect width="1200" height="630" fill="#f3f7f4"/>
      <rect width="1200" height="630" fill="url(#g)"/>
      <rect x="80" y="75" width="1040" height="480" rx="32" fill="#ffffff" stroke="rgba(20,83,45,0.09)" stroke-width="2"/>
      <text x="330" y="255" font-family="-apple-system, BlinkMacSystemFont, PingFang SC, Helvetica Neue, sans-serif" font-size="60" font-weight="700" fill="#1d1d1f" letter-spacing="-1.5">楞宇 · KSLengYu</text>
      <text x="330" y="325" font-family="-apple-system, BlinkMacSystemFont, PingFang SC, Helvetica Neue, sans-serif" font-size="30" font-weight="500" fill="#6e6e73">业余爱好者 · age: 16</text>
      <text x="330" y="395" font-family="ui-monospace, SF Mono, Menlo, monospace" font-size="24" font-weight="600" fill="#1b7a43">LEENTTC · kslengyu.github.io</text>
    </svg>
  `);
  await sharp(svg)
    .composite([
      { input: avatar180, left: 120, top: 210 },
      { input: heixiu48, left: 992, top: 112 },
    ])
    .png()
    .toFile(SITE_OG_PATH);
}

async function generateRepoOg(repo, avatar64, heixiu48) {
  const title = repo.displayName || repo.name;
  const descLines = wrapText(repo.summary?.en || repo.summary?.zh || '', 50, 2);
  const metaParts = [repo.language];
  if (repo.latestRelease) metaParts.push(repo.latestRelease);
  if (repo.license) metaParts.push(repo.license);
  metaParts.push(`★ ${repo.stars}`);
  const metaLine = metaParts.join('  ·  ');

  const line1 = escXml(descLines[0] || '');
  const line2 = escXml(descLines[1] || '');

  const svg = Buffer.from(`
    <svg width="1200" height="630" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#229954" stop-opacity="0.11"/>
          <stop offset="100%" stop-color="#4cd97b" stop-opacity="0.06"/>
        </linearGradient>
      </defs>
      <rect width="1200" height="630" fill="#f3f7f4"/>
      <rect width="1200" height="630" fill="url(#g)"/>
      <rect x="76" y="72" width="1048" height="486" rx="32" fill="#ffffff" stroke="rgba(20,83,45,0.09)" stroke-width="2"/>
      <text x="210" y="160" font-family="-apple-system, BlinkMacSystemFont, PingFang SC, Helvetica Neue, sans-serif" font-size="26" font-weight="600" fill="#6e6e73">楞宇 · KSLengYu</text>
      <text x="124" y="268" font-family="-apple-system, BlinkMacSystemFont, PingFang SC, Helvetica Neue, sans-serif" font-size="${title.length > 22 ? 44 : 54}" font-weight="700" fill="#1d1d1f" letter-spacing="-1.2">${escXml(title)}</text>
      <text x="124" y="340" font-family="-apple-system, BlinkMacSystemFont, PingFang SC, Helvetica Neue, sans-serif" font-size="28" font-weight="400" fill="#424245">${line1}</text>
      <text x="124" y="382" font-family="-apple-system, BlinkMacSystemFont, PingFang SC, Helvetica Neue, sans-serif" font-size="28" font-weight="400" fill="#424245">${line2}</text>
      <text x="124" y="486" font-family="ui-monospace, SF Mono, Menlo, monospace" font-size="23" font-weight="600" fill="#1b7a43">${escXml(metaLine)}</text>
    </svg>
  `);

  await sharp(svg)
    .composite([
      { input: avatar64, left: 124, top: 118 },
      { input: heixiu48, left: 992, top: 112 },
    ])
    .png()
    .toFile(path.join(REPO_OG_DIR, `${repo.name}.png`));
}

async function main() {
  const data = JSON.parse(await fs.readFile(GENERATED_PATH, 'utf8'));
  await fs.mkdir(REPO_OG_DIR, { recursive: true });
  const [avatar180, avatar64, heixiu48] = await Promise.all([
    createRoundedAvatar(180),
    createRoundedAvatar(64),
    createHeixiuMark(48),
  ]);
  await generateSiteOg(avatar180, heixiu48);
  await Promise.all(data.repos.map((r) => generateRepoOg(r, avatar64, heixiu48)));
  console.log(`[generate-og] Generated site OG + ${data.repos.length} repo OG images.`);
}

main().catch((err) => {
  console.error('[generate-og] Failed:', err.message);
  process.exit(1);
});
