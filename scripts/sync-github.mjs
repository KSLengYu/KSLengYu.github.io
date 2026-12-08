#!/usr/bin/env node
import fs from 'node:fs/promises';
import path from 'node:path';

const ROOT = process.cwd();
const OVERRIDES_PATH = path.join(ROOT, 'src/data/repo-overrides.json');
const OUTPUT_PATH = path.join(ROOT, 'src/data/generated-repos.json');
const CACHE_PATH = path.join(ROOT, '.cache/github-sync.json');

const USE_CACHE = process.argv.includes('--cache');
const TOKEN = process.env.GITHUB_TOKEN || process.env.GH_TOKEN || '';

function headers(extra = {}) {
  const h = {
    'User-Agent': 'KSLengYu-Site-Sync/1.0',
    Accept: 'application/vnd.github+json',
    ...extra,
  };
  if (TOKEN) h.Authorization = `Bearer ${TOKEN}`;
  return h;
}

async function fetchJson(url) {
  const res = await fetch(url, { headers: headers() });
  if (!res.ok) {
    throw new Error(`GitHub API ${res.status} for ${url}: ${await res.text()}`);
  }
  return res.json();
}

async function fetchReadmeHtml(owner, repo) {
  const url = `https://api.github.com/repos/${owner}/${repo}/readme`;
  const res = await fetch(url, {
    headers: headers({ Accept: 'application/vnd.github.html+json' }),
  });
  if (res.status === 404) return '';
  if (!res.ok) {
    throw new Error(`GitHub README ${res.status} for ${owner}/${repo}`);
  }
  return res.text();
}

function inferCategory(repo) {
  const hay = `${repo.name} ${repo.description || ''} ${repo.language || ''}`.toLowerCase();
  if (/kext|efi|hackintosh|sidecar|awdl|wireless|bt|rpa|nvenc|asl|c\+\+|objective-c/.test(hay)) {
    return 'kernel';
  }
  return 'tools';
}

