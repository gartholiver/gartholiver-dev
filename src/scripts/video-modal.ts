/**
 * Opens YouTube links inside .prose in a modal <dialog> that autoplays.
 * Without JS the link is a normal link, so it degrades gracefully.
 */
const YT_HOSTS = new Set(['www.youtube.com', 'youtube.com', 'm.youtube.com', 'youtu.be']);

export function getYouTubeId(href: string): string | null {
  let url: URL;
  try {
    url = new URL(href);
  } catch {
    return null;
  }
  if (!YT_HOSTS.has(url.hostname)) return null;
  const id = url.hostname === 'youtu.be' ? url.pathname.slice(1) : url.searchParams.get('v');
  return id && /^[\w-]{6,20}$/.test(id) ? id : null;
}

let dialog: HTMLDialogElement | null = null;
let opener: HTMLElement | null = null;

function close(): void {
  dialog?.close();
}

function build(): HTMLDialogElement {
  const el = document.createElement('dialog');
  el.className = 'video-modal';
  el.setAttribute('aria-label', 'Video player');

  const closeBtn = document.createElement('button');
  closeBtn.type = 'button';
  closeBtn.className = 'video-modal__close';
  closeBtn.setAttribute('aria-label', 'Close video');
  closeBtn.textContent = '×';
  closeBtn.addEventListener('click', close);

  const frame = document.createElement('div');
  frame.className = 'video-modal__frame';

  el.append(closeBtn, frame);

  // Click on the backdrop (the dialog element itself) closes it.
  el.addEventListener('click', (e) => {
    if (e.target === el) close();
  });
  // Removing the iframe on close stops playback.
  el.addEventListener('close', () => {
    frame.replaceChildren();
    opener?.focus();
    opener = null;
  });

  document.body.append(el);
  return el;
}

function open(id: string, trigger: HTMLElement): void {
  dialog ??= build();
  const iframe = document.createElement('iframe');
  iframe.src = `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`;
  iframe.title = trigger.textContent?.trim() || 'Video';
  iframe.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
  iframe.allowFullscreen = true;
  iframe.referrerPolicy = 'strict-origin-when-cross-origin';
  dialog.querySelector('.video-modal__frame')!.replaceChildren(iframe);
  opener = trigger;
  dialog.showModal();
}

document.addEventListener('click', (e) => {
  if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  const link = (e.target as Element).closest<HTMLAnchorElement>('.prose a[href]');
  if (!link) return;
  const id = getYouTubeId(link.href);
  if (!id) return;
  e.preventDefault();
  open(id, link);
});

// The router swaps the body; drop the old dialog so a fresh one is built.
document.addEventListener('astro:before-swap', () => {
  dialog?.close();
  dialog?.remove();
  dialog = null;
});
