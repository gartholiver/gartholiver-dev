import { definePlugin, InlineStyleAnnotation } from 'astro-expressive-code';

const SHELL_LANGS = new Set(['sh', 'bash', 'shell', 'zsh', 'console', 'shellsession']);

/** Colors a leading "$" in shell blocks with --code-dim (#a1a1aa). */
export function pluginShellPrompt() {
  return definePlugin({
    name: 'shell-prompt',
    hooks: {
      annotateCode: ({ codeBlock }) => {
        if (!SHELL_LANGS.has(codeBlock.language)) return;
        for (const line of codeBlock.getLines()) {
          if (line.text.startsWith('$ ')) {
            line.addAnnotation(
              new InlineStyleAnnotation({
                inlineRange: { columnStart: 0, columnEnd: 1 },
                color: '#a1a1aa', // mirrors tokens.css --code-dim
              }),
            );
          }
        }
      },
    },
  });
}
