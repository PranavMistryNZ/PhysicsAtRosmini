import { afterEach, describe, expect, it, vi } from 'vitest';
import { limitStorage } from '../test/browserFakes';
import { readRaw, readValue, removeValue, replaceAll, storageKeys, subscribe, writeRawStrict, writeValue, StorageError } from './storage';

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

describe('replaceAll', () => {
  it('removes the old keys and saves the new texts', () => {
    localStorage.setItem('old', '1');
    localStorage.setItem('other', '2');

    replaceAll(['old'], new Map([['new', '3']]));

    expect([localStorage.getItem('old'), localStorage.getItem('new'), localStorage.getItem('other')]).toEqual([null, '3', '2']);
  });

  it('puts back old values that are bigger than the new ones when a later write is refused', () => {
    localStorage.setItem('big-a', 'a'.repeat(40));
    localStorage.setItem('big-b', 'b'.repeat(40));
    limitStorage(90);

    expect(() => replaceAll(['big-a', 'big-b'], new Map([['n1', 'x'.repeat(30)], ['n2', 'y'.repeat(30)], ['n3', 'z'.repeat(30)]]))).toThrow(StorageError);

    expect(Object.fromEntries(Object.entries(localStorage))).toEqual({ 'big-a': 'a'.repeat(40), 'big-b': 'b'.repeat(40) });
  });

  it('keeps a value that was only in memory in memory', () => {
    limitStorage(0);
    writeValue('mem', 1);

    expect(() => replaceAll([], new Map([['mem', '2']]))).toThrow(StorageError);

    expect(readRaw('mem')).toBe('1');
    expect(localStorage.getItem('mem')).toBeNull();
  });

  it('keeps a saved value in memory when it can no longer be written back', () => {
    localStorage.setItem('kept', 'k'.repeat(30));
    const originalSetItem = Storage.prototype.setItem;
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(function (this: Storage, key, value) {
      if (key === 'kept' || key === 'new') throw new DOMException('full', 'QuotaExceededError');
      originalSetItem.call(this, key, value);
    });

    expect(() => replaceAll(['kept'], new Map([['new', '1']]))).toThrow(StorageError);

    expect(readRaw('kept')).toBe('k'.repeat(30));
  });

  it('throws StorageError and keeps memory-only values when storage is blocked', () => {
    vi.spyOn(window, 'localStorage', 'get').mockImplementation(() => {
      throw new DOMException('blocked', 'SecurityError');
    });
    writeValue('mem', 1);

    expect(() => replaceAll(['mem'], new Map([['new', '2']]))).toThrow(StorageError);

    expect([readRaw('mem'), readRaw('new')]).toEqual(['1', undefined]);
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
