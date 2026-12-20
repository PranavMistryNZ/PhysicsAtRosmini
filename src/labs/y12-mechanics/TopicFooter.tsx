import { TopicFooter as SharedTopicFooter } from '../../components/content/TopicFooter';
import { SCOPE, examTip, ratingId, type ScopeTopic } from './scope';
import { RATINGS_KEY } from './storage';

export type TopicFooterProps = {
  readonly topic: ScopeTopic;
  /** The open view, which picks the exam tip and hides the link on the practice view. */
  readonly view: string;
};

const PRACTICE = 'practice';

/** The tab topic each checklist topic now sits in: several checklists share one tab topic and its practice view. */
const TAB_TOPIC: Record<ScopeTopic, string> = {
  launch: 'launch',
  vec: 'launch',
  proj: 'launch',
  thrust: 'thrust',
  orbit: 'orbit',
  dock: 'dock',
  fuel: 'dock',
};

export const TopicFooter = ({ topic, view }: TopicFooterProps) => (
  <SharedTopicFooter
    ratingsKey={RATINGS_KEY}
    statements={SCOPE[topic].map(({ statement }, position) => ({ id: ratingId(topic, position), text: statement }))}
    tip={examTip(topic, view === PRACTICE ? 'problems' : view)}
    topic={TAB_TOPIC[topic]}
    view={view}
    practice={PRACTICE}
  />
);
