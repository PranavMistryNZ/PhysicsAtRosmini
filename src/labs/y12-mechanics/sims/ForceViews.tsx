import { useState, type ReactNode } from 'react';
import { SimTabs } from '../../../simulation/SimTabs';
import { ForceVectorsLab } from './ForceVectorsLab';
import { LiftLab } from './LiftLab';
import { NewtonLab } from './NewtonLab';
import { RampLab } from './RampLab';

type View = 'newton' | 'vectors' | 'ramp' | 'lift';

const VIEWS = [
  ['newton', "Newton's laws"],
  ['vectors', 'Force vectors'],
  ['ramp', 'Slope'],
  ['lift', 'Lift'],
] as const satisfies readonly (readonly [View, string])[];

const PANELS: Record<View, () => ReactNode> = {
  newton: () => <NewtonLab />,
  vectors: () => <ForceVectorsLab />,
  ramp: () => <RampLab />,
  lift: () => <LiftLab />,
};

/** The Newton's laws, force vector, slope and lift labs share one space, one shown at a time. */
export const ForceViews = () => {
  const [view, setView] = useState<View>('newton');

  return (
    <SimTabs label="Force simulation" value={view} options={VIEWS} onChange={setView}>
      {PANELS[view]()}
    </SimTabs>
  );
};
