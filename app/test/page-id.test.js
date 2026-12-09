import { describe, expect, it } from 'vitest';
import { pageIdFrom } from '../src/frontend/components/format.js';

describe('pageIdFrom', () => {
  it('accepts a bare id or a Confluence page URL', () => {
    expect(pageIdFrom(' 12345678 ')).toBe('12345678');
    expect(pageIdFrom('https://x.atlassian.net/wiki/spaces/CLINOPS/pages/3276900/CARDIA-2+Protocol')).toBe('3276900');
    expect(pageIdFrom('https://x.atlassian.net/wiki/spaces/CLINOPS/pages/edit-v2/3276900')).toBe('3276900');
  });
  it('returns null for anything else', () => {
    expect(pageIdFrom('')).toBeNull();
    expect(pageIdFrom('my protocol')).toBeNull();
    expect(pageIdFrom('https://x.atlassian.net/wiki/spaces/CLINOPS/overview')).toBeNull();
  });
});
