import { describe, expect, it } from 'vitest';
import { MISSING_MASS_CASES, POWER_CASES, REACTIONS, checkAnswer, missingMassSteps, parseMassesE27, powerSteps, reactionSteps, type Step } from './massEnergy';

const stepNamed = (steps: readonly Step[], id: string) => steps.find((step) => step.id === id)!;
const stepFor = (expected: number, figures: number): Step => ({ id: 'x', prompt: '', unit: '', expected, figures, working: '' });

const fission = REACTIONS.find(({ id }) => id === 'fission-ba')!;
const fusion = REACTIONS.find(({ id }) => id === 'fusion')!;

describe('mass lost calculator', () => {
  it('finds the fission mass lost and energy printed on the energy pages', () => {
    const steps = reactionSteps(fission.before, fission.after);

    expect(checkAnswer('3.09e-28', stepNamed(steps, 'lost'))).toBe('correct');
    expect(checkAnswer('2.78e-11', stepNamed(steps, 'energy'))).toBe('correct');
  });

  it('finds the fusion mass lost printed on the energy pages', () => {
    expect(checkAnswer('3.135e-29', stepNamed(reactionSteps(fusion.before, fusion.after), 'lost'))).toBe('correct');
  });

  it('asks for the energy supplied when the products are heavier', () => {
    const energy = stepNamed(reactionSteps(parseMassesE27('1'), parseMassesE27('1.5')), 'energy');

    expect(energy.prompt).toContain('supplied');
    expect(energy.working).toContain('more mass than the reactants');
  });

  it('reads custom masses separated by spaces or commas and drops words', () => {
    expect(parseMassesE27('3.34, 5.01 x').map(([, mass]) => mass)).toEqual([3.34e-27, 5.01e-27]);
  });
});

describe('answer checking', () => {
  it('accepts an answer within the last significant figure', () => {
    expect(checkAnswer('3.09e-28', stepFor(3.0914e-28, 3))).toBe('correct');
    expect(checkAnswer('3.09 x 10^-28', stepFor(3.0914e-28, 3))).toBe('correct');
  });

  it('rejects an answer more than one unit of the last figure away', () => {
    expect(checkAnswer('3.5e-28', stepFor(3.0914e-28, 3))).toBe('incorrect');
  });

  it('rejects the wrong sign', () => {
    expect(checkAnswer('2.06e-30', stepFor(-2.06e-30, 3))).toBe('incorrect');
  });

  it('tells a blank box from text that is not a number', () => {
    expect(checkAnswer('  ', stepFor(1, 3))).toBe('empty');
    expect(checkAnswer('lots', stepFor(1, 3))).toBe('invalid');
  });
});

describe('power mode', () => {
  it('finds energy, reaction rate, mass per second and efficiency for the reactor example', () => {
    const steps = powerSteps(POWER_CASES[0]!);

    expect(checkAnswer('8.64e12', stepNamed(steps, 'energy'))).toBe('correct');
    expect(checkAnswer('8.28e19', stepNamed(steps, 'rate'))).toBe('correct');
    expect(checkAnswer('2.67e-8', stepNamed(steps, 'massRate'))).toBe('correct');
    expect(checkAnswer('33.3', stepNamed(steps, 'efficiency'))).toBe('correct');
  });

  it('leaves out efficiency when no electrical power is given', () => {
    expect(powerSteps(POWER_CASES[1]!).map(({ id }) => id)).not.toContain('efficiency');
  });

  it('gives no steps until the inputs are numbers', () => {
    expect(powerSteps({ ...POWER_CASES[0]!, powerW: '' })).toEqual([]);
  });
});

describe('missing mass mode', () => {
  const realMassesKg: Readonly<Record<string, number>> = { 'He-4': 6.64648e-27, 'Kr-92': 152.647e-27, 'O-17': 28.2273e-27 };

  it.each(MISSING_MASS_CASES)('recovers the real mass in the $label question', (missing) => {
    const unknown = stepNamed(missingMassSteps(missing), 'unknown');

    expect(checkAnswer(String(realMassesKg[missing.unknownName]), unknown)).toBe('correct');
  });

  it('adds the mass difference when energy is supplied', () => {
    const steps = missingMassSteps(MISSING_MASS_CASES.find(({ isReleased }) => !isReleased)!);

    expect(stepNamed(steps, 'after').expected).toBeGreaterThan(stepNamed(steps, 'before').expected);
  });
});
