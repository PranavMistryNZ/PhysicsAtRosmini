import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import { useRef, useState, type PointerEvent } from 'react';
import { MathText } from '../../../components/content/MathText';
import { ControlBar, Readout, SliderControl } from '../../../simulation/controls';
import { arrow, clear, line } from '../../../simulation/drawing';
import { palette } from '../../../simulation/palette';
import { drawRichText } from '../../../simulation/richText';
import { SimulationCanvas, type CanvasFrame } from '../../../simulation/SimulationCanvas';
import { TeachingToggle } from '../../../simulation/TeachingToggle';
import { dimensionLine, examArrow, EXAM_INK, LABEL_TEXT_PX, STROKE_PX, TEACHING_TOGGLE_LABEL } from './mechanicsStyle';
import { BRIDGE_LENGTH, bridgeForces, bridgeNote, kilonewtons, tonnesText } from './bridgeMaths';
import { clamp } from './signed';

const DRIVE_SPEED = 3;
const MAX_FORCE_SCALE = (30000 + 20000) * 9.8;
const GRAB_RADIUS = 40;

type Geometry = { readonly truckX: number; readonly truckY: number; readonly left: number; readonly scale: number };

export const BridgeLab = () => {
  const [bridgeMass, setBridgeMass] = useState(8000);
  const [truckMass, setTruckMass] = useState(12000);
  const [truckAt, setTruckAt] = useState(5);
  const [isDriving, setIsDriving] = useState(false);
  const [isTeaching, setIsTeaching] = useState(true);
  const geometry = useRef<Geometry | null>(null);
  const isDragging = useRef(false);
  const forces = bridgeForces(bridgeMass, truckMass, truckAt);

  const change = (apply: () => void) => {
    apply();
    setIsDriving(false);
  };

  const advance = (dt: number) => {
    const next = Math.min(BRIDGE_LENGTH, truckAt + dt * DRIVE_SPEED);
    setTruckAt(next);
    if (next >= BRIDGE_LENGTH) setIsDriving(false);
  };

  const draw = ({ context, width, height }: CanvasFrame) => {
    clear(context, width, height);
    const left = 70;
    const right = width - 70;
    const scale = (right - left) / BRIDGE_LENGTH;
    const deckY = height * 0.3;
    const toX = (metres: number) => left + metres * scale;

    if (isTeaching) {
      context.save();
      context.globalAlpha = 0.1;
      context.fillStyle = palette.blue;
      context.fillRect(left, deckY + 40, right - left, 30);
      context.restore();
    }
    for (const metres of [0, BRIDGE_LENGTH]) {
      if (isTeaching) {
        context.fillStyle = palette.grid;
        context.strokeStyle = palette.axis;
        context.lineWidth = 1.5;
        context.beginPath();
        context.moveTo(toX(metres), deckY + 8);
        context.lineTo(toX(metres) - 18, deckY + 70);
        context.lineTo(toX(metres) + 18, deckY + 70);
        context.closePath();
        context.fill();
        context.stroke();
      } else {
        line(context, toX(metres), deckY + 8, toX(metres), deckY + 70, EXAM_INK, STROKE_PX);
      }
    }
    drawRichText(context, 'A', toX(0), deckY + 88, palette.ink, 13, 'center');
    drawRichText(context, 'B', toX(BRIDGE_LENGTH), deckY + 88, palette.ink, 13, 'center');
    context.fillStyle = isTeaching ? palette.background : palette.grid;
    context.strokeStyle = palette.ink;
    context.lineWidth = isTeaching ? 2 : STROKE_PX;
    context.fillRect(toX(0), deckY, BRIDGE_LENGTH * scale, 8);
    context.strokeRect(toX(0), deckY, BRIDGE_LENGTH * scale, 8);

    const truckX = toX(truckAt);
    const truckWidth = 46 + truckMass / 1500;
    const truckHeight = 26;
    context.beginPath();
    context.roundRect(truckX - truckWidth / 2, deckY - truckHeight - 8, truckWidth * 0.7, truckHeight, 3);
    context.roundRect(truckX + truckWidth * 0.22, deckY - truckHeight + 2 - 8, truckWidth * 0.28, truckHeight - 2, 3);
    if (isTeaching) {
      context.fillStyle = palette.red;
      context.fill();
    } else {
      context.strokeStyle = EXAM_INK;
      context.lineWidth = STROKE_PX;
      context.stroke();
    }
    context.fillStyle = palette.ink;
    for (const wheel of [truckX - truckWidth * 0.35, truckX - truckWidth * 0.1, truckX + truckWidth * 0.35]) {
      context.beginPath();
      context.arc(wheel, deckY - 5, 5, 0, Math.PI * 2);
      context.fill();
    }
    geometry.current = { truckX, truckY: deckY - truckHeight / 2, left, scale };

    const forceScale = (height * 0.16) / MAX_FORCE_SCALE;
    for (const [x, weight, symbol] of [[toX(BRIDGE_LENGTH / 2), forces.bridgeWeight, 'F_bridge'], [truckX, forces.truckWeight, 'F_truck']] as const) {
      const tipY = deckY + 12 + weight * forceScale;
      if (isTeaching) arrow(context, x, deckY + 8, x, tipY, palette.pink, 2.5, 9);
      else examArrow(context, x, deckY + 8, x, tipY);
      drawRichText(context, isTeaching ? kilonewtons(weight) : symbol, x + 8, tipY + 10, isTeaching ? palette.pink : EXAM_INK, isTeaching ? 11 : LABEL_TEXT_PX);
    }
    for (const [x, force, symbol] of [[toX(0) - 34, forces.forceA, 'F_A'], [toX(BRIDGE_LENGTH) + 34, forces.forceB, 'F_B']] as const) {
      const tip = deckY + 70 - Math.max(14, force * forceScale * 1.2);
      if (isTeaching) arrow(context, x, deckY + 70, x, tip, palette.blue, 3, 10);
      else examArrow(context, x, deckY + 70, x, tip);
      drawRichText(context, isTeaching ? kilonewtons(force) : symbol, x, Math.max(14, tip - 8), isTeaching ? palette.blue : EXAM_INK, isTeaching ? 11 : LABEL_TEXT_PX, 'center');
    }

    if (!isTeaching) {
      if (truckAt > 0) dimensionLine(context, toX(0), truckX, deckY + 116, `${truckAt.toFixed(1)} m`);
      dimensionLine(context, toX(0), toX(BRIDGE_LENGTH), deckY + 146, `${BRIDGE_LENGTH} m`);

      return;
    }

    const graphTop = deckY + 110;
    const graphBottom = height - 30;
    const toY = (force: number) => graphBottom - (force / forces.total) * (graphBottom - graphTop);
    context.strokeStyle = palette.axis;
    context.lineWidth = 1;
    context.strokeRect(toX(0), graphTop, BRIDGE_LENGTH * scale, graphBottom - graphTop);
    drawRichText(context, 'support force against truck position', toX(0) + 6, graphTop + 14, palette.ink, 10);
    const lines = [
      { label: 'A', color: palette.blue, at: (metres: number) => bridgeForces(bridgeMass, truckMass, metres).forceA },
      { label: 'B', color: palette.violet, at: (metres: number) => bridgeForces(bridgeMass, truckMass, metres).forceB },
    ];
    lines.forEach(({ label, color, at }, index) => {
      line(context, toX(0), toY(at(0)), toX(BRIDGE_LENGTH), toY(at(BRIDGE_LENGTH)), color, 2.5);
      context.fillStyle = color;
      context.beginPath();
      context.arc(toX(truckAt), toY(at(truckAt)), 5, 0, Math.PI * 2);
      context.fill();
      drawRichText(context, `F${label}`, index ? toX(BRIDGE_LENGTH) - 6 : toX(0) + 6, toY(at(index ? BRIDGE_LENGTH : 0)) - 8, color, 12, index ? 'right' : 'left');
    });
    drawRichText(context, '0 m', toX(0), graphBottom + 14, palette.muted, 10, 'center');
    drawRichText(context, `${BRIDGE_LENGTH} m`, toX(BRIDGE_LENGTH), graphBottom + 14, palette.muted, 10, 'center');
    drawRichText(context, isDriving ? 'DRIVING ACROSS' : 'DRAG THE TRUCK OR PRESS DRIVE ACROSS', 12, 20, palette.muted, 10);
  };

  const pointer = (event: PointerEvent<HTMLCanvasElement>) => {
    const box = event.currentTarget.getBoundingClientRect();

    return { x: event.clientX - box.left, y: event.clientY - box.top };
  };

  const onPointerDown = (event: PointerEvent<HTMLCanvasElement>) => {
    const geo = geometry.current;
    if (!geo) return;
    const { x, y } = pointer(event);
    if (Math.abs(x - geo.truckX) >= GRAB_RADIUS || Math.abs(y - geo.truckY) >= GRAB_RADIUS) return;
    isDragging.current = true;
    setIsDriving(false);
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const onPointerMove = (event: PointerEvent<HTMLCanvasElement>) => {
    const geo = geometry.current;
    if (!geo || !isDragging.current) return;
    setTruckAt(clamp(Math.round(((pointer(event).x - geo.left) / geo.scale) * 2) / 2, 0, BRIDGE_LENGTH));
  };

  return (
    <div>
      <SimulationCanvas
        label="A truck on a bridge with two supports and a graph of the support forces against truck position"
        height={{ wide: 440, narrow: 420 }}
        isPaused={!isDriving}
        onDraw={draw}
        onAdvance={advance}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={() => (isDragging.current = false)}
        onPointerCancel={() => (isDragging.current = false)}
      />
      <ControlBar>
        <TeachingToggle label={TEACHING_TOGGLE_LABEL} isOn={isTeaching} onChange={setIsTeaching} />
        <SliderControl label="Bridge mass (uniform, 20 m long)" value={bridgeMass} text={tonnesText(bridgeMass)} min={2000} max={20000} step={1000} onChange={(next) => change(() => setBridgeMass(next))} />
        <SliderControl label="Truck mass" value={truckMass} text={tonnesText(truckMass)} min={2000} max={30000} step={1000} onChange={(next) => change(() => setTruckMass(next))} />
        <SliderControl label="Truck position (from A)" value={truckAt} text={`${truckAt.toFixed(1)} m`} min={0} max={BRIDGE_LENGTH} step={0.5} onChange={(next) => change(() => setTruckAt(next))} />
        <div style={{ gridColumn: '1 / -1' }}>
          <Button
            variant="contained"
            onClick={() => {
              setTruckAt(0);
              setIsDriving(true);
            }}
          >
            DRIVE ACROSS
          </Button>
        </div>
        <Readout>
          Support force A <strong>{kilonewtons(forces.forceA)}</strong> · Support force B <strong>{kilonewtons(forces.forceB)}</strong>
        </Readout>
        <Typography role="status" component="div" sx={{ gridColumn: '1 / -1', fontSize: 13 }}>
          <MathText>{bridgeNote(forces, truckAt)}</MathText>
        </Typography>
      </ControlBar>
    </div>
  );
};
