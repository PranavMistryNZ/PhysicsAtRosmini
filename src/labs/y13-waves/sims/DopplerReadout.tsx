import { shiftOf, wavelengthOf, type Shift } from './dopplerMaths';

export type Heard = { readonly frequency: number; readonly towards: number };

type ReadoutProps = {
  readonly emitted: number;
  readonly soundSpeed: number;
  readonly sourceSpeed: number;
  readonly isMoving: boolean;
  readonly heard: readonly Heard[];
};

const reasonFor = (shift: Shift, isMoving: boolean, towards: number) => {
  if (!isMoving) return 'the source is not moving, so the wavefronts stay evenly spaced.';
  if (shift === 'unchanged') return 'motion is across the line of sight, so no change.';

  const speed = Math.abs(towards).toFixed(0);

  return shift === 'higher' ? `the source is moving towards it at ${speed} m/s along the line between them, so the wavefronts bunch up.` : `the source is moving away from it at ${speed} m/s along the line between them, so the wavefronts spread out.`;
};

export const DopplerReadout = ({ emitted, soundSpeed, sourceSpeed, isMoving, heard }: ReadoutProps) => (
  <>
    Emitted {emitted} Hz (λ = {wavelengthOf(emitted, soundSpeed).toFixed(3)} m), source speed {sourceSpeed} m/s
    {heard.map(({ frequency, towards }, index) => {
      const shift = shiftOf(towards, sourceSpeed);

      return (
        <div key={index}>
          Observer {index + 1}: <strong>{frequency.toFixed(1)} Hz</strong> ({shift}): {reasonFor(shift, isMoving, towards)}
        </div>
      );
    })}
  </>
);
