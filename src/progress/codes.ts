import { labs, legacyCodes, type LabId } from '../labs/catalog';
import { isRecord } from './guards';
import { readValue, removeValue, readRaw, storageKeys, writeRawStrict } from './storage';
import { isLabSummary, summaryKey, SUMMARY_PREFIX, type LabSummary } from './summary';

/** The whole site as one object: saved keys, lab summaries and who and when. */
export type ProgressData = {
  readonly v: 1;
  readonly n: string;
  readonly d: string;
  readonly k: Readonly<Record<string, unknown>>;
  readonly s: Readonly<Partial<Record<LabId, LabSummary>>>;
  /** Set when the code came from a single old per-lab code. Loading then replaces only that lab. */
  readonly old?: LabId;
};

export const NAME_KEY = 'site-me';

const COMPRESSED_PREFIX = 'PR1.';
const PLAIN_PREFIX = 'PR0.';
const BASE64_CHUNK = 0x8000;
const CODE_PATTERN = /\b(?:PR[01]\.[A-Za-z0-9_-]{8,}|(?:W13|E13|W12|M12|E12|N12|P12)\.[A-Za-z0-9_-]{8,})/g;

const ownsKey = (key: string) => labs.some((lab) => lab.ownsKey(key));
const labIds = new Set<string>(labs.map((lab) => lab.id));
const isLabId = (id: string): id is LabId => labIds.has(id);

const toBase64Url = (bytes: Uint8Array) => {
  let binary = '';
  for (let start = 0; start < bytes.length; start += BASE64_CHUNK) {
    binary += String.fromCharCode(...bytes.subarray(start, start + BASE64_CHUNK));
  }

  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
};

const fromBase64Url = (text: string) => {
  const base64 = text.replace(/-/g, '+').replace(/_/g, '/');
  const binary = atob(base64.padEnd(Math.ceil(base64.length / 4) * 4, '='));

  return Uint8Array.from(binary, (char) => char.charCodeAt(0));
};

const pipeBytes = async (bytes: Uint8Array<ArrayBuffer>, transform: CompressionStream | DecompressionStream) => {
  const { body } = new Response(bytes);
  if (!body) throw new Error('transform progress code: the browser gave no stream for the bytes');

  return new Response(body.pipeThrough(transform)).arrayBuffer();
};

const localDate = (date: Date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;

/** Everything the code carries, read from this browser. */
export const collect = (name: string): ProgressData => {
  const k: Record<string, unknown> = {};
  const s: Partial<Record<LabId, LabSummary>> = {};

  for (const key of storageKeys()) {
    if (key.startsWith(SUMMARY_PREFIX)) {
      const summary = readValue(key);
      if (isLabSummary(summary) && isLabId(summary.id) && key === summaryKey(summary.id)) s[summary.id] = summary;
    } else if (ownsKey(key)) {
      k[key] = readValue(key) ?? null;
    }
  }

  return { v: 1, n: name, d: localDate(new Date()), k, s };
};

/** 'PR1.' is deflated. 'PR0.' is plain, for browsers without CompressionStream. */
export const encode = async (data: ProgressData): Promise<string> => {
  const bytes = new TextEncoder().encode(JSON.stringify(data));

  if (typeof CompressionStream !== 'undefined') {
    try {
      return COMPRESSED_PREFIX + toBase64Url(new Uint8Array(await pipeBytes(bytes, new CompressionStream('deflate-raw'))));
    } catch {
      // The browser has the API but cannot run it: the plain code still works.
    }
  }

  return PLAIN_PREFIX + toBase64Url(bytes);
};

const checked = (value: unknown): ProgressData => {
  if (!isRecord(value) || !isRecord(value.k) || !isRecord(value.s)) throw new Error('decode progress code: not a progress object');

  const s: Partial<Record<LabId, LabSummary>> = {};
  for (const [id, summary] of Object.entries(value.s)) {
    if (isLabId(id) && isLabSummary(summary) && summary.id === id) s[id] = summary;
  }

  return { v: 1, n: typeof value.n === 'string' ? value.n : '', d: typeof value.d === 'string' ? value.d : '', k: value.k, s };
};

const decodeLegacy = (text: string): ProgressData | undefined => {
  const legacy = legacyCodes.find(({ prefix }) => text.startsWith(prefix));
  if (!legacy) return undefined;

  const saved: unknown = JSON.parse(new TextDecoder().decode(fromBase64Url(text.slice(legacy.prefix.length))));
  if (!isRecord(saved)) throw new Error(`decode ${legacy.prefix} code: not an object`);

  const lab = labs.find(({ id }) => id === legacy.labId);
  const k: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(saved)) {
    const fullKey = legacy.keyPrefix + key;
    if (lab?.ownsKey(fullKey)) k[fullKey] = value;
  }

  return { v: 1, n: '', d: '', k, s: {}, old: legacy.labId };
};

/** Accepts PR1., PR0. and the per-lab codes of the old site. Throws on anything else. */
export const decode = async (code: string): Promise<ProgressData> => {
  const text = code.trim().replace(/\s+/g, '');

  if (text.startsWith(COMPRESSED_PREFIX)) {
    const bytes = fromBase64Url(text.slice(COMPRESSED_PREFIX.length));
    const inflated = await pipeBytes(bytes, new DecompressionStream('deflate-raw'));

    return checked(JSON.parse(new TextDecoder().decode(inflated)));
  }

  if (text.startsWith(PLAIN_PREFIX)) return checked(JSON.parse(new TextDecoder().decode(fromBase64Url(text.slice(PLAIN_PREFIX.length)))));

  const legacy = decodeLegacy(text);
  if (!legacy) throw new Error('decode progress code: not a progress code');

  return legacy;
};

export const findCodes = (text: string): string[] => text.match(CODE_PATTERN) ?? [];

/**
 * Replaces the progress on this device for the labs the code covers.
 * If storage refuses a value, what was there before is put back and the error is thrown.
 */
export const load = (data: ProgressData) => {
  const covered = data.old ? labs.filter((lab) => lab.id === data.old) : labs;
  const isReplaced = (key: string) =>
    covered.some((lab) => lab.ownsKey(key)) || (key.startsWith(SUMMARY_PREFIX) && (!data.old || key === summaryKey(data.old)));

  const writes = [
    ...Object.entries(data.k).filter(([key]) => ownsKey(key)),
    ...Object.values(data.s).map((summary) => [summaryKey(summary.id), summary] as const),
  ];

  const removed = storageKeys().filter(isReplaced);
  const nameSaved = readValue(NAME_KEY);
  const me = isRecord(nameSaved) ? nameSaved : {};
  if (data.n && !me.name) writes.push([NAME_KEY, { ...me, name: data.n }]);

  const before = new Map([...removed, ...writes.map(([key]) => key), NAME_KEY].map((key) => [key, readRaw(key)]));
  removed.forEach(removeValue);

  try {
    writes.forEach(([key, value]) => writeRawStrict(key, JSON.stringify(value)));
  } catch (error) {
    for (const [key, raw] of before) {
      if (raw === undefined) removeValue(key);
      else writeRawStrict(key, raw);
    }
    throw error;
  }
};
