import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { SITE_DESCRIPTION, SITE_TITLE, SITE_URL } from '../config';
import { getPublishedPosts, postTitle, postUrl, postExcerpt } from '../lib/posts';
import { stripMarkdown } from '../lib/post-utils';

const escapeHtml = (s: string): string => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

export async function GET(_context: APIContext): Promise<Response> {
  const posts = await getPublishedPosts();
  return rss({
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    site: SITE_URL,
    xmlns: { atom: 'http://www.w3.org/2005/Atom' },
    customData: `<language>en-gb</language><atom:link href="${new URL('/rss.xml', SITE_URL).href}" rel="self" type="application/rss+xml" />`,
    items: posts.map((post) => ({
      title: postTitle(post),
      link: postUrl(post),
      pubDate: post.data.date,
      description: postExcerpt(post, 200),
      categories: post.data.tags,
      ...(post.data.type === 'note'
        ? { content: post.rendered?.html ?? `<p>${escapeHtml(stripMarkdown(post.body ?? ''))}</p>` }
        : {}),
    })),
  });
}
