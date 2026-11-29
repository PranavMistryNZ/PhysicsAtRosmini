import { useEffect, useRef, useState } from 'react';
import { ControlBar, SelectControl, SliderControl } from '../../../simulation/controls';
import { arrow, clear, path, plotFrame } from '../../../simulation/drawing';
import { fixed, nice, sci, superscript } from '../../../simulation/format';
import { palette } from '../../../simulation/palette';
import { SimLegend } from '../../../simulation/SimLegend';
import { SimulationCanvas, type CanvasFrame } from '../../../simulation/SimulationCanvas';
import { ActionButton, ButtonRow, MechReadout } from './MechControls';
import { circle, isNarrow, plain, TAU } from './mechCommon';
import { addPoint, BODIES, DEFAULT_SLIDER, formatDistance, formatPeriod, geostationaryHeight, GRAV, heightOf, ISS_HEIGHT, orbitOf, pointOf, sliderOf, type BodyId, type OrbitPoint } from './orbit';

const LEGEND = [
  { color: palette.yellow, label: 'Satellite velocity' },
  { color: palette.red, label: 'Gravitational force (= centripetal force)' },
  { color: palette.cyan, label: 'T²–r³ points' },
];
const POINT_DELAY_MS = 300;
const BODY_OPTIONS = Object.entries(BODIES).map(([value, b]) => ({ value, label: b.name }));

const readoutLines = (body: BodyId, slider: number) => {
  const k = orbitOf(body, slider);

  return [
    `Orbit radius $r$ = ${k.body.name}'s radius + height = ${formatDistance(k.r)}.`,
    `Orbital speed $v = \\sqrt{GM/r}$ = **${fixed(k.v / 1000, 2)} km s⁻¹**.`,
    `Period $T = 2\\pi r/v$ = **${formatPeriod(k.T)}**.`,
    `Gravitational field strength there $g = GM/r^{2}$ = ${fixed(k.g, k.g < 1 ? 3 : 2)} N kg⁻¹.`,
    `$T^{2}/r^{3}$ = ${sci((k.T * k.T) / k.r ** 3, 3)} s² m⁻³ = $4\\pi^{2}/GM$, the same for every orbit of ${k.body.name}.`,
  ];
};

const draw = ({ context, width, height }: CanvasFrame, body: BodyId, slider: number, points: readonly OrbitPoint[], angle: number) => {
  clear(context, width, height);
  const k = orbitOf(body, slider);
  const narrow = isNarrow(width);
  const lw = narrow ? width : width * 0.5;
  const cx = lw / 2;
  const cy = narrow ? 170 : height / 2;
  const maxR = narrow ? 150 : Math.min(lw, height) / 2 - 26;
  const s = maxR / k.r;
  const planetRadius = Math.max(5, k.body.R * s);
  for (let i = 0; i < 60; i++) {
    const a = i * 2.4;
    const rr = ((i * 37) % 100) / 100;
    context.fillStyle = 'rgba(255,255,255,.25)';
    context.fillRect((Math.sin(a) * 0.5 + 0.5) * lw, rr * (narrow ? 340 : height), 1.4, 1.4);
  }
  const gradient = context.createRadialGradient(cx - planetRadius * 0.35, cy - planetRadius * 0.35, planetRadius * 0.05, cx, cy, planetRadius);
  gradient.addColorStop(0, k.body.color);
  gradient.addColorStop(0.7, k.body.color);
  gradient.addColorStop(1, '#0b1020');
  context.fillStyle = gradient;
  context.beginPath();
  context.arc(cx, cy, planetRadius, 0, TAU);
  context.fill();
  context.strokeStyle = 'rgba(255,215,106,.35)';
  context.setLineDash([4, 5]);
  context.beginPath();
  context.arc(cx, cy, maxR, 0, TAU);
  context.stroke();
  context.setLineDash([]);

  const sx = cx + maxR * Math.cos(angle);
  const sy = cy - maxR * Math.sin(angle);
  arrow(context, sx, sy, sx - Math.sin(angle) * 44, sy - Math.cos(angle) * 44, palette.yellow, 2.4);
  arrow(context, sx, sy, sx + (cx - sx) * 0.25, sy + (cy - sy) * 0.25, palette.red, 2.4);
  context.fillStyle = palette.ink;
  context.fillRect(sx - 4, sy - 4, 8, 8);
  context.fillStyle = palette.cyan;
  context.fillRect(sx - 12, sy - 2, 7, 4);
  context.fillRect(sx + 5, sy - 2, 7, 4);
  plain(context, `${k.body.name} (planet drawn to scale)`, 10, 18, palette.muted, 11);
  plain(context, 'time speeded up', 10, narrow ? 336 : height - 10, palette.muted, 10);

  const gx = narrow ? 50 : lw + 50;
  const gy = narrow ? 360 : 30;
  const gw = narrow ? width - 70 : width - lw - 70;
  const gh = narrow ? height - gy - 40 : height - 80;
  const xMax = nice(Math.max(...points.map((q) => q.x), k.r ** 3) * 1.05);
  const yMax = nice(Math.max(...points.map((q) => q.y), k.T ** 2) * 1.05);
  const ex = Math.floor(Math.log10(xMax));
  const ey = Math.floor(Math.log10(yMax));
  const { toX, toY } = plotFrame(context, { x: gx, y: gy, width: gw, height: gh }, { xMin: 0, xMax, yMin: 0, yMax }, { y: `\u200bT² (×10${superscript(ey)} s²)`, x: `\u200br³ (×10${superscript(ex)} m³)`, formatY: (v) => fixed(v / Math.pow(10, ey), 1) });
  plain(context, fixed(xMax / Math.pow(10, ex), 1), gx + gw, gy + gh + 13, palette.muted, 10, 'center');
  plain(context, '0', gx, gy + gh + 13, palette.muted, 10, 'center');
  const gradientLine = (4 * Math.PI * Math.PI) / (GRAV * k.body.M);
  path(context, [[0, 0], [xMax, gradientLine * xMax]], toX, toY, k.body.color, 1.4);
  points.forEach((q) => q.y <= yMax && circle(context, toX(q.x), toY(q.y), 4.5, q.color));
  context.strokeStyle = palette.yellow;
  context.lineWidth = 2;
  context.beginPath();
  context.arc(toX(k.r ** 3), toY(k.T ** 2), 7, 0, TAU);
  context.stroke();
};

