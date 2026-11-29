import { describe, expect, it, vi } from 'vitest';
import { checkAnswer } from './checkAnswer';
import { ExpressionError } from './ExpressionError';
import { rearrangeFormulas, type RearrangeFormula } from './formulas';

const formulaNamed = (id: string) => {
  const formula = rearrangeFormulas.find((candidate) => candidate.id === id);
  if (!formula) throw new Error(`no formula ${id}`);

  return formula;
};

const messageFor = (formula: RearrangeFormula, target: string, text: string) => {
  const result = checkAnswer(formula, target, text);
  if (result.kind !== 'incorrect') throw new Error(`"${text}" was accepted for ${target}`);

  return result.message;
};

const isAccepted = (id: string, target: string, text: string) => checkAnswer(formulaNamed(id), target, text).kind === 'correct';

describe('checkAnswer accepts', () => {
  it('any equivalent form, with or without the left-hand side', () => {
    const lens = formulaNamed('lens');

    expect(checkAnswer(lens, 'd_o', '1/(1/f - 1/d_i)').kind).toBe('correct');
    expect(checkAnswer(lens, 'd_o', 'd_o = f d_i/(d_i - f)').kind).toBe('correct');
    expect(checkAnswer(lens, 'd_o', 'do=f*di/(di-f)').kind).toBe('correct');
  });

  it('hands back the expression it read so the page can show it', () => {
    const result = checkAnswer(formulaNamed('ohm'), 'R', 'V/I');

    expect(result).toMatchObject({ kind: 'correct', expression: { kind: 'binary', operator: '/' } });
  });
});

describe('checkAnswer tolerance', () => {
  it('does not accept the other wavelength for a wavelength that is smaller than the tolerance', () => {
    expect(isAccepted('lratio', 'λ_1', 'λ_2')).toBe(false);
  });

  it('still accepts the right answer for that wavelength', () => {
    expect(isAccepted('lratio', 'λ_1', 'n_2 λ_2/n_1')).toBe(true);
  });

  it('accepts a correct answer for a variable generated very close to zero', () => {
    vi.spyOn(Math, 'random').mockReturnValue(1e-14);

    expect(isAccepted('vfin', 'v_i', 'v_f - a t')).toBe(true);
  });

  it('still rejects a wrong answer for a variable generated very close to zero', () => {
    vi.spyOn(Math, 'random').mockReturnValue(1e-14);

    expect(isAccepted('vfin', 'v_i', 'v_f - a t + 0.000000001')).toBe(false);
  });
});

describe('checkAnswer feedback', () => {
  it('says when the sign is wrong', () => {
    expect(messageFor(formulaNamed('acc'), 'Δt', '-Δv/a')).toBe('So close: the sign is wrong. Check each step where you moved a term or a minus sign.');
  });

  it('says when the answer is upside down', () => {
    expect(messageFor(formulaNamed('ohm'), 'R', 'I/V')).toBe('Your answer is upside down: the top and bottom have been swapped.');
  });

  it('says when the answer is squared', () => {
    expect(messageFor(formulaNamed('ek'), 'v', '2E/m')).toBe("You've found the square of the answer. Square root the whole side as the last step.");
  });

  it('says when the answer is square-rooted', () => {
    expect(messageFor(formulaNamed('fma'), 'a', 'sqrt(F/m)')).toBe("You've square-rooted something that wasn't squared.");
  });

  it('names the constant factor when the answer is out by one', () => {
    expect(messageFor(formulaNamed('ek'), 'v', 'sqrt(E/m)')).toBe('Nearly: your answer is out by a constant factor (× 0.707). Check any 2s or ½s.');
  });

  it('says when the variable being solved for is still in the answer', () => {
    expect(messageFor(formulaNamed('vfin'), 't', '(v_f - v_i)/a - t')).toBe('Your answer still contains t. The variable you are solving for must end up on its own on the left.');
    expect(messageFor(formulaNamed('vfin'), 'v_i', 'v_i')).toBe('Your answer still contains vi. The variable you are solving for must end up on its own on the left.');
  });

  it('says when the left-hand side is not the variable being solved for', () => {
    expect(messageFor(formulaNamed('ohm'), 'R', 'V = V/I')).toBe('Only type the right-hand side. The left side is already written for you.');
    expect(checkAnswer(formulaNamed('ohm'), 'R', 'R = V/I').kind).toBe('correct');
  });

  it('ignores a left side that is empty or cannot be read, as the old checker did', () => {
    expect(isAccepted('ohm', 'R', '= V/I')).toBe(true);
    expect(isAccepted('ohm', 'R', '1.2.3 = V/I')).toBe(true);
  });

  it('says when the answer divides by zero', () => {
    expect(messageFor(formulaNamed('ohm'), 'R', 'V/(I - I)')).toBe(
      "Your expression can't be worked out (it divides by zero or square-roots a negative number). Check the order of the terms.",
    );
  });

  it('gives the parser message for text it cannot read', () => {
    expect(messageFor(formulaNamed('ohm'), 'R', 'V/1.2.3')).toBe('"1.2.3" is not a number.');
    expect(messageFor(formulaNamed('ohm'), 'R', '')).toBe('Type an expression first.');
  });

  it('gives the message of a typed trap for the formula', () => {
    expect(messageFor(formulaNamed('rpar'), 'R_1', 'R_T - R_2')).toBe("You can't flip each term separately. Subtract first, then take the reciprocal of the whole side.");
  });

  it('reminds students to bracket a product on the bottom', () => {
    expect(messageFor(formulaNamed('epe'), 'q', 'ΔE/E d')).toBe('Check your brackets: when you divide by two things multiplied together, put them in brackets: …/(E d).');
  });

  it('gives no trap message for an extra challenge', () => {
    expect(messageFor(formulaNamed('rpar'), 'R_2', 'R_T - R_1')).toBe('Not quite. Try again, or open a hint.');
  });

  it('does not hide a text error in the formula data', () => {
    const brokenTrap: RearrangeFormula = { ...formulaNamed('ohm'), traps: [{ expression: 'V/', message: 'never shown' }] };

    expect(() => checkAnswer(brokenTrap, 'R', 'V*I')).toThrow(ExpressionError);
  });
});
