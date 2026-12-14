// SPDX-License-Identifier: AGPL-3.0-only
// Copyright 2026 C65 LLC
//
// The discovery check: reads a built site (Astro's dist) and lists every way
// it has drifted from what crawlers and agents are promised. The kit's
// `discovery()` integration runs it after every build, so a site that loses
// one of these fails to build instead of shipping:
//   - /llms.txt is built, linked from the home page's <head>
//     (rel="alternate" type="text/plain") and from its <footer>, and listed
//     in the sitemap;
//   - robots.txt names the sitemap;
//   - the home page's JSON-LD is the suite graph (discovery.ts): uijig.com
//     `hasPart` each tool, each tool `isPartOf` uijig.com, every `@id`,
//     `url` and repository the same as tools.ts;
//   - no page names a retired *.c65llc.com host (those only redirect now).
//
// Run by hand: node packages/site-kit/src/checks/discovery.ts <dist> <site>

import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

import { LLMS_TXT_PATH, entityId, siteUrl } from '../discovery.ts';
import { TOOLS, UIJIG, type SiteId } from '../tools.ts';

/** A *.c65llc.com host: the sites' old addresses. c65llc.com itself (C65's own site) is fine. */
export const LEGACY_HOST = /\b(?:[a-z0-9-]+\.)+c65llc\.com\b/gi;

const TEXT_FILE = /\.(html|xml|txt|md|json|webmanifest)$/;

function read(path: string): string | undefined {
  return existsSync(path) ? readFileSync(path, 'utf8') : undefined;
}

function attributes(tag: string): Record<string, string> {
  const found: Record<string, string> = {};
  for (const m of tag.matchAll(/([a-zA-Z:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/g)) {
    found[m[1].toLowerCase()] = m[2] ?? m[3] ?? m[4] ?? '';
  }
  return found;
}

function linksTo(href: string | undefined, site: SiteId, path: string): boolean {
  if (!href) return false;
  return href === path || href === new URL(path, siteUrl(site)).href;
}

function* files(dir: string): Generator<string> {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) yield* files(path);
    else yield path;
  }
}

type Node = Record<string, unknown>;

function asArray(value: unknown): unknown[] {
  return Array.isArray(value) ? value : value === undefined ? [] : [value];
}

/** Every JSON-LD node on the page, `@graph` arrays flattened. */
export function jsonLdNodes(html: string, problems: string[] = []): Node[] {
  const nodes: Node[] = [];
  for (const m of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)) {
    if (attributes(m[1]).type !== 'application/ld+json') continue;
    let data: unknown;
    try {
      data = JSON.parse(m[2]);
    } catch (error) {
      problems.push(`index.html: a JSON-LD script is not JSON (${(error as Error).message})`);
      continue;
    }
    for (const item of asArray(data)) {
      const node = item as Node;
      nodes.push(...(Array.isArray(node['@graph']) ? (node['@graph'] as Node[]) : [node]));
    }
  }
  return nodes;
}

function checkGraph(site: SiteId, nodes: Node[], problems: string[]) {
  const own = nodes.find((n) => n['@id'] === entityId(site));
  if (!own) {
    problems.push(`index.html: no JSON-LD node with @id ${entityId(site)}`);
    return;
  }
  if (own['@type'] !== 'SoftwareApplication') problems.push(`index.html: ${entityId(site)} is not a SoftwareApplication`);
  if (own.url !== siteUrl(site)) problems.push(`index.html: ${entityId(site)} has url ${String(own.url)}, not ${siteUrl(site)}`);
  if (site === 'uijig') {
    if (!asArray(own.sameAs).includes(UIJIG.github)) problems.push(`index.html: ${entityId(site)} sameAs lacks ${UIJIG.github}`);
    const parts = asArray(own.hasPart) as Node[];
    for (const t of TOOLS) {
      const part = parts.find((p) => p['@id'] === entityId(t.id));
      if (!part) {
        problems.push(`index.html: hasPart lacks ${t.name} (@id ${entityId(t.id)})`);
        continue;
      }
      if (part.url !== t.url) problems.push(`index.html: hasPart ${t.name} has url ${String(part.url)}, not ${t.url}`);
      if (!asArray(part.sameAs).includes(t.github)) problems.push(`index.html: hasPart ${t.name} sameAs lacks ${t.github}`);
    }
    const extra = parts.filter((p) => !TOOLS.some((t) => entityId(t.id) === p['@id']));
    for (const p of extra) problems.push(`index.html: hasPart names ${String(p['@id'])}, which is not a uijig tool`);
  } else {
    const t = TOOLS.find((x) => x.id === site)!;
    if (!asArray(own.sameAs).includes(t.github)) problems.push(`index.html: ${entityId(site)} sameAs lacks ${t.github}`);
    const parent = asArray(own.isPartOf).find((p) => (p as Node)['@id'] === entityId('uijig'));
    if (!parent) problems.push(`index.html: ${entityId(site)} has no isPartOf ${entityId('uijig')}`);
  }
}

