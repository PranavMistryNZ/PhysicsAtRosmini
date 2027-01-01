import { pick, type WorksheetTemplate } from '../../../components/content/worksheet/worksheet';
import { texNumber } from '../../../simulation/texNumber';
import { batteryReadings, parallelResistance } from '../sims/batteryMaths';
import { solveCircuit } from '../sims/kirchhoffMaths';
import { LampsFigure, MeterFigure, NetworkFigure, TwoCellFigure } from './dcFigures';
import { eachQuestion } from './eachQuestion';

const EMFS_VOLT = [6, 9, 12] as const;
const INTERNAL_OHMS = [0.5, 1, 2] as const;
const LOAD_OHMS = [4, 8, 12] as const;

const NETWORK_EMFS_VOLT = [6, 12, 24] as const;
const SERIES_OHMS = [2, 4, 6] as const;
const BRANCH_OHMS = [6, 12, 18] as const;

const FIRST_EMFS_VOLT = [12, 18] as const;
const SECOND_EMFS_VOLT = [3, 6] as const;
const FIRST_OHMS = [1, 2] as const;
const SECOND_OHMS = [2, 4] as const;
const MIDDLE_OHMS = [3, 6] as const;

const LAMP_OHMS = [4, 6, 12] as const;

const n = (value: number) => texNumber(value, 3);

const internalFromReadings: WorksheetTemplate = (random) => {
  const emf = pick(EMFS_VOLT, random);
  const internal = pick(INTERNAL_OHMS, random);
  const load = pick(LOAD_OHMS, random);
  const { current, volts, lost } = batteryReadings({ emf, internal, load });
  const halved = batteryReadings({ emf, internal, load: load / 2 });

  return {
    subject: 'Internal resistance',
    context: `A cell of emf $${emf}\\,\\text{V}$ is connected to a $${load}\\,\\Omega$ resistor, as shown. The ammeter reads $${n(current)}\\,\\text{A}$.`,
    figure: <MeterFigure emf={emf} ohms={load} />,
    parts: [
      {
        question: 'Calculate the reading on the voltmeter.',
        model: `$V = IR = ${n(current)} \\times ${load} = ${n(volts)}\\,\\text{V}$`,
        lines: 3,
      },
      {
        question: 'Calculate the internal resistance of the cell.',
        model: `The voltage lost inside the cell is $E - V = ${emf} - ${n(volts)} = ${n(lost)}\\,\\text{V}$, so $r = \\dfrac{E - V}{I} = \\dfrac{${n(lost)}}{${n(current)}} = ${n(internal)}\\,\\Omega$`,
        lines: 4,
      },
      {
        question: `The $${load}\\,\\Omega$ resistor is replaced by a $${load / 2}\\,\\Omega$ resistor. Calculate the new voltmeter reading, and explain fully why the reading is less than the emf and why it changes.`,
        model: `$I' = \\dfrac{E}{R + r} = \\dfrac{${emf}}{${load / 2} + ${n(internal)}} = ${n(halved.current)}\\,\\text{A}$, so $V' = I'R = ${n(halved.volts)}\\,\\text{V}$. The cell has resistance inside it, so some of its energy per coulomb is lost as heat **within the cell** ($Ir$) before it reaches the outside circuit. The voltmeter reads the voltage across the resistor, $V = E - Ir$, which is less than the emf whenever there is a current. A smaller external resistance draws a **larger** current, so more volts are lost across $r$ ($${n(halved.lost)}\\,\\text{V}$ now), and the voltage across the resistor falls.`,
        lines: 8,
      },
    ],
    points: [
      { level: 'A', text: `$V = IR = ${n(volts)}\\,\\text{V}$.` },
      { level: 'A', text: `Lost volts $= E - V = ${n(lost)}\\,\\text{V}$ and $r = (E - V)/I = ${n(internal)}\\,\\Omega$.` },
      { level: 'M', text: `New current $= E/(R + r) = ${n(halved.current)}\\,\\text{A}$.` },
      { level: 'M', text: `New reading $V' = I'R = ${n(halved.volts)}\\,\\text{V}$.` },
      { level: 'E', text: 'Explains that energy is lost as heat in the internal resistance so the terminal voltage is $E - Ir$, and that a bigger current gives a larger $Ir$ and a lower terminal voltage.' },
    ],
  };
};

