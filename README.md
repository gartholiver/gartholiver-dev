# gartholiver-dev

This repository will host my website once it's build!

## Development

```sh
npm install
npm run dev       # http://localhost:4321, drafts are visible here
npm run build     # static site into dist/
npm run preview   # serve dist/ locally
npm run check     # astro check (types)
npm test          # Vitest unit tests
npm run verify    # assertions on dist/ (run after a build; sample-specific checks skip once sample-* posts are deleted)
npm run og        # regenerate public/og-default.png
```

Node 22+ is required (see `.nvmrc`). The build downloads the Outfit and JetBrains Mono fonts once, so it needs network access.

## Writing posts

Posts are Markdown or MDX files that live flat in `src/content/posts/` (no subfolders). The filename is the URL slug: `my-post.md` becomes `/posts/my-post/`. Use `.mdx` only when you need `<SideNote>`.

Essay (title required):

```md
---
type: essay
title: A long-form idea
date: 2026-12-05
description: One-sentence dek shown under the title.
tags: [writing]
---
```

Note (title optional, usually left out; the body is shown in full in the feed):

```md
---
type: note
date: 2026-12-05
tags: [meta]
---

A few sentences, published as they are.
```

Code (title required):

```md
---
type: code
title: How to do the thing
date: 2026-12-05
description: What this walk-through covers.
tags: [astro]
---
```

Setting `draft: true` hides a post from the build, the feeds and the sitemap. It still shows in `npm run dev`.

### Code blocks

Add `title="path/to/file.ts"` after the language to label the frame:

````md
```ts title="src/config.ts"
export const SITE_TITLE = 'my site';
```
````

Shell blocks are labelled `terminal`. Start commands with `$ ` and the prompt is dimmed and not copied by the Copy button; lines without a prompt (command output) are not copied either.

### Side notes

In `.mdx` files only, use `<SideNote>` with no import:

```mdx
<SideNote>Plain-language explanation for non-engineers.</SideNote>
<SideNote label="Why this matters">Custom label.</SideNote>
```

## Before launch

- Delete `src/content/posts/sample-*`.
- Replace `[YOUR BIO]` in `src/pages/_about.astro` (parked, not routed; rename to `about.astro` and re-add the nav item in `Header.astro` to restore).
- Confirm `SITE_URL` in `src/config.ts` (currently `https://gartholiver.io`, unconfirmed).
- Set `SUBSCRIBE_ENABLED` and `SUBSCRIBE_FORM_ACTION` in `src/config.ts` when Buttondown is ready, and replace the placeholder copy in `src/components/SubscribeBand.astro`.
