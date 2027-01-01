import Alert from '@mui/material/Alert';
import type { Verdict } from './decayEquations';

const SEVERITY = { ok: 'success', bad: 'warning', info: 'info' } as const;

export const VerdictAlert = ({ verdict }: { readonly verdict: Verdict }) => <Alert severity={SEVERITY[verdict.tone]}>{verdict.text}</Alert>;
