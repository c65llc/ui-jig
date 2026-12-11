import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';
import type { z as sagegrouse } from '@sagegrouse/core';
import { home, news, tools, walkthroughs } from '../sagegrouse.config';

function collection<Schema extends sagegrouse.ZodTypeAny>(
  { location, schema }: { location: string; schema: Schema },
) {
  return defineCollection({
    loader: glob({
      base: location,
      pattern: '*/index.md',
      generateId: ({ entry }) => entry.split('/')[0]!,
    }),
    // Sagegrouse uses Zod 3 and Astro uses Zod 4. Validate both with the Sagegrouse schema.
    schema: z.unknown().transform((value, context): sagegrouse.output<Schema> => {
      const result = schema.safeParse(value);
      if (result.success) return result.data;
      for (const { path, message } of result.error.issues) {
        context.addIssue({ code: 'custom', path, message });
      }
      return z.NEVER;
    }),
  });
}

export const collections = {
  home: collection(home),
  tools: collection(tools),
  walkthroughs: collection(walkthroughs),
  news: collection(news),
};
