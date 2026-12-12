// What uijig.com shows of the three tools' own news and releases, read once
// per build:
//
// - toolPosts: each tool site's blog feed (<website>/blog/rss.xml), so the
//   news page lists the tools' articles and links to them on their sites;
// - toolReleases: each tool's published GitHub releases (the REST API, with
//   GITHUB_TOKEN when set), falling back to the tool site's release feed
//   (<website>/releases/rss.xml). Every release links to GitHub.
//
// A tool whose feed cannot be read is left out with a warning, so one site
// being down never stops uijig.com from deploying. FEEDS_FIXTURES names a
// directory of saved responses (<tool>-blog.xml, <tool>-releases.json) to
// use instead of the network (scripts/feeds.test.mjs).

import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const ENTITIES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" };

/** Text of an XML element's content: CDATA unwrapped, entities decoded. */
export function xmlText(raw = '') {
  const cdata = /^\s*<!\[CDATA\[([\s\S]*?)\]\]>\s*$/.exec(raw);
  if (cdata) return cdata[1].trim();
  return raw
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) => String.fromCodePoint(parseInt(hex, 16)))
    .replace(/&#(\d+);/g, (_, dec) => String.fromCodePoint(Number(dec)))
    .replace(/&(amp|lt|gt|quot|apos);/g, (_, name) => ENTITIES[name])
    .trim();
}

/** The items of an RSS 2.0 document: title, link, date, description. */
export function parseRss(xml) {
  return [...xml.matchAll(/<item\b[^>]*>([\s\S]*?)<\/item>/g)].flatMap(([, item]) => {
    const field = (name) => {
      const m = new RegExp(`<${name}\\b[^>]*>([\\s\\S]*?)</${name}>`).exec(item);
      return m ? xmlText(m[1]) : '';
    };
    const title = field('title');
    const link = field('link');
    const date = new Date(field('pubDate'));
    if (!title || !/^https:\/\//.test(link) || Number.isNaN(date.getTime())) return [];
    const description = field('description').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
    return [{ title, link, date, description }];
  });
}

/** The tool's GitHub owner/repo, from its repository URL. */
export function repoOf(tool) {
  const m = /^https:\/\/github\.com\/([^/]+\/[^/]+?)\/?$/.exec(tool.repository);
  if (!m) throw new Error(`${tool.id}: repository is not a GitHub repository URL: ${tool.repository}`);
  return m[1];
}

/** Published releases from the API's JSON, newest first. */
export function releasesFromApi(tool, list) {
  return list
    .filter((r) => !r.draft && r.published_at)
    .map((r) => ({
      tool: tool.id,
      toolName: tool.title,
      tag: r.tag_name,
      name: r.name?.trim() || r.tag_name,
      link: r.html_url,
      date: new Date(r.published_at),
      prerelease: r.prerelease === true,
    }));
}

/** Releases from a tool site's /releases/rss.xml ("<Tool> vX.Y.Z" items). */
export function releasesFromRss(tool, xml) {
  return parseRss(xml).map((item) => {
    const tag = item.title.replace(new RegExp(`^${tool.title}\\s+`), '');
    return { tool: tool.id, toolName: tool.title, tag, name: tag, link: item.link, date: item.date, prerelease: /-/.test(tag) };
  });
}

const site = (tool, path) => new URL(path, tool.website.endsWith('/') ? tool.website : `${tool.website}/`).href;

function fixture(env, name) {
  const dir = env.FEEDS_FIXTURES;
  if (!dir) return undefined;
  const file = join(dir, name);
  return existsSync(file) ? readFileSync(file, 'utf8') : null;
}

async function get(url, headers = {}) {
  const res = await fetch(url, { headers: { 'User-Agent': 'uijig.com-build', ...headers } });
  if (!res.ok) throw new Error(`${url}: HTTP ${res.status}`);
  return res.text();
}

async function readOne(label, read) {
  try {
    return await read();
  } catch (error) {
    const cause = error.cause?.code ? ` (${error.cause.code})` : '';
    console.warn(`[feeds] ${label}: ${error.message}${cause}; left out of this build`);
    return [];
  }
}

const byDate = (a, b) => b.date.getTime() - a.date.getTime();

/** Every tool's blog posts, newest first, each marked with its tool. */
export async function toolPosts(tools, env = process.env) {
  const lists = await Promise.all(
    tools.map((tool) =>
      readOne(`${tool.title} blog`, async () => {
        const saved = fixture(env, `${tool.id}-blog.xml`);
        if (saved === null) throw new Error('no fixture');
        const xml = saved ?? (await get(site(tool, 'blog/rss.xml')));
        return parseRss(xml).map((post) => ({ ...post, tool: tool.id, toolName: tool.title }));
      }),
    ),
  );
  return lists.flat().sort(byDate);
}

/** Every tool's published releases, newest first, each linking to GitHub. */
export async function toolReleases(tools, env = process.env) {
  const token = env.GITHUB_TOKEN || env.GH_TOKEN;
  const lists = await Promise.all(
    tools.map((tool) =>
      readOne(`${tool.title} releases`, async () => {
        const saved = fixture(env, `${tool.id}-releases.json`);
        if (saved === null) throw new Error('no fixture');
        if (saved !== undefined) return releasesFromApi(tool, JSON.parse(saved));
        try {
          const headers = {
            Accept: 'application/vnd.github+json',
            'X-GitHub-Api-Version': '2022-11-28',
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          };
          // Every page: a page shorter than 100 is the last.
          const all = [];
          for (let page = 1; page <= 20; page += 1) {
            const batch = JSON.parse(await get(`https://api.github.com/repos/${repoOf(tool)}/releases?per_page=100&page=${page}`, headers));
            all.push(...batch);
            if (batch.length < 100) break;
          }
          return releasesFromApi(tool, all);
        } catch (error) {
          console.warn(`[feeds] ${tool.title} releases from GitHub: ${error.message}; trying its site's feed`);
          return releasesFromRss(tool, await get(site(tool, 'releases/rss.xml')));
        }
      }),
    ),
  );
  return lists.flat().sort(byDate);
}

let posts;
let releases;
/** toolPosts, read once per build. */
export const cachedToolPosts = (tools) => (posts ??= toolPosts(tools));
/** toolReleases, read once per build. */
export const cachedToolReleases = (tools) => (releases ??= toolReleases(tools));
