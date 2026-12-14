// The suite audit: what the four live sites and their GitHub repositories
// promise crawlers and agents, checked against what is actually served.
// The build-time discovery check (packages/site-kit/src/checks/discovery.ts)
// keeps each site's source honest; this catches what only shows up live:
//
//   - each live site, read as a crawler reads it (home page, /llms.txt,
//     robots.txt, the sitemaps), passes the same discovery check;
//   - each tool site's home page installs the tool's latest GitHub release
//     (a site that failed to publish keeps an old version online);
//   - each retired *.c65llc.com host answers with a permanent redirect
//     (301 or 308) to the same path on its *.uijig.com address;
//   - each repository's About links its site and carries its topics, and
//     its README links uijig.com near the top and pins no stale release.
//
// .github/workflows/suite-audit.yml runs it daily and keeps one issue open
// while anything fails. By hand: node scripts/suite-audit.mjs (GITHUB_TOKEN
// optional; it raises the API rate limit).

import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { checkDiscovery } from '../packages/site-kit/src/checks/discovery.ts';
import { TOOLS, UIJIG } from '../packages/site-kit/src/tools.ts';

/** Topics every tool repository carries, then each one's own. */
export const SHARED_TOPICS = ['uijig', 'design-systems', 'mcp-server', 'ai-coding-agents', 'go-cli'];
export const OWN_TOPICS = {
  airframe: ['design-tokens', 'dtcg'],
  starboard: ['wireframes'],
  gantry: [],
  uijig: ['uijig', 'design-systems'],
};

/** How many README lines count as "the top" for the uijig.com hub link. */
export const README_TOP_LINES = 15;

const RELEASE = /^v\d+\.\d+\.\d+$/;

function repoOf(github) {
  return new URL(github).pathname.replace(/^\/|\/$/g, '');
}

function sameAddress(a, b) {
  return a?.replace(/\/+$/, '') === b?.replace(/\/+$/, '');
}

async function text(fetchImpl, url, init) {
  const res = await fetchImpl(url, init);
  return { status: res.status, body: res.ok ? await res.text() : '', res };
}

function github(fetchImpl, token) {
  return async (path) => {
    const headers = { accept: 'application/vnd.github+json', 'user-agent': 'uijig-suite-audit' };
    if (token) headers.authorization = `Bearer ${token}`;
    const res = await fetchImpl(`https://api.github.com/${path}`, { headers });
    if (!res.ok) throw new Error(`GitHub ${path}: HTTP ${res.status}`);
    return res.json();
  };
}

/** The live site as a crawler sees it, through the build-time discovery check. */
async function auditSite(fetchImpl, site, url) {
  const problems = [];
  const dist = mkdtempSync(join(tmpdir(), `suite-audit-${site}-`));
  try {
    const save = async (path, name = path) => {
      const { status, body } = await text(fetchImpl, new URL(path, url).href);
      if (status !== 200) problems.push(`${new URL(path, url).href}: HTTP ${status}`);
      else writeFileSync(join(dist, name), body);
      return body;
    };
    const home = await save('/', 'index.html');
    await save('/llms.txt');
    await save('/robots.txt');
    const index = await save('/sitemap-index.xml');
    for (const [, loc] of index.matchAll(/<loc>([^<]+)<\/loc>/g)) {
      const name = new URL(loc.trim()).pathname.split('/').pop();
      if (/^sitemap-\d+\.xml$/.test(name)) await save(loc.trim(), name);
    }
    for (const p of checkDiscovery(dist, site)) {
      // An HTTP failure above already says why the file is missing.
      if (!/not built/.test(p)) problems.push(`${url} ${p}`);
    }
    return { problems, home };
  } finally {
    rmSync(dist, { recursive: true, force: true });
  }
}

/**
 * Every release of the tool that `body` points people at: `go install
 * …/cmd/<tool>@vX.Y.Z`, the Action's `version: vX.Y.Z`, and download links
 * (`…/releases/download/vX.Y.Z/…` and `…/releases/tag/vX.Y.Z`, as the kit's
 * DesktopDownload writes them).
 */
export function pinnedVersions(body, id) {
  const pins = new Set();
  for (const m of body.matchAll(new RegExp(`github\\.com/c65llc/${id}/releases/(?:download|tag)/(v\\d+\\.\\d+\\.\\d+)\\b`, 'g'))) pins.add(m[1]);
  for (const m of body.matchAll(new RegExp(`c65llc/${id}/cmd/${id}@(v\\d+\\.\\d+\\.\\d+)`, 'g'))) pins.add(m[1]);
  for (const m of body.matchAll(new RegExp(`c65llc/${id}@v\\d+[\\s\\S]{0,200}?version:\\s*["']?(v\\d+\\.\\d+\\.\\d+)`, 'g'))) pins.add(m[1]);
  return [...pins];
}

