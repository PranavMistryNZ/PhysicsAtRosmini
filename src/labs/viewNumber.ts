import type { LabTopic, LabView } from './LabDefinition';

/** For example '1.2': topics count from 0 (the course map) and views count from 1. */
export const viewNumber = (topics: readonly LabTopic[], topic: LabTopic, view: LabView) => `${topics.indexOf(topic)}.${topic.views.indexOf(view) + 1}`;
