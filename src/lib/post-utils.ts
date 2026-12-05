import type { PostType } from './post-schema';

export const WORDS_PER_MINUTE = 230;
export const NOTE_CLAMP_CHARS = 280;
export const TYPE_SEGMENTS = { essay: 'essays', note: 'notes', code: 'code' } as const;
export type TypeSegment = (typeof TYPE_SEGMENTS)[PostType];
export type FilterKey = 'all' | PostType;
export type FeedBase = '/' | '/essays/' | '/notes/' | '/code/';
export const TYPE_LIST: readonly PostType[] = ['essay', 'note', 'code'];
export const TYPE_LABELS: Record<PostType, string> = { essay: 'Essay', note: 'Note', code: 'Code' };

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'] as const;

/** Reduce Markdown/MDX source to plain text (fenced code, imports, JSX tags and markers removed). */
export function stripMarkdown(md: string): string {
  return md
    .replace(/^(```|~~~)[^\n]*\n[\s\S]*?^\1[^\n]*$/gm, '')
    .replace(/^(import|export)\s.*$/gm, '')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/<\/?[A-Za-z][^>]*>/g, '')
    .replace(/`([^`]*)`/g, '$1')
    .replace(/^#{1,6}\s+/gm, '')
    .replace(/^>\s?/gm, '')
    .replace(/^\s*(?:[-*+]|\d+\.)\s+/gm, '')
    .replace(/(\*\*|__)(.+?)\1/g, '$2')
    .replace(/\*(.+?)\*/g, '$1')
    .replace(/(^|[^\w])_(.+?)_(?=[^\w]|$)/g, '$1$2')
    .replace(/~~(.+?)~~/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Whole minutes to read, at least 1. Fenced code is excluded from the word count. */
export function readingTime(body: string): number {
  const words = stripMarkdown(body).split(' ').filter(Boolean).length;
  return Math.max(1, Math.ceil(words / WORDS_PER_MINUTE));
}

/** `5 Dec 2026`, using UTC getters and fixed month names. */
export function formatDate(date: Date): string {
  return `${date.getUTCDate()} ${MONTHS[date.getUTCMonth()]} ${date.getUTCFullYear()}`;
}

/** `2026-12-05` */
export function isoDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}

/** Truncate at a word boundary and add an ellipsis. */
export function truncateText(text: string, max: number): string {
  if (text.length <= max) return text;
  const cut = text.slice(0, max);
  const sp = cut.lastIndexOf(' ');
  let base = sp > 0 ? cut.slice(0, sp) : cut;
  base = base.replace(/[\s,;:.\-–—]+$/, '');
  return base + '…';
}

export function noteTitle(body: string, date: Date, max = 60): string {
  const text = stripMarkdown(body);
  if (!text) return `Note · ${formatDate(date)}`;
  return truncateText(text, max);
}

export function resolveTitle(data: { title?: string; date: Date }, body: string): string {
  return data.title?.trim() || noteTitle(body, data.date);
}

/** First non-empty line of the first fenced code block, with its language. */
export function firstCodeLine(body: string): { lang: string; line: string } | null {
  const m = body.match(/^(```|~~~)([^\n]*)\n([\s\S]*?)^\1/m);
  if (!m) return null;
  const lang = m[2]?.trim().split(/\s+/)[0] ?? '';
  const first = (m[3] ?? '').split('\n').find((l) => l.trim() !== '');
  if (first === undefined) return null;
  return { lang, line: first.trimEnd() };
}

export function isLongNote(body: string, limit = NOTE_CLAMP_CHARS): boolean {
  return stripMarkdown(body).length > limit;
}

export function isPublished(draft: boolean, isProd: boolean): boolean {
  return !isProd || !draft;
}

/** Newest first; ties broken by id ascending. Returns a new array. */
export function sortNewestFirst<T extends { id: string; data: { date: Date } }>(items: readonly T[]): T[] {
  return [...items].sort(
    (a, b) => b.data.date.getTime() - a.data.date.getTime() || a.id.localeCompare(b.id),
  );
}

export function splitFeatured<T extends { data: { type: PostType } }>(
  sorted: readonly T[],
): { featured: T | undefined; stream: T[] } {
  const featured = sorted.find((p) => p.data.type === 'essay');
  const stream = featured ? sorted.filter((p) => p !== featured) : [...sorted];
  return { featured, stream };
}

/** Next-older post, wrapping to the newest. */
export function pickReadNext<T extends { id: string }>(sorted: readonly T[], id: string): T | undefined {
  const i = sorted.findIndex((p) => p.id === id);
  if (i === -1 || sorted.length < 2) return undefined;
  return sorted[(i + 1) % sorted.length];
}

export function pageCount(total: number, size: number): number {
  return Math.max(1, Math.ceil(total / size));
}

export function pageHref(base: FeedBase, page: number): string {
  return page <= 1 ? base : `${base}page/${page}/`;
}

export function feedBase(filter: FilterKey): FeedBase {
  return filter === 'all' ? '/' : (`/${TYPE_SEGMENTS[filter]}/` as FeedBase);
}

export function segmentToType(segment: string): PostType | undefined {
  return TYPE_LIST.find((t) => TYPE_SEGMENTS[t] === segment);
}