const seriesParallel: WorksheetTemplate = (random) => {
  const emf = pick(NETWORK_EMFS_VOLT, random);
  const seriesOhms = pick(SERIES_OHMS, random);
  const firstOhms = pick(BRANCH_OHMS, random);
  const secondOhms = pick(BRANCH_OHMS, random);
  const pairOhms = parallelResistance(firstOhms, secondOhms);
  const totalOhms = seriesOhms + pairOhms;
  const current = emf / totalOhms;
  const seriesVolts = current * seriesOhms;
  const pairVolts = emf - seriesVolts;
  const firstAmps = pairVolts / firstOhms;
  const openCurrent = emf / (seriesOhms + firstOhms);
  const openSeriesVolts = openCurrent * seriesOhms;

  return {
    subject: 'Resistors in series and parallel',
    context: `A $${emf}\\,\\text{V}$ cell of negligible internal resistance is connected to three resistors, as shown: $R_1 = ${seriesOhms}\\,\\Omega$ in series with a parallel pair $R_2 = ${firstOhms}\\,\\Omega$ and $R_3 = ${secondOhms}\\,\\Omega$.`,
    figure: <NetworkFigure emf={emf} seriesOhms={seriesOhms} firstOhms={firstOhms} secondOhms={secondOhms} />,
    parts: [
      {
        question: 'Calculate the total resistance of the circuit, and the current from the cell.',
        model: `$R_{23} = \\dfrac{R_2 R_3}{R_2 + R_3} = \\dfrac{${firstOhms} \\times ${secondOhms}}{${firstOhms} + ${secondOhms}} = ${n(pairOhms)}\\,\\Omega$, so $R_T = ${seriesOhms} + ${n(pairOhms)} = ${n(totalOhms)}\\,\\Omega$ and $I = \\dfrac{V}{R_T} = \\dfrac{${emf}}{${n(totalOhms)}} = ${n(current)}\\,\\text{A}$`,
        lines: 5,
      },
      {
        question: 'Calculate the voltage across $R_1$ and the current in $R_2$.',
        model: `$V_1 = IR_1 = ${n(current)} \\times ${seriesOhms} = ${n(seriesVolts)}\\,\\text{V}$. The rest of the supply is across the parallel pair: $${emf} - ${n(seriesVolts)} = ${n(pairVolts)}\\,\\text{V}$, so $I_2 = \\dfrac{${n(pairVolts)}}{${firstOhms}} = ${n(firstAmps)}\\,\\text{A}$`,
        lines: 5,
      },
      {
        question: 'Resistor $R_3$ is now removed from the circuit. Explain fully what happens to the voltage across $R_1$ and the current in $R_2$, with new values.',
        model: `With $R_3$ removed the total resistance rises to $R_1 + R_2 = ${seriesOhms + firstOhms}\\,\\Omega$, so the current from the cell falls to $I = \\dfrac{${emf}}{${seriesOhms + firstOhms}} = ${n(openCurrent)}\\,\\text{A}$. This is also the current in $R_1$, so the voltage across $R_1$ **falls** to $${n(openSeriesVolts)}\\,\\text{V}$. The supply voltage is shared between $R_1$ and the rest of the circuit, so the voltage across $R_2$ **rises** to $${n(emf - openSeriesVolts)}\\,\\text{V}$. Now all of the current goes through $R_2$, so the current in $R_2$ **rises** to $${n(openCurrent)}\\,\\text{A}$, even though the total current has fallen.`,
        lines: 8,
      },
    ],
    points: [
      { level: 'A', text: `$R_{23} = ${n(pairOhms)}\\,\\Omega$ and $R_T = ${n(totalOhms)}\\,\\Omega$.` },
      { level: 'A', text: `$I = V/R_T = ${n(current)}\\,\\text{A}$.` },
      { level: 'M', text: `$V_1 = IR_1 = ${n(seriesVolts)}\\,\\text{V}$, so the pair has $${n(pairVolts)}\\,\\text{V}$ and $I_2 = ${n(firstAmps)}\\,\\text{A}$.` },
      { level: 'M', text: `Without $R_3$: $I = ${n(openCurrent)}\\,\\text{A}$ and $V_1 = ${n(openSeriesVolts)}\\,\\text{V}$.` },
      { level: 'E', text: 'Explains that removing a parallel branch raises the total resistance and lowers the current, so $V_1$ falls, the share across $R_2$ rises, and all of the smaller total current now passes through $R_2$.' },
    ],
  };
};

