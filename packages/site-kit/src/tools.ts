// SPDX-License-Identifier: AGPL-3.0-only
// Copyright 2026 C65 LLC
//
// The uijig suite, once: every site's footer, related-tools block, social
// card and llms.txt read their names, addresses and lines from here, so the
// four sites cannot drift. The accent primitives are the site-design base's
// (ui-jig site-design/design-system/tokens/primitive.tokens.json).

export type ToolId = 'starboard' | 'airframe' | 'gantry';
export type SiteId = ToolId | 'uijig';

export interface Tool {
  id: ToolId;
  name: string;
  url: string;
  github: string;
  /** The short line beside its name in a sibling list. */
  short: string;
  /** Its card in the related-tools block. */
  card: { strong: string; line: string };
  /** The related-tools block's heading and intro when this tool is current. */
  relations: { heading: string; intro: string };
  /** The arrow after this tool's card (none after the last). */
  handoff?: string;
  /** One sentence: the site description and the social card's tagline. */
  tagline: string;
}

export const UIJIG = {
  id: 'uijig' as const,
  name: 'UI Jig',
  url: 'https://uijig.com/',
  github: 'https://github.com/c65llc/ui-jig',
  tagline: 'Airframe, Starboard and Gantry: design tokens, screens and rulings in your repository, checked in CI.',
  walkthrough: 'https://uijig.com/walkthroughs/end-to-end/',
};

/** In the suite's order: tokens, then screens, then rulings. */
export const TOOLS: readonly Tool[] = [
  {
    id: 'airframe',
    name: 'Airframe',
    url: 'https://airframe.uijig.com/',
    github: 'https://github.com/c65llc/airframe',
    short: 'design systems',
    card: { strong: 'Design tokens & components', line: 'Define the visual language.' },
    relations: {
      heading: 'Your design system connects the toolkit.',
      intro: 'Airframe’s tokens and components style Starboard layouts. Gantry’s rulings explain the decisions behind those components.',
    },
    handoff: 'Tokens &<br>components',
    tagline: 'Design tokens with structure: a Go CLI for defining, checking and building design tokens from a typed source.',
  },
  {
    id: 'starboard',
    name: 'Starboard',
    url: 'https://starboard.uijig.com/',
    github: 'https://github.com/c65llc/starboard',
    short: 'screens and flows',
    card: { strong: 'Screens, layouts & flows', line: 'Compose the shared reference.' },
    relations: {
      heading: 'Your layouts connect the toolkit.',
      intro: 'Bring Airframe’s tokens into your screens. Give Gantry the screens and regions to cite in decisions and checks.',
    },
    handoff: 'Screens &<br>captures',
    tagline: "Keep your product's screens and user flows as plain text in your repository: one reference for every platform, checked in CI.",
  },
  {
    id: 'gantry',
    name: 'Gantry',
    url: 'https://gantry.uijig.com/',
    github: 'https://github.com/c65llc/gantry',
    short: 'rulings, defects and evidence',
    card: { strong: 'Decisions, evidence & checks', line: 'Hold the build to the design.' },
    relations: {
      heading: 'Your decisions connect the toolkit.',
      intro: 'Gantry resolves citations against Airframe’s tokens and components and Starboard’s screens and regions, keeping the evidence connected.',
    },
    tagline: 'Keep design rulings and defects in Git and enforce your cross-platform design process in CI with Gantry.',
  },
];

export function tool(id: ToolId): Tool {
  const found = TOOLS.find((t) => t.id === id);
  if (!found) throw new Error(`unknown uijig tool: ${id}`);
  return found;
}

/**
 * The other two tools, in the order the sibling lists have always used:
 * Starboard, then Airframe, then Gantry, skipping the current one.
 */
export function siblings(current: ToolId): Tool[] {
  return (['starboard', 'airframe', 'gantry'] as const).filter((id) => id !== current).map(tool);
}
