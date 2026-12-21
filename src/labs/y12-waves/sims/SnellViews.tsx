import { useState, type ReactNode } from 'react';
import { SimTabs } from '../../../simulation/SimTabs';
import { CarLab } from './CarLab';
import { HuygensLab } from './HuygensLab';
import { SnellLab } from './SnellLab';

type View = 'rays' | 'wavelets' | 'car';

const VIEWS = [
  ['rays', 'Snell\'s law'],
  ['wavelets', 'Huygens wavelets'],
  ['car', 'Car into mud'],
] as const satisfies readonly (readonly [View, string])[];

const PANELS: Record<View, () => ReactNode> = {
  rays: () => <SnellLab />,
  wavelets: () => <HuygensLab />,
  car: () => <CarLab />,
};

/** The Snell's law ray lab and two pictures of why light bends share one space, one shown at a time. */
export const SnellViews = () => {
  const [view, setView] = useState<View>('rays');

  return (
    <SimTabs label="Refraction simulation" value={view} options={VIEWS} onChange={setView}>
      {PANELS[view]()}
    </SimTabs>
  );
};
