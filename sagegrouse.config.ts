import { defineConfig, z } from '@sagegrouse/core';

const text = z.string().min(1);

// The picture a piece's header graphic and link card are drawn from
// (scripts/content-art.mjs, the site kit's content art): a screenshot under
// public/, an optional second one drawn as a phone, the tools whose marks it
// shows (the first sets the accent) and a sentence describing it.
const cover = z.object({
  image: z.string().startsWith('/'),
  second: z.string().startsWith('/').optional(),
  tools: z.array(z.enum(['airframe', 'starboard', 'gantry', 'uijig'])).min(1),
  alt: text,
  kind: text.optional(),
});

export const home = {
  location: 'content/home',
  schema: z.object({ title: text, description: text, lead: text }),
};

export const walkthroughs = {
  location: 'content/walkthroughs',
  schema: z.object({ title: text, description: text, order: z.number().int().positive(), cover }),
};

export const news = {
  location: 'content/news',
  schema: z.object({ title: text, description: text, date: z.coerce.date(), cover }),
};

export const tools = {
  location: 'content/tools',
  schema: z.object({
    title: text,
    description: text,
    category: text,
    order: z.number().int().positive(),
    website: z.string().url(),
    repository: z.string().url(),
  }),
};

export default defineConfig({
  contentRoot: 'content',
  contentTypes: {
    home: { ...home, stages: [] },
    walkthroughs: { ...walkthroughs, stages: [] },
    news: { ...news, stages: [] },
    tools: { ...tools, stages: [] },
  },
  adapters: [],
});
