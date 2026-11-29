import { ScopeChecklist } from '../../components/content/ScopeChecklist';
import { scopeGroups } from './scope';
import { SCOPE_KEY } from './storage';

export const ModernScope = () => <ScopeChecklist storageKey={SCOPE_KEY} groups={scopeGroups} />;
