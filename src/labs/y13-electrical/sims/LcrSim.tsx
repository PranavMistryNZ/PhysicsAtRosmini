import Button from '@mui/material/Button';
import Checkbox from '@mui/material/Checkbox';
import FormControlLabel from '@mui/material/FormControlLabel';
import Stack from '@mui/material/Stack';
import { useEffect, useState } from 'react';
import { ControlBar, Readout, SelectControl, SliderControl } from '../../../simulation/controls';
import { eng } from '../../../simulation/format';
import { SimLegend } from '../../../simulation/SimLegend';
import { palette } from '../../../simulation/palette';
import { lcrAt, lcrRegion, resonantHertz, type LcrRegion } from './acMaths';
import { GREEN, ROSE } from './circuitDrawing';
import { LcrCurve } from './LcrCurve';
import { LcrDiagrams } from './LcrDiagrams';
import { useLcrLab, type LcrLab } from './LcrLab';
import { LcrSpiral } from './LcrSpiral';
import { Lines } from './Lines';
import { Scene3d, type PresetView, type ViewName } from './Scene3d';

type Mode = 'curve' | 'circuit' | 'spiral';

const MODES: ReadonlyArray<{ readonly value: Mode; readonly label: string }> = [
  { value: 'curve', label: 'Resonance curve' },
  { value: 'circuit', label: 'Circuit and phasor diagrams' },
  { value: 'spiral', label: '3D phasor spiral' },
];
const VIEWS: ReadonlyArray<{ readonly value: PresetView; readonly label: string }> = [
  { value: 'circle', label: 'Circle view' },
  { value: 'side', label: 'Graph view' },
  { value: '3d', label: '3D view' },
];
const DIAGRAMS = [
  { value: 'spin', label: 'Rotating' },
  { value: 'exam', label: 'Exam diagram (stopped, current horizontal)' },
];
const ARRANGEMENTS = [
  { value: 'origin', label: 'All from the origin' },
  { value: 'head', label: 'Nose to tail' },
];
const CURVE_LEGEND = [
  { color: GREEN, label: 'VR / R' },
  { color: palette.cyan, label: 'VL / XL' },
  { color: ROSE, label: 'VC / XC' },
  { color: '#e9edf8', label: 'Supply V / Z' },
  { color: palette.yellow, label: 'Current' },
];
const PHASOR_LEGEND = [
  { color: GREEN, label: 'VR' },
  { color: palette.cyan, label: 'VL' },
  { color: ROSE, label: 'VC' },
  { color: '#e9edf8', label: 'Supply Vs' },
  { color: palette.yellow, label: 'Current I' },
];

const regionNote = (region: LcrRegion, degrees: string) => {
  if (region === 'resonance') return '**At resonance:** $X_{L} = X_{C}$, so $Z = R$ and the current is a maximum. $V$ and $\\mathrm{I}$ are in phase.';
  if (region === 'below') return `**Below resonance:** $X_{C}$ > $X_{L}$, so the circuit is capacitive and the current **leads** the supply voltage by ${degrees}°.`;

  return `**Above resonance:** $X_{L}$ > $X_{C}$, so the circuit is inductive and the current **lags** the supply voltage by ${degrees}°.`;
};

const readoutLines = (lab: LcrLab) => {
  const k = lcrAt(lab.parts, lab.hertz);
  const f0 = resonantHertz(lab.parts);

  return [
    `**Frequency** $f$ = ${eng(lab.hertz, 'Hz', 3)} ($f_{0} = \\dfrac{1}{2\\pi \\sqrt{LC}}$ = ${eng(f0, 'Hz', 3)})`,
    `**Reactances** $X_{L} = 2\\pi fL$ = ${eng(k.XL, 'Ω', 3)} · $X_{C} = \\dfrac{1}{2\\pi fC}$ = ${eng(k.XC, 'Ω', 3)}`,
    `**Impedance** $Z$ = ${eng(k.Z, 'Ω', 3)} ($Z = \\sqrt{R^{2} + (X_{L} - X_{C})^{2}}$)`,
    `**Current** $\\mathrm{I}$ = ${eng(k.I, 'A', 3)} rms ($\\mathrm{I} = V/Z$ = 10 V / ${eng(k.Z, 'Ω', 3)})`,
    `**Voltages** $V_{R} = \\mathrm{I}R$ = ${k.VR.toFixed(2)} V · $V_{L} = \\mathrm{I}X_{L}$ = ${k.VL.toFixed(2)} V · $V_{C} = \\mathrm{I}X_{C}$ = ${k.VC.toFixed(2)} V`,
    regionNote(lcrRegion(k), Math.abs((k.phi * 180) / Math.PI).toFixed(0)),
  ];
};

