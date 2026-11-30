import { fmt } from '../../../simulation/format';

export type Setting = 'river' | 'plane';

type Range = { readonly min: number; readonly max: number; readonly step: number; readonly start: number };

type SettingConfig = {
  readonly crossing: number;
  readonly distanceUnit: string;
  readonly speedUnit: string;
  readonly speed: Range;
  readonly current: Range;
  readonly speedLabel: string;
  readonly currentLabel: string;
  readonly destination: string;
  readonly craft: string;
  readonly flow: string;
  readonly headingLabel: string;
};

export const SETTINGS: Readonly<Record<Setting, SettingConfig>> = {
  river: {
    crossing: 60,
    distanceUnit: 'm',
    speedUnit: 'm s⁻¹',
    speed: { min: 1, max: 5, step: 0.1, start: 4 },
    current: { min: 0, max: 3, step: 0.1, start: 3 },
    speedLabel: 'Boat speed through the water',
    currentLabel: 'River current',
    destination: 'jetty',
    craft: 'boat',
    flow: 'current',
    headingLabel: 'Heading (0° = straight across, − = upstream)',
  },
  plane: {
    crossing: 120,
    distanceUnit: 'km',
    speedUnit: 'km h⁻¹',
    speed: { min: 80, max: 250, step: 10, start: 200 },
    current: { min: 0, max: 100, step: 5, start: 60 },
    speedLabel: 'Airspeed',
    currentLabel: 'Crosswind (blowing east)',
    destination: 'airport',
    craft: 'plane',
    flow: 'wind',
    headingLabel: 'Heading (0° = due north, − = into the wind)',
  },
};

const TARGET_FRACTIONS = [0, 0, -0.25, 0.3, 0.5, -0.4];
const TARGET_TOLERANCE = 0.05;
const NEARLY_OPPOSITE = 0.05;

export const motionOf = (setting: Setting, speed: number, current: number, headingDeg: number) => {
  const { crossing } = SETTINGS[setting];
  const heading = (headingDeg * Math.PI) / 180;
  const vx = current + speed * Math.sin(heading);
  const vy = speed * Math.cos(heading);

  return { heading, vx, vy, time: crossing / vy, drift: (vx * crossing) / vy };
};

export type Motion = ReturnType<typeof motionOf>;

/** The plane's time is in hours, shown in minutes. */
export const timeText = (setting: Setting, time: number) => (setting === 'river' ? `${fmt(time)} s` : `${fmt(time * 60)} min`);

export const headingText = (setting: Setting, degrees: number) => {
  const isRiver = setting === 'river';
  if (degrees === 0) return isRiver ? '0° (straight across)' : '0° (due north)';

  return `${Math.abs(degrees)}° ${degrees < 0 ? (isRiver ? 'upstream' : 'into the wind') : isRiver ? 'downstream' : 'downwind'}`;
};

export const travelDirection = (setting: Setting, vx: number, vy: number) => {
  const angle = (Math.atan2(Math.abs(vx), vy) * 180) / Math.PI;
  const isRiver = setting === 'river';
  if (Math.abs(vx) < 1e-6) return isRiver ? 'straight across' : 'due north';

  return `${fmt(angle, 2)}° ${isRiver ? `${vx > 0 ? 'downstream' : 'upstream'} of straight across` : `${vx > 0 ? 'east' : 'west'} of north`}`;
};

export const landingText = (setting: Setting, drift: number) => {
  const { crossing, distanceUnit } = SETTINGS[setting];
  if (Math.abs(drift) < NEARLY_OPPOSITE * (crossing / 60)) return 'directly opposite';
  const side = drift > 0 ? (setting === 'river' ? 'downstream' : 'east') : setting === 'river' ? 'upstream' : 'west';

  return `${fmt(Math.abs(drift))} ${distanceUnit} ${side}`;
};

export const pickTarget = (setting: Setting, random: () => number = Math.random) => Math.round((TARGET_FRACTIONS[Math.floor(random() * TARGET_FRACTIONS.length)] ?? 0) * SETTINGS[setting].crossing);

export const challengeText = (setting: Setting, target: number) => {
  const { destination, distanceUnit } = SETTINGS[setting];
  const where = target === 0 ? 'directly opposite' : `${Math.abs(target)} ${distanceUnit}${target > 0 ? ' downstream' : ' upstream'}`;

  return `Challenge: reach the ${destination} ${where}. Set the heading, then press GO.`;
};

export const verdictOf = (setting: Setting, drift: number, target: number) => {
  const { crossing, distanceUnit, destination } = SETTINGS[setting];
  const miss = drift - target;
  const isOnTarget = Math.abs(miss) <= crossing * TARGET_TOLERANCE;
  if (isOnTarget) return { isOnTarget, text: `On target. You landed ${fmt(Math.abs(miss), 2)} ${distanceUnit} from the ${destination}.` };
  const side = miss > 0 ? (setting === 'river' ? 'too far downstream' : 'too far east') : setting === 'river' ? 'too far upstream' : 'too far west';

  return { isOnTarget, text: `Missed by ${fmt(Math.abs(miss), 2)} ${distanceUnit} (${side}). Use the vector triangle: the sideways drift is (sideways velocity) × (crossing time).` };
};

/** The sentence under the lab, with `$..$` maths. */
export const crossingNote = (setting: Setting, speed: number, current: number, headingDeg: number) => {
  const { crossing, craft, flow, speedUnit } = SETTINGS[setting];
  const motion = motionOf(setting, speed, current, headingDeg);
  const sinNeed = current / speed;
  if (current === 0) return `No ${flow}: the ${craft} goes where it points.`;
  if (Math.abs(motion.heading) < 1e-6) return `Pointing straight across gives the quickest crossing: $t = \\frac{${crossing}}{${fmt(speed)}}$ = ${timeText(setting, motion.time)}. The ${flow} carries it ${fmt(motion.drift)} ${SETTINGS[setting].distanceUnit} sideways.`;
  if (sinNeed <= 1 && Math.abs(motion.vx) < 0.02 * speed) {
    return `The upstream part of the velocity cancels the ${flow} exactly ($\\sin\\theta = \\frac{${fmt(current)}}{${fmt(speed)}}$), so it travels straight across. It takes longer because only ${fmt(motion.vy)} ${speedUnit} is left for crossing.`;
  }
  const ending =
    sinNeed > 1
      ? `The ${flow} is faster than the ${craft}, so it can't reach the point directly opposite.`
      : `To land directly opposite, aim ${fmt((Math.asin(sinNeed) * 180) / Math.PI, 2)}° ${setting === 'river' ? 'upstream' : 'into the wind'}.`;

  return `Only the across part, ${fmt(motion.vy)} ${speedUnit}, gets it to the other side, so the crossing takes ${timeText(setting, motion.time)}. ${ending}`;
};