function stripTags(html) {
  return html
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

function extractSummaryFromHtml(html) {
  const matches = html.matchAll(/<p[^>]*>([\s\S]*?)<\/p>/gi);
  for (const m of matches) {
    const text = stripTags(m[1]);
    if (text.length >= 16 && !/^English\s*\|?\s*中文/i.test(text)) {
      return text.slice(0, 180) + (text.length > 180 ? '…' : '');
    }
  }
  return '';
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function rewriteReadmeHtml(html, owner, repoName, branch, activeRepoSet) {
  if (!html) return '';
  const rawBase = `https://raw.githubusercontent.com/${owner}/${repoName}/${branch}/`;
  const blobBase = `https://github.com/${owner}/${repoName}/blob/${branch}/`;

  let out = html;

  // Strip GitHub's outer wrapper <div id="readme" ...><article ...>...</article></div> if present
  out = out.replace(/^<div[^>]*id="readme"[^>]*>\s*<article[^>]*>/i, '').replace(/<\/article>\s*<\/div>\s*$/i, '');

  // Clean GitHub user-content- anchor prefixes so in-page #heading links work naturally
  out = out.replace(/id="user-content-([^"]+)"/g, 'id="$1"');
  out = out.replace(/<a[^>]*class="anchor"[^>]*>[\s\S]*?<\/a>/gi, '');

  // Rewrite relative src="..."
  out = out.replace(/(\bsrc=)(["'])([^"']+)\2/gi, (match, attr, q, val) => {
    if (/^(https?:|data:|\/\/|#)/i.test(val)) return match;
    const clean = val.replace(/^\.?\//, '');
    return `${attr}${q}${rawBase}${clean}${q}`;
  });

  // Rewrite relative srcset="..."
  out = out.replace(/(\bsrcset=)(["'])([^"']+)\2/gi, (match, attr, q, val) => {
    const rewritten = val
      .split(',')
      .map((part) => {
        const [u, desc] = part.trim().split(/\s+/, 2);
        if (!u || /^(https?:|data:|\/\/)/i.test(u)) return part.trim();
        const clean = u.replace(/^\.?\//, '');
        return `${rawBase}${clean}${desc ? ' ' + desc : ''}`;
      })
      .join(', ');
    return `${attr}${q}${rewritten}${q}`;
  });

  // Rewrite href="..."
  out = out.replace(/(\bhref=)(["'])([^"']+)\2/gi, (match, attr, q, val) => {
    if (val.startsWith('#') || val.startsWith('mailto:')) {
      return match;
    }

    // Internal link to another synced repo of the user
    const repoMatch = val.match(new RegExp(`^https?:\\/\\/github\\.com\\/${owner}\\/([A-Za-z0-9._-]+)\\/?$`, 'i'));
    if (repoMatch && activeRepoSet.has(repoMatch[1])) {
      return `${attr}${q}/projects/${repoMatch[1]}/${q}`;
    }

    if (/^https?:\/\//i.test(val)) {
      return `${attr}${q}${val}${q}`;
    }

    // Relative link inside repo
    const clean = val.replace(/^\.?\//, '');
    return `${attr}${q}${blobBase}${clean}${q}`;
  });

  // Add target="_blank" rel="noopener noreferrer" to external http(s) links
  out = out.replace(/<a\s+([^>]*href=["']https?:\/\/[^"']+["'][^>]*)>/gi, (match, attrs) => {
    if (/target=/i.test(attrs)) return match;
    return `<a ${attrs} target="_blank" rel="noopener noreferrer">`;
  });

  return out;
}

async function renderMarkdownHtml(markdown, owner, repoName) {
  if (!markdown || !markdown.trim()) return '';
  try {
    const res = await fetch('https://api.github.com/markdown', {
      method: 'POST',
      headers: headers({ 'Content-Type': 'application/json' }),
      body: JSON.stringify({
        text: markdown,
        mode: 'gfm',
        context: `${owner}/${repoName}`,
      }),
    });
    if (res.ok) {
      const html = await res.text();
      return html.replace(/<a\s+([^>]*href=["']https?:\/\/[^"']+["'][^>]*)>/gi, (match, attrs) =>
        /target=/i.test(attrs) ? match : `<a ${attrs} target="_blank" rel="noopener noreferrer">`
      );
    }
  } catch {}
  return formatReleaseBody(markdown);
}

function formatReleaseBody(body) {
  if (!body || !body.trim()) return '';
  return body
    .split(/\r?\n\r?\n/)
    .map((block) => `<p>${escapeHtml(block.trim()).replace(/\r?\n/g, '<br>')}</p>`)
    .join('\n');
}

async function main() {
  if (USE_CACHE) {
    try {
      const cached = await fs.readFile(CACHE_PATH, 'utf8');
      await fs.writeFile(OUTPUT_PATH, cached, 'utf8');
      const parsed = JSON.parse(cached);
      console.log(`[sync-github] Loaded ${parsed.repos.length} repos from cache (${parsed.syncedAt}).`);
      return;
    } catch {
      console.log('[sync-github] No cache found, fetching live from GitHub API...');
    }
  }

  const config = JSON.parse(await fs.readFile(OVERRIDES_PATH, 'utf8'));
  const owner = config.username;
  const hidden = new Set(config.hiddenRepos || []);
  const overrides = config.overrides || {};

  const rawRepos = await fetchJson(
    `https://api.github.com/users/${owner}/repos?per_page=100&sort=pushed`
  );

  const activeRaw = rawRepos.filter((r) => !hidden.has(r.name));
  const activeRepoSet = new Set(activeRaw.map((r) => r.name));

  const syncedRepos = [];

  for (const r of activeRaw) {
    const ov = overrides[r.name] || {};
    const [readmeRaw, releasesRaw] = await Promise.all([
      fetchReadmeHtml(owner, r.name),
      fetchJson(`https://api.github.com/repos/${owner}/${r.name}/releases?per_page=10`).catch(() => []),
    ]);

    const readmeHtml = rewriteReadmeHtml(readmeRaw, owner, r.name, r.default_branch || 'main', activeRepoSet);
    const readmeSummary = extractSummaryFromHtml(readmeHtml);

    const releases = await Promise.all(
      (Array.isArray(releasesRaw) ? releasesRaw : []).map(async (rel) => ({
        tag: rel.tag_name,
        name: rel.name || rel.tag_name,
        publishedAt: rel.published_at || rel.created_at,
        htmlUrl: rel.html_url,
        prerelease: Boolean(rel.prerelease),
        bodyHtml: await renderMarkdownHtml(rel.body || '', owner, r.name),
        assets: (rel.assets || []).map((a) => ({
          name: a.name,
          size: a.size,
          downloadCount: a.download_count,
          downloadUrl: a.browser_download_url,
        })),
      }))
    );

    const fallbackZh = r.description || readmeSummary || `${r.name} 开源仓库。`;
    const fallbackEn = r.description || readmeSummary || `${r.name} open-source repository.`;

    syncedRepos.push({
      name: r.name,
      displayName: ov.displayName || r.name,
      order: typeof ov.order === 'number' ? ov.order : 999,
      featured: Boolean(ov.featured),
      fork: Boolean(r.fork),
      category: ov.category || inferCategory(r),
      language: r.language || (ov.category === 'kernel' ? 'C++' : 'Code'),
      stars: r.stargazers_count || 0,
      forks: r.forks_count || 0,
      license: r.license && r.license.spdx_id && r.license.spdx_id !== 'NOASSERTION' ? r.license.spdx_id : null,
      pushedAt: r.pushed_at,
      defaultBranch: r.default_branch || 'main',
      repoUrl: r.html_url,
      prUrl: ov.prUrl || null,
      iconUrl: ov.iconUrl || null,
      previewUrl: ov.previewUrl || null,
      upstream: ov.upstream || (r.parent ? { name: r.parent.full_name, url: r.parent.html_url } : null),
      badge: ov.badge || (r.fork ? { zh: 'Fork', en: 'Fork' } : { zh: '原创项目', en: 'Original' }),
      summary: ov.summary || { zh: fallbackZh, en: fallbackEn },
      latestRelease: releases[0] ? releases[0].tag : null,
      releases,
      readmeHtml,
    });
  }

  syncedRepos.sort((a, b) => {
    if (a.order !== b.order) return a.order - b.order;
    return new Date(b.pushedAt).getTime() - new Date(a.pushedAt).getTime();
  });

  const payload = {
    username: owner,
    syncedAt: new Date().toISOString(),
    totalPublicRepos: rawRepos.length,
    repos: syncedRepos,
  };

  const json = JSON.stringify(payload, null, 2);
  await fs.writeFile(OUTPUT_PATH, json, 'utf8');
  await fs.mkdir(path.dirname(CACHE_PATH), { recursive: true });
  await fs.writeFile(CACHE_PATH, json, 'utf8');

  console.log(`[sync-github] Synced ${syncedRepos.length}/${rawRepos.length} repos for ${owner}.`);
}

main().catch((err) => {
  console.error('[sync-github] Failed:', err.message);
  process.exit(1);
});
