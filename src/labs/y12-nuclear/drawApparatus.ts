import { palette } from '../../simulation/palette';
import { drawRichText, type TextAlign } from '../../simulation/richText';
import { MAX_ANGLE, onScreen, type Layout } from './apparatusLayout';
import type { Particle } from './apparatusParticles';
import type { Fault, PartId } from './rutherfordParts';

/** A flash of light where an alpha particle met the screen, as -1 to 1 across it. */
export type Flash = { readonly offset: number; age: number };

export type ApparatusScene = {
  readonly layout: Layout;
  readonly fault: Fault;
  readonly selected: PartId;
  readonly particles: readonly Particle[];
  readonly flashes: readonly Flash[];
};

export const FLASH_SECONDS = 0.35;
const PARTICLE_RADIUS = 2.2;
const AIR_MOLECULES = 70;
const FONT = 10;

const label = (context: CanvasRenderingContext2D, text: string, x: number, y: number, align: TextAlign = 'center') =>
  drawRichText(context, text, x, y, palette.muted, FONT, align, 'alphabetic');

const drawAir = (context: CanvasRenderingContext2D, { layout: { vessel } }: ApparatusScene) => {
  context.fillStyle = palette.muted;
  context.globalAlpha = 0.45;
  for (let molecule = 0; molecule < AIR_MOLECULES; molecule++) {
    // A fixed scatter of points, so the air does not flicker between frames.
    const x = vessel.x + vessel.w * (0.5 + 0.5 * Math.sin(molecule * 12.9898));
    const y = vessel.y + vessel.h * (0.5 + 0.5 * Math.sin(molecule * 78.233));
    context.fillRect(x, y, 2, 2);
  }
  context.globalAlpha = 1;
};

const drawParticles = (context: CanvasRenderingContext2D, { particles }: ApparatusScene) => {
  context.fillStyle = palette.yellow;
  for (const { x, y, travelled, range } of particles) {
    context.globalAlpha = 1 - travelled / range;
    context.beginPath();
    context.arc(x, y, PARTICLE_RADIUS, 0, Math.PI * 2);
    context.fill();
  }
  context.globalAlpha = 1;
};

const drawSourceEnd = (context: CanvasRenderingContext2D, { layout, fault }: ApparatusScene) => {
  const { block, source } = layout;
  const centre = { x: source.x + source.w / 2, y: source.y + source.h / 2 };

  if (fault === 'no-shield') {
    context.strokeStyle = palette.red;
    context.lineWidth = 1.4;
    context.beginPath();
    for (let ray = 0; ray < 12; ray++) {
      const angle = (ray * Math.PI) / 6;
      context.moveTo(centre.x + 9 * Math.cos(angle), centre.y + 9 * Math.sin(angle));
      context.lineTo(centre.x + 30 * Math.cos(angle), centre.y + 30 * Math.sin(angle));
    }
    context.stroke();
    label(context, 'no lead shield', block.x + block.w / 2, block.y + block.h + 28);
  } else {
    context.fillStyle = palette.grey;
    context.fillRect(block.x, block.y, block.w, block.h);
    context.fillStyle = palette.background;
    context.fillRect(centre.x, centre.y - 2, block.x + block.w - centre.x, 4);
    label(context, 'lead block', block.x + block.w / 2, block.y + block.h + 12);
  }

  context.fillStyle = palette.orange;
  context.fillRect(source.x, source.y, source.w, source.h);
  label(context, 'α source', block.x + block.w / 2, block.y - 6);
};

