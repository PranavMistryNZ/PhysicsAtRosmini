import { readFile } from 'node:fs/promises';
import { describe, expect, it } from 'vitest';
import type { LabDefinition } from './LabDefinition';
import { viewNumber } from './viewNumber';

// The shared test setup removes the catalog's loaders, so the labs are found by folder.
const labs = Object.entries(import.meta.glob<LabDefinition>('./y1*/index.ts', { import: 'default' })).map(([path, load]) => ({ folder: path.replace('./', '').replace('/index.ts', ''), load }));

const PHASE_HEADING = /^## Phase (\d+\.\d+) · /m;
const LEADING_NUMBER = /^\d+\.\d+ /;

it('checks all nine labs', () => {
  expect(labs).toHaveLength(9);
});

describe.each(labs)('$folder', ({ folder, load }) => {
  it('has no tab title that repeats the number, and no lesson heading that differs from its tab', async () => {
    const { topics } = await load();

    for (const topic of topics) {
      for (const view of topic.views) {
        expect(view.title).not.toMatch(LEADING_NUMBER);

        // Only Year 12 lesson headings carry a phase number.
        if (!folder.startsWith('y12-')) continue;

        const path = `src/labs/${folder}/views/${topic.id}/${view.id}.mdx`;
        const headingNumber = PHASE_HEADING.exec(await readFile(path, 'utf8'))?.[1];
        expect(headingNumber, path).toBe(viewNumber(topics, topic, view));
      }
    }
  });
});
