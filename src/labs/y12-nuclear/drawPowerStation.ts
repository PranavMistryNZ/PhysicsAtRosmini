import { arrow, line } from '../../simulation/drawing';
import { palette } from '../../simulation/palette';
import { drawRichText, drawRichTextOnBackdrop } from '../../simulation/richText';
import { PART_RECTS, type PartId } from './powerStationParts';

type Context = CanvasRenderingContext2D;
type Box = { readonly x: number; readonly y: number; readonly w: number; readonly h: number };
type Pixel = readonly [number, number];

/** The four loops of the station, each in its own colour. */
export const FLOWS = {
  primary: { color: palette.red, label: 'Hot water from the reactor (under pressure, so it does not boil)' },
  steam: { color: palette.ink, label: 'Steam' },
  feed: { color: palette.blue, label: 'Condensed water, pumped back' },
  cooling: { color: palette.cyan, label: 'Cooling water' },
} as const;

const FLOW_PX_PER_SECOND = 30;
const TURBINE_RADIANS_PER_SECOND = 6;
const WATER = 'rgba(120, 187, 236, 0.2)';
const STEAM_FILL = 'rgba(233, 237, 248, 0.12)';
const BODY_FILL = palette.grid;
const LABEL_SIZE = 11;

const boxOf = (id: PartId, width: number, height: number): Box => {
  const [x, y, w, h] = PART_RECTS[id];

  return { x: x * width, y: y * height, w: w * width, h: h * height };
};

/** A pipe drawn as a dark casing with moving dashes inside, so the flow direction shows. */
const pipe = (context: Context, points: readonly Pixel[], color: string, seconds: number) => {
  const trace = () => {
    context.beginPath();
    points.forEach(([x, y], index) => (index === 0 ? context.moveTo(x, y) : context.lineTo(x, y)));
    context.stroke();
  };

  context.lineJoin = 'round';
  context.strokeStyle = palette.frameBorder;
  context.lineWidth = 7;
  trace();
  context.strokeStyle = color;
  context.lineWidth = 3;
  context.setLineDash([8, 6]);
  context.lineDashOffset = -seconds * FLOW_PX_PER_SECOND;
  trace();
  context.setLineDash([]);
  context.lineDashOffset = 0;
};

const pump = (context: Context, x: number, y: number) => {
  context.fillStyle = BODY_FILL;
  context.strokeStyle = palette.muted;
  context.lineWidth = 1.5;
  context.beginPath();
  context.arc(x, y, 8, 0, Math.PI * 2);
  context.fill();
  context.stroke();
  drawRichText(context, 'pump', x, y - 12, palette.muted, 9, 'center', 'alphabetic');
};

const label = (context: Context, text: string, x: number, y: number, isSelected: boolean) => drawRichText(context, text, x, y, isSelected ? palette.orange : palette.ink, LABEL_SIZE, 'center', 'alphabetic');

const drawReactor = (context: Context, vessel: Box, rods: Box, core: Box, selected: PartId) => {
  context.fillStyle = WATER;
  context.strokeStyle = palette.muted;
  context.lineWidth = 2;
  context.beginPath();
  context.roundRect(vessel.x, vessel.y, vessel.w, vessel.h, vessel.w / 2);
  context.fill();
  context.stroke();

  const fuelRods = 4;
  for (let rod = 0; rod < fuelRods; rod++) {
    const x = core.x + ((rod + 0.5) * core.w) / fuelRods;
    line(context, x, core.y + 4, x, core.y + core.h - 4, palette.orange, 6);
  }
  drawRichText(context, 'fuel', core.x + core.w / 2, core.y + core.h + 12, palette.orange, 9, 'center', 'alphabetic');

  context.fillStyle = palette.axis;
  context.fillRect(rods.x, rods.y, rods.w, 10);
  for (let rod = 1; rod < fuelRods; rod++) {
    const x = core.x + (rod * core.w) / fuelRods;
    line(context, x, rods.y + 10, x, core.y + core.h * 0.45, selected === 'rods' ? palette.orange : palette.muted, 4);
  }

  label(context, 'control rods', rods.x + rods.w / 2, rods.y - 6, selected === 'rods');
  drawRichTextOnBackdrop(context, 'moderator (water)', vessel.x + vessel.w / 2, core.y - 6, selected === 'mod' ? palette.orange : palette.ink, LABEL_SIZE, palette.background, 'center');
  label(context, 'reactor', vessel.x + vessel.w / 2, vessel.y + vessel.h + 16, selected === 'reactor');
};

const drawSteamGenerator = (context: Context, box: Box, waterLevel: number, isSelected: boolean) => {
  context.fillStyle = STEAM_FILL;
  context.strokeStyle = palette.muted;
  context.lineWidth = 2;
  context.beginPath();
  context.roundRect(box.x, box.y, box.w, box.h, box.w / 2);
  context.fill();
  context.save();
  context.clip();
  context.fillStyle = WATER;
  context.fillRect(box.x, waterLevel, box.w, box.y + box.h - waterLevel);
  context.restore();
  context.stroke();

  label(context, 'steam generator', box.x + box.w / 2, box.y + box.h + 16, isSelected);
};

