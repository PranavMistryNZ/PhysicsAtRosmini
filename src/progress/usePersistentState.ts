import { useCallback, useMemo, useSyncExternalStore } from 'react';
import { parseRaw, readRaw, subscribe, writeValue } from './storage';

/** Returns undefined for a value of the wrong shape, so the caller falls back without overwriting it. */
export type Parse<T> = (saved: unknown) => T | undefined;

type Update<T> = T | ((current: T) => T);

const decode = <T>(raw: string | undefined, parse: Parse<T>, fallback: T): T => (raw === undefined ? fallback : (parse(parseRaw(raw)) ?? fallback));

/**
 * Saved state for one key. A missing or badly shaped value gives the fallback and is left as it is in storage.
 * Pass a module-level parse and fallback so the value stays the same object between changes.
 */
export const usePersistentState = <T>(key: string, parse: Parse<T>, fallback: T): [T, (update: Update<T>) => void] => {
  const subscribeToKey = useCallback((onChange: () => void) => subscribe((changed) => (changed === key || changed === null) && onChange()), [key]);
  const raw = useSyncExternalStore(subscribeToKey, () => readRaw(key));
  const value = useMemo(() => decode(raw, parse, fallback), [raw, parse, fallback]);

  const setValue = useCallback(
    (update: Update<T>) => {
      const next = update instanceof Function ? update(decode(readRaw(key), parse, fallback)) : update;
      writeValue(key, next);
    },
    [key, parse, fallback],
  );

  return [value, setValue];
};
