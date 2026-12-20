import type { ComponentType, LazyExoticComponent } from 'react';
import type { LabSnapshot } from '../progress/summary';

export type LabView = {
  /** Existing view id. */
  readonly id: string;
  /** For example 'Classical model'. The layout adds the number from the tab order (see viewNumber). */
  readonly title: string;
  /** Created with lazy() at module level so the view downloads only when opened. */
  readonly Content: LazyExoticComponent<ComponentType>;
};

export type LabTopic = {
  /** Existing topic id. */
  readonly id: string;
  readonly title: string;
  readonly railLabel: string;
  readonly color: { readonly dark: string; readonly light: string };
  readonly views: readonly [LabView, ...LabView[]];
};

export type LabDefinition = {
  readonly eyebrow: string;
  /** Header lines on the right. */
  readonly details: readonly string[];
  readonly topics: readonly [LabTopic, ...LabTopic[]];
  /** Old 'topic/view' or 'topic' addresses to their new 'topic/view', so links made before a reshuffle still open. */
  readonly moved?: Readonly<Record<string, string>>;
  /** Reads saved data, with the same fields as SiteLab.snapshot() in the old site. */
  readonly snapshot: () => LabSnapshot;
  /**
   * 'topic/view' to the readable text of that view, loaded on first search. Build it with
   * `import.meta.glob('./views/**\/*.mdx', { query: '?search', import: 'default' })`, which keeps the text out of the first download.
   */
  readonly loadSearchSources: () => Promise<Readonly<Record<string, string>>>;
};
