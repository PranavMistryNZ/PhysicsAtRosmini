/** The only module that touches localStorage. */

export class StorageError extends Error {}

type Listener = (key: string | null) => void;

const listeners = new Set<Listener>();
/** Values that could not be saved, so the app keeps working for this visit when storage is full. */
const unsaved = new Map<string, string>();

const backend = (): Storage | undefined => {
  try {
    return window.localStorage;
  } catch {
    // Blocked storage throws on access: treat it as empty.
    return undefined;
  }
};

const notify = (key: string | null) => listeners.forEach((listener) => listener(key));

const onStorageEvent = (event: StorageEvent) => {
  if (event.storageArea === backend()) notify(event.key);
};

export const subscribe = (listener: Listener): (() => void) => {
  if (listeners.size === 0) window.addEventListener('storage', onStorageEvent);
  listeners.add(listener);

  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) window.removeEventListener('storage', onStorageEvent);
  };
};

export const storageKeys = (): string[] => {
  const storage = backend();
  const saved = storage ? Array.from({ length: storage.length }, (_, index) => storage.key(index)) : [];

  return [...new Set([...saved.filter((key) => key !== null), ...unsaved.keys()])];
};

/** The saved text, or undefined when nothing is saved under the key. */
export const readRaw = (key: string): string | undefined => unsaved.get(key) ?? backend()?.getItem(key) ?? undefined;

/** Old values may be JSON or a plain string: a value that is not JSON is returned as the string. */
export const parseRaw = (raw: string): unknown => {
  try {
    return JSON.parse(raw);
  } catch {
    return raw;
  }
};

export const readValue = (key: string): unknown => {
  const raw = readRaw(key);

  return raw === undefined ? undefined : parseRaw(raw);
};

/** Saves the exact text and throws StorageError when storage refuses it. */
export const writeRawStrict = (key: string, raw: string) => {
  const storage = backend();
  if (!storage) throw new StorageError(`save ${key}: storage is blocked`);

  try {
    storage.setItem(key, raw);
  } catch (cause) {
    throw new StorageError(`save ${key}: storage refused the value`, { cause });
  }

  unsaved.delete(key);
  notify(key);
};

/** Saves a value as JSON. When storage refuses it, the value is kept in memory for this visit. */
export const writeValue = (key: string, value: unknown) => {
  const raw = JSON.stringify(value);

  try {
    writeRawStrict(key, raw);
  } catch (error) {
    if (!(error instanceof StorageError)) throw error;
    unsaved.set(key, raw);
    notify(key);
  }
};

const putBack = (storage: Storage | undefined, key: string, raw: string) => {
  try {
    if (!storage) throw new StorageError(`restore ${key}: storage is blocked`);
    storage.setItem(key, raw);
  } catch {
    // Better in memory for this visit than lost.
    unsaved.set(key, raw);
  }
};

/**
 * Removes the given keys and saves the new texts as one step. Listeners hear about it once, when it is finished.
 * If storage refuses a value, every key goes back to what it was, saved or in memory, and the StorageError is thrown.
 */
export const replaceAll = (removed: readonly string[], writes: ReadonlyMap<string, string>) => {
  const storage = backend();
  const keys = [...new Set([...removed, ...writes.keys()])];
  const saved = new Map<string, string>();
  const inMemory = new Map<string, string>();
  for (const key of keys) {
    const savedRaw = storage?.getItem(key);
    const memoryRaw = unsaved.get(key);
    if (savedRaw != null) saved.set(key, savedRaw);
    if (memoryRaw !== undefined) inMemory.set(key, memoryRaw);
  }

  const forget = (key: string) => {
    unsaved.delete(key);
    storage?.removeItem(key);
  };

  try {
    removed.forEach(forget);
    for (const [key, raw] of writes) {
      forget(key);
      if (!storage) throw new StorageError(`save ${key}: storage is blocked`);
      storage.setItem(key, raw);
    }
  } catch (cause) {
    keys.forEach(forget);
    saved.forEach((raw, key) => putBack(storage, key, raw));
    inMemory.forEach((raw, key) => unsaved.set(key, raw));
    notify(null);

    throw cause instanceof StorageError ? cause : new StorageError('save progress: storage refused the value', { cause });
  }

  notify(null);
};

export const removeValue = (key: string) => {
  unsaved.delete(key);
  backend()?.removeItem(key);
  notify(key);
};
