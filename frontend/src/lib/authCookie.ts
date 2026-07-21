import Cookies from 'js-cookie';

const TOKEN_COOKIE = 'cms_token';

// Note: the backend also sets an httpOnly cookie for its own requests.
// This client-readable cookie exists purely so the SPA can rehydrate the
// Redux auth state (and attach an Authorization header) after a page
// refresh, without needing a dedicated "session" endpoint on first paint.
export function saveToken(token: string) {
  Cookies.set(TOKEN_COOKIE, token, { expires: 7, sameSite: 'lax' });
}

export function readToken(): string | undefined {
  return Cookies.get(TOKEN_COOKIE);
}

export function removeToken() {
  Cookies.remove(TOKEN_COOKIE);
}
