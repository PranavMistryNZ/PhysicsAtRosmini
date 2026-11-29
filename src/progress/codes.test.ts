import { describe, expect, it, vi } from 'vitest';
import fixtures from './fixtures/legacy-codes.json';
import { collect, decode, encode, findCodes, load } from './codes';
import { limitStorage } from '../test/browserFakes';
import { readValue, StorageError, subscribe, writeValue } from './storage';

const seed = (state: Record<string, unknown>) => {
  for (const [key, value] of Object.entries(state)) localStorage.setItem(key, JSON.stringify(value));
};

const snapshot = () => Object.fromEntries(Object.keys(localStorage).map((key) => [key, localStorage.getItem(key)]));

describe('progress codes made by the old site', () => {
  it('reads a compressed PR1 code into the data the old site collected', async () => {
    expect(await decode(fixtures.pr1)).toEqual(fixtures.data);
  });

  it('reads a plain PR0 code into the same data', async () => {
    expect(await decode(fixtures.pr0)).toEqual(await decode(fixtures.pr1));
  });

  it.each(Object.entries(fixtures.legacyCodes))('reads the old %s code like the old site did', async (_prefix, { code, decoded }) => {
    expect(await decode(code)).toEqual(decoded);
  });

  it('ignores spaces and line breaks added by a copy and paste', async () => {
    const wrapped = fixtures.pr1.replace(/(.{20})/g, '$1\n ');

    expect(await decode(wrapped)).toEqual(await decode(fixtures.pr1));
  });
});

describe('encode', () => {
  it('makes a PR1 code the old decoder format can read back', async () => {
    const code = await encode(await decode(fixtures.pr1));

    expect(code.startsWith('PR1.')).toBe(true);
    expect(await decode(code)).toEqual(fixtures.data);
  });

  it('falls back to a plain PR0 code when compression is missing', async () => {
    vi.stubGlobal('CompressionStream', undefined);

    const code = await encode(await decode(fixtures.pr1));
    vi.unstubAllGlobals();

    expect(code).toBe(fixtures.pr0);
  });
});

describe('a pasted summary with a malformed part', () => {
  const good = fixtures.data.s.y12mech;
  const goodExam = { d: '1 Jan', timed: true, q: ['Q'], g: ['Achieved'] };

  const decodedSummaries = async (summary: unknown) =>
    (await decode(await encode({ ...(await decode(fixtures.pr1)), s: { y12mech: summary } as never }))).s;

  it('keeps a good summary', async () => {
    expect(await decodedSummaries({ ...good, exams: [goodExam] })).toEqual({ y12mech: { ...good, exams: [goodExam] } });
  });

  it.each([
    ['an exam that is not an object', { exams: ['x'] }],
    ['an exam whose q is not a list', { exams: [{ d: 'd', q: 'x', g: [] }] }],
    ['an exam with no grades', { exams: [{ d: 'd', q: ['a'] }] }],
    ['an exam grade that is an object', { exams: [{ d: 'd', q: ['a'], g: [{}] }] }],
    ['a weak item that is a number', { weak: [1] }],
    ['a quiz entry of the wrong shape', { quiz: [['name', 'high', 5]] }],
    ['a ceo that is not a pair', { ceo: [1] }],
    ['a spot that is a string', { spot: 'x' }],
    ['a draw that is not a number', { draw: 'x' }],
  ])('drops the summary for %s', async (_name, change) => {
    expect(await decodedSummaries({ ...good, ...change })).toEqual({});
  });
});

describe('collect', () => {
  it('gathers the saved keys and summaries the old site gathered', () => {
    seed(fixtures.state);

    const data = collect('Test Student');

    expect({ ...data, d: '' }).toEqual({ ...fixtures.data, d: '' });
  });
});

describe('findCodes', () => {
  it('finds every progress code in pasted text', () => {
    const text = `hello ${fixtures.pr1} and ${fixtures.legacyCodes['W13.'].code}, bye`;

    expect(findCodes(text)).toEqual([fixtures.pr1, fixtures.legacyCodes['W13.'].code]);
  });

  it.each(Object.entries(fixtures.legacyCodes))('finds an old %s code', (_prefix, { code }) => {
    expect(findCodes(`before ${code} after`)).toEqual([code]);
  });
});

