import { getCollection, type CollectionEntry } from 'astro:content';
import type { PostType } from './post-schema';
import {
  isPublished,
  sortNewestFirst,
  resolveTitle,
  readingTime,
  truncateText,
  stripMarkdown,
} from './post-utils';

export type Post = CollectionEntry<'posts'>;

/** All posts visible in this mode (drafts included in dev only), optionally one type, newest first. */
export async function getPublishedPosts(type?: PostType): Promise<Post[]> {
  const all = await getCollection('posts', ({ data }) => isPublished(data.draft, import.meta.env.PROD));
  return sortNewestFirst(type ? all.filter((p) => p.data.type === type) : all);
}

export function postUrl(post: Post): string {
  return `/posts/${post.id}/`;
}

export function postTitle(post: Post): string {
  return resolveTitle(post.data, post.body ?? '');
}

export function postReadingTime(post: Post): number | null {
  return post.data.type === 'note' ? null : readingTime(post.body ?? '');
}

export function postExcerpt(post: Post, max = 160): string {
  return post.data.description ?? truncateText(stripMarkdown(post.body ?? ''), max);
}
