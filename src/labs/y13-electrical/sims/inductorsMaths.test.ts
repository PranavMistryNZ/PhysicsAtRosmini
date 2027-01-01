import { describe, expect, it } from 'vitest';
import { lineLoss, lossPercent, percentLabel } from './gridMaths';
import { inductorCurrent, lrWorking, maxCurrent, timeConstant } from './lrMaths';
import { LAMP_VOLTS, closedCurrent, collapseEmf, collapseSeconds, diodeCurrent, isLit, steadyCurrent } from './offMaths';
import { dcTrace, fluxFraction, transformerOutputs, transformerType, turnsDrawn, txWorking, type TxParams } from './txMaths';

const lr = { emf: 12, henries: 2, ohms: 15, innerOhms: 5 };
const off = { emf: 3, henries: 5, ohms: 20 };
const tx: TxParams = { isAc: true, primaryVolts: 230, primaryTurns: 1000, secondaryTurns: 50, loadOhms: 10, efficiency: 1 };

describe('LR circuit maths', () => {
  it('rises to 63% of the maximum current after one time constant', () => {
    const tau = timeConstant(lr);
    const amps = inductorCurrent({ pos: 'A', t: tau, startAmps: 0 }, lr);

    expect(amps / maxCurrent(lr)).toBeCloseTo(1 - Math.exp(-1), 6);
  });

  it('decays to 37% of the starting current after one time constant on B', () => {
    const amps = inductorCurrent({ pos: 'B', t: timeConstant(lr), startAmps: 0.6 }, lr);

    expect(amps).toBeCloseTo(0.6 * Math.exp(-1), 6);
  });
});

describe('LR working', () => {
  it('uses the total resistance for tau and the 63% method for the currents', () => {
    const text = lrWorking(lr).map((step) => step.text).join('\n');

    expect(text).toContain('= 0.1$ s');
    expect(text).toContain('= 0.6$ A');
    expect(text).toContain('0.378');
    expect(text).toContain('0.518');
    expect(text).toContain('0.57');
    expect(text).toContain('= 0.36$ J');
  });
});

describe('switching off maths', () => {
  it('lights the neon only when the collapse is fast enough', () => {
    const steady = steadyCurrent(off);

    expect(isLit(collapseEmf(off, steady, collapseSeconds(0)))).toBe(true);
    expect(isLit(collapseEmf(off, steady, collapseSeconds(3)))).toBe(false);
    expect(LAMP_VOLTS).toBe(80);
  });

  it('gives 750 V for 5 H and 0.15 A collapsing in 1 ms', () => {
    expect(collapseEmf(off, 0.15, 1e-3)).toBeCloseTo(750, 6);
  });

  it('relaxes towards emf over r when closed and decays with the diode', () => {
    expect(closedCurrent(off, 0, 1000)).toBeCloseTo(0.15, 6);
    expect(diodeCurrent(off, 0.15, 0)).toBe(0.15);
    expect(diodeCurrent(off, 0.15, 10)).toBeLessThan(0.15);
  });
});

describe('transformer maths', () => {
  it('steps 230 V down by the turns ratio and conserves power when ideal', () => {
    const outputs = transformerOutputs(tx);

    expect(outputs.secondaryVolts).toBeCloseTo(11.5, 6);
    expect(outputs.primaryAmps).toBeCloseTo(outputs.powerOut / 230, 9);
    expect(transformerType(tx)).toBe('Step-down');
  });

  it('draws more primary power than it delivers when not ideal, and nothing on DC', () => {
    const real = transformerOutputs({ ...tx, efficiency: 0.8 });

    expect(real.powerIn).toBeCloseTo(real.powerOut / 0.8, 9);
    expect(transformerOutputs({ ...tx, isAc: false }).secondaryVolts).toBe(0);
  });

  it('keeps the flux a quarter cycle behind the voltage and gives a DC pulse only after switch-on', () => {
    expect(fluxFraction(true, 0, false, 0)).toBe(-1);
    expect(fluxFraction(false, 0, false, 0)).toBe(0);
    expect(dcTrace(tx, -1).secondary).toBe(0);
    expect(dcTrace(tx, 0).secondary).toBeCloseTo(11.5, 6);
    expect(turnsDrawn(10)).toBe(3);
    expect(turnsDrawn(4000)).toBe(14);
  });
});

describe('transformer working', () => {
  it('takes the primary current from the input power at 80% efficiency', () => {
    const text = txWorking({ ...tx, efficiency: 0.8 }).map((step) => step.text).join('\n');

    expect(text).toContain('= 11.5$ V');
    expect(text).toContain('= 13.2$ W');
    expect(text).toContain('16.5');
    expect(text).toContain('eddy currents');
  });

  it('says an ideal transformer has no loss', () => {
    expect(txWorking(tx).at(-1)?.text).toContain('An ideal transformer');
  });
});

describe('transmission maths', () => {
  it('cuts the loss by 100 when the voltage rises by 10', () => {
    expect(lineLoss(150e6, 22e3, 4) / lineLoss(150e6, 220e3, 4)).toBeCloseTo(100, 6);
  });

  it('labels bars the way the old chart did', () => {
    expect(percentLabel(lossPercent(150e6, 11e3, 4))).toBe('>100%');
    expect(percentLabel(5)).toBe('5.00%');
    expect(percentLabel(0.05)).toBe('0.050%');
    expect(percentLabel(40)).toBe('40%');
  });
});
