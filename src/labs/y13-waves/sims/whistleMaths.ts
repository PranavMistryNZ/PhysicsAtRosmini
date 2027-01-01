import { circlePoint, circleVelocity, dopplerAhead, dopplerBehind, heardFrequency, type Vector } from './dopplerMaths';
import { SOUND_SPEED } from './dopplerGraphMaths';

export type WhistleSettings = {
  readonly radius: number;
  readonly turnsPerSecond: number;
  readonly frequency: number;
  readonly distance: number;
};

const HAND: Vector = { x: 0, y: 0 };

const SAMPLES_PER_TURN = 360;

export const whistleSpeed = ({ radius, turnsPerSecond }: WhistleSettings) => 2 * Math.PI * radius * turnsPerSecond;

/** Where the whistle is and how it moves at `time`, starting on the +x axis. */
export const whistleAt = (settings: WhistleSettings, time: number) => {
  const angle = 2 * Math.PI * settings.turnsPerSecond * time;

  return { position: circlePoint(HAND, settings.radius, angle), velocity: circleVelocity(whistleSpeed(settings), angle) };
};

export const observerOf = ({ distance }: WhistleSettings): Vector => ({ x: distance, y: 0 });

/** Frequency heard for the sound the whistle emits at `emitTime`. */
export const heardAt = (settings: WhistleSettings, emitTime: number) => {
  const { position, velocity } = whistleAt(settings, emitTime);

  return heardFrequency(settings.frequency, SOUND_SPEED, velocity, position, observerOf(settings));
};

/** Time the sound emitted at `emitTime` reaches the observer. */
export const arrivalTime = (settings: WhistleSettings, emitTime: number) => {
  const { position } = whistleAt(settings, emitTime);
  const observer = observerOf(settings);

  return emitTime + Math.hypot(observer.x - position.x, observer.y - position.y) / SOUND_SPEED;
};

/** Heard frequency against arrival time, for sound emitted between the two emission times. */
export const heardCurve = (settings: WhistleSettings, fromEmit: number, toEmit: number, samples: number): (readonly [number, number])[] =>
  Array.from({ length: samples + 1 }, (_, index) => {
    const emitTime = fromEmit + ((toEmit - fromEmit) * index) / samples;

    return [arrivalTime(settings, emitTime), heardAt(settings, emitTime)] as const;
  });

/** Frequencies heard at the observer for a whistle going straight towards and straight away from it. */
export const heardLimits = (settings: WhistleSettings) => {
  const speed = whistleSpeed(settings);

  return { high: dopplerAhead(settings.frequency, SOUND_SPEED, speed), low: dopplerBehind(settings.frequency, SOUND_SPEED, speed) };
};

/** Highest and lowest frequency actually heard over one turn. */
export const heardRange = (settings: WhistleSettings) => {
  const turnSeconds = 1 / settings.turnsPerSecond;
  const heard = heardCurve(settings, 0, turnSeconds, SAMPLES_PER_TURN).map(([, frequency]) => frequency);

  return { max: Math.max(...heard), min: Math.min(...heard) };
};
