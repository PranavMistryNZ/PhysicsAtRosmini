import { useState } from 'react';
import { SimTabs } from '../../../simulation/SimTabs';
import { RelativeVelocityLab } from './RelativeVelocityLab';
import { VectorAdditionLab } from './VectorAdditionLab';

type View = 'addition' | 'relative';

const VIEWS = [
  ['addition', 'Vector addition'],
  ['relative', 'Relative velocity'],
] as const satisfies readonly (readonly [View, string])[];

/** The vector addition lab and the river-crossing lab share one space, one shown at a time. */
export const VectorViews = () => {
  const [view, setView] = useState<View>('addition');

  return (
    <SimTabs label="Vector simulation" value={view} options={VIEWS} onChange={setView}>
      {view === 'addition' ? <VectorAdditionLab /> : <RelativeVelocityLab />}
    </SimTabs>
  );
};
