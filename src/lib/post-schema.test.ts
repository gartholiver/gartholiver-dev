import { describe, expect, test } from 'vitest';
import { postSchema } from './post-schema';

const MSG = 'Essays and code posts need a title';

describe('postSchema', () => {
  test('test_essay_without_title_fails', () => {
    const r = postSchema.safeParse({ type: 'essay', date: '2026-12-05' });
    expect(r.success).toBe(false);
    if (!r.success) {
      expect(r.error.issues[0]?.message).toBe(MSG);
      expect(r.error.issues[0]?.path).toEqual(['title']);
    }
  });

  test('test_code_blank_title_fails', () => {
    const r = postSchema.safeParse({ type: 'code', title: '  ', date: '2026-12-05' });
    expect(r.success).toBe(false);
    if (!r.success) expect(r.error.issues[0]?.message).toBe(MSG);
  });

  test('test_note_defaults', () => {
    const r = postSchema.safeParse({ type: 'note', date: '2026-12-05' });
    expect(r.success).toBe(true);
    if (r.success) {
      expect(r.data.tags).toEqual([]);
      expect(r.data.draft).toBe(false);
      expect(r.data.title).toBeUndefined();
    }
  });

  test('test_date_coerced_utc', () => {
    const r = postSchema.safeParse({ type: 'note', date: '2026-12-05' });
    expect(r.success).toBe(true);
    if (r.success) {
      expect(r.data.date).toBeInstanceOf(Date);
      expect(r.data.date.getTime()).toBe(Date.UTC(2026, 11, 5));
    }
  });

  test('test_unknown_type_fails', () => {
    expect(postSchema.safeParse({ type: 'video', title: 'x', date: '2026-12-05' }).success).toBe(false);
  });

  test('test_tags_must_be_array', () => {
    expect(postSchema.safeParse({ type: 'note', date: '2026-12-05', tags: 'astro' }).success).toBe(false);
  });
});