const drawCollimator = (context: CanvasRenderingContext2D, { layout, fault }: ApparatusScene) => {
  const [top, bottom] = layout.collimatorPlates;
  const isMissing = fault === 'no-collimator';

  context.strokeStyle = palette.frameBorder;
  context.fillStyle = palette.grey;
  for (const plate of layout.collimatorPlates) {
    if (isMissing) {
      context.setLineDash([3, 3]);
      context.strokeRect(plate.x, plate.y, plate.w, plate.h);
      context.setLineDash([]);
    } else {
      context.fillRect(plate.x, plate.y, plate.w, plate.h);
    }
  }
  label(context, isMissing ? 'no collimator' : 'collimator', top.x + top.w / 2, top.y - 6);
  label(context, 'lead slits', bottom.x + bottom.w / 2, bottom.y + bottom.h + 12);
};

const drawDetector = (context: CanvasRenderingContext2D, { layout, flashes }: ApparatusScene) => {
  const { pivot, screen, tubeEnd } = layout;
  const radius = Math.hypot(screen.x - pivot.x, screen.y - pivot.y);
  const [screenStart, screenEnd] = [onScreen(layout, -1), onScreen(layout, 1)];

  context.strokeStyle = palette.axis;
  context.lineWidth = 1;
  context.setLineDash([2, 5]);
  context.beginPath();
  context.arc(pivot.x, pivot.y, radius, -(MAX_ANGLE * Math.PI) / 180, 0);
  context.stroke();
  context.setLineDash([]);

  context.strokeStyle = palette.muted;
  context.lineWidth = 2;
  context.beginPath();
  context.moveTo(pivot.x, pivot.y);
  context.lineTo(screen.x, screen.y);
  context.stroke();

  context.strokeStyle = palette.grey;
  context.lineWidth = 9;
  context.beginPath();
  context.moveTo(screen.x, screen.y);
  context.lineTo(tubeEnd.x, tubeEnd.y);
  context.stroke();

  context.strokeStyle = palette.green;
  context.lineWidth = 4;
  context.beginPath();
  context.moveTo(screenStart.x, screenStart.y);
  context.lineTo(screenEnd.x, screenEnd.y);
  context.stroke();

  context.fillStyle = palette.yellow;
  for (const { offset, age } of flashes) {
    const { x, y } = onScreen(layout, offset);

    context.globalAlpha = 1 - age / FLASH_SECONDS;
    context.beginPath();
    context.arc(x, y, 3 + age * 16, 0, Math.PI * 2);
    context.fill();
  }
  context.globalAlpha = 1;

  label(context, 'ZnS screen + microscope', Math.min(Math.max(tubeEnd.x, 70), pivot.x + radius), Math.max(tubeEnd.y - 8, FONT + 2));
};

const drawFoil = (context: CanvasRenderingContext2D, { layout, fault }: ApparatusScene) => {
  const { foil, pivot } = layout;
  const thickness = fault === 'thick-foil' ? 16 : foil.w;

  context.fillStyle = palette.yellow;
  context.fillRect(pivot.x - thickness / 2, foil.y, thickness, foil.h);
  label(context, fault === 'thick-foil' ? 'thick gold foil' : 'thin gold foil', pivot.x, foil.y + foil.h + 14);
};

/** Draws the top view of the whole apparatus. */
export const drawApparatus = (context: CanvasRenderingContext2D, scene: ApparatusScene) => {
  const { layout, fault, selected } = scene;
  const { vessel, hits } = layout;

  context.lineWidth = 2;
  context.strokeStyle = palette.frameBorder;
  context.strokeRect(vessel.x, vessel.y, vessel.w, vessel.h);
  label(context, fault === 'air' ? 'chamber full of air' : 'evacuated chamber (air pumped out)', vessel.x + 8, vessel.y + 14, 'left');

  if (fault === 'air') drawAir(context, scene);
  drawSourceEnd(context, scene);
  drawCollimator(context, scene);
  drawFoil(context, scene);
  drawDetector(context, scene);
  drawParticles(context, scene);

  context.strokeStyle = palette.orange;
  context.lineWidth = 2;
  context.setLineDash([5, 3]);
  for (const [id, { x, y, w, h }] of hits) {
    if (id === selected) context.strokeRect(x, y, w, h);
  }
  context.setLineDash([]);
};
