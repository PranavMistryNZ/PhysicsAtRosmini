import Button from '@mui/material/Button';
import { useRef, useSyncExternalStore } from 'react';
import { ControlBar, Readout, SelectControl, SliderControl } from '../../../simulation/controls';
import { clear, path, plotFrame } from '../../../simulation/drawing';
import { eng, nice } from '../../../simulation/format';
import { palette } from '../../../simulation/palette';
import { drawRichText } from '../../../simulation/richText';
import { SimLegend } from '../../../simulation/SimLegend';
import { NARROW_WIDTH_PX, SimulationCanvas, type CanvasFrame } from '../../../simulation/SimulationCanvas';
import { WorkingSteps } from '../../../simulation/WorkingSteps';
import { Lines } from '../../../components/content/Lines';
import { createDomains, drawTransformer } from './txDrawing';
import { txLab } from './TxLab';
import { dcTrace, MAINS_HERTZ, peakFlux, secondaryVoltsFor, transformerOutputs, transformerType, txWorking, type TxPreset } from './txMaths';

const SUPPLIES = [
  { value: 'ac', label: 'AC, 50 Hz' },
  { value: 'dc', label: 'DC (battery)' },
];
const SAMPLE_STEP = 0.01;
const DC_TRACE_SECONDS = 0.75;
const DC_FLUX_PEAK = 0.9;
const GRAPH_GAP = 26;
const NO_SCALE_FLUX = 1;
const LEGEND = [
  { color: palette.orange, label: 'Primary voltage' },
  { color: palette.cyan, label: 'Secondary voltage' },
  { color: palette.violet, label: 'Core flux, Φ (lower graph)' },
];

const useTxLab = () => {
  useSyncExternalStore(txLab.subscribe, txLab.getVersion);

  return txLab;
};

export const TxPresetButton = ({ preset, children }: { readonly preset: TxPreset; readonly children: string }) => (
  <Button variant="outlined" onClick={() => txLab.applyPreset(preset)}>
    {children}
  </Button>
);

const readoutLines = (lab: typeof txLab) => {
  const params = lab.params;
  const outputs = transformerOutputs(params);
  if (!params.isAc) {
    return [
      '**Supply** DC (steady current, steady flux)',
      '**Secondary voltage** $V_{s}$ = 0 V (once the flux is steady)',
      `**Switch-on pulse** ${lab.isDcOn ? eng(secondaryVoltsFor(params), 'V', 3) : '–'} (only while the flux grows)`,
      '**Secondary current** $\\mathrm{I}_{s}$ = 0 A',
      "**Primary current** large (limited only by the coil's resistance)",
    ];
  }

  const ratio = params.secondaryTurns / params.primaryTurns;
  const lost = (outputs.powerIn - outputs.powerOut);

  return [
    `**Type** ${transformerType(params)} (turns ratio $N_{s}/N_{p}$ = ${ratio.toPrecision(3)})`,
    `**Secondary voltage** $V_{s}$ = ${eng(outputs.secondaryVolts, 'V', 3)} (rms · peak ${eng(Math.SQRT2 * outputs.secondaryVolts, 'V', 3)} · $V_{p}N_{s}/N_{p}$)`,
    `**Secondary current** $\\mathrm{I}_{s}$ = ${eng(outputs.secondaryAmps, 'A', 3)} ($\\mathrm{I}_{s} = V_{s}/R$, set by the load resistance)`,
    `**Primary current** $\\mathrm{I}_{p}$ = ${eng(outputs.primaryAmps ?? 0, 'A', 3)} ($\\mathrm{I}_{p} = P_{\\text{in}}/V_{p}$)`,
    `**Power** $P_{\\text{out}}$ = ${eng(outputs.powerOut, 'W', 3)} ($P_{\\text{in}}$ = ${eng(outputs.powerIn, 'W', 3)} · lost ${eng(lost, 'W', 3)})`,
  ];
};

const noteFor = (lab: typeof txLab) => {
  const params = lab.params;
  if (!params.isAc) return "Constant current → constant flux → $\\Delta \\Phi /\\Delta t = 0$ → no induced emf. The primary current is limited only by the coil's resistance, so a transformer left on DC can overheat.";

  const outputs = transformerOutputs(params);
  if (params.efficiency < 1) return `Real transformer: the primary supplies the output power *plus* ${eng(outputs.powerIn - outputs.powerOut, 'W', 3)} lost as heat in the windings and core.`;

  const { primaryTurns, secondaryTurns } = params;
  const detail =
    secondaryTurns > primaryTurns
      ? `Voltage stepped up ×${(secondaryTurns / primaryTurns).toPrecision(3)}, so current stepped down by the same factor.`
      : secondaryTurns < primaryTurns
        ? `Voltage stepped down ÷${(primaryTurns / secondaryTurns).toPrecision(3)}, so current stepped up by the same factor.`
        : 'Same voltage and current on both sides; the two circuits are joined only by the magnetic flux.';

  return `Ideal: $V_{p}\\mathrm{I}_{p} = V_{s}\\mathrm{I}_{s}$. ${detail}`;
};

