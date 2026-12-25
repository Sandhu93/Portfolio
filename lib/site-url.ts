/* The public address of the site. Set NEXT_PUBLIC_SITE_URL at build time; the fallback is the planned domain. */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'https://sandeepbkadam.com').replace(/\/$/, '');
