import { fmt } from '../../../simulation/format';
import { GRAVITY } from './signed';

const LONGEST_REAL_SECONDS = 10;

export type LiftSettings = { readonly mass: number; readonly height: number; readonly power: number; readonly efficiency: number };

export const liftFigures = ({ mass, height, power, efficiency }: LiftSettings) => {
  const work = mass * GRAVITY * height;
  const useful = power * (efficiency / 100);
  const time = work / useful;

  return { work, useful, time, supplied: power * time, waste: power * time - work };
};

/** The animation runs slower than real time only when the lift is short; long lifts are sped up. */
export const lapseOf = (time: number) => Math.max(1, time / LONGEST_REAL_SECONDS);

export const liftNote = (settings: LiftSettings) => {
  const f = liftFigures(settings);
  const lapse = lapseOf(f.time);
  const base = `Work done on the load $W = Fd = mgh = ${settings.mass}\\times 9.8\\times ${settings.height} = ${fmt(f.work, 3)}\\,\\mathrm{J}$. Only ${Math.round(settings.efficiency)}% of the ${settings.power} W input becomes useful power: $P_{\\text{out}} = ${fmt(f.useful, 3)}\\,\\mathrm{W}$, so $t = \\frac{W}{P} = ${fmt(f.time, 3)}\\,\\mathrm{s}$. The rest, ${fmt(f.waste, 3)} J, is transformed into heat and sound.`;

  return base + (lapse > 1 ? ` (Animation sped up ×${fmt(lapse, 2)}.)` : '');
};

export const liftHud = (elapsed: number, isRunning: boolean) => (isRunning ? `LIFTING · t = ${fmt(elapsed, 3)} s` : elapsed > 0 ? 'DONE' : 'READY');

export type PowerInputs = { readonly mass: number; readonly height: number; readonly time: number; readonly input: number };

/** Each result is null until its inputs are usable, as in the old calculator. */
export const powerCalculation = ({ mass, height, time, input }: PowerInputs) => {
  const work = mass * GRAVITY * height;
  const power = work / time;
  const hasWork = mass > 0 && height >= 0;
  const hasPower = hasWork && time > 0;
  const efficiency = mass > 0 && time > 0 && input > 0 ? (power / input > 1 ? 'over 100%: check the input power' : `${fmt((100 * power) / input, 2)}%`) : null;

  return { work: hasWork ? `${fmt(work)} J` : null, power: hasPower ? `${fmt(power)} W` : null, efficiency };
};
