import { describe, expect, test } from 'vitest';
import {
  feedBase,
  firstCodeLine,
  formatDate,
  isLongNote,
  isPublished,
  noteTitle,
  pageCount,
  pageHref,
  pickReadNext,
  readingTime,
  resolveTitle,
  segmentToType,
  sortNewestFirst,
  splitFeatured,
  stripMarkdown,
  truncateText,
} from './post-utils';
import type { PostType } from './post-schema';

// Exact bodies of the sample notes in src/content/posts/.
const NOTE_1 =
  'Tiny joy of the week: this whole site builds in under two seconds, and a post page ships almost no JavaScript. Plain files, plain HTML, done.';
const NOTE_2 = `Reading [Robin Sloan on home-cooked software](https://www.robinsloan.com/notes/home-cooked-app/) again and it still holds up: some software only needs to work for four people, and that is a perfectly good reason to build it.

This blog is a bit like that. It is built for one writer and whoever wanders in, so it can skip the parts that big platforms need: no accounts, no comments, no tracking. Just files in a folder that turn into pages.`;

const D = new Date('2026-12-05');

describe('formatDate', () => {
  test('test_utc_midnight', () => expect(formatDate(new Date('2026-12-05'))).toBe('5 Dec 2026'));
  test('test_offset_crosses_day', () =>
    expect(formatDate(new Date('2026-12-05T23:30:00-05:00'))).toBe('6 Dec 2026'));
  test('test_september_is_sep', () =>
    expect(formatDate(new Date('2026-09-01T00:00:00Z'))).toBe('1 Sep 2026'));
});

describe('truncateText', () => {
  test('test_under_max', () => expect(truncateText('Short note.', 60)).toBe('Short note.'));
  test('test_exact_max', () => expect(truncateText('a'.repeat(60), 60)).toBe('a'.repeat(60)));
  test('test_word_boundary', () =>
    expect(
      truncateText('The quick brown fox jumps over the lazy dog and keeps running far away from here.', 60),
    ).toBe('The quick brown fox jumps over the lazy dog and keeps…'));
  test('test_no_spaces', () => expect(truncateText('a'.repeat(80), 60)).toBe('a'.repeat(60) + '…'));
  test('test_trailing_punctuation', () => expect(truncateText('One two, three four', 9)).toBe('One two…'));
});

describe('stripMarkdown', () => {
  test('test_links_and_bold', () =>
    expect(stripMarkdown('Read [this post](https://example.com) about **Astro**.')).toBe(
      'Read this post about Astro.',
    ));
  test('test_heading_and_inline_code', () =>
    expect(stripMarkdown('# Heading\n\nText with `code`.')).toBe('Heading Text with code.'));
  test('test_fenced_code_removed', () =>
    expect(stripMarkdown('Before\n\n```sh\n$ ls\n```\n\nAfter')).toBe('Before After'));
  test('test_mdx_import_and_jsx', () =>
    expect(stripMarkdown("import X from './x';\n\n<SideNote>Plain words</SideNote>")).toBe('Plain words'));
  test('test_image', () => expect(stripMarkdown('![alt text](/img.png) Caption')).toBe('Caption'));
  test('test_snake_case_preserved', () =>
    expect(stripMarkdown('snake_case_name stays')).toBe('snake_case_name stays'));
  test('test_quote_and_lists', () =>
    expect(stripMarkdown('> quoted\n- item one\n1. item two')).toBe('quoted item one item two'));
});

describe('readingTime', () => {
  test('test_empty_is_one', () => expect(readingTime('')).toBe(1));
  test('test_230_words', () => expect(readingTime('word '.repeat(230))).toBe(1));
  test('test_231_words', () => expect(readingTime('word '.repeat(231))).toBe(2));
  test('test_2070_words', () => expect(readingTime('word '.repeat(2070))).toBe(9));
  test('test_code_excluded', () =>
    expect(readingTime('word '.repeat(100) + '\n\n```ts\n' + 'x '.repeat(500) + '\n```\n')).toBe(1));
});

describe('noteTitle', () => {
  test('test_sample_note_1', () =>
    expect(noteTitle(NOTE_1, D)).toBe('Tiny joy of the week: this whole site builds in under two…'));
  test('test_sample_note_2', () =>
    expect(noteTitle(NOTE_2, D)).toBe('Reading Robin Sloan on home-cooked software again and it…'));
  test('test_empty', () => expect(noteTitle('', D)).toBe('Note · 5 Dec 2026'));
  test('test_code_only', () => expect(noteTitle('```sh\n$ ls\n```', D)).toBe('Note · 5 Dec 2026'));
  test('test_short', () => expect(noteTitle('Short and sweet.', D)).toBe('Short and sweet.'));
});

describe('resolveTitle', () => {
  test('test_explicit_title_wins', () => expect(resolveTitle({ title: 'Hello', date: D }, 'body')).toBe('Hello'));
  test('test_blank_title_falls_back', () =>
    expect(resolveTitle({ title: '  ', date: new Date('2026-12-05') }, '')).toBe('Note · 5 Dec 2026'));
});

