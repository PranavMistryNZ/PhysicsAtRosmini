import { useMemo, useSyncExternalStore } from 'react';
import { labs, type LabId } from '../../labs/catalog';
import { readRaw, storageKeys, subscribe } from '../../progress/storage';
import { readSummaries, SUMMARY_PREFIX } from '../../progress/summary';

const isProgressKey = (key: string) => key.startsWith(SUMMARY_PREFIX) || labs.some((lab) => lab.ownsKey(key));

/** Changes whenever anything My progress shows changes, so the page can follow storage without keeping a copy. */
const progressSignature = () =>
  storageKeys()
    .filter(isProgressKey)
    .toSorted()
    .map((key) => `${key}=${readRaw(key)}`)
    .join('\n');

/** The published summaries and which labs have saved data, kept up to date as storage changes in this or another tab. */
export const useProgress = () => {
  const signature = useSyncExternalStore((onChange) => subscribe(() => onChange()), progressSignature);

  return useMemo(() => {
    // The signature only decides when to read again.
    void signature;
    const keys = storageKeys();
    const labsWithData = new Set<LabId>(labs.filter((lab) => keys.some(lab.ownsKey)).map((lab) => lab.id));

    return { summaries: readSummaries(), labsWithData };
  }, [signature]);
};
