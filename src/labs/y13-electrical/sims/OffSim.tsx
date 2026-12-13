import Button from '@mui/material/Button';
import Checkbox from '@mui/material/Checkbox';
import FormControlLabel from '@mui/material/FormControlLabel';
import { useRef, useState, type PointerEvent } from 'react';
import { ControlBar, Readout, SliderControl } from '../../../simulation/controls';
import { clear, line } from '../../../simulation/drawing';
import { eng } from '../../../simulation/format';
import { palette } from '../../../simulation/palette';
import { drawRichText } from '../../../simulation/richText';
import { NARROW_WIDTH_PX, SimulationCanvas, type CanvasFrame } from '../../../simulation/SimulationCanvas';
import { GREEN, WIRE, coilSymbolV, dot, energyDots } from '../../../simulation/circuitDrawing';
import { Lines } from '../../../components/content/Lines';
import {
  DIODE_VOLTS,
  FLASH_SECONDS,
  SPARK_VOLTS,
  closedCurrent,
  collapseEmf,
  collapseSeconds,
  diodeCurrent,
  isLit,
  lampCurrent,
  steadyCurrent,
  storedEnergy,
  type OffParts,
  type OffState,
} from './offMaths';

const CORE = '#c9ced9';
const AMBER = '#ffd76a';
const ZERO_WIDTH_SPACE = '​';
const DOT_SPEED = 55;
const DOT_GAP = 22;
const MIN_VISIBLE_AMPS = 1e-6;

type Run = { state: OffState; t: number; amps: number; flash: number; openingAmps: number; emf: number; dots: number };
type SwitchBox = { sx: number; top: number };

