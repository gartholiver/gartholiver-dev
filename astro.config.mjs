// @ts-check
import { defineConfig, fontProviders } from 'astro/config';
import expressiveCode from 'astro-expressive-code';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import { SITE_URL } from './src/config.ts';
import { pluginShellPrompt } from './src/lib/expressive-code/shell-prompt-plugin.mjs';

/* Hex values below mirror tokens.css (CSS variables can't be read here). */
/** @type {import('astro-expressive-code').AstroExpressiveCodeOptions} */
const EC_OPTIONS = {
  themes: ['github-dark'],
  useDarkModeMediaQuery: false,
  themeCssSelector: false,
  minSyntaxHighlightingColorContrast: 5.5,
  customizeTheme: (theme) => {
    theme.bg = '#1a1a2e';
    theme.fg = '#e4e4e7';
    theme.settings.push({
      scope: ['comment', 'punctuation.definition.comment'],
      settings: { foreground: '#a1a1aa' },
    });
    return theme;
  },
  plugins: [pluginShellPrompt()],
  frames: { showCopyToClipboardButton: false, extractFileNameFromCode: false },
  defaultProps: {
    wrap: false,
    overridesByLang: {
      'sh,bash,shell,zsh,console,shellsession': { title: 'terminal' },
      'ts,typescript': { title: 'typescript' },
      'js,javascript,mjs': { title: 'javascript' },
      json: { title: 'json' },
      css: { title: 'css' },
      html: { title: 'html' },
      astro: { title: 'astro' },
      'md,markdown,mdx': { title: 'markdown' },
      toml: { title: 'toml' },
      'yaml,yml': { title: 'yaml' },
      diff: { title: 'diff' },
    },
  },
  styleOverrides: {
    borderColor: '#1a1a2e',
    borderWidth: '1.5px',
    borderRadius: '12px',
    codeBackground: '#1a1a2e',
    codeForeground: '#e4e4e7',
    codeFontFamily: 'var(--font-mono)',
    codeFontSize: '14px',
    codeLineHeight: '1.7',
    codePaddingBlock: '18px',
    codePaddingInline: '20px',
    uiFontFamily: 'var(--font-mono)',
    uiFontSize: '13px',
    uiPaddingBlock: '8px',
    uiPaddingInline: '16px',
    focusBorder: '#7c3aed',
    frames: {
      frameBoxShadowCssValue: 'none',
      editorBackground: '#1a1a2e',
      terminalBackground: '#1a1a2e',
      editorTabBarBackground: '#f4f4f5',
      editorTabBarBorderBottomColor: '#1a1a2e',
      editorTabBarBorderColor: 'transparent',
      editorActiveTabBackground: '#f4f4f5',
      editorActiveTabForeground: '#1a1a2e',
      editorActiveTabBorderColor: 'transparent',
      editorActiveTabIndicatorTopColor: 'transparent',
      editorActiveTabIndicatorBottomColor: 'transparent',
      editorTabBorderRadius: '0',
      editorTabsMarginInlineStart: '0',
      editorTabsMarginBlockStart: '0',
      terminalTitlebarBackground: '#f4f4f5',
      terminalTitlebarForeground: '#1a1a2e',
      terminalTitlebarBorderBottomColor: '#1a1a2e',
      terminalTitlebarDotsOpacity: '0',
    },
  },
};

export default defineConfig({
  site: SITE_URL,
  // Astro 7 defaults to 'jsx' whitespace rules; keep HTML whitespace semantics.
  compressHTML: true,
  // Expressive Code MUST come before mdx.
  integrations: [expressiveCode(EC_OPTIONS), mdx(), sitemap({ filter: (page) => !page.includes('/404') })],
  fonts: [
    {
      provider: fontProviders.fontsource(),
      name: 'Outfit',
      cssVariable: '--font-outfit',
      weights: [400, 500, 600, 700],
      styles: ['normal'],
      subsets: ['latin'],
      fallbacks: ['system-ui', 'sans-serif'],
    },
    {
      provider: fontProviders.fontsource(),
      name: 'JetBrains Mono',
      cssVariable: '--font-jetbrains-mono',
      weights: [400, 500],
      styles: ['normal'],
      subsets: ['latin'],
      fallbacks: ['ui-monospace', 'monospace'],
    },
  ],
});
