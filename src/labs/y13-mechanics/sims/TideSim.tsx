import { useRef, useState, type PointerEvent } from 'react';
import { ControlBar, SliderControl } from '../../../simulation/controls';
import { clear, line, path, plotFrame, type Point } from '../../../simulation/drawing';
import { fixed } from '../../../simulation/format';
import { drawGrip } from '../../../simulation/grip';
import { palette } from '../../../simulation/palette';
import { SegmentedControl } from '../../../simulation/SegmentedControl';
import { SimLegend } from '../../../simulation/SimLegend';
import { SimulationCanvas, type CanvasFrame } from '../../../simulation/SimulationCanvas';
import { WorkingSteps } from '../../../simulation/WorkingSteps';
import { ActionButton, ButtonRow, MechReadout } from './MechControls';
import { isNarrow, plain, TAU } from './mechCommon';
import { pointerPoint } from './canvasPointer';
import { HARBOURS, heightAboveLow, isAngleRight, tideAmplitude, tideWorking, timeForAngle, type TideQuestion } from './tide';

const LEGEND = [
  { color: palette.violet, label: 'Reference circle and the point you drag' },
  { color: palette.cyan, label: 'Water height over one tide cycle' },
  { color: palette.yellow, label: 'Height asked for' },
];
const GRAB_PX = 24;
const HARBOUR_OPTIONS = HARBOURS.map((harbour, index): readonly [string, string] => [String(index), harbour.name]);
const RISE_STEP = 0.05;

type Layout = { readonly centre: Point; readonly radius: number };

const newRise = (question: TideQuestion) => Math.round((tideAmplitude(question.harbour) * (0.3 + Math.random() * 1.4)) / RISE_STEP) * RISE_STEP;

/** The new harbour with the asked rise kept below its high tide. */
const switchHarbour = ({ rise }: TideQuestion, index: string): TideQuestion => {
  const harbour = HARBOURS[Number(index)] ?? HARBOURS[0];

  return { harbour, rise: Math.min(rise, 2 * tideAmplitude(harbour) - RISE_STEP) };
};

const readoutLines = ({ harbour, rise }: TideQuestion, angle: number, checked: boolean) => {
  const hours = timeForAngle(harbour, angle);
  const verdict = isAngleRight({ harbour, rise }, angle) ? 'Right: the water is at that height at this time.' : 'Not yet: the height at your angle is different from the height asked for.';

  return [
    `${harbour.name}: low tide ${fixed(harbour.low, 1)} m, high tide ${fixed(harbour.high, 1)} m, ${fixed(harbour.period, 1)} h between high tides. Question: how long after low tide is the water **${fixed(rise, 2)} m above low tide**?`,
    `Your angle ${fixed(angle, 2)} rad (${fixed((angle * 180) / Math.PI, 0)}°) gives $t = \\dfrac{\\text{angle}}{2\\pi} \\times T$ = **${fixed(hours, 2)} h**, and the water ${fixed(heightAboveLow(harbour, angle), 2)} m above low tide.`,
    checked ? verdict : 'Drag the point round the circle (or use the slider), then press Check.',
  ];
};

