import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';
import { noteIdFromPath, asArray } from './lib/wikilinks.mjs';

const list = z
  .union([z.array(z.string()), z.string()])
  .nullish()
  .transform((v) => asArray(v));

const notes = defineCollection({
  loader: glob({
    pattern: '**/*.md',
    base: './vault/notes',
    generateId: ({ entry, data }) => noteIdFromPath(entry, data),
  }),
  schema: z.object({
    title: z.string().optional(),
    description: z.string().nullish().transform((v) => v ?? ''),
    type: z.enum(['note', 'lab']).default('note'),
    tags: list,
    aliases: list,
    created: z.coerce.date().optional(),
    updated: z.coerce.date().optional(),
    publish: z.boolean().default(false),
    slug: z.string().optional(),
  }),
});

export const collections = { notes };