/**
 * Every problem found, as lines. `fetchImpl` is the network (fetch), so
 * tests can serve fixtures.
 */
export async function audit({ fetchImpl = fetch, token = process.env.GITHUB_TOKEN } = {}) {
  const problems = [];
  const api = github(fetchImpl, token);
  const guard = async (what, fn) => {
    try {
      await fn();
    } catch (error) {
      problems.push(`${what}: ${error.message}`);
    }
  };

  await guard('uijig.com', async () => {
    problems.push(...(await auditSite(fetchImpl, 'uijig', UIJIG.url)).problems);
  });
  await guard(repoOf(UIJIG.github), async () => {
    const repo = await api(`repos/${repoOf(UIJIG.github)}`);
    problems.push(...repoProblems(repo, UIJIG.url, OWN_TOPICS.uijig));
  });

  for (const t of TOOLS) {
    const slug = repoOf(t.github);
    let latest;
    await guard(`${slug} latest release`, async () => {
      latest = (await api(`repos/${slug}/releases/latest`)).tag_name;
      if (!RELEASE.test(latest)) throw new Error(`latest release is ${latest}, not vX.Y.Z`);
    });

    await guard(t.url, async () => {
      const { problems: found, home } = await auditSite(fetchImpl, t.id, t.url);
      problems.push(...found);
      if (latest && home) {
        const pins = pinnedVersions(home, t.id);
        if (!pins.includes(latest)) problems.push(`${t.url}: the home page does not install the latest release ${latest} (shows ${pins.join(', ') || 'none'}); publish the site`);
        for (const v of pins.filter((p) => p !== latest)) problems.push(`${t.url}: the home page pins ${v}, not the latest release ${latest}`);
      }
    });

    await guard(`${t.id}.c65llc.com`, async () => {
      const legacy = `https://${t.id}.c65llc.com/llms.txt?from=audit`;
      const want = new URL('/llms.txt?from=audit', t.url).href;
      const res = await fetchImpl(legacy, { redirect: 'manual' });
      const location = res.headers.get('location');
      if (![301, 308].includes(res.status)) problems.push(`${legacy}: HTTP ${res.status}, not a permanent redirect (301) to ${want}`);
      else if (location !== want) problems.push(`${legacy}: redirects to ${location}, not ${want} (keep the path and query)`);
    });

    await guard(slug, async () => {
      const repo = await api(`repos/${slug}`);
      problems.push(...repoProblems(repo, t.url, [...SHARED_TOPICS, ...OWN_TOPICS[t.id]]));
      const readme = await api(`repos/${slug}/readme`);
      const body = Buffer.from(readme.content, readme.encoding).toString('utf8');
      problems.push(...readmeProblems(body, slug, t.id, latest));
    });
  }
  return problems;
}

/** The About box: its website and its topics. */
export function repoProblems(repo, url, topics) {
  const problems = [];
  if (!sameAddress(repo.homepage, url)) problems.push(`${repo.full_name}: About website is ${repo.homepage || 'empty'}, not ${url.replace(/\/$/, '')}`);
  const missing = topics.filter((t) => !(repo.topics ?? []).includes(t));
  if (missing.length) problems.push(`${repo.full_name}: About topics lack ${missing.join(', ')}`);
  return problems;
}

/** The README: uijig.com linked near the top, and no pinned install of an old release. */
export function readmeProblems(body, slug, id, latest) {
  const problems = [];
  const top = body.split('\n').slice(0, README_TOP_LINES).join('\n');
  if (!/https:\/\/uijig\.com\/?[)\s>\]"]/.test(top)) problems.push(`${slug}: README does not link https://uijig.com/ in its first ${README_TOP_LINES} lines`);
  if (latest) {
    for (const v of pinnedVersions(body, id).filter((p) => p !== latest)) {
      problems.push(`${slug}: README pins ${v} in an install or Action snippet, not the latest release ${latest}; use @latest or the release badge`);
    }
  }
  return problems;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const problems = await audit();
  if (problems.length) {
    console.log(problems.map((p) => `- ${p}`).join('\n'));
    process.exitCode = 1;
  } else {
    console.log('Suite audit: every live site, redirect and repository checks out.');
  }
}
