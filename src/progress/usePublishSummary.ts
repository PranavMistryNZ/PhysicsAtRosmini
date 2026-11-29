import { useEffect } from 'react';
import type { LabDefinition } from '../labs/LabDefinition';
import type { LabMeta } from '../labs/catalog';
import { readValue, subscribe, writeValue } from './storage';
import { isLabSummary, isStarted, summaryFrom, summaryKey, type LabSummary } from './summary';

const PUBLISH_DELAY_MS = 500;

const withoutTime = (summary: LabSummary) => JSON.stringify({ ...summary, t: 0 });

/** Writes the lab's summary unless it is unchanged, or the lab has never been used. */
export const publishSummary = (lab: LabMeta, definition: LabDefinition) => {
  const summary = summaryFrom(lab.id, definition.snapshot());
  const saved = readValue(summaryKey(lab.id));

  if (isLabSummary(saved)) {
    if (withoutTime(summary) === withoutTime(saved)) return;
  } else if (!isStarted(summary)) {
    return;
  }

  writeValue(summaryKey(lab.id), { ...summary, t: Date.now() });
};

/** Keeps site-sum-<id> up to date for My progress while the lab is open. */
export const usePublishSummary = (lab: LabMeta, definition: LabDefinition) => {
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;

    const publishNow = () => {
      clearTimeout(timer);
      timer = undefined;
      try {
        publishSummary(lab, definition);
      } catch (error) {
        // A broken snapshot must not crash the lab. The last saved summary stays, and the error is still reported.
        console.error(`Could not publish the summary for ${lab.id}`, error);
      }
    };

    const publishSoon = (key: string | null) => {
      if (key !== null && !lab.ownsKey(key)) return;
      clearTimeout(timer);
      timer = setTimeout(publishNow, PUBLISH_DELAY_MS);
    };

    // Leaving within the delay must not lose the last change.
    const publishPending = () => {
      if (timer !== undefined) publishNow();
    };

    publishNow();
    const unsubscribe = subscribe(publishSoon);
    window.addEventListener('pagehide', publishPending);

    return () => {
      unsubscribe();
      window.removeEventListener('pagehide', publishPending);
      publishPending();
    };
  }, [lab, definition]);
};
