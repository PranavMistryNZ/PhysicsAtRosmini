import { pick, type WorksheetTemplate } from '../../../components/content/worksheet/worksheet';
import { texNumber } from '../../../simulation/texNumber';
import { combineCapacitors } from '../sims/combineMaths';
import { capacitorVolts, dischargeTimeConstant, circuitCurrent, rcEnergies, type RcParts, type RcPhase } from '../sims/rcMaths';
import { capacitorTemplates } from './capacitorTemplates';
import { eachQuestion } from './eachQuestion';
import { LoopFigure } from './LoopFigure';

const SUPPLY_VOLTS = [6, 9, 12] as const;
const FIRST_MICROFARADS = [10, 22, 47] as const;
const SECOND_MICROFARADS = [33, 68, 100] as const;
const CAPACITANCES_MICROFARAD = [100, 220, 470] as const;
const RESISTANCES_KILOOHM = [2, 5, 10] as const;
const MICRO = 1e-6;
const KILO = 1e3;
const DISCHARGE_TIME_CONSTANTS = 2;

const n = (value: number) => texNumber(value, 3);

const seriesCapacitors: WorksheetTemplate = (random) => {
  const volts = pick(SUPPLY_VOLTS, random);
  const first = pick(FIRST_MICROFARADS, random);
  const second = pick(SECOND_MICROFARADS, random);
  const series = combineCapacitors('ser', volts, first, second, 0);
  const charge = series.total * volts;
  const firstVolts = charge / first;
  const secondVolts = charge / second;
  const parallelTotal = first + second;

  return {
    subject: 'Capacitors in series',
    context: `Two uncharged capacitors, $${first}\\,\\mu\\text{F}$ and $${second}\\,\\mu\\text{F}$, are connected in series across a $${volts}\\,\\text{V}$ cell, as shown, and left until no more charge flows.`,
    figure: (
      <LoopFigure
        label={`A series circuit: a ${volts} volt cell connected to a ${first} microfarad capacitor and a ${second} microfarad capacitor in one loop.`}
        source="cell"
        sourceLabels={[`${volts} V`]}
        parts={[
          { kind: 'capacitor', label: `C₁ = ${first} μF` },
          { kind: 'capacitor', label: `C₂ = ${second} μF` },
        ]}
      />
    ),
    parts: [
      {
        question: 'Calculate the total capacitance of the two capacitors in series.',
        model: `$\\dfrac{1}{C_T} = \\dfrac{1}{C_1} + \\dfrac{1}{C_2} = \\dfrac{1}{${first}} + \\dfrac{1}{${second}}$, so $C_T = ${n(series.total)}\\,\\mu\\text{F}$`,
        lines: 3,
      },
      {
        question: 'Calculate the charge on each capacitor, and the voltage across each capacitor.',
        model: `$Q = C_T V = ${n(series.total)} \\times ${volts} = ${n(charge)}\\,\\mu\\text{C}$ on each capacitor. $V_1 = \\dfrac{Q}{C_1} = ${n(firstVolts)}\\,\\text{V}$ and $V_2 = \\dfrac{Q}{C_2} = ${n(secondVolts)}\\,\\text{V}$`,
        lines: 5,
      },
      {
        question: 'Explain fully why the charge on the two capacitors is the same, why the smaller capacitor has the larger voltage, and how the total capacitance compares with connecting the same two capacitors in parallel.',
        model: `The plates between the two capacitors are joined to each other and to nothing else, so they are isolated. Charge that leaves one of them can only go to the other, so the magnitude of the charge on every plate is the **same**. Since $V = \\dfrac{Q}{C}$ and $Q$ is the same, the smaller capacitance has the **larger** voltage: $${n(firstVolts)}\\,\\text{V}$ across the $${first}\\,\\mu\\text{F}$ capacitor and $${n(secondVolts)}\\,\\text{V}$ across the $${second}\\,\\mu\\text{F}$ capacitor. These add to the $${volts}\\,\\text{V}$ supply. In parallel each capacitor would have the full supply voltage and the capacitances add, $C = ${parallelTotal}\\,\\mu\\text{F}$. In series the total, $${n(series.total)}\\,\\mu\\text{F}$, is **less than** the smaller capacitor, because the supply voltage is shared so less charge is stored for the same supply.`,
        lines: 8,
      },
    ],
    points: [
      { level: 'A', text: `$C_T = ${n(series.total)}\\,\\mu\\text{F}$ from the reciprocal rule.` },
      { level: 'A', text: `$Q = C_T V = ${n(charge)}\\,\\mu\\text{C}$.` },
      { level: 'M', text: `$V_1 = Q/C_1 = ${n(firstVolts)}\\,\\text{V}$ and $V_2 = Q/C_2 = ${n(secondVolts)}\\,\\text{V}$, adding to ${volts} V.` },
      { level: 'M', text: `Parallel total would be $${parallelTotal}\\,\\mu\\text{F}$, larger than the series total.` },
      { level: 'E', text: 'Explains that the joined inner plates are isolated so the charge is the same on each, so the smaller C has the larger V, and the series total is below the smaller capacitor.' },
    ],
  };
};

