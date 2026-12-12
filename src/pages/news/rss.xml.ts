// /news/rss.xml: UI Jig's posts and the tools' blog posts, newest first.
// A tool's post links to the article on its own site.

import rss from '@astrojs/rss';
import type { APIRoute } from 'astro';

import { news } from '../../lib/suite';

export const GET: APIRoute = async ({ site }) =>
  rss({
    title: 'UI Jig news',
    description: 'News from UI Jig, with the articles from the Airframe, Starboard and Gantry blogs.',
    site: site!,
    trailingSlash: true,
    items: (await news()).map((item) => ({
      title: item.tool ? `${item.tool.title}: ${item.title}` : item.title,
      link: new URL(item.href, site).href,
      pubDate: item.date,
      description: item.description,
      categories: [item.tool ? item.tool.title : 'UI Jig'],
    })),
  });
