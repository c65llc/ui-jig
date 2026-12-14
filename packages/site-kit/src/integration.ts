// SPDX-License-Identifier: AGPL-3.0-only
// Copyright 2026 C65 LLC
//
// `discovery(site)`, for a site's astro.config.mjs integrations (before the
// docs theme, which then keeps this sitemap instead of adding its own):
//   1. the sitemap, with /llms.txt listed beside the pages;
//   2. robots.txt naming the sitemap, unless the site ships its own;
//   3. after the build, the discovery check (checks/discovery.ts): the build
//      fails if the site lost its /llms.txt head or footer link, its sitemap
//      entry, its JSON-LD back-reference, or names a retired *.c65llc.com host.

import { existsSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

import sitemap from '@astrojs/sitemap';
import type { AstroIntegration } from 'astro';

import { checkDiscovery } from './checks/discovery.ts';
import { LLMS_TXT_PATH, robotsTxt, siteUrl } from './discovery.ts';
import type { SiteId } from './tools.ts';

export function discovery(site: SiteId): AstroIntegration[] {
  return [
    sitemap({ customPages: [new URL(LLMS_TXT_PATH, siteUrl(site)).href] }),
    {
      name: '@uijig/site-kit/discovery',
      hooks: {
        'astro:build:done': ({ dir, logger }) => {
          const dist = fileURLToPath(dir);
          const robots = `${dist}/robots.txt`;
          if (!existsSync(robots)) writeFileSync(robots, robotsTxt(site));
          const problems = checkDiscovery(dist, site);
          if (problems.length) {
            for (const p of problems) logger.error(p);
            throw new Error(
              `${problems.length} discovery problem(s) in the built site (listed above). Fix the page or the kit (ui-jig packages/site-kit), then build again.`,
            );
          }
          logger.info('llms.txt link, sitemap, robots.txt and JSON-LD graph checked');
        },
      },
    },
  ];
}
