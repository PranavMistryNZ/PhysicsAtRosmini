import { ScopeChecklist } from '../../components/content/ScopeChecklist';
import { WeakSpots } from '../../components/content/WeakSpots';
import { scopeGroups } from './scope';
import { SCOPE_KEY } from './storage';

const CHECKLIST_ID = 'course-map';

export const WavesScope = () => (
  <div id={CHECKLIST_ID}>
    <ScopeChecklist storageKey={SCOPE_KEY} groups={scopeGroups} />
  </div>
);

export const WavesWeakSpots = () => <WeakSpots storageKey={SCOPE_KEY} groups={scopeGroups} checklistId={CHECKLIST_ID} examLinkText="0.6 Exam set →" />;
