import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import { useRef, useState, type PointerEvent } from 'react';
import { MathText } from '../../components/content/MathText';
import { ControlBar, Readout, SliderControl } from '../../simulation/controls';
import { arrow, clear, line } from '../../simulation/drawing';
import { fmt } from '../../simulation/format';
import { drawGrip } from '../../simulation/grip';
import { palette } from '../../simulation/palette';
import { drawRichText } from '../../simulation/richText';
import { SimulationCanvas, type CanvasFrame } from '../../simulation/SimulationCanvas';
import { texNumber } from '../../simulation/texNumber';
import { ELECTRON_CHARGE_C } from './plates';
import { MAX_DROP_GAP_MM, MAX_DROP_MASS, MAX_DROP_VOLTS, MAX_ELECTRONS, MIN_DROP_GAP_MM, MIN_DROP_MASS, MIN_ELECTRONS, dropReadings, nextDropHeight } from './millikan';

const NARROW_PX = 640;
const DEFAULT_VOLTS = 300;
const DEFAULT_GAP_MM = 10;
const DEFAULT_ELECTRONS = 5;
const DEFAULT_MASS = 1.6;
const PLATE_HIT_PX = 16;
const DROP_HIT_PX = 22;
const MIN_HEIGHT = 0.06;
const MAX_HEIGHT = 0.94;

type Mystery = 'off' | 'hidden' | 'shown';
type Geometry = { top: number; bottom: number; pxPerMm: number; centerX: number; plateWidth: number; dropY: number };

const clampNumber = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