const twoCellBranches: WorksheetTemplate = (random) => {
  const firstEmf = pick(FIRST_EMFS_VOLT, random);
  const secondEmf = pick(SECOND_EMFS_VOLT, random);
  const firstOhms = pick(FIRST_OHMS, random);
  const secondOhms = pick(SECOND_OHMS, random);
  const middleOhms = pick(MIDDLE_OHMS, random);
  const { topVolts, i1, i2, i3 } = solveCircuit({ e1: firstEmf, e2: secondEmf, r1: firstOhms, r2: secondOhms, r3: middleOhms });
  const outerLoopSum = firstEmf - i1 * firstOhms - i2 * secondOhms - secondEmf;

  return {
    subject: 'Kirchhoff\'s laws',
    context: `Two cells of negligible internal resistance, $E_1 = ${firstEmf}\\,\\text{V}$ and $E_2 = ${secondEmf}\\,\\text{V}$, are connected to three resistors, as shown. Let $I_1$ be the current upward through $E_1$, and let $I_2$ and $I_3$ be the currents downward through $R_2$ and $R_3$.`,
    figure: <TwoCellFigure firstEmf={firstEmf} secondEmf={secondEmf} firstOhms={firstOhms} secondOhms={secondOhms} middleOhms={middleOhms} />,
    parts: [
      {
        question: 'Write down the equation for the junction at the top of the circuit, and the equations for the left-hand loop ($E_1$, $R_1$, $R_3$) and the right-hand loop ($E_2$, $R_2$, $R_3$).',
        model: `Junction: $I_1 = I_2 + I_3$. Left loop: $${firstEmf} = ${firstOhms}I_1 + ${middleOhms}I_3$. Right loop: $${secondEmf} + ${secondOhms}I_2 = ${middleOhms}I_3$.`,
        lines: 5,
      },
      {
        question: 'Calculate the three currents.',
        model: `Substituting $I_1 = I_2 + I_3$ into the loop equations and solving gives $I_3 = ${n(i3)}\\,\\text{A}$, so the voltage across $R_3$ is $${n(topVolts)}\\,\\text{V}$. Then $I_1 = \\dfrac{${firstEmf} - ${n(topVolts)}}{${firstOhms}} = ${n(i1)}\\,\\text{A}$ and $I_2 = \\dfrac{${n(topVolts)} - ${secondEmf}}{${secondOhms}} = ${n(i2)}\\,\\text{A}$`,
        lines: 7,
      },
      {
        question: 'Explain fully why the currents at a junction must obey the junction equation, and why the voltages around any loop must add up to zero. Use the outer loop to check your answers.',
        model: `Charge cannot build up at a junction, so the charge arriving each second equals the charge leaving: $I_1 = ${n(i1)}\\,\\text{A}$ equals $I_2 + I_3 = ${n(i2 + i3)}\\,\\text{A}$. Energy is conserved: a unit charge that travels right round a closed loop returns to where it started with the same potential energy, so the **rises** from the cells equal the **drops** across the resistors. For the outer loop, going through $E_1$, $R_1$, $R_2$ and $E_2$: $${firstEmf} - ${n(i1 * firstOhms)} - ${n(i2 * secondOhms)} - ${secondEmf} = ${n(outerLoopSum)}$, which is zero, so the loop rule is satisfied.`,
        lines: 8,
      },
    ],
    points: [
      { level: 'A', text: 'Junction equation $I_1 = I_2 + I_3$.' },
      { level: 'A', text: `Left loop $${firstEmf} = ${firstOhms}I_1 + ${middleOhms}I_3$ and right loop $${secondEmf} + ${secondOhms}I_2 = ${middleOhms}I_3$.` },
      { level: 'M', text: `$I_3 = ${n(i3)}\\,\\text{A}$, found by solving the equations together.` },
      { level: 'M', text: `$I_1 = ${n(i1)}\\,\\text{A}$ and $I_2 = ${n(i2)}\\,\\text{A}$.` },
      { level: 'E', text: 'Explains the junction rule as conservation of charge and the loop rule as conservation of energy, and uses the outer loop to check that the drops equal the rises.' },
    ],
  };
};

