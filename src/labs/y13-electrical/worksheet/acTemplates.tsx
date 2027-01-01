import { Diagram, Label, Measure } from '../../../components/content/worksheet/Diagram';
import { pick, type WorksheetTemplate } from '../../../components/content/worksheet/worksheet';
import { texNumber } from '../../../simulation/texNumber';
import { lcrAt, resonantHertz, rmsValues, SUPPLY_VOLTS, type LcrParts } from '../sims/acMaths';
import { AcSource, COIL_EDGE, CoilHorizontal, HALF_GAP, PlatesHorizontal, RESISTOR_EDGE, ResistorHorizontal, Wire } from '../../../components/content/worksheet/circuitParts';

const RESISTANCES_OHM = [50, 100, 200] as const;
const INDUCTANCES_HENRY = [0.1, 0.2, 0.5] as const;
const CAPACITANCES_MICROFARAD = [2, 5, 10] as const;
const FREQUENCIES_HZ = [100, 200, 400] as const;
const MICRO = 1e-6;

const LOOP_LEFT = 40;
const LOOP_RIGHT = 400;
const LOOP_TOP = 50;
const LOOP_BOTTOM = 150;
const SOURCE_RADIUS = 16;
const RESISTOR_X = 120;
const COIL_X = 230;
const CAPACITOR_X = 330;

const LcrFigure = ({ ohms, henries, microFarads, hertz }: { readonly ohms: number; readonly henries: number; readonly microFarads: number; readonly hertz: number }) => (
  <Diagram width={440} height={200} label={`A series circuit: a ${SUPPLY_VOLTS} volt rms AC supply of ${hertz} hertz, a ${ohms} ohm resistor, a ${henries} henry inductor and a ${microFarads} microfarad capacitor in one loop.`}>
    <Wire points={[[LOOP_LEFT, (LOOP_TOP + LOOP_BOTTOM) / 2 - SOURCE_RADIUS], [LOOP_LEFT, LOOP_TOP], [RESISTOR_X - RESISTOR_EDGE, LOOP_TOP]]} />
    <Wire points={[[RESISTOR_X + RESISTOR_EDGE, LOOP_TOP], [COIL_X - COIL_EDGE, LOOP_TOP]]} />
    <Wire points={[[COIL_X + COIL_EDGE, LOOP_TOP], [CAPACITOR_X - HALF_GAP, LOOP_TOP]]} />
    <Wire points={[[CAPACITOR_X + HALF_GAP, LOOP_TOP], [LOOP_RIGHT, LOOP_TOP], [LOOP_RIGHT, LOOP_BOTTOM], [LOOP_LEFT, LOOP_BOTTOM], [LOOP_LEFT, (LOOP_TOP + LOOP_BOTTOM) / 2 + SOURCE_RADIUS]]} />
    <AcSource x={LOOP_LEFT} y={(LOOP_TOP + LOOP_BOTTOM) / 2} />
    <ResistorHorizontal x={RESISTOR_X} y={LOOP_TOP} />
    <CoilHorizontal x={COIL_X} y={LOOP_TOP} />
    <PlatesHorizontal x={CAPACITOR_X} y={LOOP_TOP} />
    <Label x={LOOP_LEFT + 24} y={(LOOP_TOP + LOOP_BOTTOM) / 2 - 4} anchor="start">
      {`${SUPPLY_VOLTS} V rms`}
    </Label>
    <Label x={LOOP_LEFT + 24} y={(LOOP_TOP + LOOP_BOTTOM) / 2 + 12} anchor="start">
      {`${hertz} Hz`}
    </Label>
    <Label x={RESISTOR_X} y={LOOP_TOP - 20}>
      {`R = ${ohms} Ω`}
    </Label>
    <Label x={COIL_X} y={LOOP_TOP - 20}>
      {`L = ${henries} H`}
    </Label>
    <Label x={CAPACITOR_X} y={LOOP_TOP - 20}>
      {`C = ${microFarads} μF`}
    </Label>
  </Diagram>
);

