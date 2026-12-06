import CodeXml from '@lucide/astro/icons/code-xml';
import LayoutGrid from '@lucide/astro/icons/layout-grid';
import PenLine from '@lucide/astro/icons/pen-line';
import StickyNote from '@lucide/astro/icons/sticky-note';
import type { FilterKey } from './post-utils';

/** One Lucide icon per post category, shared by the type pills and the filter nav. */
export const TYPE_ICONS = {
  all: LayoutGrid,
  essay: PenLine,
  note: StickyNote,
  code: CodeXml,
} satisfies Record<FilterKey, unknown>;
