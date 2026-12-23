/**
 * Where a visitor's upload link leads: to a new account, and from there to the upload page. The
 * address /upload redirects there as well, but a link should not change the page twice.
 */
export const UPLOAD_AS_VISITOR = { to: '/register', state: { from: { pathname: '/upload' } } };

/** True when the login or the form for a new account came up on the way to the upload page. */
export const isForUpload = (state) => state?.from?.pathname === '/upload';
