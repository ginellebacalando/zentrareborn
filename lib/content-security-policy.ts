/**
 * The pages' Content-Security-Policy (proxy.ts sets it with a fresh nonce on every page request).
 *
 * - Scripts run only from this site with the request's nonce; `'strict-dynamic'` lets those
 *   scripts load the page's other chunks. No inline script runs without the nonce.
 * - Style elements need the nonce too. Style attributes stay allowed (`style-src-attr`): React,
 *   next/image and the motion library write them, and they cannot run code.
 * - Every other kind of resource is named, so nothing falls back to "anything": images from this
 *   site, Supabase Storage and the gallery's Unsplash photos; the Google Maps embed; forms post
 *   only to this site; no plugins, no framing by other sites.
 *
 * Development adds what the dev server needs: `eval` for React's error overlay, inline styles for
 * hot-reloaded CSS and a WebSocket for live reload.
 */
export function contentSecurityPolicy(nonce: string, development = false) {
  const directives = [
    "default-src 'self'",
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'${development ? " 'unsafe-eval'" : ''}`,
    development ? "style-src 'self' 'unsafe-inline'" : `style-src 'self' 'nonce-${nonce}'`,
    development
      ? "style-src-elem 'self' 'unsafe-inline'"
      : `style-src-elem 'self' 'nonce-${nonce}'`,
    "style-src-attr 'unsafe-inline'",
    "img-src 'self' data: blob: https://*.supabase.co https://images.unsplash.com",
    "font-src 'self' data:",
    "media-src 'self' blob:",
    `connect-src 'self'${development ? ' ws: wss:' : ''}`,
    'frame-src https://www.google.com',
    "worker-src 'self' blob:",
    "manifest-src 'self'",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
    ...(development ? [] : ['upgrade-insecure-requests']),
  ];
  return directives.join('; ');
}

/** The strict policy for API responses (JSON and files): they load nothing and are never framed. */
export const API_CONTENT_SECURITY_POLICY =
  "default-src 'none'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'";
