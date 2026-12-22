import { describe, expect, it } from 'vitest';
import { createGraph, plotPath, sampleCurve } from './graph';

const axis = (max: number) => ({ min: 0, max, label: '', ticks: [] });

describe('graph helpers', () => {
  it('maps data to svg coordinates with y growing downward', () => {
    const graph = createGraph(axis(10), axis(5), { left: 10, right: 110, top: 0, bottom: 100 });

    expect([graph.x(10), graph.y(5), graph.y(0)]).toEqual([110, 0, 100]);
  });

  it('starts a plotted path at the first sample', () => {
    const graph = createGraph(axis(1), axis(1), { left: 0, right: 100, top: 0, bottom: 100 });

    expect(plotPath(graph, (x) => x).startsWith('M0.0,100.0')).toBe(true);
  });

  it('clamps plotted curves to the y axis', () => {
    const graph = createGraph(axis(10), axis(10));
    const clampedY = graph.y(10).toFixed(1);

    expect(plotPath(graph, () => 1e6).split(' ').every((point) => point.endsWith(`,${clampedY}`))).toBe(true);
  });

  it('samples evenly from the first to the last value', () => {
    const points = sampleCurve((x) => 2 * x, 1, 3, 4);

    expect(points).toEqual([[1, 2], [1.5, 3], [2, 4], [2.5, 5], [3, 6]]);
  });
});