const draw = ({ context, width, height }: CanvasFrame, question: TideQuestion, angle: number, layoutRef: { current: Layout | undefined }) => {
  clear(context, width, height);
  const narrow = isNarrow(width);
  const { harbour, rise } = question;
  const amplitude = tideAmplitude(harbour);
  const radius = narrow ? 80 : 95;
  const centre: Point = [narrow ? width / 2 : width * 0.2, narrow ? 120 : 150];
  layoutRef.current = { centre, radius };

  // Reference circle: angle 0 is low tide, at the bottom.
  const at = (theta: number): Point => [centre[0] + radius * Math.sin(theta), centre[1] + radius * Math.cos(theta)];
  const point = at(angle);
  context.strokeStyle = palette.muted;
  context.lineWidth = 1.2;
  context.beginPath();
  context.arc(...centre, radius, 0, TAU);
  context.stroke();
  line(context, centre[0] - radius - 10, centre[1], centre[0] + radius + 10, centre[1], '#3a4868', 1, [4, 4]);
  line(context, centre[0], centre[1] - radius, centre[0], centre[1] + radius, '#3a4868', 1, [4, 4]);
  line(context, ...centre, ...point, palette.violet, 2);
  const askedY = centre[1] + radius - (rise / amplitude) * radius;
  line(context, centre[0] - radius - 10, askedY, centre[0] + radius + 10, askedY, palette.yellow, 1.5, [6, 4]);
  line(context, ...point, centre[0] - radius - 10, point[1], palette.violet, 1, [2, 4]);
  drawGrip(context, ...point);
  plain(context, 'low tide', centre[0], centre[1] + radius + 16, palette.muted, 10, 'center');
  plain(context, 'high tide', centre[0], centre[1] - radius - 8, palette.muted, 10, 'center');
  plain(context, `${fixed(angle, 2)} rad`, centre[0] + 12, centre[1] + 14, palette.violet, 10);

  // Tide curve for one cycle, hours after low tide.
  const gx = narrow ? 52 : width * 0.42;
  const gy = narrow ? 260 : 30;
  const gw = width - gx - 16;
  const gh = narrow ? 150 : 240;
  const curve = plotFrame(context, { x: gx, y: gy, width: gw, height: gh }, { xMin: 0, xMax: harbour.period, yMin: 0, yMax: 2 * amplitude }, { y: '​rise (m)', formatY: (v) => fixed(v, 1) });
  const tickEvery = harbour.period > 8 ? 2 : 1;
  for (let hoursTick = 0; hoursTick <= harbour.period; hoursTick += tickEvery) {
    line(context, curve.toX(hoursTick), gy + gh, curve.toX(hoursTick), gy + gh + 5, palette.axis, 1.3);
    plain(context, String(hoursTick), curve.toX(hoursTick), gy + gh + 17, palette.muted, 10, 'center');
  }
  plain(context, 'hours after low tide', gx + gw / 2, gy + gh + 34, palette.muted, 10, 'center');
  const samples: Point[] = Array.from({ length: 121 }, (_, i) => [(i / 120) * harbour.period, heightAboveLow(harbour, (i / 120) * TAU)]);
  path(context, samples, curve.toX, curve.toY, palette.cyan, 2.4);
  line(context, curve.toX(0), curve.toY(rise), curve.toX(harbour.period), curve.toY(rise), palette.yellow, 1.5, [6, 4]);
  const hours = timeForAngle(harbour, angle);
  context.fillStyle = palette.violet;
  context.beginPath();
  context.arc(curve.toX(hours), curve.toY(heightAboveLow(harbour, angle)), 5, 0, TAU);
  context.fill();
};

export const TideSim = () => {
  const [question, setQuestion] = useState<TideQuestion>({ harbour: HARBOURS[0], rise: 1.1 });
  const [angle, setAngle] = useState(Math.PI / 2);
  const [checked, setChecked] = useState(false);
  const layout = useRef<Layout>(undefined);
  const dragging = useRef(false);

  const ask = (next: TideQuestion) => {
    setQuestion(next);
    setChecked(false);
  };
  const grab = (event: PointerEvent<HTMLCanvasElement>) => {
    const geometry = layout.current;
    if (!geometry) return;

    const [px, py] = pointerPoint(event);
    const point: Point = [geometry.centre[0] + geometry.radius * Math.sin(angle), geometry.centre[1] + geometry.radius * Math.cos(angle)];
    if (Math.hypot(px - point[0], py - point[1]) > GRAB_PX) return;

    dragging.current = true;
    event.currentTarget.setPointerCapture(event.pointerId);
  };
  const dragTo = (event: PointerEvent<HTMLCanvasElement>) => {
    const geometry = layout.current;
    if (!geometry) return;

    const [px, py] = pointerPoint(event);
    const raw = Math.atan2(px - geometry.centre[0], py - geometry.centre[1]);
    setAngle(raw < 0 ? raw + TAU : raw);
    setChecked(false);
  };
  const letGo = () => {
    dragging.current = false;
  };

  return (
    <div>
      <SimulationCanvas
        label="A tide reference circle: drag the point round to the angle that gives the water height asked for, next to the tide curve"
        height={{ wide: 340, narrow: 480 }}
        onDraw={(frame) => draw(frame, question, angle, layout)}
        onPointerDown={grab}
        onPointerMove={(event) => dragging.current && dragTo(event)}
        onPointerUp={letGo}
        onPointerCancel={letGo}
      />
      <SimLegend items={LEGEND} />
      <ControlBar>
        <SegmentedControl label="Harbour" value={String(HARBOURS.indexOf(question.harbour))} options={HARBOUR_OPTIONS} onChange={(index) => ask(switchHarbour(question, index))} />
        <SliderControl label="Height above low tide asked for" value={question.rise} text={`${fixed(question.rise, 2)} m`} min={RISE_STEP} max={2 * tideAmplitude(question.harbour) - RISE_STEP} step={RISE_STEP} onChange={(rise) => ask({ ...question, rise })} />
        <SliderControl label="Angle round the circle (or drag the point)" value={angle} text={`${fixed(angle, 2)} rad`} min={0} max={TAU} step={0.01} onChange={(next) => { setAngle(next); setChecked(false); }} />
        <ButtonRow>
          <ActionButton label="Check" onClick={() => setChecked(true)} />
          <ActionButton label="New question" onClick={() => ask({ ...question, rise: newRise(question) })} />
        </ButtonRow>
        <MechReadout lines={readoutLines(question, angle, checked)} />
        <WorkingSteps steps={tideWorking(question)} />
      </ControlBar>
    </div>
  );
};
