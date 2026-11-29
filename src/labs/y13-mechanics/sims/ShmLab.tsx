import { useState } from 'react';
import { ActionButton, ButtonRow } from './MechControls';
import { PhasorSim } from './PhasorSim';
import type { SharedValues } from './shm';
import { ShmSim } from './ShmSim';

const DEFAULT_SHARED: SharedValues = { m: 0.5, k: 20, A: 0.1 };

/** Switches between the 2D lab and the 3D phasor; the parent holds the values they share. */
export const ShmLab = () => {
  const [mode, setMode] = useState<'2d' | '3d'>('2d');
  const [shared, setShared] = useState(DEFAULT_SHARED);

  return (
    <div>
      <ButtonRow>
        <ActionButton label={`${mode === '2d' ? '● ' : ''}Reference circle and graphs`} onClick={() => setMode('2d')} />
        <ActionButton label={`${mode === '3d' ? '● ' : ''}3D phasor spiral`} onClick={() => setMode('3d')} />
      </ButtonRow>
      <p>Two ways of seeing the same motion · mass, k and A carry across</p>
      {mode === '2d' ? <ShmSim shared={shared} onShared={setShared} /> : <PhasorSim shared={shared} onShared={setShared} />}
    </div>
  );
};
