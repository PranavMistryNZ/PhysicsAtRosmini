import { describe, expect, it } from 'vitest';
import { partAt } from './powerStationParts';

describe('power station parts', () => {
  it('picks the control rods rather than the reactor where they overlap', () => {
    expect(partAt(0.1, 0.3)).toBe('rods');
  });

  it('picks the moderator rather than the reactor in the core', () => {
    expect(partAt(0.1, 0.6)).toBe('mod');
  });

  it('picks the reactor on its own body', () => {
    expect(partAt(0.04, 0.45)).toBe('reactor');
  });

  it('picks nothing on empty canvas', () => {
    expect(partAt(0.01, 0.01)).toBeNull();
  });
});
