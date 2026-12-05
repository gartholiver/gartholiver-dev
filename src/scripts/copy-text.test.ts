import { describe, expect, test } from 'vitest';
import { extractCopyText } from './copy-text';

describe('extractCopyText', () => {
  test('test_prompts_strip_and_drop_output', () =>
    expect(extractCopyText(['$ npm i', 'added 1 package', '$ npm run build'], true)).toBe('npm i\nnpm run build'));
  test('test_terminal_without_prompts', () => expect(extractCopyText(['echo hi'], true)).toBe('echo hi'));
  test('test_non_terminal_untouched', () =>
    expect(extractCopyText(['const a = 1;', '$notprompt'], false)).toBe('const a = 1;\n$notprompt'));
  test('test_dollar_var_not_prompt', () =>
    expect(extractCopyText(['echo $HOME', '$HOME/bin/tool'], true)).toBe('echo $HOME\n$HOME/bin/tool'));
  test('test_bare_dollar_line', () => expect(extractCopyText(['$ ls', '$'], true)).toBe('ls\n'));
});
