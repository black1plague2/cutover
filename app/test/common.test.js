import { describe, it, expect } from 'vitest';
import { safe } from '../src/services/common.js';

describe('safe', () => {
  it('turns ordinary failures into a plain error result', async () => {
    const out = await safe(async () => { throw Object.assign(new Error('boom'), { status: 500 }); })();
    expect(out).toEqual({ error: { message: 'Something went wrong. Try again in a moment.' } });
  });

  it('lets the Forge user consent error through so the Allow access prompt can show', async () => {
    const consent = Object.assign(new Error('needs auth'), { name: 'NEEDS_AUTHENTICATION_ERR' });
    await expect(safe(async () => { throw consent; })()).rejects.toBe(consent);
  });
});
