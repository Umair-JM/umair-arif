import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const caseStudies = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/case-studies' }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      /** One-line standfirst used on cards and at the head of the study. */
      standfirst: z.string(),
      date: z.coerce.date(),
      cover: image(),
      coverAlt: z.string(),
      featured: z.boolean().default(false),
      order: z.number().default(99),
      /** The six-part editorial structure every study follows. */
      challenge: z.string(),
      observation: z.string(),
      analysis: z.string(),
      decision: z.string(),
      outcome: z.string(),
      lesson: z.string(),
    }),
});

const journal = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/journal' }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      standfirst: z.string(),
      date: z.coerce.date(),
      category: z.enum(['Craftsmanship', 'Fit & Proportion', 'Wardrobe Strategy', 'Fabric', 'Philosophy']),
      cover: image(),
      coverAlt: z.string(),
      featured: z.boolean().default(false),
    }),
});

export const collections = { caseStudies, journal };
