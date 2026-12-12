import { fixed } from '../../../simulation/format';
import { texNumber as n } from '../../../simulation/texNumber';
import type { WorkingStep } from '../../../simulation/WorkingSteps';
import { TAU, withCommas } from './mechCommon';

export const GRAV = 6.67e-11;
export const EARTH = { M: 5.97e24, R: 6.37e6 } as const;
/** Earth turns once in 24 h here, so a 24 h orbit keeps pace with the ground. */
export const DAY_SECONDS = 86400;
export const EARTH_SPIN = TAU / DAY_SECONDS;
export const INCLINATION = (55 * Math.PI) / 180;
export const GEO_TOLERANCE = 0.015;

export const MIN_HEIGHT = 1e5;
export const MAX_HEIGHT = 4e8;
export const ISS_HEIGHT = 4e5;
export const DEFAULT_SLIDER = 0.18;
export const MIN_MASS = 100;
export const MAX_MASS = 5000;
const LOG_MIN = Math.log10(MIN_HEIGHT);
const LOG_MAX = Math.log10(MAX_HEIGHT);
const MAX_POINTS = 40;
const SHORT_PERIOD = 7200;
const MEDIUM_PERIOD = 172800;
const KILOMETRE = 1e3;
const MEGAMETRE = 1e6;
const ANIMATION_SECONDS = 8;
const SECONDS_PER_HOUR = 3600;
const SECONDS_PER_MINUTE = 60;
const GM = GRAV * EARTH.M;

export type OrbitSetup = { readonly slider: number; readonly mass: number; readonly isWithSpin: boolean; readonly isEquatorial: boolean };
export type OrbitPoint = { readonly x: number; readonly y: number; readonly color: string };

/** The slider is logarithmic: 0 to 1 covers the minimum to the maximum height. */
export const heightOf = (slider: number) => Math.pow(10, LOG_MIN + slider * (LOG_MAX - LOG_MIN));
export const sliderOf = (height: number) => (Math.log10(height) - LOG_MIN) / (LOG_MAX - LOG_MIN);

export const formatDistance = (metres: number) => (metres >= MEGAMETRE ? `${withCommas(fixed(metres / KILOMETRE, 0))} km` : `${fixed(metres / KILOMETRE, 0)} km`);
export const formatPeriod = (seconds: number) => (seconds < SHORT_PERIOD ? `${fixed(seconds / 60, 0)} min` : seconds < MEDIUM_PERIOD ? `${fixed(seconds / 3600, 1)} h` : `${fixed(seconds / 86400, 1)} days`);

/** Hours and minutes, or minutes and seconds for a short time. */
export const formatClock = (seconds: number) => {
  const hours = Math.floor(seconds / SECONDS_PER_HOUR);
  const minutes = Math.floor((seconds % SECONDS_PER_HOUR) / SECONDS_PER_MINUTE);
  if (hours > 0) return `${hours} h ${minutes} min`;

  return `${minutes} min ${Math.floor(seconds % SECONDS_PER_MINUTE)} s`;
};

/** A power of ten that makes one orbit last about a few seconds on screen. */
export const speedUpOf = (period: number) => Math.max(1, Math.pow(10, Math.ceil(Math.log10(period / ANIMATION_SECONDS))));

export const speedUpLabel = (speedUp: number) => `x ${withCommas(String(speedUp))}`;

/** Circular orbit at a height above Earth's surface, from Fg = Fc. */
export const orbitOf = (height: number) => {
  const r = EARTH.R + height;
  const v = Math.sqrt(GM / r);

  return { r, v, T: (TAU * r) / v, g: GM / (r * r) };
};

export const gravityOn = (mass: number, r: number) => (GM * mass) / (r * r);

export const pointOf = (setup: OrbitSetup, color: string): OrbitPoint => {
  const { r, T } = orbitOf(heightOf(setup.slider));

  return { x: r ** 3, y: T ** 2, color };
};

export const addPoint = (points: readonly OrbitPoint[], point: OrbitPoint) => [...points, point].slice(-MAX_POINTS);

/** Height above the surface of the orbit whose period is one day. */
export const geostationaryHeight = () => Math.cbrt((GM * DAY_SECONDS * DAY_SECONDS) / (4 * Math.PI * Math.PI)) - EARTH.R;

export const keplerGradient = () => (4 * Math.PI * Math.PI) / GM;

/** The three conditions for a geostationary satellite. */
export const geostationaryCheck = (setup: OrbitSetup) => {
  const { T } = orbitOf(heightOf(setup.slider));
  const isPeriodRight = Math.abs(T / DAY_SECONDS - 1) <= GEO_TOLERANCE;

  return { isEquatorial: setup.isEquatorial, isWithSpin: setup.isWithSpin, isPeriodRight, period: T, isGeostationary: setup.isEquatorial && setup.isWithSpin && isPeriodRight };
};

const yesNo = (isYes: boolean) => (isYes ? '**yes**' : '**no**');

