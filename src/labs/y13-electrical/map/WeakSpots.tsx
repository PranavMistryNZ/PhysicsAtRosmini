import { WeakSpots as SharedWeakSpots } from '../../../components/content/WeakSpots';
import { scopeGroups } from '../scope';
import { SCOPE_KEY } from '../storage';

export const COURSE_MAP_ID = 'course-map';

export const WeakSpots = () => <SharedWeakSpots storageKey={SCOPE_KEY} groups={scopeGroups} checklistId={COURSE_MAP_ID} examLinkText="0.5 Exam set →" />;