export const TxSim = () => {
  const lab = useTxLab();
  const domains = useRef(createDomains());

  const draw = ({ context: c, width: W, height: H }: CanvasFrame) => {
    clear(c, W, H);
    const params = lab.params;
    const outputs = transformerOutputs(params);
    const isNarrow = W < NARROW_WIDTH_PX + 40;
    const areaWidth = isNarrow ? W : W * 0.5;
    const areaHeight = isNarrow ? 250 : H;
    drawTransformer(c, areaWidth, areaHeight, params, outputs, lab, domains.current);

    const gx = isNarrow ? 50 : areaWidth + 40;
    const gw = W - gx - 14;
    const gy = isNarrow ? areaHeight + 16 : 30;
    const gh = isNarrow ? H - areaHeight - 40 : H - 70;
    const peakVolts = Math.SQRT2 * Math.max(params.primaryVolts, params.isAc ? outputs.secondaryVolts : secondaryVoltsFor(params));
    const voltRange = nice(peakVolts * 1.05);
    const graphHeight = (gh - GRAPH_GAP) / 2;
    const volts = plotFrame(c, { x: gx, y: gy, width: gw, height: graphHeight }, { xMin: 0, xMax: 2, yMin: -voltRange, yMax: voltRange }, { y: 'voltage', formatY: (value) => eng(value, 'V', 2) });
    const peak = peakFlux(params);
    const fluxRange = nice(peak * 1.05);
    const flux = plotFrame(
      c,
      { x: gx, y: gy + graphHeight + GRAPH_GAP, width: gw, height: graphHeight },
      { xMin: 0, xMax: 2, yMin: params.isAc ? -fluxRange : -NO_SCALE_FLUX, yMax: params.isAc ? fluxRange : NO_SCALE_FLUX },
      { y: params.isAc ? 'core flux Φ' : 'core flux Φ (no scale)', x: '2 cycles', ...(params.isAc ? { formatY: (value: number) => eng(value, 'Wb', 2) } : {}) },
    );

    const primary: Array<readonly [number, number]> = [];
    const secondary: Array<readonly [number, number]> = [];
    const fluxPoints: Array<readonly [number, number]> = [];
    for (let u = 0; u <= 2.0001; u += SAMPLE_STEP) {
      if (params.isAc) {
        const angle = 2 * Math.PI * u - lab.phase;
        primary.push([u, Math.SQRT2 * params.primaryVolts * Math.sin(angle)]);
        secondary.push([u, Math.SQRT2 * outputs.secondaryVolts * Math.sin(angle)]);
        fluxPoints.push([u, -peak * Math.cos(angle)]);
      } else {
        const trace = dcTrace(params, lab.isDcOn ? lab.dcSeconds - (2 - u) * DC_TRACE_SECONDS : -1);
        primary.push([u, trace.primary]);
        secondary.push([u, trace.secondary]);
        fluxPoints.push([u, (trace.flux / DC_FLUX_PEAK) * DC_FLUX_PEAK]);
      }
    }
    path(c, primary, volts.toX, volts.toY, palette.orange);
    path(c, secondary, volts.toX, volts.toY, palette.cyan);
    path(c, fluxPoints, flux.toX, flux.toY, palette.violet);
    if (params.isAc) drawRichText(c, `​peak flux ${eng(peak, 'Wb', 3)} · a quarter cycle behind ​the voltage`, gx + gw - 4, gy + graphHeight + 40, palette.violet, 10, 'right');
  };

  return (
    <div>
      <SimulationCanvas
        label="Transformer with animated core flux and oscilloscope traces of primary and secondary voltage"
        height={{ wide: 380, narrow: 520 }}
        onDraw={draw}
        onAdvance={lab.advance}
        onReadout={lab.notify}
      />
      <SimLegend items={LEGEND} />
      <ControlBar>
        <SelectControl label="Supply" value={lab.isAc ? 'ac' : 'dc'} options={SUPPLIES} onChange={(value) => lab.setSupply(value === 'ac')} />
        <SliderControl label="Primary voltage, V_p" value={lab.primaryVolts} text={`${lab.primaryVolts} V`} min={6} max={240} step={1} onChange={(value) => lab.set('primaryVolts', value)} />
        <SliderControl label="Primary turns, N_p" value={lab.primaryTurns} text={`${lab.primaryTurns}`} min={50} max={2000} step={50} onChange={(value) => lab.set('primaryTurns', value)} />
        <SliderControl label="Secondary turns, N_s" value={lab.secondaryTurns} text={`${lab.secondaryTurns}`} min={10} max={4000} step={10} onChange={(value) => lab.set('secondaryTurns', value)} />
        <SliderControl label="Load resistance" value={lab.loadOhms} text={`${lab.loadOhms} Ω`} min={1} max={1000} step={1} onChange={(value) => lab.set('loadOhms', value)} />
        <SliderControl label="Efficiency" value={lab.efficiencyPercent} text={`${lab.efficiencyPercent}%`} min={50} max={100} step={1} onChange={(value) => lab.set('efficiencyPercent', value)} />
        {!lab.isAc && (
          <Button variant="outlined" onClick={lab.toggleDc}>
            {lab.isDcOn ? 'Switch DC off' : 'Switch DC on'}
          </Button>
        )}
        <Readout>
          <Lines lines={readoutLines(lab)} />
        </Readout>
        <Readout>
          <Lines lines={[noteFor(lab)]} />
        </Readout>
        {lab.isAc && <WorkingSteps steps={txWorking(lab.params)} />}
      </ControlBar>
    </div>
  );
};

export { MAINS_HERTZ };