const discharging: WorksheetTemplate = (random) => {
  const startVolts = pick(SUPPLY_VOLTS, random);
  const microFarads = pick(CAPACITANCES_MICROFARAD, random);
  const kiloOhms = pick(RESISTANCES_KILOOHM, random);
  const parts: RcParts = { emf: 0, ohms: kiloOhms * KILO, farads: microFarads * MICRO, bulbOhms: 0 };
  const tau = dischargeTimeConstant(parts);
  const seconds = DISCHARGE_TIME_CONSTANTS * tau;
  const phase: RcPhase = { pos: 'B', t: seconds, startVolts };
  const startAmps = -circuitCurrent({ ...phase, t: 0 }, parts);
  const voltsLater = capacitorVolts(phase, parts);
  const { stored, lostInR } = rcEnergies(phase, parts);
  const startEnergy = 0.5 * parts.farads * startVolts * startVolts;

  return {
    subject: 'Capacitor discharging',
    context: `A $${microFarads}\\,\\mu\\text{F}$ capacitor is charged to $${startVolts}\\,\\text{V}$ and then connected across a $${kiloOhms}\\,\\text{k}\\Omega$ resistor by closing the switch at $t = 0$, as shown.`,
    figure: (
      <LoopFigure
        label={`A series circuit: a ${microFarads} microfarad capacitor charged to ${startVolts} volts, a switch and a ${kiloOhms} kilohm resistor in one loop.`}
        source="charged capacitor"
        sourceLabels={[`C = ${microFarads} μF`, `charged to ${startVolts} V`]}
        parts={[
          { kind: 'switch', label: 'switch' },
          { kind: 'resistor', label: `R = ${kiloOhms} kΩ` },
        ]}
      />
    ),
    parts: [
      {
        question: 'Calculate the time constant of the circuit, and the current just after the switch is closed.',
        model: `$\\tau = RC = ${kiloOhms * KILO} \\times ${microFarads}\\times 10^{-6} = ${n(tau)}\\,\\text{s}$. At $t = 0$ the capacitor voltage is ${startVolts} V, so $I = \\dfrac{V}{R} = \\dfrac{${startVolts}}{${kiloOhms * KILO}} = ${n(startAmps)}\\,\\text{A}$`,
        lines: 4,
      },
      {
        question: `Calculate the voltage across the capacitor after ${DISCHARGE_TIME_CONSTANTS} time constants, and the energy turned into heat in the resistor in that time.`,
        model: `$V = V_0 e^{-t/\\tau} = ${startVolts} \\times e^{-${DISCHARGE_TIME_CONSTANTS}} = ${n(voltsLater)}\\,\\text{V}$. The energy stored falls from $\\tfrac{1}{2}CV_0^{2} = ${n(startEnergy)}\\,\\text{J}$ to $\\tfrac{1}{2}CV^{2} = ${n(stored)}\\,\\text{J}$, so $${n(lostInR)}\\,\\text{J}$ becomes heat in the resistor.`,
        lines: 5,
      },
      {
        question: 'Explain fully how the voltage across the capacitor and the current change with time after the switch is closed, and what happens to the energy that was stored.',
        model: `The charged capacitor drives current through the resistor, so charge flows off the plates and the capacitor voltage **falls**. The current is $I = \\dfrac{V_C}{R}$, so as $V_C$ falls the current falls too: both are largest at the start (${n(startAmps)} A) and decay smoothly, losing the same **fraction** in each equal time. After each time constant of $${n(tau)}\\,\\text{s}$ they are about 37% of their value at the start of that interval. Both approach zero but never quite reach it. The energy stored in the electric field between the plates is transferred to the resistor as **heat**: all of the original $${n(startEnergy)}\\,\\text{J}$ ends up there.`,
        lines: 8,
      },
    ],
    points: [
      { level: 'A', text: `$\\tau = RC = ${n(tau)}\\,\\text{s}$.` },
      { level: 'A', text: `Initial current $= V/R = ${n(startAmps)}\\,\\text{A}$.` },
      { level: 'M', text: `$V = V_0 e^{-2} = ${n(voltsLater)}\\,\\text{V}$ after two time constants.` },
      { level: 'M', text: `Energy dissipated $= \\tfrac{1}{2}C(V_0^{2} - V^{2}) = ${n(lostInR)}\\,\\text{J}$.` },
      { level: 'E', text: 'Explains that the capacitor voltage and current fall together and exponentially, fastest at the start, never quite reaching zero, and that the stored energy is transferred to heat in the resistor.' },
    ],
  };
};

export const capTopicTemplates = [...capacitorTemplates, seriesCapacitors, discharging] as const;
export const capTopicQuestions = eachQuestion(capTopicTemplates);
