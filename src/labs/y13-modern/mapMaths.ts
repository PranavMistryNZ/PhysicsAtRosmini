import type { ExamTopic } from './examQuestions';

export const EXAM_TOPICS: readonly ExamTopic[] = ['photo', 'atom', 'nuc'];
export const TOPIC_NAMES: Readonly<Record<ExamTopic, string>> = { photo: 'Photoelectric effect', atom: 'Atoms and spectra', nuc: 'Nuclear reactions' };
