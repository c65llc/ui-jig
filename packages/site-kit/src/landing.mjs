// SPDX-License-Identifier: AGPL-3.0-only
// Copyright 2026 C65 LLC
//
// landing.mjs — a tool site's landing page (/) as markdown for agents
// (astro.config.mjs, agentMarkdown's generate), from the same content the
// page renders (content/site/landing/index.md), so the two cannot drift: the
// claim, each section with its items, then where to go next.
//
// The three tool sites' landing frontmatter differs (hero heading or
// firstLine/secondLine, summary or lede), so this walks it instead of
// expecting one schema: a section is any top-level entry with a name, an
// item is any entry of a section with a name. A name is title or heading,
// joined with continuation and emphasis (a hero may use firstLine and
// secondLine instead); text is summary, lede, body or
// beforeCommand. Alt text and command fragments are left out.
//
// Plain JavaScript so node can import it from node_modules (tools.ts can't
// be type-stripped there); the sibling names below mirror tools.ts.

import { readFileSync } from 'node:fs';
import { parse } from 'yaml';

const SIBLINGS = {
  airframe: ['Airframe', 'https://airframe.uijig.com/'],
  starboard: ['Starboard', 'https://starboard.uijig.com/'],
  gantry: ['Gantry', 'https://gantry.uijig.com/'],
};

/** The landing content's frontmatter. */
export function readLanding(file) {
  const source = readFileSync(file, 'utf8');
  const match = source.match(/^---\n([\s\S]*?)\n---/);
  if (!match) throw new Error(`${file}: no frontmatter`);
  return parse(match[1]);
}

const join = (...parts) => parts.filter(Boolean).join(' ');
const isEntry = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const name = (e) => join(e.title ?? e.heading, e.continuation, e.emphasis);
const text = (e) => e.summary ?? e.lede ?? e.body ?? e.beforeCommand ?? '';

/**
 * Markdown for the landing page from its content.
 *
 * @param landing the frontmatter, from readLanding().
 * @param {{ tool: 'airframe' | 'starboard' | 'gantry', next: string[] }} site
 *   the tool, and its own "Next" list items without the leading "- "
 *   (e.g. "Getting started: /getting-started/install/"); the UI Jig line
 *   naming the other two tools is added after them.
 */
export function landingMarkdown(landing, { tool, next }) {
  if (!SIBLINGS[tool]) throw new Error(`landingMarkdown: unknown tool ${tool}`);
  const { title, description, hero, ...sections } = landing;
  const out = ['---', `title: ${JSON.stringify(title)}`, `description: ${JSON.stringify(description)}`, '---', ''];
  const heroText = [text(hero), hero.lede && hero.body ? hero.body : ''].filter(Boolean).join('\n\n');
  const heroName = hero.title ?? hero.heading ? name(hero) : join(hero.firstLine, hero.secondLine, hero.emphasis);
  out.push(`# ${heroName}`, '', heroText || description, '');
  for (const section of Object.values(sections)) {
    if (!isEntry(section) || !name(section)) continue;
    out.push(`## ${name(section)}`, '');
    if (text(section)) out.push(text(section), '');
    for (const item of Object.values(section)) {
      if (!isEntry(item) || !name(item)) continue;
      out.push(`### ${name(item)}`, '', text(item), '');
    }
  }
  const others = Object.entries(SIBLINGS)
    .filter(([id]) => id !== tool)
    .map(([, [label, url]]) => `${label} (${url})`);
  out.push('## Next', '', ...next.map((line) => `- ${line}`));
  out.push(`- Part of UI Jig, with ${others.join(' and ')}: https://uijig.com/`, '');
  return out.join('\n');
}
