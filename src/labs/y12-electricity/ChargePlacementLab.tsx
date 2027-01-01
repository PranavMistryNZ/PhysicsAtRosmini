import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import LinearProgress from '@mui/material/LinearProgress';
import Typography from '@mui/material/Typography';
import { useRef, useState, type PointerEvent } from 'react';
import { ControlBar, Readout, SliderControl } from '../../simulation/controls';
import { arrow, clear, line } from '../../simulation/drawing';
import { fixed, fmt, sci } from '../../simulation/format';
import { palette } from '../../simulation/palette';
import { drawRichText } from '../../simulation/richText';
import { SegmentedControl } from '../../simulation/SegmentedControl';
import { NARROW_WIDTH_PX, SimulationCanvas, type CanvasFrame } from '../../simulation/SimulationCanvas';
import { MARKED_POINTS, MAX_HEIGHT, MIN_HEIGHT, PARTICLES, chargeOf, distanceToPlate, energySplit, fieldStrength, forceOn, releaseReadings, weightOf, type ParticleId } from './chargePlacement';
import { ELECTRON_CHARGE_C } from './plates';
import { DEFAULT_DROP_MASS, MAX_ELECTRONS, MIN_ELECTRONS, balanceState, dropReadings, type BalanceState } from './millikan';

const MIN_VOLTS = 100;
const MAX_VOLTS = 1000;
const MIN_GAP_MM = 10;
const MAX_GAP_MM = 40;
const DEFAULT_VOLTS = 600;
const DEFAULT_GAP_MM = 15;
const DEFAULT_ELECTRONS = 5;
const MM_PER_M = 1000;

const MIN_GAP_PX = 170;
const PLATE_THICKNESS_PX = 10;
const CHARGE_RADIUS_PX = 9;
const CHARGE_HIT_PX = 24;
const GHOST_ALPHA = 0.4;
/** How long the arrow for the biggest charge shown is at the default settings, before the limits below. */
const REFERENCE_ARROW_PX = 36;
/** The longer of the drawn arrows is kept between these, so the weakest field still shows an arrow. */
const MIN_ARROW_PX = 2.5 * CHARGE_RADIUS_PX;
const ARROW_PLATE_CLEARANCE_PX = 3;
const WEIGHT_OFFSET_PX = -24;
/** The charge stays this far from the sides of the plate area, as a fraction of their width. */
const EDGE_MARGIN = 0.06;
const START: Position = { x: 0.65, height: 0.62 };
/** The real crossing takes nanoseconds, so a release is played back slowed down: longer for a slower crossing, between these limits. */
const MIN_PLAYBACK_S = 0.6;
const MAX_PLAYBACK_S = 4;
const PLAYBACK_SCALE = 1.6;
const REFERENCE_CROSSING_S = 3e-9;

type Position = { x: number; height: number };
type Geometry = { left: number; right: number; top: number; bottom: number };

const clampNumber = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));
const clampAcross = (value: number) => clampNumber(value, EDGE_MARGIN, 1 - EDGE_MARGIN);
const clampHeight = (value: number) => clampNumber(value, MIN_HEIGHT, MAX_HEIGHT);

const BALANCE_TEXT: Record<BalanceState, string> = { balanced: 'balanced: Eq = mg', rises: 'Eq > mg: rises', falls: 'Eq < mg: falls' };

/** A bar from 0 to 1 of the energy the charge gains in the release. */
const EnergyBar = ({ label, value, color }: { label: string; value: number; color: string }) => (
  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
    <Typography sx={{ fontSize: 13, width: 64 }}>
      {label} {Math.round(value * 100)}%
    </Typography>
    <LinearProgress
      variant="determinate"
      value={value * 100}
      sx={{ flex: 1, height: 10, borderRadius: 1, bgcolor: 'divider', '& .MuiLinearProgress-bar': { bgcolor: color } }}
      aria-label={`${label} as a share of the total energy`}
    />
  </Box>
);

const PARTICLE_OPTIONS =Object.values(PARTICLES).map(({ id, label }): [ParticleId, string] => [id, label]);

