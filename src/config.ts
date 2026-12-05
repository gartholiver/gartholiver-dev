export const SITE_TITLE = 'garth oliver';
export const SITE_AUTHOR = 'Garth Oliver';
export const SITE_DESCRIPTION =
  'Garth Oliver writes about building software, shipping with AI, and whatever he’s curious about this week.';
// TODO(domain): gartholiver.io is unconfirmed. Confirm with Garth before launch.
export const SITE_URL = 'https://gartholiver.io';
export const POSTS_PER_PAGE = 12;
export const SUBSCRIBE_ENABLED = false;
// TODO(buttondown): set to the Buttondown embed-subscribe form URL once the newsletter exists.
export const SUBSCRIBE_FORM_ACTION = '';
export const LIST_HEADINGS = {
  all: { title: 'Everything', sub: '' },
  essay: { title: 'Essays', sub: 'Long-form writing, start to finish.' },
  note: { title: 'Notes', sub: 'Short thoughts, shown in full.' },
  code: { title: 'Code', sub: 'Technical write-ups with code you can copy.' },
} as const;