describe('a bad code', () => {
  it.each(['', 'hello', 'PR1.not-valid-data!!', 'PR0.bm90LWpzb24', 'PR0.W10'])('is rejected: %j', async (code) => {
    await expect(decode(code)).rejects.toThrow();
  });

  it('leaves saved work unchanged when it is rejected before loading', async () => {
    seed(fixtures.state);
    const before = snapshot();

    await expect(decode('PR1.broken-broken')).rejects.toThrow();

    expect(snapshot()).toEqual(before);
  });
});

describe('load', () => {
  it('replaces the saved progress with what the code carries', async () => {
    seed({ 'nx-scope': { old: 1 }, 'nx-best-em': 3, 'site-sum-y13waves': { id: 'y13waves' } });

    load(await decode(fixtures.pr1));

    expect(readValue('nx-scope')).toEqual(fixtures.state['nx-scope']);
    expect(readValue('nx-best-em')).toBeUndefined();
    expect(readValue('site-sum-y12mech')).toEqual(fixtures.state['site-sum-y12mech']);
  });

  it('replaces only the one lab for an old per-lab code', async () => {
    seed({ 'nx-scope': { keep: 1 }, 'y12mech-ratings': { gone: 1 }, 'site-sum-y12mech': { id: 'y12mech' } });

    load(await decode(fixtures.legacyCodes['M12.'].code));

    expect(readValue('nx-scope')).toEqual({ keep: 1 });
    expect(readValue('y12mech-ratings')).toEqual({ m1: 1 });
    expect(readValue('site-sum-y12mech')).toBeUndefined();
  });

  it('keeps the name already saved on this device', async () => {
    seed({ 'site-me': { name: 'Existing' } });

    load(await decode(fixtures.pr1));

    expect(readValue('site-me')).toEqual({ name: 'Existing' });
  });

  it('puts back what was there when storage refuses a value, and throws', async () => {
    seed({ 'nx-scope': { before: 1 }, 'mech-scope': { before: 2 } });
    const before = snapshot();
    const data = await decode(fixtures.pr1);
    const originalSetItem = Storage.prototype.setItem;
    let writes = 0;
    const setItem = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(function (this: Storage, key, value) {
      writes += 1;
      if (writes === 2) throw new DOMException('full', 'QuotaExceededError');
      originalSetItem.call(this, key, value);
    });

    expect(() => load(data)).toThrow();

    setItem.mockRestore();
    expect(snapshot()).toEqual(before);
  });

  describe('when storage fills up part way through', () => {
    const oldState = { 'mech-scope': { a: 'x'.repeat(60) }, 'nx-scope': { b: 'y'.repeat(60) }, 'site-me': { name: 'Existing' } };
    const oldSize = Object.entries(oldState).reduce((total, [key, value]) => total + key.length + JSON.stringify(value).length, 0);

    it('puts back every old value exactly, even though the new values filled the space', async () => {
      seed(oldState);
      const before = snapshot();
      const data = await decode(fixtures.pr1);
      limitStorage(oldSize + 40);

      expect(() => load(data)).toThrow(StorageError);

      expect(snapshot()).toEqual(before);
    });

    it('keeps an old value that only existed in memory', async () => {
      const data = await decode(fixtures.pr1);
      limitStorage(0);
      writeValue('nx-scope', { onlyHere: 1 });

      expect(() => load(data)).toThrow(StorageError);

      expect(readValue('nx-scope')).toEqual({ onlyHere: 1 });
    });

    it('tells components once, after the final state is in place', async () => {
      seed(oldState);
      const data = await decode(fixtures.pr1);
      limitStorage(oldSize + 40);
      const seen: unknown[] = [];
      const unsubscribe = subscribe(() => seen.push(readValue('nx-scope')));

      expect(() => load(data)).toThrow(StorageError);
      unsubscribe();

      expect(seen).toEqual([oldState['nx-scope']]);
    });
  });

  it('replaces only the covered labs and keeps the rest when everything fits', async () => {
    seed({ 'nx-scope': { keep: 1 }, 'y12mech-ratings': { gone: 1 }, 'y12waves-ratings': { stay: 1 } });

    load(await decode(fixtures.legacyCodes['M12.'].code));

    expect([readValue('nx-scope'), readValue('y12waves-ratings')]).toEqual([{ keep: 1 }, { stay: 1 }]);
  });
});