export const ChargePlacementLab = () => {
  const [volts, setVolts] = useState(DEFAULT_VOLTS);
  const [gapMm, setGapMm] = useState(DEFAULT_GAP_MM);
  const [particleId, setParticleId] = useState<ParticleId>('proton');
  const [electrons, setElectrons] = useState(DEFAULT_ELECTRONS);
  const [position, setPosition] = useState(START);
  const [isRunning, setIsRunning] = useState(false);
  const [, setTick] = useState(0);
  const geometry = useRef<Geometry | undefined>(undefined);
  const isGrabbed = useRef(false);
  const elapsed = useRef(0);
  const hasStarted = useRef(false);

  const gapM = gapMm / MM_PER_M;
  const isDrop = particleId === 'drop';
  const field = fieldStrength(volts, gapM);
  const charge = chargeOf(particleId, electrons);
  const force = forceOn(particleId, volts, gapM, electrons);
  const weight = weightOf(particleId);

  const travelled = distanceToPlate(particleId, position.height, gapM);
  const released = releaseReadings(particleId, volts, gapM, travelled);
  const playbackSeconds = clampNumber(PLAYBACK_SCALE * Math.sqrt(released.seconds / REFERENCE_CROSSING_S), MIN_PLAYBACK_S, MAX_PLAYBACK_S);

  const reset = () => {
    elapsed.current = 0;
    hasStarted.current = false;
    setIsRunning(false);
    setTick((tick) => tick + 1);
  };

  const start = () => {
    elapsed.current = 0;
    hasStarted.current = true;
    setIsRunning(true);
  };

  const advance = (dt: number) => {
    elapsed.current = Math.min(playbackSeconds, elapsed.current + dt);
    if (elapsed.current >= playbackSeconds) setIsRunning(false);
  };

  // One scale for every particle, so an alpha arrow is twice a proton arrow: the biggest charge shown is REFERENCE_ARROW_PX long at the default settings.
  const largestCharge = Math.max(2, isDrop ? electrons : 1) * ELECTRON_CHARGE_C;
  const pxPerNewton = REFERENCE_ARROW_PX / (largestCharge * fieldStrength(DEFAULT_VOLTS, DEFAULT_GAP_MM / MM_PER_M));

  const draw = ({ context, width, height }: CanvasFrame) => {
    clear(context, width, height);
    const isNarrow = width < NARROW_WIDTH_PX;
    const maxGapPx = height - 130;
    const gapPx = MIN_GAP_PX + ((gapMm - MIN_GAP_MM) / (MAX_GAP_MM - MIN_GAP_MM)) * (maxGapPx - MIN_GAP_PX);
    const top = (height - gapPx) / 2;
    const bottom = top + gapPx;
    const left = width * (isNarrow ? 0.06 : 0.1);
    const right = width * (isNarrow ? 0.74 : 0.7);
    geometry.current = { left, right, top, bottom };

    context.fillStyle = palette.red;
    context.fillRect(left, top - PLATE_THICKNESS_PX, right - left, PLATE_THICKNESS_PX);
    context.fillStyle = palette.blue;
    context.fillRect(left, bottom, right - left, PLATE_THICKNESS_PX);
    drawRichText(context, `+ ${volts} V`, right + 8, top - 2, palette.red, 12);
    drawRichText(context, '− 0 V', right + 8, bottom + 10, palette.blue, 12);

    context.globalAlpha = 0.4;
    const lineCount = isNarrow ? 6 : 10;
    for (let i = 0; i < lineCount; i++) {
      const x = left + ((i + 0.5) * (right - left)) / lineCount;
      arrow(context, x, top + 2, x, bottom - 2, palette.cyan, 1.3, 7);
    }
    context.globalAlpha = 1;
    drawRichText(context, `E = ${fmt(field)} V m⁻¹ (down, + to −)`, left, top - 20, palette.cyan, 11);

    const rulerX = right + 10;
    line(context, rulerX, top, rulerX, bottom, palette.muted, 1);
    drawRichText(context, isNarrow ? `${gapMm} mm` : `d = ${gapMm} mm`, rulerX + 6, (top + bottom) / 2 + 4, palette.ink, 10);

    // Eq and mg keep their ratio: one factor fits the longer of the two between the limits. The charge is never nearer a plate than MIN_HEIGHT, so the longest arrow stays inside the gap.
    const rawForcePx = Math.abs(force) * pxPerNewton;
    const rawWeightPx = isDrop ? weight * pxPerNewton : 0;
    const longestPx = Math.max(rawForcePx, rawWeightPx);
    const maxArrowPx = MIN_HEIGHT * gapPx - CHARGE_RADIUS_PX - ARROW_PLATE_CLEARANCE_PX;
    const fit = clampNumber(longestPx, MIN_ARROW_PX, maxArrowPx) / longestPx;
    const forcePx = rawForcePx * fit;
    const weightPx = rawWeightPx * fit;
    const forceSign = Math.sign(force);

    const isNegative = charge < 0;
    const color = isNegative ? palette.orange : palette.violet;
    const sign = isNegative ? '−' : '+';
    const drawCharge = (x: number, y: number, hasArrow = true) => {
      context.fillStyle = color;
      context.beginPath();
      context.arc(x, y, CHARGE_RADIUS_PX, 0, Math.PI * 2);
      context.fill();
      drawRichText(context, sign, x, y + 4, palette.background, 13, 'center');
      if (hasArrow) arrow(context, x, y + forceSign * CHARGE_RADIUS_PX, x, y + forceSign * (CHARGE_RADIUS_PX + forcePx), palette.green, 3, 9);
    };

    // Ghost copies at the marked points: the same force at every height. They are hidden once the charge is released.
    if (!hasStarted.current) {
      context.globalAlpha = GHOST_ALPHA;
      for (const { label, x: across, height: fraction } of MARKED_POINTS) {
        const ghostY = bottom - fraction * gapPx;
        const ghostX = left + across * (right - left);
        drawCharge(ghostX, ghostY);
        drawRichText(context, label, ghostX - 18, ghostY + 4, palette.ink, 12, 'center');
      }
      context.globalAlpha = 1;
    }

    // Constant acceleration from rest: the distance covered grows as the square of the time.
    const progress = elapsed.current / playbackSeconds;
    const startY = bottom - position.height * gapPx;
    const plateY = forceSign > 0 ? bottom - CHARGE_RADIUS_PX : top + CHARGE_RADIUS_PX;
    const chargeX = left + position.x * (right - left);
    const chargeY = startY + (plateY - startY) * progress * progress;
    // On the plate the arrow and its label would overlap it, so they go once the charge has landed.
    const hasLanded = progress >= 1;
    drawCharge(chargeX, chargeY, !hasLanded);
    if (!hasLanded) drawRichText(context, 'F = Eq', chargeX + 12, chargeY + forceSign * (CHARGE_RADIUS_PX + forcePx / 2) + 4, palette.green, 11);
    if (isDrop) {
      const weightX = chargeX + WEIGHT_OFFSET_PX;
      arrow(context, weightX, chargeY + CHARGE_RADIUS_PX, weightX, chargeY + CHARGE_RADIUS_PX + weightPx, palette.red, 3, 9);
      drawRichText(context, 'mg', weightX - 6, chargeY + CHARGE_RADIUS_PX + weightPx / 2 + 4, palette.red, 11, 'right');
    }

    if (!hasStarted.current) drawRichText(context, isNarrow ? 'drag the charge' : 'drag the charge between the plates', (left + right) / 2, height - 8, palette.muted, 10, 'center');
  };

  const onPointerDown = (event: PointerEvent<HTMLCanvasElement>) => {
    const geo = geometry.current;
    if (!geo || hasStarted.current) return;

    const { offsetX: x, offsetY: y } = event.nativeEvent;
    const chargeX = geo.left + position.x * (geo.right - geo.left);
    const chargeY = geo.bottom - position.height * (geo.bottom - geo.top);
    if (Math.hypot(x - chargeX, y - chargeY) > CHARGE_HIT_PX) return;

    isGrabbed.current = true;
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const onPointerMove = (event: PointerEvent<HTMLCanvasElement>) => {
    const geo = geometry.current;
    if (!geo || !isGrabbed.current) return;

    const { offsetX: x, offsetY: y } = event.nativeEvent;
    setPosition({ x: clampAcross((x - geo.left) / (geo.right - geo.left)), height: clampHeight((geo.bottom - y) / (geo.bottom - geo.top)) });
  };

  const release = () => (isGrabbed.current = false);

  const dropReading = dropReadings(volts, gapMm, electrons, DEFAULT_DROP_MASS);
  const fractionTravelled = (elapsed.current / playbackSeconds) ** 2;
  const energy = energySplit(released.energy, fractionTravelled);
  const forceDirection = force > 0 ? 'down, along E' : 'up, against E';

  return (
    <div>
      <SimulationCanvas
        label="A charge between two horizontal plates that you can drag. Its force arrow stays the same length wherever it is, and copies of it at points P, Q and R show the same force"
        height={{ wide: 340, narrow: 380 }}
        onDraw={draw}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        isPaused={!isRunning}
        onAdvance={advance}
        onReadout={() => setTick((tick) => tick + 1)}
        onPointerUp={release}
        onPointerCancel={release}
      />
      <ControlBar>
        <SegmentedControl label="Particle" value={particleId} options={PARTICLE_OPTIONS} onChange={(next) => {
            setParticleId(next);
            reset();
          }}
        />
        {isDrop && (
          <SliderControl label="Extra electrons on the drop, n" value={electrons} text={String(electrons)} min={MIN_ELECTRONS} max={MAX_ELECTRONS} step={1} onChange={setElectrons} />
        )}
        <SliderControl label="Voltage across the plates, V" value={volts} text={`${volts} V`} min={MIN_VOLTS} max={MAX_VOLTS} step={50}
          onChange={(next) => {
            setVolts(next);
            reset();
          }}
        />
        <SliderControl label="Plate separation, d" value={gapMm} text={`${gapMm} mm`} min={MIN_GAP_MM} max={MAX_GAP_MM} step={1}
          onChange={(next) => {
            setGapMm(next);
            reset();
          }}
        />
        <div role="group" aria-label="Put the charge at a marked point">
          {MARKED_POINTS.map(({ label, x, height }) => (
            <Button key={label} size="small" variant="outlined" sx={{ mr: 1 }} onClick={() => {
                setPosition({ x, height });
                reset();
              }}
            >
              Put the charge at {label}
            </Button>
          ))}
        </div>
        <Button size="small" variant="contained" disabled={isDrop} onClick={start}>
          RELEASE
        </Button>
        <Button size="small" variant="outlined" onClick={reset}>
          Reset
        </Button>
        <Readout>
          Field, E = V/d <strong>{fmt(field)} V m⁻¹</strong> · Charge, q <strong>{fmt(charge)} C</strong> · Force, F = Eq <strong>{fmt(Math.abs(force))} N</strong> ({forceDirection}) · Distance from the
          bottom plate <strong>{fixed(position.height * gapMm, 1)} mm</strong>
          {isDrop && (
            <>
              {' '}
              · Forces: <strong>{BALANCE_TEXT[balanceState(dropReading.ratio)]}</strong> · Balancing voltage, V = mgd/(ne) <strong>{fmt(dropReading.balanceVolts)} V</strong>
            </>
          )}
          {hasStarted.current && (
            <>
              {' '}
              · Distance travelled, x <strong>{fixed(travelled * MM_PER_M, 1)} mm</strong> · Loss of Ep = Eqx <strong>{sci(released.energy)} J</strong> = gain in Ek = ½mv² · Final speed{' '}
              <strong>{fmt(released.speed)} m s⁻¹</strong> · Real crossing time <strong>{sci(released.seconds)} s</strong>
            </>
          )}
        </Readout>
        {hasStarted.current && (
          <Box sx={{ width: '100%', maxWidth: 360 }}>
            <EnergyBar label="Ep" value={energy.potential / released.energy} color={palette.blue} />
            <EnergyBar label="Ek" value={energy.kinetic / released.energy} color={palette.orange} />
            <Typography sx={{ fontSize: 12, color: 'text.secondary' }}>Ep + Ek: total stays the same</Typography>
          </Box>
        )}
      </ControlBar>
      <Typography sx={{ fontSize: 13, mt: 1 }}>
        Same force everywhere between the plates: the field is uniform, so E = V/d does not depend on where the charge is. Release it and it gains W = Eqx, where x is the distance it travels. The
        real crossing takes nanoseconds, so the motion is slowed down a lot.
      </Typography>
      <Typography sx={{ fontSize: 13, color: 'text.secondary', mt: 0.5 }}>
        Near the edges of real plates the field is not uniform, so this only holds well inside the gap.{' '}
        {isDrop
          ? 'The weight mg is drawn for the drop only. It cannot be released here: its weight matters too, and Phase 1.4 studies it.'
          : 'For protons, electrons and alpha particles the weight is tiny compared with Eq, so it is ignored.'}
      </Typography>
    </div>
  );
};
