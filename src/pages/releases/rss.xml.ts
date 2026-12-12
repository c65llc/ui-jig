// /releases/rss.xml: every tool's releases, newest first, each item linking
// to the release on GitHub.

import rss from '@astrojs/rss';
import type { APIRoute } from 'astro';

import { releases } from '../../lib/suite';

export const GET: APIRoute = async ({ site }) =>
  rss({
    title: 'UI Jig releases',
    description: 'Every Airframe, Starboard and Gantry release, linking to its release on GitHub.',
    site: site!,
    trailingSlash: true,
    items: (await releases()).map((r) => ({
      title: `${r.toolName} ${r.name}`,
      link: r.link,
      pubDate: r.date,
      categories: [r.toolName, r.prerelease ? 'pre-release' : 'release'],
    })),
  });
