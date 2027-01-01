import type { WorksheetTemplate } from '../../../components/content/worksheet/worksheet';

type TopicQuestion = readonly [WorksheetTemplate, ...WorksheetTemplate[]];

/** One worksheet question per template, so a topic sheet holds every set-up of the topic. */
export const oneQuestionEach = (templates: readonly WorksheetTemplate[]) => templates.map((template): TopicQuestion => [template]);