export const geostationaryLines = (setup: OrbitSetup) => {
  const check = geostationaryCheck(setup);

  return [
    `Above the equator: ${yesNo(check.isEquatorial)}. Period 24 h: ${yesNo(check.isPeriodRight)} (yours is ${fixed(check.period / SECONDS_PER_HOUR, 2)} h). Same direction as Earth's spin: ${yesNo(check.isWithSpin)}.`,
    check.isGeostationary ? '**Geostationary**: the ground marker stays under the satellite.' : 'Not geostationary yet: the ground marker drifts away from the satellite.',
  ];
};

const yourOrbitText = (setup: OrbitSetup) => {
  const check = geostationaryCheck(setup);
  const gapHours = (check.period - DAY_SECONDS) / SECONDS_PER_HOUR;
  const period = check.isPeriodRight
    ? `Your period of $${n(check.period / SECONDS_PER_HOUR)}\\ \\text{h}$ is 24 h, so you are at the geostationary radius.`
    : `Your period of $${n(check.period / SECONDS_PER_HOUR)}\\ \\text{h}$ is $${n(Math.abs(gapHours))}\\ \\text{h}$ ${gapHours < 0 ? 'shorter' : 'longer'} than 24 h: go ${gapHours < 0 ? 'higher' : 'lower'}.`;
  const plane = check.isEquatorial ? '' : ' The orbit is inclined, so the satellite is not always above the equator and cannot stay over one place.';
  const direction = check.isWithSpin ? '' : ' It moves against the spin of the Earth, so it sweeps over the ground faster instead of staying still.';

  return `${period}${plane}${direction}`;
};

/** Exam working for a circular orbit of Earth at the height and satellite mass the student chose. */
export const orbitWorking = (setup: OrbitSetup): WorkingStep[] => {
  const height = heightOf(setup.slider);
  const { r, v, T } = orbitOf(height);
  const geoRadius = EARTH.R + geostationaryHeight();
  const gradient = keplerGradient();
  const gm = n(GM);

  return [
    { title: 'Gravity is the centripetal force', text: `$F_{g} = F_{c}$, so $\\frac{GMm}{r^{2}} = \\frac{mv^{2}}{r}$. For your $m = ${n(setup.mass)}\\ \\text{kg}$ the force is $F_{g} = \\frac{${n(GRAV)} \\times ${n(EARTH.M)} \\times ${n(setup.mass)}}{(${n(r)})^{2}} = ${n(gravityOn(setup.mass, r))}\\ \\text{N}$. The $m$ cancels.` },
    { title: 'Orbital speed', text: `$r = R + h = ${n(EARTH.R)} + ${n(height)} = ${n(r)}\\ \\text{m}$. $v = \\sqrt{\\frac{GM}{r}} = \\sqrt{\\frac{${gm}}{${n(r)}}} = ${n(v)}\\ \\text{m s}^{-1}$. The speed does not depend on the mass of the satellite.` },
    { title: 'Period', text: `$T = \\frac{2\\pi r}{v} = \\frac{2\\pi \\times ${n(r)}}{${n(v)}} = ${n(T)}\\ \\text{s} = ${n(T / SECONDS_PER_HOUR)}\\ \\text{h}$.` },
    {
      title: 'Kepler derivation',
      text: `Write $v$ two ways: $v^{2} = \\frac{GM}{r}$ from $F_{g} = F_{c}$, and $v = \\frac{2\\pi r}{T}$. Equate: $\\frac{4\\pi^{2}r^{2}}{T^{2}} = \\frac{GM}{r}$. Rearrange: $T^{2} = \\frac{4\\pi^{2}}{GM}r^{3}$. Check: $\\frac{T^{2}}{r^{3}} = ${n(T ** 2 / r ** 3)}$ and $\\frac{4\\pi^{2}}{GM} = ${n(gradient)}\\ \\text{s}^{2}\\text{m}^{-3}$, the gradient of the $T^{2}$ against $r^{3}$ graph.`,
    },
    { title: 'Geostationary orbit', text: `$T = 24\\ \\text{h} = ${n(DAY_SECONDS)}\\ \\text{s}$, so $r^{3} = \\frac{GMT^{2}}{4\\pi^{2}}$ and $r = \\sqrt[3]{\\frac{${gm} \\times (${n(DAY_SECONDS)})^{2}}{4\\pi^{2}}} = ${n(geoRadius)}\\ \\text{m}$. Height $h = r - R = ${n(geoRadius)} - ${n(EARTH.R)} = ${n(geoRadius - EARTH.R)}\\ \\text{m}$, about $${n((geoRadius - EARTH.R) / KILOMETRE)}\\ \\text{km}$.` },
    { title: 'Your orbit', text: yourOrbitText(setup) },
    { title: 'Exam tip', text: 'A geostationary satellite must be above the equator, have a period of 24 h and move in the same direction as the Earth spins. State all three. A higher orbit is slower and has a longer period.' },
  ];
};