export const LcrSim = () => {
  const lab = useLcrLab();
  const [mode, setMode] = useState<Mode>('curve');
  const [scene] = useState(() => new Scene3d());
  const [view, setView] = useState<ViewName>(scene.view);
  const [isRotating, setIsRotating] = useState(false);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isExam, setIsExam] = useState(false);
  const [isNoseToTail, setIsNoseToTail] = useState(false);
  const [showVoltageSpirals, setShowVoltageSpirals] = useState(true);
  const [showCurrent, setShowCurrent] = useState(true);

  useEffect(() => {
    scene.onView = setView;

    return () => {
      scene.onView = undefined;
    };
  }, [scene]);

  return (
    <div>
      <Stack direction="row" useFlexGap sx={{ flexWrap: 'wrap', gap: 1, mb: 1, alignItems: 'center' }}>
        {MODES.map(({ value, label }) => (
          <Button key={value} variant={mode === value ? 'contained' : 'outlined'} aria-pressed={mode === value} onClick={() => setMode(value)}>
            {label}
          </Button>
        ))}
      </Stack>
      {mode === 'curve' && (
        <>
          <LcrCurve lab={lab} />
          <SimLegend items={CURVE_LEGEND} />
        </>
      )}
      {mode === 'circuit' && (
        <>
          <LcrDiagrams lab={lab} isRotating={isRotating} />
          <SimLegend items={PHASOR_LEGEND} />
        </>
      )}
      {mode === 'spiral' && (
        <>
          <Stack direction="row" useFlexGap sx={{ flexWrap: 'wrap', gap: 1, mb: 1, alignItems: 'center' }}>
            {VIEWS.map(({ value, label }) => (
              <Button key={value} variant={view === value ? 'contained' : 'outlined'} aria-pressed={view === value} onClick={() => scene.setView(value)}>
                {label}
              </Button>
            ))}
            Drag to turn
          </Stack>
          <LcrSpiral lab={lab} scene={scene} options={{ isPlaying, isExam, isNoseToTail, showVoltageSpirals, showCurrent }} />
          <SimLegend items={PHASOR_LEGEND} />
        </>
      )}
      {mode !== 'curve' && (
        <ControlBar>
          {mode === 'circuit' && (
            <Button variant="outlined" aria-pressed={isRotating} onClick={() => setIsRotating((rotating) => !rotating)}>
              {isRotating ? 'Stop rotating' : 'Rotate the phasors'}
            </Button>
          )}
          {mode === 'spiral' && (
            <>
              <Button variant="outlined" onClick={() => setIsPlaying((playing) => !playing)}>
                {isPlaying ? 'Pause' : 'Play'}
              </Button>
              <SelectControl
                label="Phasor diagram"
                value={isExam ? 'exam' : 'spin'}
                options={DIAGRAMS}
                onChange={(value) => {
                  setIsExam(value === 'exam');
                  if (value === 'exam') scene.setView('circle');
                }}
              />
              <SelectControl label="Arrangement" value={isNoseToTail ? 'head' : 'origin'} options={ARRANGEMENTS} onChange={(value) => setIsNoseToTail(value === 'head')} />
              <FormControlLabel control={<Checkbox checked={showVoltageSpirals} onChange={(event) => setShowVoltageSpirals(event.target.checked)} />} label="Spirals for VR, VL and VC" />
              <FormControlLabel control={<Checkbox checked={showCurrent} onChange={(event) => setShowCurrent(event.target.checked)} />} label="Current phasor and spiral" />
            </>
          )}
        </ControlBar>
      )}
      <ControlBar>
        <SliderControl label="Resistance, R" value={lab.ohms} text={`${lab.ohms} Ω`} min={2} max={200} step={1} onChange={(value) => lab.set('ohms', value)} />
        <SliderControl label="Inductance, L" value={lab.milliHenries} text={`${lab.milliHenries} mH`} min={10} max={500} step={5} onChange={(value) => lab.set('milliHenries', value)} />
        <SliderControl label="Capacitance, C" value={lab.microFarads} text={`${lab.microFarads} µF`} min={1} max={100} step={1} onChange={(value) => lab.set('microFarads', value)} />
        <SliderControl label="Frequency, f" value={lab.exponent} text={eng(lab.hertz, 'Hz', 3)} min={1} max={3.5} step={0.001} onChange={(value) => lab.set('exponent', value)} />
        <Button variant="outlined" onClick={lab.tune}>
          Tune to resonance
        </Button>
        <Readout>
          <Lines lines={readoutLines(lab)} />
        </Readout>
      </ControlBar>
    </div>
  );
};
