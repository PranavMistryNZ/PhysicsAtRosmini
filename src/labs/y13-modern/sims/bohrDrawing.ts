import { clear, line, wavelengthColor, wavy } from '../../../simulation/drawing';
import { palette } from '../../../simulation/palette';
import { drawRichText, plain, type TextAlign } from '../../../simulation/richText';
import { orbitRadiusNm } from './deBroglie';
import { ELECTRON_MOVE_SECONDS, FAN_LINE, LEVEL_LINE, PHOTON_SECONDS, type JumpAnimation } from './energyLevelsDrawing';
import { IONISED, levelEnergy, transitionWavelengthNm } from './hydrogen';

type Context = CanvasRenderingContext2D;

export type BohrScene = {
  readonly level: number;
  readonly jump: JumpAnimation | undefined;
  /** Where the electron is round its orbit. */
  readonly angle: number;
};

/** Where the graph and the atom sit; the graph's radius axis starts at the nucleus and shares its scale. */
export type BohrLayout = {
  readonly centreX: number;
  readonly centreY: number;
  /** Pixels per first-orbit radius, r1. */
  readonly pixelsPerRadius: number;
  readonly graphTop: number;
  readonly graphBottom: number;
};

export const ORBIT_RADIANS_PER_SECOND = 1.2;

/** The orbits small enough to draw; n = 5 already needs a radius of 25 r1. */
const RING_LEVELS = [1, 2, 3, 4];
const OUTER_RING = 4;
/** Energies written on the graph's axis; the n = 4 value would sit on top of the n = 3 one. */
const LABELLED_ENERGY_LEVELS = [1, 2, 3];
const MARGIN = 16;
const GRAPH_TOP = 40;
const GRAPH_HEIGHT = 150;
/** Room between the graph and the atom for the radius labels. */
const RADIUS_LABEL_ROOM = 28;
/** The graph's radius axis runs a little past the outer ring. */
const GRAPH_RADII = 18;
/** Energy at the bottom of the graph, in eV, just below n = 1 so its dot clears the axis. */
const GRAPH_ENERGY_RANGE = 14.5;
/** An ionised electron is drawn this many first-orbit radii out, well off the picture. */
const IONISED_RADII = 100;
const CURVE_STEPS = 80;
const ELECTRON_SIZE = 5;
const PHOTON_GAP = 8;
const PHOTON_LENGTH = 40;
const PHOTON_TRAVEL = 90;

type LabelPlace = { readonly dx: number; readonly dy: number; readonly align: TextAlign };

/** Dot labels go below and right of the curve, which rises to their upper left. */
const BELOW_RIGHT: LabelPlace = { dx: 6, dy: 14, align: 'left' };
/** n = 1 sits on the radius axis, so its label goes above; n = 4 is near the right edge, so its label goes under it. */
const DOT_LABEL_PLACES: Readonly<Record<number, LabelPlace>> = {
  1: { dx: 6, dy: -6, align: 'left' },
  4: { dx: 0, dy: 17, align: 'center' },
};

/** Orbit radius for level n, in first-orbit radii: n squared, from the same radii the de Broglie lab uses. */
export const orbitRadii = (n: number) => (n === IONISED ? IONISED_RADII : orbitRadiusNm(n) / orbitRadiusNm(1));

/** Bohr's energy at a radius given in first-orbit radii: E = -13.6 r1 / r eV. */
export const energyAtRadii = (radii: number) => levelEnergy(1) / radii;

/** The electron's orbit radius in first-orbit radii, moving between orbits at the start of a jump. */
export const electronRadii = (level: number, jump: JumpAnimation | undefined) => {
  if (!jump) return orbitRadii(level);

  const progress = Math.min(1, jump.seconds / ELECTRON_MOVE_SECONDS);
  return orbitRadii(jump.from) + (orbitRadii(jump.to) - orbitRadii(jump.from)) * progress;
};

/** The graph sits above the atom with the nucleus under its energy axis, both as large as the canvas allows. */
export const bohrLayout = (width: number, height: number): BohrLayout => {
  const graphBottom = GRAPH_TOP + GRAPH_HEIGHT;
  const atomTop = graphBottom + RADIUS_LABEL_ROOM;
  const pixelsPerRadius = Math.min((height - atomTop - MARGIN) / (2 * orbitRadii(OUTER_RING)), (width / 2 - MARGIN) / GRAPH_RADII);

  return { centreX: width / 2, centreY: atomTop + orbitRadii(OUTER_RING) * pixelsPerRadius, pixelsPerRadius, graphTop: GRAPH_TOP, graphBottom };
};

const dot = (context: Context, x: number, y: number, radius: number, color: string) => {
  context.fillStyle = color;
  context.beginPath();
  context.arc(x, y, radius, 0, 2 * Math.PI);
  context.fill();
};

const radiusLabel = (n: number) => (n === 1 ? 'r₁' : `${orbitRadii(n)}r₁`);

