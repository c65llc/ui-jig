// SPDX-License-Identifier: AGPL-3.0-only
// Copyright 2026 C65 LLC
//
// A Shiki transformer for the walkthroughs' code blocks: a fence's
// title="…" (```yaml title="docs/flows/screens.yaml") becomes the block's
// caption, and a block without one is captioned with its language, so a
// reader always knows which file or shell a snippet belongs in. site.css
// draws the caption from data-caption, so the page needs no script.

const LANGUAGES = { sh: 'Shell', bash: 'Shell', shell: 'Shell', console: 'Terminal', yaml: 'YAML', yml: 'YAML', json: 'JSON', css: 'CSS', html: 'HTML', js: 'JavaScript', ts: 'TypeScript', swift: 'Swift', kotlin: 'Kotlin', xml: 'XML', md: 'Markdown', markdown: 'Markdown', go: 'Go', diff: 'Diff', toml: 'TOML', mermaid: 'Mermaid', 'starboard-flow': 'Flow' };

/** The title="…" or title='…' in a fence's meta string, if any. */
export function fenceTitle(meta = '') {
  const match = /(?:^|\s)title=(?:"([^"]*)"|'([^']*)')/.exec(meta);
  return match ? (match[1] ?? match[2]).trim() || undefined : undefined;
}

/** The caption a block gets: its title, else its language's name, else none. */
export function caption(meta, language) {
  const title = fenceTitle(meta);
  if (title) return { text: title, kind: 'title' };
  const name = LANGUAGES[String(language ?? '').toLowerCase()];
  return name ? { text: name, kind: 'language' } : undefined;
}

export const captionTransformer = {
  name: 'uijig-code-captions',
  pre(node) {
    const found = caption(this.options.meta?.__raw, this.options.lang);
    if (!found) return;
    node.properties['data-caption'] = found.text;
    node.properties['data-caption-kind'] = found.kind;
  },
};
