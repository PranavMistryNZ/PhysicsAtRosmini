import { useState } from 'react';
import { SimTabs } from '../../../simulation/SimTabs';
import { DoubleSlit } from './DoubleSlit';
import { PathDifference } from './PathDifference';

type View = 'path' | 'waves';

const VIEWS = [
  ['path', 'Path difference'],
  ['waves', 'Wave view'],
] as const satisfies readonly (readonly [View, string])[];

/** The path-difference diagram and the double-slit wave lab share one space, one shown at a time. */
export const InterferenceViews = () => {
  const [view, setView] = useState<View>('path');

  return (
    <SimTabs label="Interference view" value={view} options={VIEWS} onChange={setView}>
      {view === 'path' ? <PathDifference /> : <DoubleSlit />}
    </SimTabs>
  );
};
