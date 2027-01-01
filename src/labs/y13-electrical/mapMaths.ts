import type { ExamTopic } from './examQuestions';

export const EXAM_TOPICS: readonly ExamTopic[] = ['dc', 'cap', 'ind', 'ac'];
export const TOPIC_NAMES: Readonly<Record<ExamTopic, string>> = { dc: 'DC circuits', cap: 'Capacitors', ind: 'Induction and inductors', ac: 'AC circuits' };