const lampsInParallel: WorksheetTemplate = (random) => {
  const emf = pick(EMFS_VOLT, random);
  const internal = pick(INTERNAL_OHMS, random);
  const lampOhms = pick(LAMP_OHMS, random);
  const one = batteryReadings({ emf, internal, load: lampOhms });
  const two = batteryReadings({ emf, internal, load: parallelResistance(lampOhms, lampOhms) });
  const lampPowerOne = one.volts ** 2 / lampOhms;
  const lampPowerTwo = two.volts ** 2 / lampOhms;

  return {
    subject: 'Terminal voltage and load',
    context: `A cell of emf $${emf}\\,\\text{V}$ and internal resistance $${internal}\\,\\Omega$ is connected to a lamp of resistance $${lampOhms}\\,\\Omega$. An identical second lamp can be connected in parallel with the first by closing switch S, as shown. Treat the lamp resistances as constant.`,
    figure: <LampsFigure emf={emf} internalOhms={internal} lampOhms={lampOhms} />,
    parts: [
      {
        question: 'With S open, calculate the current from the cell and the voltage across lamp 1.',
        model: `$I = \\dfrac{E}{R + r} = \\dfrac{${emf}}{${lampOhms} + ${internal}} = ${n(one.current)}\\,\\text{A}$ and $V = IR = ${n(one.current)} \\times ${lampOhms} = ${n(one.volts)}\\,\\text{V}$`,
        lines: 4,
      },
      {
        question: 'S is closed. Calculate the current from the cell, and the voltage across lamp 1.',
        model: `The lamps in parallel have a resistance of $${n(lampOhms / 2)}\\,\\Omega$, so $I = \\dfrac{${emf}}{${n(lampOhms / 2)} + ${internal}} = ${n(two.current)}\\,\\text{A}$ and $V = ${n(two.current)} \\times ${n(lampOhms / 2)} = ${n(two.volts)}\\,\\text{V}$`,
        lines: 5,
      },
      {
        question: 'Explain fully why lamp 1 becomes dimmer when S is closed, and compare its power before and after.',
        model: `Closing S adds a second path, so the resistance of the external circuit **falls** and the current from the cell **rises** to ${n(two.current)} A. A larger current means more volts are lost across the internal resistance ($Ir$ rises from ${n(one.lost)} V to ${n(two.lost)} V), so the voltage across the lamps, $E - Ir$, **falls** from ${n(one.volts)} V to ${n(two.volts)} V. Lamp 1 still has the same resistance but a smaller voltage, so its power $P = \\dfrac{V^{2}}{R}$ falls from $${n(lampPowerOne)}\\,\\text{W}$ to $${n(lampPowerTwo)}\\,\\text{W}$: it is dimmer, even though the cell supplies more current in total.`,
        lines: 8,
      },
    ],
    points: [
      { level: 'A', text: `$I = E/(R + r) = ${n(one.current)}\\,\\text{A}$.` },
      { level: 'A', text: `$V = IR = ${n(one.volts)}\\,\\text{V}$ across lamp 1 with S open.` },
      { level: 'M', text: `With S closed the load is $${n(lampOhms / 2)}\\,\\Omega$, so $I = ${n(two.current)}\\,\\text{A}$.` },
      { level: 'M', text: `Voltage across lamp 1 falls to $${n(two.volts)}\\,\\text{V}$, so its power falls from $${n(lampPowerOne)}\\,\\text{W}$ to $${n(lampPowerTwo)}\\,\\text{W}$.` },
      { level: 'E', text: 'Explains that a lower external resistance draws more current, so more volts are lost in the internal resistance and the terminal voltage across the lamps falls, making lamp 1 dimmer.' },
    ],
  };
};

export const dcTopicTemplates = [internalFromReadings, seriesParallel, twoCellBranches, lampsInParallel] as const;
export const dcTopicQuestions = eachQuestion(dcTopicTemplates);
