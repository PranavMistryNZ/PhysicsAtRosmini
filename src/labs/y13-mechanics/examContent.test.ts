import { describe, expect, it } from 'vitest';
import { pickTimedSet } from '../../components/content/examPractice';
import { ceoQuestions } from './ceoQuestions';
import { EXAM_TOPICS, examQuestions } from './examQuestions';
import { spotQuestions } from './spotQuestions';

const g = 9.8;
const G = 6.67e-11;

const orbitMass = 6.0e24;
const orbitRadius = 7.0e6;
const orbitSpeed = Math.sqrt((G * orbitMass) / orbitRadius);
const orbitPeriod = (2 * Math.PI * orbitRadius) / orbitSpeed;
const highOrbitRatio = 2;

const springMass = 0.4;
const springConstant = 64;
const amplitude = 0.05;
const springOmega = Math.sqrt(springConstant / springMass);
const displacement = 0.03;
const springTotal = 0.5 * springConstant * amplitude ** 2;
const springPotential = 0.5 * springConstant * displacement ** 2;

const pendulumPeriod = 2;
const pendulumLength = (g * pendulumPeriod ** 2) / (4 * Math.PI ** 2);

const flywheelTorque = 20 * 0.25;
const flywheelAlpha = flywheelTorque / 0.5;
const flywheelOmega = flywheelAlpha * 3;
const flywheelAngle = 0.5 * flywheelAlpha * 3 ** 2;

const skaterOmega = (3.6 * 2) / 1.2;

type Check = { readonly name: string; readonly part: number; readonly value: number; readonly shown: number; readonly text: string };

const checks: readonly Check[] = [
  { name: 'Linked trolleys', part: 0, value: (2 * 3) / (2 + 1), shown: 2.0, text: '**2.0 m s⁻¹**' },
  { name: 'Linked trolleys', part: 1, value: (1 * ((2 * 3) / 3)) / 0.05, shown: 40, text: '**40 N**' },
  { name: 'Linked trolleys', part: 2, value: 0.5 * 2 * 3 ** 2 - 0.5 * 3 * 2 ** 2, shown: 3.0, text: '**3.0 J**' },
  { name: 'Seat belt', part: 0, value: 70 * 14, shown: 980, text: '**980 N s**' },
  { name: 'Seat belt', part: 0, value: (70 * 14) / 0.2, shown: 4900, text: '**4900 N**' },
  { name: 'Seat belt', part: 1, value: (70 * 14) / 0.02, shown: 4.9e4, text: '**4.9 × 10⁴ N**' },
  { name: 'Humpback bridge', part: 0, value: (900 * 10 ** 2) / 40, shown: 2250, text: '**2250 N**' },
  { name: 'Humpback bridge', part: 0, value: 900 * g - (900 * 10 ** 2) / 40, shown: 6570, text: '**6570 N**' },
  { name: 'Humpback bridge', part: 1, value: Math.sqrt(g * 40), shown: 19.8, text: '**19.8 m s⁻¹**' },
  { name: 'Satellite orbit', part: 0, value: orbitSpeed, shown: 7.56e3, text: '**7.56 × 10³ m s⁻¹**' },
  { name: 'Satellite orbit', part: 1, value: orbitPeriod, shown: 5.82e3, text: '**5.82 × 10³ s**' },
  { name: 'Satellite orbit', part: 2, value: orbitSpeed / Math.sqrt(highOrbitRatio), shown: 5.35e3, text: '**5.35 × 10³ m s⁻¹**' },
  { name: 'Satellite orbit', part: 2, value: orbitPeriod * highOrbitRatio ** 1.5, shown: 1.65e4, text: '**1.65 × 10⁴ s**' },
  { name: 'Flywheel', part: 0, value: flywheelTorque, shown: 5.0, text: '**5.0 N m**' },
  { name: 'Flywheel', part: 0, value: flywheelAlpha, shown: 10, text: '**10 rad s⁻²**' },
  { name: 'Flywheel', part: 1, value: flywheelOmega, shown: 30, text: '**30 rad s⁻¹**' },
  { name: 'Flywheel', part: 1, value: flywheelAngle, shown: 45, text: '**45 rad**' },
  { name: 'Flywheel', part: 2, value: flywheelTorque * flywheelAngle, shown: 225, text: 'Work = τθ = 5.0 × 45 = **225 J**' },
  { name: 'Flywheel', part: 2, value: 0.5 * 0.5 * flywheelOmega ** 2, shown: 225, text: '½ × 0.50 × 30² = **225 J**' },
  { name: 'Skater pulling in arms', part: 0, value: skaterOmega, shown: 6.0, text: '**6.0 rad s⁻¹**' },
  { name: 'Skater pulling in arms', part: 1, value: 0.5 * 1.2 * skaterOmega ** 2 - 0.5 * 3.6 * 2 ** 2, shown: 14.4, text: '**14.4 J**' },
  { name: 'Mass on a spring', part: 0, value: 2 * Math.PI * Math.sqrt(springMass / springConstant), shown: 0.497, text: '**0.497 s**' },
  { name: 'Mass on a spring', part: 0, value: springOmega, shown: 12.6, text: '**12.6 rad s⁻¹**' },
  { name: 'Mass on a spring', part: 1, value: amplitude * springOmega, shown: 0.632, text: '**0.632 m s⁻¹**' },
  { name: 'Mass on a spring', part: 1, value: amplitude * springOmega ** 2, shown: 8.0, text: '**8.0 m s⁻²**' },
  { name: 'Mass on a spring', part: 2, value: springPotential, shown: 0.0288, text: '**0.0288 J**' },
  { name: 'Mass on a spring', part: 2, value: Math.sqrt((2 * (springTotal - springPotential)) / springMass), shown: 0.506, text: '**0.506 m s⁻¹**' },
  { name: 'Pendulum and resonance', part: 0, value: pendulumLength, shown: 0.993, text: '**0.993 m**' },
  { name: 'Pendulum and resonance', part: 1, value: 2 * Math.PI * Math.sqrt(pendulumLength / 1.6), shown: 4.95, text: '**4.95 s**' },
];

