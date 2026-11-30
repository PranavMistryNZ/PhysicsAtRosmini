import { ScopeChecklist } from '../../../components/content/ScopeChecklist';
import { scopeGroups } from '../scope';
import { RATINGS_KEY } from '../storage';

export const CourseMap = () => <ScopeChecklist storageKey={RATINGS_KEY} groups={scopeGroups()} />;
