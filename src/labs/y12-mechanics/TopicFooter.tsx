import { TopicFooter as SharedTopicFooter } from '../../components/content/TopicFooter';
import { SCOPE, examTip, ratingId, type ScopeTopic } from './scope';
import { RATINGS_KEY } from './storage';

export type TopicFooterProps = {
  readonly topic: ScopeTopic;
  /** The open view, which picks the exam tip and where the link goes. */
  readonly view: string;
};

/** Topics without exam-style problems send the tip link to the quick check, which the shared footer does for the problems view. */
const TOPICS_WITHOUT_PROBLEMS: readonly ScopeTopic[] = ['vec'];

export const TopicFooter = ({ topic, view }: TopicFooterProps) => (
  <SharedTopicFooter
    ratingsKey={RATINGS_KEY}
    statements={SCOPE[topic].map(({ statement }, position) => ({ id: ratingId(topic, position), text: statement }))}
    tip={examTip(topic, view)}
    topic={topic}
    view={TOPICS_WITHOUT_PROBLEMS.includes(topic) ? 'problems' : view}
  />
);