const seriesLcr: WorksheetTemplate = (random) => {
  const ohms = pick(RESISTANCES_OHM, random);
  const henries = pick(INDUCTANCES_HENRY, random);
  const microFarads = pick(CAPACITANCES_MICROFARAD, random);
  const hertz = pick(FREQUENCIES_HZ, random);
  const parts: LcrParts = { ohms, henries, farads: microFarads * MICRO };
  const { XL, XC, Z, I } = lcrAt(parts, hertz);
  const resonance = resonantHertz(parts);
  const resonantAmps = SUPPLY_VOLTS / ohms;
  const isInductive = XL > XC;

  return {
    subject: 'AC circuits',
    context: `A $${ohms}\\,\\Omega$ resistor, a $${henries}\\,\\text{H}$ inductor and a $${microFarads}\\,\\mu\\text{F}$ capacitor are connected in series to an AC supply of $${SUPPLY_VOLTS}\\,\\text{V}$ rms and frequency $${hertz}\\,\\text{Hz}$, as shown.`,
    figure: <LcrFigure ohms={ohms} henries={henries} microFarads={microFarads} hertz={hertz} />,
    parts: [
      {
        question: 'Calculate the reactance of the inductor, the reactance of the capacitor, and the impedance of the circuit at this frequency.',
        model: `$X_L = 2\\pi f L = 2\\pi \\times ${hertz} \\times ${henries} = ${texNumber(XL, 3)}\\,\\Omega$, $X_C = \\dfrac{1}{2\\pi f C} = \\dfrac{1}{2\\pi \\times ${hertz} \\times ${microFarads}\\times 10^{-6}} = ${texNumber(XC, 3)}\\,\\Omega$, $Z = \\sqrt{R^{2} + (X_L - X_C)^{2}} = ${texNumber(Z, 3)}\\,\\Omega$`,
        lines: 5,
      },
      {
        question: 'Calculate the rms current in the circuit, and the resonant frequency of the circuit.',
        model: `$I_{rms} = \\dfrac{V_{rms}}{Z} = \\dfrac{${SUPPLY_VOLTS}}{${texNumber(Z, 3)}} = ${texNumber(I, 3)}\\,\\text{A}$. At resonance $X_L = X_C$, so $f_0 = \\dfrac{1}{2\\pi\\sqrt{LC}} = ${texNumber(resonance, 3)}\\,\\text{Hz}$`,
        lines: 5,
      },
      {
        question: 'The frequency of the supply is now changed to the resonant frequency. Explain fully what happens to the impedance and the current, and why.',
        model: `At this frequency $X_L$ ($${texNumber(XL, 3)}\\,\\Omega$) is ${isInductive ? 'greater' : 'less'} than $X_C$ ($${texNumber(XC, 3)}\\,\\Omega$). As the frequency moves to $${texNumber(resonance, 3)}\\,\\text{Hz}$, $X_L = 2\\pi fL$ ${isInductive ? 'falls' : 'rises'} and $X_C = \\dfrac{1}{2\\pi fC}$ ${isInductive ? 'rises' : 'falls'} until they are equal. The voltages across the inductor and capacitor are in **opposite phase**, so their effects cancel: $Z = \\sqrt{R^{2} + 0} = R = ${ohms}\\,\\Omega$, the **minimum** impedance. The current is therefore at its **maximum**, $I = \\dfrac{V}{R} = ${texNumber(resonantAmps, 3)}\\,\\text{A}$, and is in phase with the supply voltage.`,
        lines: 8,
      },
    ],
    points: [
      { level: 'A', text: `$X_L = ${texNumber(XL, 3)}\\,\\Omega$ and $X_C = ${texNumber(XC, 3)}\\,\\Omega$.` },
      { level: 'A', text: `$Z = \\sqrt{R^{2} + (X_L - X_C)^{2}} = ${texNumber(Z, 3)}\\,\\Omega$.` },
      { level: 'M', text: `$I_{rms} = V/Z = ${texNumber(I, 3)}\\,\\text{A}$.` },
      { level: 'M', text: `$f_0 = 1/(2\\pi\\sqrt{LC}) = ${texNumber(resonance, 3)}\\,\\text{Hz}$.` },
      { level: 'E', text: `At resonance $X_L = X_C$ and they cancel (opposite phase), so $Z = R = ${ohms}\\,\\Omega$ is a minimum and the current is a maximum of $${texNumber(resonantAmps, 3)}\\,\\text{A}$.` },
    ],
  };
};

const MAINS_VOLTS_RMS = [110, 230] as const;
const LAMP_OHMS = [50, 100, 200] as const;

const WAVE_LEFT = 60;
const WAVE_WIDTH = 300;
const WAVE_MIDDLE_Y = 100;
const WAVE_AMPLITUDE = 60;
const WAVE_CYCLES = 2;
const WAVE_STEPS = 80;

const wavePoints = Array.from({ length: WAVE_STEPS + 1 }, (_, step) => {
  const fraction = step / WAVE_STEPS;

  return `${WAVE_LEFT + fraction * WAVE_WIDTH},${WAVE_MIDDLE_Y - WAVE_AMPLITUDE * Math.sin(2 * Math.PI * WAVE_CYCLES * fraction)}`;
}).join(' ');

