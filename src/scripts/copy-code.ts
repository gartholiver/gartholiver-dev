import { extractCopyText } from './copy-text';

const FRAME_SELECTOR = '.expressive-code figure.frame, figure.code-frame';
const LINE_SELECTOR = '.ec-line .code, pre > code > .line';
const RESET_MS = 2000;

function enhance(frame: HTMLElement): void {
  if (frame.dataset.copyReady === 'true') return;
  frame.dataset.copyReady = 'true';

  let header = frame.querySelector<HTMLElement>(':scope > figcaption');
  if (!header) {
    header = document.createElement('figcaption');
    header.className = 'code-header-injected';
    header.textContent = frame.querySelector<HTMLElement>('pre')?.dataset.language ?? 'code';
    frame.prepend(header);
  }

  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'copy-btn lift';
  button.setAttribute('aria-label', 'Copy code');
  button.textContent = 'Copy';

  const live = document.createElement('span');
  live.className = 'sr-only';
  live.setAttribute('aria-live', 'polite');

  header.append(button, live);

  let timer: number | undefined;
  button.addEventListener('click', async () => {
    let message: string;
    try {
      const lines = Array.from(frame.querySelectorAll(LINE_SELECTOR), (el) => el.textContent ?? '');
      const isTerminal = frame.classList.contains('is-terminal');
      await navigator.clipboard.writeText(extractCopyText(lines, isTerminal));
      message = 'Copied';
    } catch {
      message = 'Copy failed';
    }
    button.textContent = message;
    live.textContent = message;
    clearTimeout(timer);
    timer = window.setTimeout(() => {
      button.textContent = 'Copy';
      live.textContent = '';
    }, RESET_MS);
  });
}

function init(): void {
  document.querySelectorAll<HTMLElement>(FRAME_SELECTOR).forEach(enhance);
}

init();
document.addEventListener('astro:page-load', init);