export const OffSim = () => {
  const [emf, setEmf] = useState(3);
  const [henries, setHenries] = useState(5);
  const [ohms, setOhms] = useState(20);
  const [exponent, setExponent] = useState(0);
  const [hasDiode, setHasDiode] = useState(false);
  const [, setFrame] = useState(0);
  const run = useRef<Run>({ state: 'open', t: 0, amps: 0, flash: 0, openingAmps: 0, emf: 0, dots: 0 });
  const switchBox = useRef<SwitchBox | undefined>(undefined);
  const parts: OffParts = { emf, henries, ohms };
  const seconds = collapseSeconds(exponent);
  const steady = steadyCurrent(parts);
  const collapse = collapseEmf(parts, steady, seconds);
  const current = run.current;
  const lit = current.state === 'opened' && !hasDiode && isLit(current.emf);

  const lampAmps = (state: Run) => (state.state === 'opened' && !hasDiode && isLit(state.emf) && state.flash > 0 ? lampCurrent(state.openingAmps, state.flash) : 0);
  const coilAmps = (state: Run) => (state.state === 'opened' && !hasDiode ? lampAmps(state) : state.amps);

  const close = () => {
    run.current.state = 'closed';
  };
  const open = () => {
    const state = run.current;
    if (state.state !== 'closed') return;

    state.openingAmps = steady;
    state.amps = steady;
    state.emf = collapseEmf(parts, steady, seconds);
    state.state = 'opened';
    state.t = 0;
    state.flash = FLASH_SECONDS;
  };

  const advance = (dt: number) => {
    const state = run.current;
    if (state.state === 'closed') state.amps = closedCurrent(parts, state.amps, dt);
    else if (state.state === 'opened') {
      state.t += dt;
      state.amps = hasDiode ? diodeCurrent(parts, state.openingAmps, state.t) : 0;
    }
    if (state.flash > 0) state.flash -= dt;
    const flowing = state.state === 'closed' ? state.amps : state.state === 'opened' ? (hasDiode ? state.amps : lampAmps(state)) : 0;
    state.dots += (dt * flowing * DOT_SPEED) / steady;
  };

  const draw = ({ context: c, width: W, height: H }: CanvasFrame) => {
    clear(c, W, H);
    const state = run.current;
    const isClosed = state.state === 'closed';
    const isOpened = state.state === 'opened';
    const isNarrow = W < NARROW_WIDTH_PX;
    const cx = W / 2;
    const left = Math.max(30, cx - 230);
    const right = Math.min(W - 30, cx + 230);
    const top = 50;
    const bottom = H - 50;
    const mid = (top + bottom) / 2;

    line(c, left, top, left, mid - 12, WIRE, 2);
    line(c, left, mid + 12, left, bottom, WIRE, 2);
    line(c, left - 14, mid - 6, left + 14, mid - 6, palette.ink, 2.5);
    line(c, left - 7, mid + 6, left + 7, mid + 6, palette.ink, 4);
    drawRichText(c, `${emf.toFixed(1)} V`, left + 18, mid + 4, palette.ink, 12);

    const sx = left + (right - left) * 0.3;
    line(c, left, top, sx - 20, top, WIRE, 2);
    dot(c, sx - 20, top, 3.5, palette.ink);
    dot(c, sx + 20, top, 3.5, palette.ink);
    line(c, sx - 20, top, sx + 18, isClosed ? top : top - 20, palette.orange, 3);
    line(c, sx + 20, top, right, top, WIRE, 2);
    switchBox.current = { sx, top };
    line(c, sx - 20, top, sx + 18, isClosed ? top - 20 : top, 'rgba(240,166,106,.35)', 2, [3, 3]);
    drawRichText(c, `${ZERO_WIDTH_SPACE}open`, sx + 24, top - 24, isClosed ? palette.muted : palette.orange, 11, 'left');
    drawRichText(c, `${ZERO_WIDTH_SPACE}closed`, sx + 26, top + 14, isClosed ? palette.orange : palette.muted, 11, 'left');
    drawRichText(c, `${ZERO_WIDTH_SPACE}switch (click to ${isClosed ? 'open' : 'close'})`, sx, top + 32, palette.muted, 11, 'center');
    if (state.flash > 0 && !hasDiode && state.emf > SPARK_VOLTS) {
      c.strokeStyle = `rgba(180,220,255,${Math.min(1, state.flash * 3)})`;
      c.lineWidth = 2;
      c.beginPath();
      c.moveTo(sx + 18, top - 18);
      for (let k = 1; k <= 4; k++) c.lineTo(sx + 18 + (k % 2 ? 6 : -6), top - 18 + k * 4.5);
      c.stroke();
    }
    line(c, left, bottom, right, bottom, WIRE, 2);

    const coilX = right;
    const neonX = right - (right - sx) * 0.42;
    const diodeX = right - (right - sx) * 0.8;
    const coilTop = top + 30;
    const coilBottom = bottom - 60;
    line(c, coilX, top, coilX, coilTop, WIRE, 2);
    coilSymbolV(c, coilX, coilTop, coilBottom, 7, palette.cyan, 2.4, 13);
    line(c, coilX - 23, coilTop, coilX - 23, coilBottom, CORE, 2);
    line(c, coilX - 29, coilTop, coilX - 29, coilBottom, CORE, 2);
    if (!isNarrow) drawRichText(c, 'iron core', coilX - 38, (coilTop + coilBottom) / 2, palette.muted, 10, 'right', 'middle');
    line(c, coilX, coilBottom, coilX, coilBottom + 6, WIRE, 2);
    line(c, coilX, coilBottom + 30, coilX, bottom, WIRE, 2);

    line(c, neonX, top, neonX, mid - 14, WIRE, 2);
    line(c, neonX, mid + 14, neonX, bottom, WIRE, 2);
    const isGlowing = state.flash > 0 && !hasDiode && isLit(state.emf);
    if (isGlowing) {
      const glow = c.createRadialGradient(neonX, mid, 2, neonX, mid, 46);
      glow.addColorStop(0, 'rgba(255,140,60,.95)');
      glow.addColorStop(1, 'rgba(255,90,30,0)');
      c.fillStyle = glow;
      c.beginPath();
      c.arc(neonX, mid, 46, 0, Math.PI * 2);
      c.fill();
    }
    const lampColor = isGlowing ? '#ffb070' : CORE;
    const offset = 14 * Math.SQRT1_2;
    c.strokeStyle = lampColor;
    c.lineWidth = 2;
    c.beginPath();
    c.arc(neonX, mid, 14, 0, Math.PI * 2);
    c.stroke();
    line(c, neonX - offset, mid - offset, neonX + offset, mid + offset, lampColor, 2);
    line(c, neonX + offset, mid - offset, neonX - offset, mid + offset, lampColor, 2);
    if (isNarrow) drawRichText(c, `${ZERO_WIDTH_SPACE}neon`, neonX - 18, mid, palette.muted, 10, 'right', 'middle');
    else {
      drawRichText(c, `${ZERO_WIDTH_SPACE}neon lamp`, neonX - 20, mid - 4, palette.muted, 10, 'right', 'middle');
      drawRichText(c, `${ZERO_WIDTH_SPACE}lights at ≈ 80 V`, neonX - 20, mid + 10, palette.muted, 10, 'right', 'middle');
    }

    if (hasDiode) {
      line(c, diodeX, top, diodeX, mid - 10, WIRE, 2);
      line(c, diodeX, mid + 10, diodeX, bottom, WIRE, 2);
      c.fillStyle = GREEN;
      c.beginPath();
      c.moveTo(diodeX - 10, mid + 8);
      c.lineTo(diodeX + 10, mid + 8);
      c.lineTo(diodeX, mid - 8);
      c.closePath();
      c.fill();
      line(c, diodeX - 10, mid - 9, diodeX + 10, mid - 9, GREEN, 2.5);
      drawRichText(c, 'diode', diodeX, mid + 28, palette.muted, 10, 'center');
    }

    const isLampOn = isOpened && !hasDiode && isLit(state.emf);
    const isFlowing = isOpened && (hasDiode ? state.amps > MIN_VISIBLE_AMPS : isLampOn && state.flash > 0);
    const volts = isFlowing ? (hasDiode ? DIODE_VOLTS : Math.min(state.emf, 100)) : 0;
    const topVolts = isOpened ? -volts : isClosed ? emf : 0;
    const coilVolts = isClosed ? state.amps * ohms : 0;
    const low = isOpened && volts > 0 ? -volts : 0;
    const high = Math.max(emf, 1e-3);
    const moving = isClosed || isFlowing;
    const charges = (points: ReadonlyArray<readonly [number, number]>, values: readonly number[], isMoving: boolean) => energyDots(c, points, values, isMoving ? state.dots : 0, DOT_GAP, low, high);
    const branchX = hasDiode ? diodeX : neonX;
    charges([[left, bottom], [left, mid + 6], [left, mid - 6], [left, top], [sx - 20, top]], [0, 0, emf, emf, emf], isClosed);
    charges([[sx + 20, top], [branchX, top]], [topVolts, topVolts], isClosed);
    if (hasDiode) charges([[diodeX, top], [neonX, top]], [topVolts, topVolts], isClosed);
    charges([[neonX, top], [right, top]], [topVolts, topVolts], moving);
    charges([[right, top], [right, coilTop], [right, coilBottom], [right, coilBottom + 6]], [topVolts, topVolts, coilVolts, coilVolts], moving);
    charges([[right, coilBottom + 30], [right, bottom]], [0, 0], moving);
    charges([[right, bottom], [neonX, bottom]], [0, 0], moving);
    if (hasDiode) charges([[neonX, bottom], [diodeX, bottom]], [0, 0], isClosed || (isOpened && isFlowing));
    charges([[branchX, bottom], [left, bottom]], [0, 0], isClosed);
    const lampOn = isOpened && !hasDiode && isFlowing;
    charges([[neonX, bottom], [neonX, mid + 14]], [0, 0], lampOn);
    charges([[neonX, mid - 14], [neonX, top]], [topVolts, topVolts], lampOn);
    if (hasDiode) {
      charges([[diodeX, bottom], [diodeX, mid + 10]], [0, 0], isOpened && isFlowing);
      charges([[diodeX, mid - 10], [diodeX, top]], [topVolts, topVolts], isOpened && isFlowing);
    }
    c.fillStyle = palette.background;
    c.fillRect(right - 6, coilBottom + 6, 12, 24);
    c.strokeStyle = palette.ink;
    c.lineWidth = 2;
    c.strokeRect(right - 6, coilBottom + 6, 12, 24);
    drawRichText(c, 'r', right + 12, coilBottom + 20, palette.ink, 11);

    const lampNow = lampAmps(state);
    drawRichText(c, `I_coil = ${eng(coilAmps(state), 'A', 3)}`, coilX - 24, top + 18, AMBER, 12, 'right');
    if (!(isNarrow && hasDiode)) drawRichText(c, `I_lamp = ${eng(lampNow, 'A', 3)}`, isNarrow ? neonX - 8 : neonX - 20, mid + 30, lampNow > MIN_VISIBLE_AMPS ? AMBER : palette.muted, isNarrow ? 11 : 12, 'right');
    if (lampNow > MIN_VISIBLE_AMPS) {
      c.fillStyle = AMBER;
      c.beginPath();
      c.moveTo(neonX, mid - 34);
      c.lineTo(neonX - 6, mid - 24);
      c.lineTo(neonX + 6, mid - 24);
      c.closePath();
      c.fill();
    }
    if (isOpened && !hasDiode && !isNarrow) {
      drawRichText(c, `${ZERO_WIDTH_SPACE}${isLampOn ? `starts at ${eng(state.openingAmps, 'A', 2)}, gone in a flash` : 'too little voltage to light it'}`, neonX - 20, mid + 48, palette.muted, 10, 'right');
    }
    if (hasDiode) {
      const diodeAmps = isOpened ? state.amps : 0;
      drawRichText(c, `I_diode = ${eng(diodeAmps, 'A', 3)}`, diodeX - 16, isNarrow ? mid + 50 : mid, diodeAmps > MIN_VISIBLE_AMPS ? AMBER : palette.muted, isNarrow ? 11 : 12, 'right', 'middle');
    }
  };

  const onPointerDown = (event: PointerEvent<HTMLCanvasElement>) => {
    const box = switchBox.current;
    if (!box) return;

    const { offsetX, offsetY } = event.nativeEvent;
    const isOnSwitch = offsetX > box.sx - 30 && offsetX < box.sx + 70 && offsetY > box.top - 38 && offsetY < box.top + 22;
    if (!isOnSwitch) return;

    if (run.current.state === 'closed') open();
    else close();
    setFrame((n) => n + 1);
  };

  const note = (() => {
    if (current.state === 'open') return "Close the switch to build up a current and store energy in the coil's magnetic field.";
    if (current.state === 'closed') return `Switch closed. The neon has only ${emf.toFixed(1)} V across it, far below about 80 V, so it stays dark. Now open the switch.`;
    if (hasDiode) return `The diode gives the current a path, so it decays gradually ($\\tau = L/r$ = ${eng(henries / ohms, 's', 2)}). The coil's voltage is limited to about 0.7 V: no flash, no spark.`;
    if (lit) return `The current collapsed in ${eng(seconds, 's', 2)}, so $\\Delta \\mathrm{I}/\\Delta t$ was huge. The back emf (≈ ${eng(current.emf, 'V', 3)}) lit the neon${current.emf > SPARK_VOLTS ? ' and made a spark at the switch' : ''}.`;

    return `The current collapsed slowly enough that the back emf (≈ ${eng(current.emf, 'V', 3)}) stayed below about 80 V, so the neon did not light. Make $\\Delta t$ smaller or $L$ bigger.`;
  })();
  const backEmfText = hasDiode ? '≈ 0.7 V (diode clamps it)' : eng(current.state === 'opened' ? current.emf : collapse, 'V', 3);

  return (
    <div>
      <SimulationCanvas
        label="Battery, switch and iron-cored coil with a neon lamp and optional diode connected across the coil"
        height={{ wide: 340, narrow: 340 }}
        onDraw={draw}
        onAdvance={advance}
        onReadout={() => setFrame((n) => n + 1)}
        onPointerDown={onPointerDown}
      />
      <ControlBar>
        <SliderControl label="Battery emf" value={emf} text={`${emf.toFixed(1)} V`} min={1.5} max={9} step={0.5} onChange={setEmf} />
        <SliderControl label="Inductance, L" value={henries} text={`${henries.toFixed(1)} H`} min={0.5} max={20} step={0.5} onChange={setHenries} />
        <SliderControl label="Coil resistance, r" value={ohms} text={`${ohms} Ω`} min={5} max={100} step={5} onChange={setOhms} />
        <SliderControl label="Time for current to collapse" value={exponent} text={eng(seconds, 's', 2)} min={-2} max={3} step={0.1} onChange={setExponent} />
        <FormControlLabel control={<Checkbox checked={hasDiode} onChange={(event) => setHasDiode(event.target.checked)} />} label="Fit a diode across the coil" />
        <Button variant="outlined" onClick={close}>
          Close switch
        </Button>
        <Button variant="outlined" onClick={open}>
          Open switch
        </Button>
        <Readout>
          <Lines
            lines={[
              `Steady current $\\mathrm{I} = \\varepsilon /r$ = **${eng(steady, 'A', 3)}**`,
              `Energy stored $\\tfrac{1}{2}L\\mathrm{I}^{2}$ = ${eng(storedEnergy(parts, steady), 'J', 3)}`,
              `Collapse time $\\Delta t$ = ${eng(seconds, 's', 2)}`,
              `Back emf $\\approx L\\mathrm{I}/\\Delta t$ = **${backEmfText}**`,
            ]}
          />
        </Readout>
        <Readout>
          <Lines lines={[note]} />
        </Readout>
      </ControlBar>
    </div>
  );
};
