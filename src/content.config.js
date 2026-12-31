import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const blog = defineCollection({
    loader: glob({ pattern: '*/index.md', base: './src/content/blog' }),
    schema: ({ image }) => z.object({
        title: z.string(),
        date: z.coerce.date(),
        description: z.string(),
        image: image(),
    }),
});

export const collections = { blog };