describe('firstCodeLine', () => {
  test('test_shell_first_line', () =>
    expect(firstCodeLine('Intro\n\n```sh\n$ npm create astro@latest\n```')).toEqual({
      lang: 'sh',
      line: '$ npm create astro@latest',
    }));
  test('test_meta_after_lang', () =>
    expect(firstCodeLine('```ts title="src/config.ts"\nexport const X = 1;\n```')).toEqual({
      lang: 'ts',
      line: 'export const X = 1;',
    }));
  test('test_no_code', () => expect(firstCodeLine('Just prose.')).toBeNull());
  test('test_leading_blank_line', () =>
    expect(firstCodeLine('```js\n\nconst a = 1;\n```')).toEqual({ lang: 'js', line: 'const a = 1;' }));
  test('test_no_language', () => expect(firstCodeLine('```\nplain\n```')).toEqual({ lang: '', line: 'plain' }));
  test('test_empty_block', () => expect(firstCodeLine('```sh\n```')).toBeNull());
});

describe('isLongNote', () => {
  test('test_281_chars', () => expect(isLongNote('a'.repeat(281))).toBe(true));
  test('test_280_chars', () => expect(isLongNote('a'.repeat(280))).toBe(false));
  test('test_long_url_not_counted', () =>
    expect(isLongNote('[a](https://' + 'x'.repeat(300) + ')')).toBe(false));
});

describe('sortNewestFirst', () => {
  const mk = (id: string, d: string) => ({ id, data: { date: new Date(d) } });
  test('test_sort_by_date', () => {
    const input = [mk('a', '2026-01-01'), mk('b', '2026-03-01'), mk('c', '2026-02-01')];
    expect(sortNewestFirst(input).map((p) => p.id)).toEqual(['b', 'c', 'a']);
  });
  test('test_tie_on_date', () => {
    const input = [mk('b', '2026-01-01'), mk('a', '2026-01-01')];
    expect(sortNewestFirst(input).map((p) => p.id)).toEqual(['a', 'b']);
  });
  test('test_no_mutation', () => {
    const input = [mk('a', '2026-01-01'), mk('b', '2026-03-01'), mk('c', '2026-02-01')];
    sortNewestFirst(input);
    expect(input.map((p) => p.id)).toEqual(['a', 'b', 'c']);
  });
});

describe('isPublished', () => {
  test('test_draft_in_prod', () => expect(isPublished(true, true)).toBe(false));
  test('test_draft_in_dev', () => expect(isPublished(true, false)).toBe(true));
  test('test_published_in_prod', () => expect(isPublished(false, true)).toBe(true));
});

describe('splitFeatured', () => {
  const mk = (id: string, type: PostType) => ({ id, data: { type } });
  test('test_featured_is_first_essay', () => {
    const n1 = mk('n1', 'note');
    const e1 = mk('e1', 'essay');
    const e2 = mk('e2', 'essay');
    const r = splitFeatured([n1, e1, e2]);
    expect(r.featured).toBe(e1);
    expect(r.stream).toEqual([n1, e2]);
  });
  test('test_no_essays', () => {
    const n1 = mk('n1', 'note');
    const c1 = mk('c1', 'code');
    const r = splitFeatured([n1, c1]);
    expect(r.featured).toBeUndefined();
    expect(r.stream).toEqual([n1, c1]);
  });
  test('test_empty_list', () => {
    const r = splitFeatured([]);
    expect(r.featured).toBeUndefined();
    expect(r.stream).toEqual([]);
  });
});

describe('pickReadNext', () => {
  const list = [{ id: 'a' }, { id: 'b' }, { id: 'c' }];
  test('test_middle_and_wrap', () => {
    expect(pickReadNext(list, 'a')?.id).toBe('b');
    expect(pickReadNext(list, 'c')?.id).toBe('a');
  });
  test('test_single_post', () => expect(pickReadNext([{ id: 'a' }], 'a')).toBeUndefined());
  test('test_unknown_id', () => expect(pickReadNext([{ id: 'a' }, { id: 'b' }], 'zzz')).toBeUndefined());
});

describe('pagination and segments', () => {
  test('test_page_count_bounds', () => {
    expect(pageCount(0, 12)).toBe(1);
    expect(pageCount(12, 12)).toBe(1);
    expect(pageCount(13, 12)).toBe(2);
  });
  test('test_page_href', () => {
    expect(pageHref('/', 1)).toBe('/');
    expect(pageHref('/', 2)).toBe('/page/2/');
    expect(pageHref('/essays/', 3)).toBe('/essays/page/3/');
  });
  test('test_segment_mapping', () => {
    expect(segmentToType('essays')).toBe('essay');
    expect(segmentToType('code')).toBe('code');
    expect(segmentToType('posts')).toBeUndefined();
    expect(feedBase('note')).toBe('/notes/');
    expect(feedBase('all')).toBe('/');
  });
});
