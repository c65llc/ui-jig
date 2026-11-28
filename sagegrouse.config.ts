import { defineConfig, z } from '@sagegrouse/core';

const text = z.string().min(1);

export const home = {
  location: 'content/home',
  schema: z.object({ title: text, description: text, lead: text }),
};

export const walkthroughs = {
  location: 'content/walkthroughs',
  schema: z.object({ title: text, description: text, order: z.number().int().positive() }),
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
    tools: { ...tools, stages: [] },
  },
  adapters: [],
});
