import type { Point } from '../../simulation/drawing';
import type { HandPose } from './alignHand';
import { handFaces, SLAP_HAND } from './figures/handFaces';
import { SLAP_VIEW } from './figures/slapRule';

export const drawHand = (context: CanvasRenderingContext2D, { fingers, thumb }: HandPose, [x, y]: Point, size: number) => {
  context.lineWidth = 0.6;
  context.lineJoin = 'round';
  for (const { corners, fill } of handFaces(SLAP_HAND, fingers, thumb, SLAP_VIEW.yaw, SLAP_VIEW.pitch)) {
    context.beginPath();
    corners.forEach(([px, py], index) => (index ? context.lineTo(x + px * size, y - py * size) : context.moveTo(x + px * size, y - py * size)));
    context.closePath();
    context.fillStyle = fill;
    context.strokeStyle = fill;
    context.fill();
    context.stroke();
  }
};
