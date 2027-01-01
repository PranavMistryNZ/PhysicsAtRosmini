import { pick, type WorksheetTemplate } from '../../../components/content/worksheet/worksheet';
import { texNumber } from '../../../simulation/texNumber';
import { lcrAt, resonantHertz, SUPPLY_VOLTS, type LcrParts } from '../sims/acMaths';
import { acTemplates } from './acTemplates';
import { eachQuestion } from './eachQuestion';
import { LoopFigure } from './LoopFigure';

const RC_RESISTANCES_OHM = [100, 200, 500] as const;
const RC_CAPACITANCES_MICROFARAD = [2, 5, 10] as const;
const RC_FREQUENCIES_HZ = [50, 100, 200] as const;

const AERIAL_INDUCTANCES_MICROHENRY = [100, 200, 500] as const;
const STATION_KILOHERTZ = [630, 1000, 1400] as const;
const AERIAL_RESISTANCES_OHM = [5, 10, 20] as const;
const SIGNAL_MILLIVOLTS = [0.5, 1, 2] as const;
const OFF_TUNE_RATIO = 1.2;
const MICRO = 1e-6;
const MILLI = 1e-3;
const KILO = 1e3;
const PICO = 1e-12;
const DEGREES_IN_RADIAN = 180 / Math.PI;

const n = (value: number) => texNumber(value, 3);

const seriesRc: WorksheetTemplate = (random) => {
  const ohms = pick(RC_RESISTANCES_OHM, random);
  const microFarads = pick(RC_CAPACITANCES_MICROFARAD, random);
  const hertz = pick(RC_FREQUENCIES_HZ, random);
  const parts: LcrParts = { ohms, henries: 0, farads: microFarads * MICRO };
  const { XC, Z, I, VR, VC, phi } = lcrAt(parts, hertz);
  const phaseDegrees = Math.abs(phi) * DEGREES_IN_RADIAN;

  return {
    subject: 'Capacitor in an AC circuit',
    context: `A $${ohms}\\,\\Omega$ resistor and a $${microFarads}\\,\\mu\\text{F}$ capacitor are connected in series to an AC supply of $${SUPPLY_VOLTS}\\,\\text{V}$ rms and frequency $${hertz}\\,\\text{Hz}$, as shown.`,
    figure: (
      <LoopFigure
        label={`A series circuit: a ${SUPPLY_VOLTS} volt rms AC supply of ${hertz} hertz, a ${ohms} ohm resistor and a ${microFarads} microfarad capacitor in one loop.`}
        source="ac"
        sourceLabels={[`${SUPPLY_VOLTS} V rms`, `${hertz} Hz`]}
        parts={[
          { kind: 'resistor', label: `R = ${ohms} Ω` },
          { kind: 'capacitor', label: `C = ${microFarads} μF` },
        ]}
      />
    ),
    parts: [
      {
        question: 'Calculate the reactance of the capacitor, and the impedance of the circuit.',
        model: `$X_C = \\dfrac{1}{2\\pi f C} = \\dfrac{1}{2\\pi \\times ${hertz} \\times ${microFarads}\\times 10^{-6}} = ${n(XC)}\\,\\Omega$ and $Z = \\sqrt{R^{2} + X_C^{2}} = \\sqrt{${ohms}^{2} + ${n(XC)}^{2}} = ${n(Z)}\\,\\Omega$`,
        lines: 4,
      },
      {
        question: 'Calculate the rms current, and the rms voltage across the resistor and across the capacitor.',
        model: `$I_{rms} = \\dfrac{V_{rms}}{Z} = \\dfrac{${SUPPLY_VOLTS}}{${n(Z)}} = ${n(I)}\\,\\text{A}$. $V_R = IR = ${n(VR)}\\,\\text{V}$ and $V_C = IX_C = ${n(VC)}\\,\\text{V}$`,
        lines: 4,
      },
      {
        question: 'The two voltages add up to more than the supply voltage. Explain fully why this is possible, and describe the phase relationship between the current and the supply voltage.',
        model: `$V_R + V_C = ${n(VR + VC)}\\,\\text{V}$, which is greater than $${SUPPLY_VOLTS}\\,\\text{V}$. The voltage across the resistor is **in phase** with the current, but the voltage across the capacitor **lags** the current by a quarter of a cycle ($90^{\\circ}$), so the two voltages reach their peaks at different times and never add directly. They add like the sides of a right-angled triangle: $V = \\sqrt{V_R^{2} + V_C^{2}} = ${n(Math.hypot(VR, VC))}\\,\\text{V}$, which is the supply voltage. The supply voltage therefore lags the current by $\\phi$, where $\\tan\\phi = \\dfrac{X_C}{R}$, so $\\phi = ${n(phaseDegrees)}^{\\circ}$: the current **leads** the supply voltage by this angle.`,
        lines: 8,
      },
    ],
    points: [
      { level: 'A', text: `$X_C = 1/(2\\pi f C) = ${n(XC)}\\,\\Omega$.` },
      { level: 'A', text: `$Z = \\sqrt{R^{2} + X_C^{2}} = ${n(Z)}\\,\\Omega$.` },
      { level: 'M', text: `$I_{rms} = V/Z = ${n(I)}\\,\\text{A}$, so $V_R = ${n(VR)}\\,\\text{V}$ and $V_C = ${n(VC)}\\,\\text{V}$.` },
      { level: 'M', text: `$V_R + V_C = ${n(VR + VC)}\\,\\text{V}$, more than the supply, so the voltages are not added directly.` },
      { level: 'E', text: `Explains that $V_C$ is a quarter cycle behind $V_R$ so they add as a right-angled triangle, and that the current leads the supply voltage by $${n(phaseDegrees)}^{\\circ}$.` },
    ],
  };
};

