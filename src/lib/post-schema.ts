import { z } from 'astro/zod';

export const POST_TYPES = ['essay', 'note', 'code'] as const;
export type PostType = (typeof POST_TYPES)[number];

export const postSchema = z
  .object({
    type: z.enum(POST_TYPES),
    title: z.string().optional(),
    date: z.coerce.date(),
    description: z.string().optional(),
    tags: z.array(z.string()).default([]),
    draft: z.boolean().default(false),
  })
  .refine((d) => d.type === 'note' || Boolean(d.title?.trim()), {
    message: 'Essays and code posts need a title',
    path: ['title'],
  });

export type PostData = z.infer<typeof postSchema>;
