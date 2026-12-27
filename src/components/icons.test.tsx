import { describe, expect, it } from 'vitest';
import { getIcon } from './icons';
import { logos } from './logos.generated';
import { VERIFIED_SERVICE_IDS } from '../core';

describe('getIcon', () => {
  it('has a logo for every destination by default', () => {
    for (const id of VERIFIED_SERVICE_IDS) expect(getIcon(id, undefined, '#000'), id).toBe(logos[id]);
  });

  it('lets one icon be replaced without losing the others', () => {
    const Mine = () => null;
    expect(getIcon('chatgpt', { chatgpt: Mine })).toBe(Mine);
    expect(getIcon('claude', { chatgpt: Mine })).toBe(logos.claude);
  });

  it('falls back to a dot when logos are off or there is none', () => {
    expect(getIcon('claude', false, '#000').displayName).toBe('BrandDot(claude)');
    expect(getIcon('acme', undefined, '#000').displayName).toBe('BrandDot(acme)');
  });
});
