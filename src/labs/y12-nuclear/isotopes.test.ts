import { describe, expect, it } from 'vitest';
import { cellAt, chartGeometry, nuclideReadings } from './isotopes';

describe('isotope readings', () => {
  it('names carbon-14 with its mass and atomic numbers', () => {
    expect(nuclideReadings(6, 8)).toMatchObject({ nuclide: 'carbon-14', notation: '14 (mass) · 6 (atomic)', element: 'carbon' });
  });

  it('puts the readout band and the shaded band on the same rule', () => {
    expect([nuclideReadings(6, 6).isInBand, nuclideReadings(6, 7).isInBand, nuclideReadings(6, 8).isInBand, nuclideReadings(6, 5).isInBand]).toEqual([true, true, false, true]);
  });

  it('does not call a nucleus outside the band radioactive', () => {
    expect(nuclideReadings(8, 10).band).not.toMatch(/radioactive/);
  });

  it('puts a point on the chart in the cell of its neutrons and protons', () => {
    const chart = chartGeometry(900, 420);
    const x = chart.left + 7.5 * chart.cellWidth;
    const y = chart.bottom - 6.5 * chart.cellHeight;

    expect(cellAt(chart, x, y)).toEqual({ neutrons: 7, protons: 6 });
  });
});
