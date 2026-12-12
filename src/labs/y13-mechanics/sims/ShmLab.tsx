import { useState } from 'react';
import { ActionButton, ButtonRow } from './MechControls';
import { PhasorSim } from './PhasorSim';
import type { SharedValues } from './shm';
import { ShmSim } from './ShmSim';
import { ShmSpringLab } from './ShmSpringLab';

const DEFAULT_SHARED: SharedValues = { m: 0.5, k: 20, A: 0.1 };
const VIEWS = [
  ['spring', 'Block on a spring'],
  ['2d', 'Reference circle and graphs'],
  ['3d', '3D phasor spiral'],
] as const;

type View = (typeof VIEWS)[number][0];

/** Switches between the spring lab, the 2D graphs lab and the 3D phasor; the parent holds the values the last two share. */
export const ShmLab = () => {
  const [view, setView] = useState<View>('spring');
  const [shared, setShared] = useState(DEFAULT_SHARED);

  return (
    <div>
      <ButtonRow>
        {VIEWS.map(([choice, label]) => (
          <ActionButton key={choice} label={`${view === choice ? '● ' : ''}${label}`} onClick={() => setView(choice)} />
        ))}
      </ButtonRow>
      {view === 'spring' && <ShmSpringLab />}
      {view === '2d' && (
        <>
          <p>Two ways of seeing the same motion · mass, k and A carry across</p>
          <ShmSim shared={shared} onShared={setShared} />
        </>
      )}
      {view === '3d' && (
        <>
          <p>Two ways of seeing the same motion · mass, k and A carry across</p>
          <PhasorSim shared={shared} onShared={setShared} />
        </>
      )}
    </div>
  );
};
