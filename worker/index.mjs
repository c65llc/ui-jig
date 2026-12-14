// SPDX-License-Identifier: AGPL-3.0-only
// Copyright 2026 C65 LLC
//
// The Worker in front of uijig.com's static assets: a request that asks for
// text/markdown gets the page's markdown copy (agentMarkdown in
// astro.config.mjs writes one beside every page) at the page's own URL;
// everything else is the asset as it is. This replaces Cloudflare's
// zone-level "Markdown for Agents". Workers Builds bundles it with the
// installed @sagegrouse/astro (wrangler.jsonc names it as main).

import { serveAgentMarkdown } from '@sagegrouse/astro/worker';

export default {
  fetch: (request, env) => serveAgentMarkdown(request, env.ASSETS),
};
