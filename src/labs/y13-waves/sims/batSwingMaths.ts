import { texNumber } from '../../../simulation/texNumber';
import type { WorkingStep } from '../../../simulation/WorkingSteps';
import { SOUND_SPEED } from './dopplerGraphMaths';

export type BatCall = 'fixed' | 'lowers';

const GRAVITY = 9.8;

/** Rest frequency of a moustached bat's call. */
export const REST_KHZ = 61;

const swingFrequency = (length: number) => Math.sqrt(GRAVITY / length);

export const swingPeriod = (length: number) => (2 * Math.PI) / swingFrequency(length);

/** Distance from the lowest point, positive towards the wall. */
export const swingOffset = (length: number, amplitude: number, time: number) => amplitude * Math.sin(swingFrequency(length) * time);

/** Velocity of the bat, positive towards the wall. */
export const swingVelocity = (length: number, amplitude: number, time: number) => amplitude * swingFrequency(length) * Math.cos(swingFrequency(length) * time);

/** Call pitch in kHz for a bat moving at `velocity` towards the wall. */
export const callKhz = (call: BatCall, velocity: number) => (call === 'fixed' ? REST_KHZ : (REST_KHZ * (SOUND_SPEED - velocity)) / (SOUND_SPEED + velocity));

/** Pitch the stationary wall hears from a moving source. */
export const wallKhz = (call: number, velocity: number) => (call * SOUND_SPEED) / (SOUND_SPEED - velocity);

/** Pitch the bat hears from the wall's echo: a moving observer. */
export const echoKhz = (wall: number, velocity: number) => (wall * (SOUND_SPEED + velocity)) / SOUND_SPEED;

export const echoOf = (call: BatCall, velocity: number) => echoKhz(wallKhz(callKhz(call, velocity), velocity), velocity);

/** Call and echo, in kHz, against time. */
export const batTrace = (call: BatCall, length: number, amplitude: number, fromTime: number, toTime: number, samples: number) => {
  const times = Array.from({ length: samples + 1 }, (_, index) => fromTime + ((toTime - fromTime) * index) / samples);
  const velocities = times.map((time) => swingVelocity(length, amplitude, time));

  return {
    call: times.map((time, index) => [time, callKhz(call, velocities[index] ?? 0)] as const),
    echo: times.map((time, index) => [time, echoOf(call, velocities[index] ?? 0)] as const),
  };
};

/** Exam-style working for the wall and the echo, from the current swing speed. */
export const batWorking = (call: BatCall, velocity: number): WorkingStep[] => {
  const c = texNumber(SOUND_SPEED, 3);
  const v = velocity < 0 ? `(${texNumber(velocity, 3)})` : texNumber(velocity, 3);
  const sent = callKhz(call, velocity);
  const wall = wallKhz(sent, velocity);
  const f0 = texNumber(REST_KHZ, 3);

  return [
    {
      title: 'Wall hears',
      text: `The bat is a moving source (in the syllabus). $f_w = \\frac{f_c\\,c}{c - v} = \\frac{${texNumber(sent, 5)} \\times ${c}}{${c} - ${v}} = ${texNumber(wall, 5)}$ kHz.`,
    },
    {
      title: 'Bat hears the echo',
      text: `The bat is a moving observer (beyond the exam). $f_e = \\frac{f_w\\,(c + v)}{c} = \\frac{${texNumber(wall, 5)} \\times (${c} + ${v})}{${c}} = ${texNumber(echoKhz(wall, velocity), 5)}$ kHz.`,
    },
    {
      title: 'Compensation',
      text: `Calling at $f_c = f_0\\,\\frac{c - v}{c + v}$ makes $f_e = f_0 = ${f0}$ kHz at every speed, because the two shifts cancel.`,
    },
  ];
};
