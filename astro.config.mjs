import { fileURLToPath } from 'node:url';

import { defineConfig } from 'astro/config';
import { agentMarkdown } from '@sagegrouse/astro/agent-markdown';
import { discovery } from '@uijig/site-kit/integration';

import { listing, newsMarkdown, readEntries, releasesMarkdown } from './scripts/agent-markdown.mjs';
import { captionTransformer } from './scripts/shiki-titles.mjs';

const content = fileURLToPath(new URL('./content/', import.meta.url));

export default defineConfig({
  site: 'https://uijig.com',
  trailingSlash: 'always',
  build: { inlineStylesheets: 'never' },
  // Every code block is captioned with its file name or language (scripts/shiki-titles.mjs).
  markdown: { shikiConfig: { theme: 'github-dark', transformers: [captionTransformer] } },
  integrations: [
    // The sitemap (with /llms.txt), robots.txt, and the discovery check that
    // fails the build if the /llms.txt links or the JSON-LD graph drift.
    discovery('uijig'),
    // Every page is also written as markdown for agents, beside its HTML
    // (page/index.md). Serving it at the page's own URL to requests that
    // prefer text/markdown (serveAgentMarkdown in a Worker) is a follow-up:
    // it must keep public/_headers' security headers. Content pages come
    // from their markdown source, the listing pages from the data they
    // render, and the comparison page from its hand-written copy
    // (src/agent-markdown/), which the source lock keeps in step with the
    // page. The build fails if a page has none (ruling site-agent-markdown,
    // site-design/). /llms.txt stays the hand-written public/llms.txt.
    agentMarkdown({
      collections: [
        { base: 'content/home', route: () => '/' },
        { base: 'content/walkthroughs', route: (slug) => `/walkthroughs/${slug}/` },
        { base: 'content/news', route: (slug) => `/news/${slug}/` },
        { base: 'content/tools', route: (slug) => `/tools/${slug}/` },
      ],
      generate: async () => [
        {
          route: '/tools/',
          markdown: listing('Tools', 'See what each UI Jig tool owns, what it checks, and how it references the others.', '/tools/', readEntries(`${content}tools`), ['Compare UI Jig with other tools: /compare/', '']),
        },
        {
          route: '/walkthroughs/',
          markdown: listing(
            'Walkthroughs',
            'See one app go from design system to enforced UI, then work through a checkout change, review a defect, and see how cross-tool references fail and recover.',
            '/walkthroughs/',
            readEntries(`${content}walkthroughs`),
          ),
        },
        { route: '/news/', markdown: await newsMarkdown(content) },
        { route: '/releases/', markdown: await releasesMarkdown(content) },
      ],
    }),
  ],
});