export const OrbitSim = () => {
  const [body, setBody] = useState<BodyId>('earth');
  const [slider, setSlider] = useState(DEFAULT_SLIDER);
  const [points, setPoints] = useState<OrbitPoint[]>(() => [pointOf('earth', DEFAULT_SLIDER)]);
  const angle = useRef(0);
  const timer = useRef<number>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const record = (nextBody: BodyId, nextSlider: number) => setPoints((old) => addPoint(old, pointOf(nextBody, nextSlider)));
  const jump = (nextBody: BodyId, nextSlider: number) => {
    setBody(nextBody);
    setSlider(nextSlider);
    record(nextBody, nextSlider);
  };

  return (
    <div>
      <SimulationCanvas
        label="A satellite orbiting a planet, with a graph of period squared against radius cubed"
        height={{ wide: 600, narrow: 600 }}
        onAdvance={(seconds) => {
          const ap = Math.min(30, Math.max(1.5, 4 * Math.sqrt(orbitOf(body, slider).T / 5400)));
          angle.current += (TAU * seconds) / ap;
        }}
        onDraw={(frame) => draw(frame, body, slider, points, angle.current)}
      />
      <SimLegend items={LEGEND} />
      <ControlBar>
        <SelectControl
          label="Planet"
          value={body}
          options={BODY_OPTIONS}
          onChange={(value) => {
            setBody(value as BodyId);
            record(value as BodyId, slider);
          }}
        />
        <SliderControl
          label="Height above the surface"
          value={slider}
          text={formatDistance(heightOf(slider))}
          min={0}
          max={1}
          step={0.005}
          onChange={(value) => {
            setSlider(value);
            window.clearTimeout(timer.current);
            timer.current = window.setTimeout(() => record(body, value), POINT_DELAY_MS);
          }}
        />
        <ButtonRow>
          <ActionButton label="ISS (400 km)" onClick={() => jump('earth', sliderOf(ISS_HEIGHT))} />
          <ActionButton label="Geostationary" onClick={() => jump(body, sliderOf(geostationaryHeight(body)))} />
          <ActionButton label="Clear graph" onClick={() => setPoints([pointOf(body, slider)])} />
        </ButtonRow>
        <MechReadout lines={readoutLines(body, slider)} />
      </ControlBar>
    </div>
  );
};