export const MillikanLab = () => {
  const [volts, setVolts] = useState(DEFAULT_VOLTS);
  const [gapMm, setGapMm] = useState(DEFAULT_GAP_MM);
  const [electrons, setElectrons] = useState(DEFAULT_ELECTRONS);
  const [massUnits, setMassUnits] = useState(DEFAULT_MASS);
  const [mystery, setMystery] = useState<Mystery>('off');
  const [, setTick] = useState(0);
  const dropHeight = useRef(0.5);
  const geometry = useRef<Geometry | undefined>(undefined);
  const grabbed = useRef<'plate' | 'drop' | undefined>(undefined);

  const readings = dropReadings(volts, gapMm, electrons, massUnits);
  const isHidden = mystery === 'hidden';

  const advance = (dt: number) => {
    if (!readings.isBalanced) dropHeight.current = nextDropHeight(dropHeight.current, readings.ratio, dt);
  };

  const draw = ({ context, width, height }: CanvasFrame) => {
    clear(context, width, height);
    const isNarrow = width < NARROW_PX;
    const pxPerMm = (height - 120) / 20;
    const bottom = height / 2 + 4 + (gapMm * pxPerMm) / 2;
    const top = bottom - gapMm * pxPerMm;
    const centerX = isNarrow ? width * 0.42 : width * 0.36;
    const plateWidth = isNarrow ? width * 0.6 : width * 0.46;
    const plateLeft = centerX - plateWidth / 2;

    context.fillStyle = palette.red;
    context.fillRect(plateLeft, top - 8, plateWidth, 8);
    context.fillStyle = palette.blue;
    context.fillRect(plateLeft, bottom, plateWidth, 8);
    drawRichText(context, `+ + + + + + +   +${volts} V`, plateLeft, top - 14, palette.red, 11);
    drawRichText(context, '− − − − − − −   0 V', plateLeft, bottom + 22, palette.blue, 11);

    const lineCount = isNarrow ? 5 : 8;
    context.globalAlpha = 0.45;
    for (let i = 0; i < lineCount; i++) {
      const x = plateLeft + ((i + 0.5) * plateWidth) / lineCount;
      arrow(context, x, top + 4, x, bottom - 4, palette.cyan, 1.3, 7);
    }
    context.globalAlpha = 1;

    const rulerX = centerX + plateWidth / 2 + 14;
    line(context, rulerX, top, rulerX, bottom, palette.muted, 1);
    drawRichText(context, `d = ${gapMm} mm`, rulerX + 6, (top + bottom) / 2 + 4, palette.ink, 10);

    const dropY = bottom - dropHeight.current * (bottom - top);
    geometry.current = { top: top - 4, bottom, pxPerMm, centerX, plateWidth, dropY };
    drawGrip(context, centerX + plateWidth / 2 - 12, top - 4);

    const forceScale = Math.min(60, (bottom - top) * 0.42) / Math.max(readings.weight, readings.electricForce, 1e-20);
    arrow(context, centerX, dropY, centerX, dropY + readings.weight * forceScale, palette.red, 3.5, 10);
    if (readings.electricForce > 0) arrow(context, centerX, dropY, centerX, dropY - readings.electricForce * forceScale, palette.green, 3.5, 10);
    context.fillStyle = palette.ink;
    context.strokeStyle = palette.background;
    context.lineWidth = 1.5;
    context.beginPath();
    context.arc(centerX, dropY, 8, 0, Math.PI * 2);
    context.fill();
    context.stroke();

    const weightY = clampNumber(dropY + readings.weight * forceScale, top + 14, bottom - 6);
    const forceY = clampNumber(dropY - readings.electricForce * forceScale + 8, top + 26, bottom - 6);
    drawRichText(context, 'weight mg', centerX + 10, weightY, palette.red, 11);
    if (readings.electricForce > 0) drawRichText(context, 'electric force Eq', centerX + 10, forceY, palette.green, 11);

    const status = readings.isBalanced ? 'BALANCED: THE DROP HANGS STILL' : readings.ratio > 1 ? 'RISING: electric force > weight' : 'FALLING: weight > electric force';
    drawRichText(context, status, 12, 22, readings.isBalanced ? palette.green : palette.orange, 12);
    drawRichText(context, 'drag the top plate ● to change the gap · drag the drop to move it', 12, height - 10, palette.muted, 9);
  };

  const onPointerDown = (event: PointerEvent<HTMLCanvasElement>) => {
    const geo = geometry.current;
    if (!geo) return;

    const { offsetX: x, offsetY: y } = event.nativeEvent;
    if (Math.abs(y - geo.top) < PLATE_HIT_PX && Math.abs(x - geo.centerX) < geo.plateWidth / 2) grabbed.current = 'plate';
    else if (Math.hypot(x - geo.centerX, y - geo.dropY) < DROP_HIT_PX) grabbed.current = 'drop';
    else return;

    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const onPointerMove = (event: PointerEvent<HTMLCanvasElement>) => {
    const geo = geometry.current;
    if (!geo || !grabbed.current) return;

    const y = event.nativeEvent.offsetY;
    if (grabbed.current === 'plate') setGapMm(clampNumber(Math.round((geo.bottom - y) / geo.pxPerMm), MIN_DROP_GAP_MM, MAX_DROP_GAP_MM));
    else dropHeight.current = clampNumber((geo.bottom - y) / (geo.bottom - geo.top), MIN_HEIGHT, MAX_HEIGHT);
  };

  const startMystery = () => {
    setElectrons(MIN_ELECTRONS + Math.floor(Math.random() * MAX_ELECTRONS));
    setMystery('hidden');
    dropHeight.current = 0.5;
  };

  const reset = () => {
    setMystery('off');
    dropHeight.current = 0.5;
  };

  const balancedNote = `Balanced at ${volts} V. Now calculate the charge: $q = \\frac{mgd}{V}$, then divide by $1.6 \\times 10^{-19}\\,\\mathrm{C}$ to find the number of extra electrons. Press Reveal to check.`;
  const searchNote = 'Mystery drop: adjust the voltage until the drop hangs still. Then the electric force equals the weight, and you can calculate the charge.';
  const hiddenNote = readings.isBalanced ? balancedNote : searchNote;
  const shownNote = `Balanced when $Eq = mg$, so $\\frac{V}{d}q = mg$ and $V = \\frac{mgd}{q} = ${texNumber(readings.balanceVolts)}\\,\\mathrm{V}$ for this drop. Now: $E = \\frac{V}{d} = ${texNumber(readings.field)}\\,\\mathrm{V\\,m^{-1}}$, $F = Eq = ${texNumber(readings.electricForce)}\\,\\mathrm{N}$, weight $mg = ${texNumber(readings.weight)}\\,\\mathrm{N}$.`;

  return (
    <div>
      <SimulationCanvas
        label="A charged oil drop between two horizontal charged plates with its weight and electric force arrows"
        height={{ wide: 420, narrow: 400 }}
        onDraw={draw}
        onAdvance={advance}
        onReadout={() => setTick((tick) => tick + 1)}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={() => (grabbed.current = undefined)}
        onPointerCancel={() => (grabbed.current = undefined)}
      />
      <ControlBar>
        <SliderControl label="Voltage across the plates" value={volts} text={`${volts} V`} min={0} max={MAX_DROP_VOLTS} step={2} onChange={setVolts} />
        <SliderControl label="Plate separation, d" value={gapMm} text={`${gapMm} mm`} min={MIN_DROP_GAP_MM} max={MAX_DROP_GAP_MM} step={1} onChange={setGapMm} />
        <SliderControl
          label="Extra electrons on the drop"
          value={electrons}
          text={isHidden ? '?' : String(electrons)}
          min={MIN_ELECTRONS}
          max={MAX_ELECTRONS}
          step={1}
          onChange={(next) => mystery === 'off' && setElectrons(next)}
        />
        <SliderControl
          label="Mass of the drop"
          value={massUnits}
          text={`${massUnits.toFixed(1)} × 10⁻¹⁵ kg`}
          min={MIN_DROP_MASS}
          max={MAX_DROP_MASS}
          step={0.1}
          onChange={setMassUnits}
        />
        <Button size="small" variant="contained" onClick={startMystery}>
          Mystery drop
        </Button>
        {isHidden && (
          <Button size="small" variant="outlined" onClick={() => setMystery('shown')}>
            Reveal
          </Button>
        )}
        <Button size="small" variant="outlined" onClick={reset}>
          Reset
        </Button>
        <Readout>
          Field, E = V/d <strong>{fmt(readings.field)} V m⁻¹</strong> · Electric force, Eq <strong>{isHidden ? '?' : `${fmt(readings.electricForce)} N`}</strong> · Weight, mg{' '}
          <strong>{fmt(readings.weight)} N</strong> · Charge on the drop{' '}
          <strong>{isHidden ? '?' : `${fmt(readings.charge)} C (${Math.round(readings.charge / ELECTRON_CHARGE_C)} e)`}</strong>
        </Readout>
      </ControlBar>
      <Typography component="div" sx={{ fontSize: 13, color: 'text.secondary', mt: 1 }}>
        <MathText>{isHidden ? hiddenNote : shownNote}</MathText>
      </Typography>
    </div>
  );
};
