import { useState } from 'react';
import { SimTabs } from '../../../simulation/SimTabs';
import { CollisionSim } from './CollisionSim';
import { MomentumVectorSim } from './MomentumVectorSim';

type View = 'builder' | 'lab';

const VIEWS = [
  ['builder', 'Vector builder'],
  ['lab', 'Collision lab'],
] as const satisfies readonly (readonly [View, string])[];

/** The momentum vector builder and the air-table collision lab share one space, one shown at a time. */
export const CollisionViews = () => {
  const [view, setView] = useState<View>('builder');

  return (
    <SimTabs label="Momentum simulation" value={view} options={VIEWS} onChange={setView}>
      {view === 'builder' ? <MomentumVectorSim /> : <CollisionSim />}
    </SimTabs>
  );
};
