import { ScopeChecklist } from '../../../components/content/ScopeChecklist';
import { scopeGroups } from '../scope';
import { SCOPE_KEY } from '../storage';
import { COURSE_MAP_ID } from './WeakSpots';

export const CourseMap = () => (
  <div id={COURSE_MAP_ID}>
    <ScopeChecklist storageKey={SCOPE_KEY} groups={scopeGroups} />
  </div>
);