const drawGraph = (context: Context, layout: BohrLayout, toX: (radii: number) => number, toY: (energy: number) => number, radii: number) => {
  const { centreX, centreY, graphTop, graphBottom } = layout;
  const right = toX(GRAPH_RADII);

  line(context, centreX, graphTop, centreX, graphBottom, palette.axis, 1);
  line(context, centreX, graphBottom, right, graphBottom, palette.axis, 1);
  line(context, centreX, graphTop, right, graphTop, FAN_LINE, 1, [5, 4]);
  drawRichText(context, plain('E (eV)'), centreX - 6, graphTop - 14, palette.muted, 11, 'right');
  drawRichText(context, plain('0'), centreX - 6, graphTop, palette.muted, 10, 'right', 'middle');
  drawRichText(context, 'r', right, graphBottom - 6, palette.muted, 13, 'right');

  context.strokeStyle = palette.violet;
  context.lineWidth = 1.6;
  context.beginPath();
  for (let step = 0; step <= CURVE_STEPS; step++) {
    const curveRadii = 1 + (step * (GRAPH_RADII - 1)) / CURVE_STEPS;
    context.lineTo(toX(curveRadii), toY(energyAtRadii(curveRadii)));
  }
  context.stroke();

  RING_LEVELS.forEach((n) => {
    const x = toX(orbitRadii(n));
    const y = toY(levelEnergy(n));
    line(context, centreX, y, x, y, FAN_LINE, 1, [3, 3]);
    line(context, x, y, x, centreY, FAN_LINE, 1, [2, 4]);
    if (LABELLED_ENERGY_LEVELS.includes(n)) drawRichText(context, plain(levelEnergy(n).toFixed(2)), centreX - 6, y, palette.muted, 10, 'right', 'middle');
    dot(context, x, y, 3.5, palette.ink);
    const { dx, dy, align } = DOT_LABEL_PLACES[n] ?? BELOW_RIGHT;
    drawRichText(context, plain(`n = ${n}`), x + dx, y + dy, palette.ink, 11, align);
    drawRichText(context, radiusLabel(n), x + 3, graphBottom + 17, palette.muted, 11);
  });

  // The electron's own point slides along the curve as it changes orbit.
  if (radii >= 1 && radii <= GRAPH_RADII) dot(context, toX(radii), toY(energyAtRadii(radii)), ELECTRON_SIZE, palette.cyan);
};

const drawPhoton = (context: Context, x: number, y: number, angle: number, jump: JumpAnimation) => {
  const progress = Math.min(1, jump.seconds / PHOTON_SECONDS);
  const colour = wavelengthColor(transitionWavelengthNm(jump.from, jump.to));
  const along = (distance: number) => [x + distance * Math.cos(angle), y + distance * Math.sin(angle)] as const;

  if (jump.to < jump.from) {
    const head = PHOTON_GAP + PHOTON_LENGTH * Math.min(1, progress * 2) + PHOTON_TRAVEL * progress;
    wavy(context, ...along(PHOTON_GAP + PHOTON_TRAVEL * progress), ...along(head), colour);
    return;
  }

  const head = PHOTON_GAP + PHOTON_TRAVEL * (1 - progress);
  wavy(context, ...along(head + PHOTON_LENGTH), ...along(head), colour);
};

const drawAtom = (context: Context, layout: BohrLayout, width: number, height: number, scene: BohrScene, radii: number) => {
  const { centreX, centreY, pixelsPerRadius, graphBottom } = layout;

  // A far electron can be drawn beyond the outer ring, but never over the graph.
  context.save();
  context.beginPath();
  context.rect(0, graphBottom + RADIUS_LABEL_ROOM - ELECTRON_SIZE * 2, width, height);
  context.clip();

  RING_LEVELS.forEach((n) => {
    const isHere = n === scene.level && !scene.jump;
    context.strokeStyle = isHere ? palette.ink : LEVEL_LINE;
    context.lineWidth = isHere ? 2.2 : 1.2;
    context.beginPath();
    context.arc(centreX, centreY, orbitRadii(n) * pixelsPerRadius, 0, 2 * Math.PI);
    context.stroke();
  });
  dot(context, centreX, centreY, 3, palette.red);

  const electronX = centreX + radii * pixelsPerRadius * Math.cos(scene.angle);
  const electronY = centreY + radii * pixelsPerRadius * Math.sin(scene.angle);
  if (scene.jump) drawPhoton(context, electronX, electronY, scene.angle, scene.jump);
  dot(context, electronX, electronY, ELECTRON_SIZE, palette.cyan);
  context.restore();
};

const offPictureNote = (level: number) => {
  if (level === IONISED) return 'Ionised: the electron has left the atom.';

  return `n = ${level}: orbit radius ${orbitRadii(level)}r₁, too big for this picture.`;
};

export const drawBohrAtom = (context: Context, width: number, height: number, scene: BohrScene) => {
  clear(context, width, height);

  const layout = bohrLayout(width, height);
  const toX = (radii: number) => layout.centreX + radii * layout.pixelsPerRadius;
  const toY = (energy: number) => layout.graphTop + (-energy / GRAPH_ENERGY_RANGE) * (layout.graphBottom - layout.graphTop);
  const radii = electronRadii(scene.level, scene.jump);

  drawRichText(context, plain("Bohr's model"), MARGIN, 22, palette.ink, 13);
  drawGraph(context, layout, toX, toY, radii);
  drawAtom(context, layout, width, height, scene, radii);

  const isOffPicture = !scene.jump && !RING_LEVELS.includes(scene.level);
  if (isOffPicture) drawRichText(context, plain(offPictureNote(scene.level)), MARGIN, height - MARGIN, palette.muted, 11);
};
