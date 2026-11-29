import { afterEach, describe, expect, it, vi } from 'vitest';
import { readRaw, readValue, removeValue, storageKeys, subscribe, writeRawStrict, writeValue, StorageError } from './storage';

afterEach(() => {
  vi.restoreAllMocks();
  for (const key of storageKeys()) removeValue(key);
});

describe('reading', () => {
  it('reads JSON values', () => {
    localStorage.setItem('a', JSON.stringify({ x: 1 }));

    expect(readValue('a')).toEqual({ x: 1 });
  });

  it('reads an old plain string value as the string', () => {
    localStorage.setItem('hub-year', 'all');

    expect(readValue('hub-year')).toBe('all');
  });

  it('returns undefined for a key that was never saved', () => {
    expect(readValue('missing')).toBeUndefined();
  });

  it('leaves a value that is not valid for the reader untouched in storage', () => {
    localStorage.setItem('a', '{broken');

    expect(readValue('a')).toBe('{broken');
    expect(localStorage.getItem('a')).toBe('{broken');
  });
});

describe('writing', () => {
  it('saves a value as JSON text', () => {
    writeValue('a', [1, 2]);

    expect(localStorage.getItem('a')).toBe('[1,2]');
  });

  it('keeps the value for this visit when storage is full', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('full', 'QuotaExceededError');
    });

    writeValue('a', { n: 1 });

    expect(readValue('a')).toEqual({ n: 1 });
    expect(storageKeys()).toContain('a');
  });

  it('throws StorageError from the strict write when storage refuses', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('full', 'QuotaExceededError');
    });

    expect(() => writeRawStrict('a', '1')).toThrow(StorageError);
    expect(readRaw('a')).toBeUndefined();
  });

  it('does not throw when storage is blocked, and the app keeps working', () => {
    vi.spyOn(window, 'localStorage', 'get').mockImplementation(() => {
      throw new DOMException('blocked', 'SecurityError');
    });

    expect(() => writeValue('a', 1)).not.toThrow();
    expect(readValue('a')).toBe(1);
    expect(storageKeys()).toEqual(['a']);
  });
});

describe('listeners', () => {
  it('tell the app about a save in this tab', () => {
    const listener = vi.fn();
    const unsubscribe = subscribe(listener);

    writeValue('a', 1);
    unsubscribe();

    expect(listener).toHaveBeenCalledWith('a');
  });

  it('tell the app about a change made in another tab', () => {
    const listener = vi.fn();
    const unsubscribe = subscribe(listener);

    window.dispatchEvent(new StorageEvent('storage', { key: 'b', storageArea: localStorage }));
    unsubscribe();

    expect(listener).toHaveBeenCalledWith('b');
  });

  it('ignore a storage event from session storage', () => {
    const listener = vi.fn();
    const unsubscribe = subscribe(listener);

    window.dispatchEvent(new StorageEvent('storage', { key: 'b', storageArea: sessionStorage }));
    unsubscribe();

    expect(listener).not.toHaveBeenCalled();
  });

  it('stop after unsubscribe', () => {
    const listener = vi.fn();
    subscribe(listener)();

    writeValue('a', 1);

    expect(listener).not.toHaveBeenCalled();
  });
});
