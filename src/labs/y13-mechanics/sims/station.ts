import { texNumber } from '../../../simulation/texNumber';
import type { WorkingStep } from '../../../simulation/WorkingSteps';
import { G0 } from './mechCommon';
import { TAU } from './mechCommon';

export const FULL_RADIUS = 50;
export const RING_MASS = 1000;
export const CREW_MASS = 100;
export const CREW_COUNT = 4;
export const WALK_SPEED = 1.5;
/** Spin that gives one Earth gravity at the rim of the full-size station. */
export const START_OMEGA = Math.sqrt(G0 / FULL_RADIUS);

/** Every length is in metres from the axis. The ring is on massless spokes. */
export type Station = {
  readonly radius: number;
  readonly crew: readonly number[];
  readonly astronaut: number;
  readonly isWalkingAgainstSpin: boolean;
};

export const initialStation = (): Station => ({ radius: FULL_RADIUS, crew: Array.from({ length: CREW_COUNT }, () => FULL_RADIUS), astronaut: FULL_RADIUS, isWalkingAgainstSpin: false });

export const inertiaOf = ({ radius, crew }: Station) => RING_MASS * radius * radius + crew.reduce((sum, r) => sum + CREW_MASS * r * r, 0);

/** Nothing outside the station pushes it round, so L stays at its starting value. */
export const ANGULAR_MOMENTUM = inertiaOf(initialStation()) * START_OMEGA;

export const omegaOf = (station: Station) => ANGULAR_MOMENTUM / inertiaOf(station);

export const kineticOf = (station: Station) => (ANGULAR_MOMENTUM * ANGULAR_MOMENTUM) / (2 * inertiaOf(station));

/** Walking against the spin lowers the astronaut's speed in space, so less centripetal acceleration is needed. */
export const apparentGravity = (station: Station) => {
  const { astronaut: r, isWalkingAgainstSpin } = station;
  if (r === 0) return 0;

  const speed = omegaOf(station) * r - (isWalkingAgainstSpin ? WALK_SPEED : 0);

  return (speed * speed) / r;
};

/** The whole station shrunk: every length scales, so the crew keep their place on the spokes. */
export const withRadius = (station: Station, radius: number): Station => {
  const scale = radius / station.radius;

  return { ...station, radius, crew: station.crew.map((r) => r * scale), astronaut: station.astronaut * scale };
};

export const turn = (angle: number, station: Station, seconds: number) => (angle + omegaOf(station) * seconds) % TAU;

const crewSum = (station: Station) => station.crew.map((r) => `${texNumber(CREW_MASS)} \\times ${texNumber(r)}^{2}`).join(' + ');

/** Exam working for the station as it is now, measured against the full-size start. */
export const stationWorking = (station: Station): WorkingStep[] => {
  const start = initialStation();
  const inertia = inertiaOf(station);
  const omega = omegaOf(station);
  const startKinetic = kineticOf(start);
  const kinetic = kineticOf(station);
  const halved = withRadius(station, station.radius / 2);
  const gravity = apparentGravity(station);

  return [
    { title: 'Rotational inertia', text: `$I = M R^{2} + \\Sigma m r^{2} = ${texNumber(RING_MASS)} \\times ${texNumber(station.radius)}^{2} + ${crewSum(station)} = ${texNumber(inertia)}\\,\\mathrm{kg\\,m^{2}}$.` },
    { title: 'Angular momentum', text: `At the start $L = I\\omega = ${texNumber(inertiaOf(start))} \\times ${texNumber(START_OMEGA)} = ${texNumber(ANGULAR_MOMENTUM)}\\,\\mathrm{kg\\,m^{2}\\,s^{-1}}$. No external torque, so $L$ stays this value.` },
    { title: 'New spin', text: `$\\omega = \\dfrac{L}{I} = \\dfrac{${texNumber(ANGULAR_MOMENTUM)}}{${texNumber(inertia)}} = ${texNumber(omega)}\\,\\mathrm{rad\\,s^{-1}}$ (it was $${texNumber(START_OMEGA)}\\,\\mathrm{rad\\,s^{-1}}$).` },
    { title: 'Kinetic energy', text: `$E_k = \\tfrac{1}{2}I\\omega^{2} = ${texNumber(kinetic)}\\,\\mathrm{J}$ against $${texNumber(startKinetic)}\\,\\mathrm{J}$ at the start. The difference, $${texNumber(kinetic - startKinetic)}\\,\\mathrm{J}$, is the work the crew do moving in or out.` },
    {
      title: 'Apparent gravity',
      text: `At $r = ${texNumber(station.astronaut)}\\,\\mathrm{m}$: $g' = ${station.isWalkingAgainstSpin ? `\\dfrac{(\\omega r - u)^{2}}{r} = \\dfrac{(${texNumber(omega * station.astronaut)} - ${texNumber(WALK_SPEED)})^{2}}{${texNumber(station.astronaut)}}` : `\\omega^{2} r = ${texNumber(omega)}^{2} \\times ${texNumber(station.astronaut)}`} = ${texNumber(gravity)}\\,\\mathrm{m\\,s^{-2}}$, which is $${texNumber(gravity / G0)}$ times Earth's $g =${texNumber(G0)}\\,\\mathrm{m\\,s^{-2}}$.`,
    },
    { title: 'Halve the radius', text: `Every length halves, so $I \\propto r^{2}$ gives $I_{2} = ${texNumber(inertiaOf(halved))}\\,\\mathrm{kg\\,m^{2}}$, a quarter. $L$ is the same, so $\\omega_{2} = ${texNumber(omegaOf(halved))}\\,\\mathrm{rad\\,s^{-1}}$ (four times) and $E_k$ is four times: $${texNumber(kineticOf(halved))}\\,\\mathrm{J}$.` },
    { title: 'Exam tip', text: 'Use $L = I\\omega$ constant, then $E_k = \\tfrac{1}{2}I\\omega^{2}$. When $I$ falls, $\\omega$ rises and $E_k$ rises: the energy comes from work done pulling in.' },
  ];
};
