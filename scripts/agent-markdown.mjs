// SPDX-License-Identifier: AGPL-3.0-only
// Copyright 2026 C65 LLC
//
// Markdown for agents of uijig.com's listing pages (astro.config.mjs,
// agentMarkdown's generate), from the same data the pages render: the tools
// and walkthroughs content, UI Jig's news and the tools' blog posts and
// releases (scripts/feeds.mjs). A feed that fails is left out, as on the
// pages.

import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { parse } from 'yaml';

import { cachedToolPosts, cachedToolReleases } from './feeds.mjs';

const day = new Intl.DateTimeFormat('en', { dateStyle: 'long', timeZone: 'UTC' });

/** Each `<slug>/index.md` entry of a content folder: its slug and frontmatter. */
export function readEntries(dir) {
  return readdirSync(dir, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => {
      const source = readFileSync(join(dir, d.name, 'index.md'), 'utf8');
      const match = source.match(/^---\n([\s\S]*?)\n---/);
      return { id: d.name, data: match ? parse(match[1]) : {} };
    });
}

const page = (title, description, body) =>
  ['---', `title: ${JSON.stringify(title)}`, `description: ${JSON.stringify(description)}`, '---', '', `# ${title}`, '', description, '', ...body, ''].join('\n');

const byOrder = (a, b) => a.data.order - b.data.order;

/** /tools/ and /walkthroughs/: each entry's title, link and description. */
export function listing(title, description, route, entries, extra = []) {
  const items = [...entries].sort(byOrder).map(({ id, data }) => `- [${data.title}](${route}${id}/): ${data.description}`);
  return page(title, description, [...extra, ...items]);
}

/** The three tools as feeds.mjs reads them. */
export function suite(contentDir) {
  return readEntries(join(contentDir, 'tools'))
    .sort(byOrder)
    .map(({ id, data }) => ({ id, title: data.title, website: data.website, repository: data.repository }));
}

/** /news/: UI Jig's own posts and the tools' blog posts, newest first. */
export async function newsMarkdown(contentDir) {
  const tools = suite(contentDir);
  const own = readEntries(join(contentDir, 'news')).map(({ id, data }) => ({ title: data.title, href: `/news/${id}/`, date: new Date(data.date), description: data.description, source: 'UI Jig' }));
  const posts = (await cachedToolPosts(tools)).map((p) => ({ ...p, href: p.link, source: `${tools.find((t) => t.id === p.tool)?.title ?? p.tool} blog` }));
  const items = [...own, ...posts]
    .sort((a, b) => b.date.getTime() - a.date.getTime() || a.title.localeCompare(b.title))
    .map((n) => `- ${day.format(n.date)}, ${n.source}: [${n.title}](${n.href})${n.description ? `: ${n.description}` : ''}`);
  return page('News', 'News from UI Jig, with the articles from the Airframe, Starboard and Gantry blogs, newest first.', ['Feed: /news/rss.xml', '', ...items]);
}

/** /releases/: every tool release, newest first. */
export async function releasesMarkdown(contentDir) {
  const tools = suite(contentDir);
  const list = await cachedToolReleases(tools);
  const histories = tools.map((t) => `[${t.title}](${new URL('releases/', `${t.website}/`).href})`).join(', ');
  const items = list.map((r) => `- ${day.format(r.date)}: [${r.toolName} ${r.name}](${r.link})${r.prerelease ? ' (pre-release)' : ''}`);
  if (items.length === 0) items.push("The releases could not be loaded for this build. Each tool's releases are on GitHub.");
  return page('Release history', 'Every Airframe, Starboard and Gantry release, newest first, each linking to its release on GitHub.', [`Feed: /releases/rss.xml. Each tool's site has its own history with the full notes: ${histories}.`, '', ...items]);
}
