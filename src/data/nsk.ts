/**
 * Network Session Kit waitlist config.
 *
 * NSK_FORM_ACTION: the MailerLite form action URL (embedded form > HTML code > the <form action="...">,
 * e.g. https://assets.mailerlite.com/jsonp/<account>/forms/<form>/subscribe). Empty = waitlist not open yet:
 * the button reads "Waitlist opens soon" and is disabled.
 */
export const NSK_FORM_ACTION = '';

/**
 * Demo video for the 16:9 slot. Swap `{ type: 'none' }` for one of:
 *   { type: 'youtube', id: 'VIDEO_ID' }
 *   { type: 'mp4', src: '/nsk/demo.mp4', poster: '/nsk/demo-poster.jpg' }
 */
export type NskVideo =
  | { type: 'none' }
  | { type: 'youtube'; id: string }
  | { type: 'mp4'; src: string; poster?: string };

export const NSK_VIDEO: NskVideo = { type: 'none' };

export const NSK_LAUNCH = '12 Jan 2027';
export const NSK_PRICE = '$29.99';