const drawTurbine = (context: Context, box: Box, seconds: number, isSelected: boolean) => {
  const middle = box.y + box.h / 2;
  const [inlet, outlet] = [box.h * 0.2, box.h * 0.5];

  context.fillStyle = BODY_FILL;
  context.strokeStyle = palette.muted;
  context.lineWidth = 2;
  context.beginPath();
  context.moveTo(box.x, middle - inlet);
  context.lineTo(box.x + box.w, middle - outlet);
  context.lineTo(box.x + box.w, middle + outlet);
  context.lineTo(box.x, middle + inlet);
  context.closePath();
  context.fill();
  context.stroke();

  line(context, box.x, middle, box.x + box.w, middle, palette.axis, 3);
  const blades = 7;
  for (let blade = 0; blade < blades; blade++) {
    const share = (blade + 0.5) / blades;
    const x = box.x + share * box.w;
    const reach = (inlet + share * (outlet - inlet) - 3) * Math.cos(seconds * TURBINE_RADIANS_PER_SECOND + blade);
    line(context, x, middle - reach, x, middle + reach, palette.ink, 2);
  }

  label(context, 'turbine', box.x + box.w / 2, middle - outlet - 8, isSelected);
};

const drawGenerator = (context: Context, box: Box, shaftY: number, seconds: number, isSelected: boolean) => {
  const centre = { x: box.x + box.w / 2, y: shaftY };
  const radius = Math.min(box.w, box.h) / 2;

  context.fillStyle = BODY_FILL;
  context.strokeStyle = palette.muted;
  context.lineWidth = 2;
  context.beginPath();
  context.arc(centre.x, centre.y, radius, 0, Math.PI * 2);
  context.fill();
  context.stroke();

  const angle = seconds * TURBINE_RADIANS_PER_SECOND;
  const magnet = radius * 0.6;
  const [dx, dy] = [magnet * Math.cos(angle), magnet * Math.sin(angle)];
  line(context, centre.x, centre.y, centre.x + dx, centre.y + dy, palette.red, 8);
  line(context, centre.x, centre.y, centre.x - dx, centre.y - dy, palette.blue, 8);
  drawRichText(context, 'N', centre.x + dx * 1.35, centre.y + dy * 1.35 + 4, palette.red, 10, 'center', 'alphabetic');
  drawRichText(context, 'S', centre.x - dx * 1.35, centre.y - dy * 1.35 + 4, palette.blue, 10, 'center', 'alphabetic');

  const gridY = box.y - 22;
  line(context, centre.x - 5, centre.y - radius, centre.x - 5, gridY, palette.yellow, 2);
  line(context, centre.x + 5, centre.y - radius, centre.x + 5, gridY, palette.yellow, 2);
  arrow(context, centre.x + 5, gridY, centre.x + 40, gridY, palette.yellow);
  drawRichText(context, 'to the grid', centre.x + 44, gridY + 4, palette.yellow, 10, 'left', 'alphabetic');
  label(context, 'generator', centre.x, centre.y + radius + 16, isSelected);
};

const drawCondenser = (context: Context, box: Box, isSelected: boolean) => {
  context.fillStyle = STEAM_FILL;
  context.strokeStyle = palette.muted;
  context.lineWidth = 2;
  context.beginPath();
  context.roundRect(box.x, box.y, box.w, box.h, 6);
  context.fill();
  context.fillStyle = WATER;
  context.fillRect(box.x, box.y + box.h * 0.78, box.w, box.h * 0.22);
  context.stroke();

  label(context, 'condenser', box.x + box.w / 2, box.y + box.h + 16, isSelected);
};

const drawTower = (context: Context, box: Box, seconds: number, isSelected: boolean) => {
  const bottom = box.y + box.h * 0.9;
  const waist = box.y + box.h * 0.55;
  const [left, right] = [box.x, box.x + box.w];
  const [topInset, waistInset] = [box.w * 0.16, box.w * 0.24];

  context.fillStyle = BODY_FILL;
  context.strokeStyle = palette.muted;
  context.lineWidth = 2;
  context.beginPath();
  context.moveTo(left, bottom);
  context.quadraticCurveTo(left + waistInset * 2, waist, left + topInset, box.y);
  context.lineTo(right - topInset, box.y);
  context.quadraticCurveTo(right - waistInset * 2, waist, right, bottom);
  context.closePath();
  context.fill();
  context.stroke();

  context.fillStyle = WATER;
  context.fillRect(left, bottom, box.w, box.y + box.h - bottom);

  const sprayY = box.y + box.h * 0.62;
  context.fillStyle = FLOWS.cooling.color;
  for (let drop = 0; drop < 12; drop++) {
    const fall = (seconds * 0.8 + drop / 12) % 1;
    context.fillRect(left + box.w * (0.3 + 0.4 * ((drop * 0.37) % 1)), sprayY + fall * (bottom - sprayY), 2, 3);
  }

  context.fillStyle = 'rgba(233, 237, 248, 0.18)';
  for (let puff = 0; puff < 5; puff++) {
    const rise = (seconds * 0.15 + puff / 5) % 1;
    context.beginPath();
    context.arc(box.x + box.w / 2 + rise * box.w * 0.3, box.y - rise * box.h * 0.2, 6 + rise * 14, 0, Math.PI * 2);
    context.fill();
  }
  drawRichText(context, 'water vapour', box.x + box.w / 2, box.y - box.h * 0.2 - 14, palette.muted, 9, 'center', 'alphabetic');

  label(context, 'cooling tower', box.x + box.w / 2, box.y + box.h + 16, isSelected);
};