const SineFigure = ({ peakVolts }: { readonly peakVolts: number }) => (
  <Diagram width={440} height={200} label={`A graph of an AC voltage against time: a sine wave with a peak value of ${peakVolts} volts, drawn for two cycles.`}>
    <Wire points={[[WAVE_LEFT, WAVE_MIDDLE_Y - WAVE_AMPLITUDE - 20], [WAVE_LEFT, WAVE_MIDDLE_Y + WAVE_AMPLITUDE + 20]]} />
    <Wire points={[[WAVE_LEFT, WAVE_MIDDLE_Y], [WAVE_LEFT + WAVE_WIDTH + 20, WAVE_MIDDLE_Y]]} />
    <polyline points={wavePoints} fill="none" stroke="currentColor" strokeWidth={1.6} />
    <Measure from={[WAVE_LEFT + WAVE_WIDTH + 10, WAVE_MIDDLE_Y]} to={[WAVE_LEFT + WAVE_WIDTH + 10, WAVE_MIDDLE_Y - WAVE_AMPLITUDE]} label={`${texNumber(peakVolts, 3)} V`} side="right" />
    <Label x={WAVE_LEFT - 8} y={WAVE_MIDDLE_Y - WAVE_AMPLITUDE - 20} anchor="end">
      V
    </Label>
    <Label x={WAVE_LEFT + WAVE_WIDTH + 20} y={WAVE_MIDDLE_Y + 18} anchor="end">
      t
    </Label>
  </Diagram>
);

const lampOnMains: WorksheetTemplate = (random) => {
  const rmsVolts = pick(MAINS_VOLTS_RMS, random);
  const ohms = pick(LAMP_OHMS, random);
  const { peakVolts, averagePower, peakPower, rmsAmps } = rmsValues(rmsVolts, ohms);

  return {
    subject: 'rms values',
    context: `A lamp of resistance $${ohms}\\,\\Omega$ is connected to a $${rmsVolts}\\,\\text{V}$ rms AC supply. The graph shows the supply voltage over two cycles.`,
    figure: <SineFigure peakVolts={peakVolts} />,
    parts: [
      {
        question: 'Calculate the peak voltage of the supply, and the rms current in the lamp.',
        model: `$V_{max} = \\sqrt{2}\\,V_{rms} = \\sqrt{2} \\times ${rmsVolts} = ${texNumber(peakVolts, 3)}\\,\\text{V}$ and $I_{rms} = \\dfrac{V_{rms}}{R} = \\dfrac{${rmsVolts}}{${ohms}} = ${texNumber(rmsAmps, 3)}\\,\\text{A}$`,
        lines: 4,
      },
      {
        question: 'Calculate the average power of the lamp, and the largest power it has at any instant.',
        model: `$P_{av} = V_{rms} I_{rms} = ${rmsVolts} \\times ${texNumber(rmsAmps, 3)} = ${texNumber(averagePower, 3)}\\,\\text{W}$. The largest power is when $V = V_{max}$: $P_{max} = \\dfrac{V_{max}^{2}}{R} = ${texNumber(peakPower, 3)}\\,\\text{W}$, twice the average`,
        lines: 5,
      },
      {
        question: 'Explain fully what the rms voltage means, and why it is smaller than the peak voltage.',
        model: `The rms voltage is the **steady DC voltage** that would make the lamp dissipate the same average power as the AC supply. The AC voltage is only at its peak for an instant: it is constantly changing and passes through zero twice each cycle. Power depends on $V^{2}$, which is never negative, and its average over a cycle is **half** of its peak value, so $P_{av} = \\dfrac{V_{max}^{2}}{2R}$. Equating this to $\\dfrac{V_{rms}^{2}}{R}$ gives $V_{rms} = \\dfrac{V_{max}}{\\sqrt{2}}$, so $V_{rms}$ is about 71% of $V_{max}$.`,
        lines: 7,
      },
    ],
    points: [
      { level: 'A', text: `$V_{max} = \\sqrt{2} V_{rms} = ${texNumber(peakVolts, 3)}\\,\\text{V}$.` },
      { level: 'A', text: `$I_{rms} = V_{rms}/R = ${texNumber(rmsAmps, 3)}\\,\\text{A}$.` },
      { level: 'M', text: `$P_{av} = V_{rms} I_{rms} = ${texNumber(averagePower, 3)}\\,\\text{W}$.` },
      { level: 'M', text: `Peak power $= V_{max}^{2}/R = ${texNumber(peakPower, 3)}\\,\\text{W}$, twice the average.` },
      { level: 'E', text: 'Explains that rms is the DC value giving the same average power, and that the voltage is below its peak for most of the cycle, so the average of $V^{2}$ is half its maximum.' },
    ],
  };
};

export const acTemplates = [seriesLcr, lampOnMains] as const;