/** Every way the built site in `dist` breaks the discovery promises; empty when it keeps them all. */
export function checkDiscovery(dist: string, site: SiteId): string[] {
  const problems: string[] = [];
  const url = siteUrl(site);

  if (!read(join(dist, 'llms.txt'))?.trim()) problems.push('llms.txt: not built, or empty');

  const home = read(join(dist, 'index.html'));
  if (home === undefined) {
    problems.push('index.html: not built');
  } else {
    const head = home.match(/<head\b[\s\S]*?<\/head>/i)?.[0] ?? '';
    const hasLink = [...head.matchAll(/<link\b[^>]*>/gi)]
      .map((m) => attributes(m[0]))
      .some((a) => a.rel?.split(/\s+/).includes('alternate') && a.type === 'text/plain' && linksTo(a.href, site, LLMS_TXT_PATH));
    if (!hasLink) problems.push(`index.html: no <link rel="alternate" type="text/plain" href="${LLMS_TXT_PATH}"> in <head>`);

    const footers = [...home.matchAll(/<footer\b[\s\S]*?<\/footer>/gi)].map((m) => m[0]).join('\n');
    const footerLinks = [...footers.matchAll(/<a\b[^>]*>/gi)].map((m) => attributes(m[0]).href);
    if (!footerLinks.some((href) => linksTo(href, site, LLMS_TXT_PATH))) problems.push(`index.html: the footer does not link ${LLMS_TXT_PATH}`);

    checkGraph(site, jsonLdNodes(home, problems), problems);
  }

  if (!existsSync(join(dist, 'sitemap-index.xml'))) {
    problems.push('sitemap-index.xml: not built');
  } else {
    const locs = readdirSync(dist)
      .filter((n) => /^sitemap-\d+\.xml$/.test(n))
      .flatMap((n) => [...readFileSync(join(dist, n), 'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].trim()));
    for (const want of [url, new URL(LLMS_TXT_PATH, url).href]) {
      if (!locs.includes(want)) problems.push(`sitemap: does not list ${want}`);
    }
  }

  const robots = read(join(dist, 'robots.txt'));
  const sitemapLine = `Sitemap: ${new URL('sitemap-index.xml', url).href}`;
  if (!robots?.split(/\r?\n/).some((line) => line.trim() === sitemapLine)) problems.push(`robots.txt: missing "${sitemapLine}"`);

  if (existsSync(dist)) {
    for (const path of files(dist)) {
      if (!TEXT_FILE.test(path)) continue;
      const hosts = new Set([...readFileSync(path, 'utf8').matchAll(LEGACY_HOST)].map((m) => m[0].toLowerCase()));
      for (const host of hosts) problems.push(`${relative(dist, path)}: names the retired host ${host}; use its *.uijig.com address`);
    }
  }
  return problems;
}

if (process.argv[1] && import.meta.url === new URL(`file://${process.argv[1]}`).href) {
  const [dist, site] = process.argv.slice(2);
  if (!dist || !site) {
    console.error('usage: node discovery.ts <dist> <uijig|airframe|starboard|gantry>');
    process.exit(2);
  }
  const problems = checkDiscovery(dist, site as SiteId);
  for (const p of problems) console.error(`discovery: ${p}`);
  process.exit(problems.length ? 1 : 0);
}
