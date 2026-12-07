import { useState, type ReactNode } from 'react';
import { SimTabs } from '../../../simulation/SimTabs';
import { DoubleSlit } from './DoubleSlit';
import { FeynmanView } from './FeynmanView';
import { PathDifference } from './PathDifference';

type View = 'path' | 'waves' | 'feynman';

const VIEWS = [
  ['path', 'Path difference'],
  ['waves', 'Wave view'],
  ['feynman', 'Feynman view'],
] as const satisfies readonly (readonly [View, string])[];

const PANELS: Record<View, () => ReactNode> = {
  path: () => <PathDifference />,
  waves: () => <DoubleSlit />,
  feynman: () => <FeynmanView />,
};

/** The path-difference diagram, the double-slit wave lab and the Feynman arrow view share one space, one shown at a time. */
export const InterferenceViews = () => {
  const [view, setView] = useState<View>('path');

  return (
    <SimTabs label="Interference view" value={view} options={VIEWS} onChange={setView}>
      {PANELS[view]()}
    </SimTabs>
  );
};
