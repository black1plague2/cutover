// Shared helpers for the integration layer. No product logic here.

export const todayIso = () => new Date().toISOString().slice(0, 10);

/** Error with a message that is safe to show to a user. */
export class UserError extends Error {
  constructor(message, status) {
    super(message);
    this.name = 'UserError';
    this.status = status;
  }
}

/** Turns any thrown value into a short, user-safe message (no stack, no raw API bodies). */
export function friendlyMessage(e) {
  if (e instanceof UserError) return e.message;
  const status = e?.status;
  if (status === 401 || status === 403) return 'Cutover is not allowed to do that. Check your permissions or the app access to this project or space.';
  if (status === 404) return 'That item was not found. It may have been deleted or you may not have access.';
  if (status === 429) return 'Atlassian is rate limiting requests. Wait a few seconds and try again.';
  return 'Something went wrong. Try again in a moment.';
}

/** Reads a Forge fetch response; throws a UserError-like error with status on failure. */
export async function readJson(res, what) {
  if (!res.ok) {
    let detail = '';
    try {
      detail = (await res.text()).slice(0, 300);
    } catch {
      /* ignore */
    }
    const err = new Error(`${what} failed (${res.status}) ${detail}`);
    err.status = res.status;
    err.detail = detail;
    throw err;
  }
  if (res.status === 204) return null;
  const text = await res.text();
  return text ? JSON.parse(text) : null;
}

/** Forge's request for the user to allow access. It must reach the platform or the prompt never shows. */
export const isConsentError = (e) => e?.name === 'NEEDS_AUTHENTICATION_ERR';

/** Plain-JSON wrapper: resolver functions never throw to the UI. */
export function safe(fn) {
  return async (...args) => {
    try {
      return await fn(...args);
    } catch (e) {
      // Forge shows its "Allow access" prompt only when this error reaches the platform, so never swallow it.
      if (isConsentError(e)) throw e;
      console.error('cutover error', e?.name, e?.status, e?.message);
      return { error: { message: friendlyMessage(e) } };
    }
  };
}

export const JSON_HEADERS = { 'Content-Type': 'application/json', Accept: 'application/json' };
