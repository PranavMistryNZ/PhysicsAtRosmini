import { describe, expect, it } from 'vitest';
import { dragPose, forceDirection, PAGE_DIRECTIONS, poseAlong, poseDirections, RADIANS_PER_PX, snapPose, turnPose } from './alignHand';
import { SLAP_VIEW } from './figures/slapRule';

const QUARTER_TURN_PX = Math.PI / 2 / RADIANS_PER_PX;

describe('lining up the slap rule hand', () => {
  it('turns fingers pointing at the viewer to the right for a drag to the right', () => {
    const pose = poseAlong('out', 'up');

    const turned = dragPose(pose, QUARTER_TURN_PX, 0, { yaw: 0, pitch: 0 });

    expect(poseDirections(turned)).toEqual({ fingers: 'right', thumb: 'up' });
  });

  it('turns fingers pointing up the screen towards the viewer for a drag down', () => {
    const turned = dragPose(poseAlong('up', 'right'), 0, QUARTER_TURN_PX, { yaw: 0, pitch: 0 });

    expect(poseDirections(turned)).toEqual({ fingers: 'out', thumb: 'right' });
  });

  it('keeps the fingers and thumb unit length and at right angles after many drags in the slanted view', () => {
    let pose = poseAlong('left', 'up');
    for (let step = 0; step < 500; step++) pose = dragPose(pose, 7, -3, SLAP_VIEW);

    const { fingers, thumb } = pose;
    expect(Math.hypot(...fingers)).toBeCloseTo(1, 9);
    expect(Math.hypot(...thumb)).toBeCloseTo(1, 9);
    expect(fingers[0] * thumb[0] + fingers[1] * thumb[1] + fingers[2] * thumb[2]).toBeCloseTo(0, 9);
  });

  it('snaps a nearly lined up hand onto page directions', () => {
    const tilted = turnPose(poseAlong('in', 'right'), PAGE_DIRECTIONS.up, 0.3);

    expect(snapPose(tilted)).toEqual(poseAlong('in', 'right'));
  });

  it('keeps the snapped thumb at right angles when it is nearest the same direction as the fingers', () => {
    const pose = { fingers: PAGE_DIRECTIONS.right, thumb: [Math.SQRT1_2, Math.SQRT1_2, 0] as const };

    expect(poseDirections(pose)).toEqual({ fingers: 'right', thumb: 'up' });
  });

  it.for([
    { field: 'in', current: 'right', force: 'up' },
    { field: 'left', current: 'up', force: 'out' },
    { field: 'out', current: 'down', force: 'left' },
    { field: 'in', current: 'left', force: 'down' },
  ] as const)('gives the force $force for field $field and current $current', ({ field, current, force }) => {
    expect(forceDirection({ field, current })).toBe(force);
  });
});
