import { describe, expect, it } from 'vitest';
import { acceleration, gravityPower, heatPower, step, terminalSpeed, timeConstant, type RailsParams, type RailsState } from './railsMaths';

const params: RailsParams = { theta: Math.PI / 6, field: 0.8, ohms: 2, kilograms: 0.3, metres: 0.5 };

describe('rails maths', () => {
  it('terminal speed is m g R sin(theta) / (B^2 L^2 cos^2(theta))', () => {
    const expected = (0.3 * 9.8 * 2 * Math.sin(Math.PI / 6)) / (0.8 ** 2 * 0.5 ** 2 * Math.cos(Math.PI / 6) ** 2);

    expect(terminalSpeed(params)).toBeCloseTo(expected, 10);
  });

  it('acceleration is g sin(theta) from rest and zero at terminal speed', () => {
    expect(acceleration(params, 0)).toBeCloseTo(9.8 * Math.sin(Math.PI / 6), 10);
    expect(acceleration(params, terminalSpeed(params))).toBeCloseTo(0, 10);
  });

  it('speed follows v_t (1 - e^(-t/tau)) and approaches v_t', () => {
    const tau = timeConstant(params);
    const rest: RailsState = { time: 0, speed: 0 };
    const afterOneTau = step(rest, params, tau);
    const afterTwoSteps = step(step(rest, params, tau / 2), params, tau / 2);

    expect(afterOneTau.speed).toBeCloseTo(terminalSpeed(params) * (1 - Math.exp(-1)), 10);
    expect(afterTwoSteps.speed).toBeCloseTo(afterOneTau.speed, 10);
    expect(step(rest, params, 20 * tau).speed).toBeCloseTo(terminalSpeed(params), 6);
  });

  it('gravity power equals heat power at terminal speed only', () => {
    const terminal = terminalSpeed(params);

    expect(heatPower(params, terminal)).toBeCloseTo(gravityPower(params, terminal), 10);
    expect(heatPower(params, terminal / 2)).toBeLessThan(gravityPower(params, terminal / 2));
  });

  it('a flipped field gives the same motion', () => {
    const flipped = { ...params, field: -params.field };

    expect(terminalSpeed(flipped)).toBeCloseTo(terminalSpeed(params), 10);
    expect(step({ time: 0, speed: 0 }, flipped, 0.7).speed).toBeCloseTo(step({ time: 0, speed: 0 }, params, 0.7).speed, 10);
  });
});
