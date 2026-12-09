import { describe, expect, it } from 'vitest';
import { soaCellSentence } from '../src/frontend/components/format.js';

describe('soaCellSentence', () => {
  it('describes a procedure newly scheduled at a visit', () => {
    expect(soaCellSentence({ kind: 'soa-cell', location: 'Visit 3 / ECG', before: '', after: 'X' })).toBe('ECG is now done at Visit 3.');
  });
  it('describes a procedure dropped from a visit', () => {
    expect(soaCellSentence({ kind: 'soa-cell', location: 'Visit 3 / ECG', before: 'X', after: '' })).toBe('ECG is no longer done at Visit 3.');
  });
  it('leaves other changes alone', () => {
    expect(soaCellSentence({ kind: 'text', location: '', before: '', after: 'X' })).toBeNull();
    expect(soaCellSentence({ kind: 'soa-cell', location: 'Visit 3 / ECG', before: 'X', after: 'X (fasting)' })).toBeNull();
  });
});
