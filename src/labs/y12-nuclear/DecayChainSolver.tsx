import { useState } from 'react';
import { SegmentedControl } from '../../simulation/SegmentedControl';
import { DecayChainSteps } from './DecayChainSteps';
import { DecayCountQuestion } from './DecayCountQuestion';

type Mode = 'steps' | 'count';

const MODES = [
  ['steps', 'Name each step'],
  ['count', 'Count alphas and betas'],
] as const;

export const DecayChainSolver = () => {
  const [mode, setMode] = useState<Mode>('steps');

  return (
    <div>
      <SegmentedControl label="Chain question type" value={mode} options={MODES} onChange={setMode} />
      {mode === 'steps' ? <DecayChainSteps /> : <DecayCountQuestion />}
    </div>
  );
};
