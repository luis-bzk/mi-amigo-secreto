// Anti open-redirect: only internal paths are allowed as a post-login destination.
// Anything else ("https://evil.com", "//evil.com", "/\evil.com", "javascript:...") becomes "/".
export function safeNext(next: string | null | undefined): string {
  if (!next) return '/';
  if (!next.startsWith('/') || next.startsWith('//') || next.startsWith('/\\')) return '/';
  try {
    const url = new URL(next, 'http://local');
    if (url.host !== 'local') return '/';
    return `${url.pathname}${url.search}`;
  } catch {
    return '/';
  }
}

// Paths that belong to the invitation flow (login copy changes for them).
export function isInvitePath(next: string): boolean {
  return next.startsWith('/invite/') || next === '/join' || next.startsWith('/join?');
}
