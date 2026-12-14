// SPDX-License-Identifier: AGPL-3.0-only
// Copyright 2026 C65 LLC
//
// What crawlers and agents read to find each uijig site and to see the four
// as one family: the head link to /llms.txt, the schema.org graph (uijig.com
// `hasPart` the three tools, each tool `isPartOf` uijig.com, with the same
// `@id`s on both sides), the sitemap entry for /llms.txt and robots.txt.
// Written once here from tools.ts, so the four sites cannot disagree, and
// checked on every build by checks/discovery.ts.

import { TOOLS, UIJIG, tool, type SiteId, type Tool, type ToolId } from './tools.ts';

export const LLMS_TXT_PATH = '/llms.txt';

/** The `<link rel="alternate">` that points crawlers and agents at /llms.txt. */
export const LLMS_TXT_LINK = { rel: 'alternate', type: 'text/plain', href: LLMS_TXT_PATH, title: 'llms.txt' } as const;

/** A site's home address, with its trailing slash. */
export function siteUrl(site: SiteId): string {
  return site === 'uijig' ? UIJIG.url : tool(site).url;
}

/** The schema.org `@id` of a site's SoftwareApplication: its home address + `#software`. */
export function entityId(site: SiteId): string {
  return `${siteUrl(site)}#software`;
}

/** The docs theme `head` entries for every docs page: the /llms.txt link. */
export function agentHead() {
  return [{ tag: 'link', attrs: { ...LLMS_TXT_LINK } }];
}

/** robots.txt: everything allowed, and where the sitemap is. */
export function robotsTxt(site: SiteId): string {
  return `User-agent: *\nAllow: /\n\nSitemap: ${new URL('sitemap-index.xml', siteUrl(site)).href}\n`;
}

const COMMON = {
  applicationCategory: 'DeveloperApplication',
  operatingSystem: 'macOS, Windows, Linux',
  license: 'https://www.gnu.org/licenses/agpl-3.0.html',
  isAccessibleForFree: true,
  offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
  publisher: { '@type': 'Organization', name: 'C65 LLC', url: 'https://github.com/c65llc' },
};

/** What a site may say about a tool beyond tools.ts (uijig.com's tool pages describe each one). */
export interface ToolDescription {
  description?: string;
  category?: string;
}

function toolNode(t: Tool, extra: ToolDescription & { version?: string } = {}) {
  return {
    '@type': 'SoftwareApplication',
    '@id': entityId(t.id),
    name: t.name,
    url: t.url,
    description: extra.description ?? t.tagline,
    ...(extra.category ? { applicationSubCategory: extra.category } : {}),
    ...(extra.version && extra.version !== 'dev' ? { softwareVersion: extra.version.replace(/^v/, '') } : {}),
    ...COMMON,
    sameAs: [t.github],
    downloadUrl: `${t.github}/releases/latest`,
    isPartOf: { '@type': 'SoftwareApplication', '@id': entityId('uijig'), name: UIJIG.name, url: UIJIG.url },
  };
}

/**
 * uijig.com's graph: UI Jig as one SoftwareApplication whose parts are the
 * three tools, each pointing back with `isPartOf`.
 */
export function suiteStructuredData({
  description = UIJIG.tagline,
  describe = () => ({}),
}: { description?: string; describe?: (id: ToolId) => ToolDescription } = {}) {
  return {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    '@id': entityId('uijig'),
    name: UIJIG.name,
    url: UIJIG.url,
    description,
    ...COMMON,
    sameAs: [UIJIG.github],
    hasPart: TOOLS.map((t) => toolNode(t, describe(t.id))),
  };
}

/** A tool site's graph: the tool, `isPartOf` uijig.com, with the version its landing page installs. */
export function toolStructuredData(id: ToolId, { version }: { version?: string } = {}) {
  return { '@context': 'https://schema.org', ...toolNode(tool(id), { version }) };
}

/** JSON for an inline `<script type="application/ld+json">`: `<` escaped so no string can close the script. */
export function jsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}