describe('exam set numbers', () => {
  it.each(checks)('$name part $part shows $text', ({ name, part, value, shown, text }) => {
    const model = examQuestions.find((question) => question.name === name)?.parts[part]?.model;

    expect(model).toContain(text);
    expect(Math.abs(value - shown) / shown).toBeLessThan(0.005);
  });
});

describe('spot-the-mistake numbers', () => {
  it('shows the reversed momentum of a bouncing ball', () => {
    expect(1.0 * -4.0 - 1.0 * 4.0).toBe(-8.0);
    expect(spotQuestions[0]?.fix).toContain('**−8.0 N s**');
  });

  it('shows the angular acceleration with torque over inertia', () => {
    expect(6.0 / 2.0).toBe(3.0);
    expect(spotQuestions.find((item) => item.fix.includes('**3.0 rad s⁻²**'))).toBeDefined();
  });
});

describe('exam content shape', () => {
  it('has two exam questions, three spot questions and one CEO question for each topic', () => {
    for (const topic of EXAM_TOPICS) expect(examQuestions.filter((question) => question.topic === topic)).toHaveLength(2);
    expect(spotQuestions).toHaveLength(12);
    expect(ceoQuestions).toHaveLength(4);
  });

  it('spreads the marking points across A, M and E', () => {
    for (const { points } of examQuestions) expect(new Set(points.map((point) => point.level))).toEqual(new Set(['A', 'M', 'E']));
  });

  it('gives each CEO question eight sentences, two of them wrong physics with a reason', () => {
    for (const question of ceoQuestions) {
      expect(question.sentences).toHaveLength(8);
      expect(question.sentences.filter((sentence) => sentence.part === 'X' && sentence.why)).toHaveLength(2);
    }
  });

  it('points each spot-the-mistake answer at a real sentence', () => {
    for (const { answer, bad } of spotQuestions) expect(answer[bad]).toBeDefined();
  });

  it('has a timed-set question for every topic', () => {
    expect(pickTimedSet(examQuestions, EXAM_TOPICS).map((question) => question.topic)).toEqual([...EXAM_TOPICS]);
  });
});