/** A pressurised water reactor station: each part drawn in its own box from PART_RECTS, and the four loops flowing between them. */
export const drawPowerStation = (context: Context, width: number, height: number, selected: PartId, seconds: number) => {
  const box = (id: PartId) => boxOf(id, width, height);
  const vessel = box('reactor');
  const steam = box('steam');
  const turbine = box('turbine');
  const gen = box('gen');
  const cond = box('cond');
  const tower = box('tower');

  const hotY = steam.y + steam.h * 0.25;
  const returnY = steam.y + steam.h * 0.8;
  const waterLevel = steam.y + steam.h * 0.45;
  const tubeX = steam.x + steam.w * 0.6;
  const shaftY = turbine.y + turbine.h / 2;
  const exhaustX = turbine.x + turbine.w * 0.75;
  const feedY = cond.y + cond.h * 0.9;
  const [coilLeft, coilRight] = [cond.x + cond.w * 0.12, cond.x + cond.w * 0.88];
  const condY = (share: number) => cond.y + cond.h * share;
  const [coilIn, coilMiddle, coilOut, coilExit] = [condY(0.7), condY(0.5), condY(0.3), condY(0.15)];
  const sprayY = tower.y + tower.h * 0.62;
  const pondY = tower.y + tower.h * 0.95;
  const loopX = cond.x + cond.w + 18;
  const coolingLoop: Pixel[] = [
    [tower.x + tower.w * 0.45, pondY],
    [loopX, pondY],
    [loopX, coilIn],
    [coilLeft, coilIn],
    [coilLeft, coilMiddle],
    [coilRight, coilMiddle],
    [coilRight, coilOut],
    [coilLeft, coilOut],
    [coilLeft, coilExit],
    [tower.x + tower.w * 0.5, coilExit],
    [tower.x + tower.w * 0.5, sprayY],
  ];

  // Pipes outside a body go first; pipes running inside a body are drawn after it.
  pipe(context, [[steam.x + steam.w / 2, steam.y], [steam.x + steam.w / 2, turbine.y - 4], [turbine.x - 14, turbine.y - 4], [turbine.x - 14, shaftY], [turbine.x, shaftY]], FLOWS.steam.color, seconds);
  pipe(context, [[exhaustX, shaftY + turbine.h / 2], [exhaustX, cond.y]], FLOWS.steam.color, seconds);
  pipe(context, [[cond.x, feedY], [steam.x + steam.w, feedY]], FLOWS.feed.color, seconds);
  line(context, turbine.x + turbine.w, shaftY, gen.x + gen.w / 2, shaftY, palette.axis, 4);

  drawReactor(context, vessel, box('rods'), box('mod'), selected);
  drawSteamGenerator(context, steam, waterLevel, selected === 'steam');
  pipe(context, [[vessel.x + vessel.w, hotY], [tubeX, hotY], [tubeX, returnY], [vessel.x + vessel.w, returnY]], FLOWS.primary.color, seconds);
  drawTurbine(context, turbine, seconds, selected === 'turbine');
  drawGenerator(context, gen, shaftY, seconds, selected === 'gen');
  drawCondenser(context, cond, selected === 'cond');
  drawTower(context, tower, seconds, selected === 'tower');
  pipe(context, coolingLoop, FLOWS.cooling.color, seconds);
  pipe(context, [[tower.x + tower.w * 0.3, sprayY], [tower.x + tower.w * 0.7, sprayY]], FLOWS.cooling.color, seconds);
  pump(context, (vessel.x + vessel.w + steam.x) / 2, returnY);
  pump(context, (steam.x + steam.w + cond.x) / 2, feedY);

  const [x, y, w, h] = PART_RECTS[selected];
  context.strokeStyle = palette.orange;
  context.lineWidth = 1.5;
  context.setLineDash([5, 4]);
  context.strokeRect(x * width - 4, y * height - 4, w * width + 8, h * height + 8);
  context.setLineDash([]);
};
