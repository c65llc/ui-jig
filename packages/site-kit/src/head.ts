// SPDX-License-Identifier: AGPL-3.0-only
// Copyright 2026 C65 LLC
//
// The social card for every docs page, as the docs theme's `head` config
// entries (the docs theme writes og:title, og:description and og:url
// itself): `head: [...socialCardHead('https://airframe.uijig.com', 'Airframe')]`.

export function socialCardHead(site: string, name: string, image = '/social-card.png') {
  const src = new URL(image, site).href;
  return [
    { tag: 'meta', attrs: { property: 'og:image', content: src } },
    { tag: 'meta', attrs: { property: 'og:image:width', content: '1200' } },
    { tag: 'meta', attrs: { property: 'og:image:height', content: '630' } },
    { tag: 'meta', attrs: { property: 'og:image:alt', content: `${name}: its mark, name and tagline` } },
    { tag: 'meta', attrs: { name: 'twitter:card', content: 'summary_large_image' } },
    { tag: 'meta', attrs: { name: 'twitter:image', content: src } },
  ];
}

// The /llms.txt link, as docs theme `head` entries: `head: [...agentHead()]`.
export { agentHead } from './discovery.ts';