const radioTuner: WorksheetTemplate = (random) => {
  const microHenries = pick(AERIAL_INDUCTANCES_MICROHENRY, random);
  const kilohertz = pick(STATION_KILOHERTZ, random);
  const ohms = pick(AERIAL_RESISTANCES_OHM, random);
  const millivolts = pick(SIGNAL_MILLIVOLTS, random);
  const hertz = kilohertz * KILO;
  const henries = microHenries * MICRO;
  const farads = 1 / ((2 * Math.PI * hertz) ** 2 * henries);
  const parts: LcrParts = { ohms, henries, farads };
  const signalVolts = millivolts * MILLI;
  const resonantAmps = signalVolts / ohms;
  const offKilohertz = kilohertz * OFF_TUNE_RATIO;
  const off = lcrAt(parts, offKilohertz * KILO);
  const offAmps = signalVolts / off.Z;

  return {
    subject: 'Resonance in a radio tuner',
    context: `A radio receiver has a $${ohms}\\,\\Omega$ resistor and a $${microHenries}\\,\\mu\\text{H}$ coil in series with a variable capacitor. Each station induces a signal of $${millivolts}\\,\\text{mV}$ rms in the circuit. The capacitor is adjusted to tune the receiver to a station broadcasting at $${kilohertz}\\,\\text{kHz}$.`,
    figure: (
      <LoopFigure
        label={`A series circuit: a radio signal of ${millivolts} millivolts rms at ${kilohertz} kilohertz, a ${ohms} ohm resistor, a ${microHenries} microhenry coil and a variable capacitor in one loop.`}
        source="ac"
        sourceLabels={[`${millivolts} mV rms`, `${kilohertz} kHz`]}
        parts={[
          { kind: 'resistor', label: `R = ${ohms} Ω` },
          { kind: 'coil', label: `L = ${microHenries} μH` },
          { kind: 'capacitor', label: 'variable C' },
        ]}
      />
    ),
    parts: [
      {
        question: 'Calculate the capacitance that tunes the receiver to this station.',
        model: `At resonance $f = \\dfrac{1}{2\\pi\\sqrt{LC}}$, so $C = \\dfrac{1}{(2\\pi f)^{2} L} = \\dfrac{1}{(2\\pi \\times ${n(hertz)})^{2} \\times ${microHenries}\\times 10^{-6}} = ${n(farads / PICO)}\\,\\text{pF}$ (check: $f_0 = ${n(resonantHertz(parts) / KILO)}\\,\\text{kHz}$)`,
        lines: 4,
      },
      {
        question: `Calculate the rms current for this station, and the rms current for a second station of the same signal strength broadcasting at $${n(offKilohertz)}\\,\\text{kHz}$.`,
        model: `At resonance $Z = R$, so $I = \\dfrac{V}{R} = \\dfrac{${millivolts}\\times 10^{-3}}{${ohms}} = ${n(resonantAmps / MILLI)}\\,\\text{mA}$. At $${n(offKilohertz)}\\,\\text{kHz}$: $X_L = ${n(off.XL)}\\,\\Omega$, $X_C = ${n(off.XC)}\\,\\Omega$, $Z = \\sqrt{R^{2} + (X_L - X_C)^{2}} = ${n(off.Z)}\\,\\Omega$ and $I = \\dfrac{V}{Z} = ${n(offAmps / MILLI)}\\,\\text{mA}$`,
        lines: 6,
      },
      {
        question: 'Explain fully how the circuit picks out the tuned station and rejects the second one.',
        model: `At the tuned frequency $X_L = X_C$. The voltages across the coil and capacitor are in **opposite phase** and cancel, so the impedance is a **minimum**, $Z = R = ${ohms}\\,\\Omega$, and the current is a **maximum**: ${n(resonantAmps / MILLI)} mA. At any other frequency $X_L$ and $X_C$ are not equal, so they do not cancel fully and $Z$ is **larger** than $R$: at $${n(offKilohertz)}\\,\\text{kHz}$ it is ${n(off.Z)} Ω. The same signal strength then drives a much **smaller** current (${n(offAmps / MILLI)} mA), so that station is heard only faintly. Changing $C$ moves the resonant frequency $f_0 = \\dfrac{1}{2\\pi\\sqrt{LC}}$, which tunes the receiver to another station.`,
        lines: 8,
      },
    ],
    points: [
      { level: 'A', text: `Uses $f = 1/(2\\pi\\sqrt{LC})$ to find $C = ${n(farads / PICO)}\\,\\text{pF}$.` },
      { level: 'A', text: `At resonance $Z = R$, so $I = V/R = ${n(resonantAmps / MILLI)}\\,\\text{mA}$.` },
      { level: 'M', text: `At the second frequency $Z = ${n(off.Z)}\\,\\Omega$ from $X_L = ${n(off.XL)}\\,\\Omega$ and $X_C = ${n(off.XC)}\\,\\Omega$.` },
      { level: 'M', text: `The off-tune current is $${n(offAmps / MILLI)}\\,\\text{mA}$, much smaller than at resonance.` },
      { level: 'E', text: 'Explains that at resonance the coil and capacitor voltages cancel so Z is a minimum and I a maximum, while at other frequencies Z is larger so the current is small, and changing C changes the tuned frequency.' },
    ],
  };
};

export const acTopicTemplates = [...acTemplates, seriesRc, radioTuner] as const;
export const acTopicQuestions = eachQuestion(acTopicTemplates);
