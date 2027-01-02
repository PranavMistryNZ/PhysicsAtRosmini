import { TopicFooter as SharedTopicFooter } from '../../components/content/TopicFooter';
import { SCOPE, examTip, ratingId, type ScopeTopic } from './scope';
import { RATINGS_KEY } from './storage';

export type TopicFooterProps = {
  readonly topic: ScopeTopic;
  /** The open view, which picks the exam tip and where the link goes. */
  readonly view: string;
};

/** Topics without both a problems and a quick check view link to this one view instead. */
const PRACTICE: Partial<Record<ScopeTopic, string>> = { err: 'check', lin: 'problems', hw: 'revision' };

export const TopicFooter = ({ topic, view }: TopicFooterProps) => (
  <SharedTopicFooter
    ratingsKey={RATINGS_KEY}
    statements={SCOPE[topic].map(({ statement }, position) => ({ id: ratingId(topic, position), text: statement }))}
    tip={examTip(topic, view)}
    topic={topic}
    view={view}
    practice={PRACTICE[topic]}
  />
);
