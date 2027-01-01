import type { LabTopic, LabView } from './LabDefinition';

/** For example '1.2': topics count from 0 (the course map) and views count from 1. */
export const viewNumber = (topics: readonly LabTopic[], topic: LabTopic, view: LabView) => `${topics.indexOf(topic)}.${topic.views.indexOf(view) + 1}`;

/** The view after this one in tab order, running on into the next topic; undefined after the last view of the lab. */
export const nextView = (topics: readonly LabTopic[], topic: LabTopic, view: LabView) => {
  const nextInTopic = topic.views[topic.views.indexOf(view) + 1];
  if (nextInTopic) return { topic, view: nextInTopic };

  const nextTopic = topics[topics.indexOf(topic) + 1];

  return nextTopic ? { topic: nextTopic, view: nextTopic.views[0] } : undefined;
};
