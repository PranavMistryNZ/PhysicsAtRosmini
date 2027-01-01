import { CellVertical, HALF_GAP, Junction, Meter, METER_RADIUS, RESISTOR_EDGE, ResistorHorizontal, Wire } from '../../../components/content/worksheet/circuitParts';
import { Diagram, Label } from '../../../components/content/worksheet/Diagram';
import { oneQuestionEach, pick, type WorksheetTemplate } from '../../../components/content/worksheet/worksheet';
import { fixed } from '../../../simulation/format';
import { texNumber } from '../../../simulation/texNumber';
import { dividerReadings } from '../voltageDivider';
import { currentAt } from '../voltageCurrent';
import { combinationCircuit, meterCircuit } from './circuitTemplates';

const OHM = '\\,\\Omega';
const LABEL_RISE = 22;

const DIVIDER_SUPPLY_VOLTS = [6, 9, 12] as const;
const DIVIDER_R1_OHMS = [200, 400, 600] as const;
const DIVIDER_R2_OHMS = [400, 600, 800] as const;
const DIVIDER_LOAD_OHMS = [200, 400, 1000] as const;
const DIVIDER_BATTERY_X = 60;
const DIVIDER_BATTERY_Y = 145;
const DIVIDER_TOP_Y = 60;
const DIVIDER_BOTTOM_Y = 230;
const DIVIDER_RIGHT_X = 480;
const DIVIDER_R1_X = 150;
const DIVIDER_R2_X = 340;
const DIVIDER_LEFT_NODE_X = 290;
const DIVIDER_RIGHT_NODE_X = 390;
const DIVIDER_LOAD_Y = 130;
const DIVIDER_METER_Y = 190;

type DividerFigureProps = { readonly volts: number; readonly r1: number; readonly r2: number; readonly loadOhms: number };

const DividerFigure = ({ volts, r1, r2, loadOhms }: DividerFigureProps) => (
  <Diagram width={540} height={250} label={`A ${volts} volt battery in series with a ${r1} ohm resistor R1 and a ${r2} ohm resistor R2. A ${loadOhms} ohm load resistor and a voltmeter are both connected across R2.`}>
    <CellVertical x={DIVIDER_BATTERY_X} y={DIVIDER_BATTERY_Y} />
    <Label x={DIVIDER_BATTERY_X - 16} y={DIVIDER_BATTERY_Y + 4} anchor="end">{`${volts} V`}</Label>
    <Wire points={[[DIVIDER_BATTERY_X, DIVIDER_BATTERY_Y - HALF_GAP], [DIVIDER_BATTERY_X, DIVIDER_TOP_Y], [DIVIDER_R1_X - RESISTOR_EDGE, DIVIDER_TOP_Y]]} />
    <Wire points={[[DIVIDER_R1_X + RESISTOR_EDGE, DIVIDER_TOP_Y], [DIVIDER_R2_X - RESISTOR_EDGE, DIVIDER_TOP_Y]]} />
    <Wire points={[[DIVIDER_R2_X + RESISTOR_EDGE, DIVIDER_TOP_Y], [DIVIDER_RIGHT_X, DIVIDER_TOP_Y], [DIVIDER_RIGHT_X, DIVIDER_BOTTOM_Y], [DIVIDER_BATTERY_X, DIVIDER_BOTTOM_Y], [DIVIDER_BATTERY_X, DIVIDER_BATTERY_Y + HALF_GAP]]} />
    <Wire points={[[DIVIDER_LEFT_NODE_X, DIVIDER_TOP_Y], [DIVIDER_LEFT_NODE_X, DIVIDER_METER_Y], [DIVIDER_R2_X - METER_RADIUS, DIVIDER_METER_Y]]} />
    <Wire points={[[DIVIDER_R2_X + METER_RADIUS, DIVIDER_METER_Y], [DIVIDER_RIGHT_NODE_X, DIVIDER_METER_Y], [DIVIDER_RIGHT_NODE_X, DIVIDER_TOP_Y]]} />
    <Wire points={[[DIVIDER_LEFT_NODE_X, DIVIDER_LOAD_Y], [DIVIDER_R2_X - RESISTOR_EDGE, DIVIDER_LOAD_Y]]} />
    <Wire points={[[DIVIDER_R2_X + RESISTOR_EDGE, DIVIDER_LOAD_Y], [DIVIDER_RIGHT_NODE_X, DIVIDER_LOAD_Y]]} />
    <Junction x={DIVIDER_LEFT_NODE_X} y={DIVIDER_TOP_Y} />
    <Junction x={DIVIDER_RIGHT_NODE_X} y={DIVIDER_TOP_Y} />
    <Junction x={DIVIDER_LEFT_NODE_X} y={DIVIDER_LOAD_Y} />
    <Junction x={DIVIDER_RIGHT_NODE_X} y={DIVIDER_LOAD_Y} />
    <ResistorHorizontal x={DIVIDER_R1_X} y={DIVIDER_TOP_Y} />
    <Label x={DIVIDER_R1_X} y={DIVIDER_TOP_Y - LABEL_RISE}>{`R₁ = ${r1} Ω`}</Label>
    <ResistorHorizontal x={DIVIDER_R2_X} y={DIVIDER_TOP_Y} />
    <Label x={DIVIDER_R2_X} y={DIVIDER_TOP_Y - LABEL_RISE}>{`R₂ = ${r2} Ω`}</Label>
    <ResistorHorizontal x={DIVIDER_R2_X} y={DIVIDER_LOAD_Y} />
    <Label x={DIVIDER_R2_X} y={DIVIDER_LOAD_Y - LABEL_RISE}>{`load ${loadOhms} Ω`}</Label>
    <Meter x={DIVIDER_R2_X} y={DIVIDER_METER_Y} kind="V" />
  </Diagram>
);

const voltageDivider: WorksheetTemplate = (random) => {
  const volts = pick(DIVIDER_SUPPLY_VOLTS, random);
  const r1 = pick(DIVIDER_R1_OHMS, random);
  const r2 = pick(DIVIDER_R2_OHMS, random);
  const loadOhms = pick(DIVIDER_LOAD_OHMS, random);
  const { unloadedVolts, bottom, current, outputVolts, totalOhms } = dividerReadings(volts, r1, r2, loadOhms);
  const unloadedCurrent = volts / (r1 + r2);

  return {
    subject: 'Voltage divider with a load',
    context: `A $${volts}\\,\\text{V}$ battery with negligible internal resistance is connected in series with $R_{1} = ${r1}${OHM}$ and $R_{2} = ${r2}${OHM}$. A voltmeter measures the output voltage across $R_{2}$. A load resistor of $${loadOhms}${OHM}$ is also connected across $R_{2}$, as shown. The voltmeter is ideal.`,
    figure: <DividerFigure volts={volts} r1={r1} r2={r2} loadOhms={loadOhms} />,
    parts: [
      {
        question: 'The load is disconnected. Calculate the current in the circuit and the reading on the voltmeter.',
        model: `$I = \\dfrac{V}{R_{1} + R_{2}} = \\dfrac{${volts}}{${r1 + r2}} = ${texNumber(unloadedCurrent, 3)}\\,\\text{A}$. $V_{out} = IR_{2} = ${texNumber(unloadedCurrent, 3)} \\times ${r2} = ${texNumber(unloadedVolts, 3)}\\,\\text{V}$.`,
        lines: 5,
      },
      {
        question: 'The load is now connected, as shown. Calculate the resistance of $R_{2}$ and the load together, and the new reading on the voltmeter.',
        model: `$\\dfrac{1}{R_{P}} = \\dfrac{1}{${r2}} + \\dfrac{1}{${loadOhms}}$, so $R_{P} = ${texNumber(bottom, 3)}${OHM}$. $R_{T} = ${r1} + ${texNumber(bottom, 3)} = ${texNumber(totalOhms, 3)}${OHM}$, so $I = \\dfrac{${volts}}{${texNumber(totalOhms, 3)}} = ${texNumber(current, 3)}\\,\\text{A}$. $V_{out} = IR_{P} = ${texNumber(current, 3)} \\times ${texNumber(bottom, 3)} = ${texNumber(outputVolts, 3)}\\,\\text{V}$.`,
        lines: 7,
      },
      {
        question: 'Explain fully why the voltmeter reading falls when the load is connected, even though the battery voltage has not changed.',
        model: `The load is in **parallel** with $R_{2}$, so the resistance below $R_{1}$ **falls** from $${r2}${OHM}$ to $${texNumber(bottom, 3)}${OHM}$. The total resistance falls, so the battery current **rises** from $${texNumber(unloadedCurrent, 3)}\\,\\text{A}$ to $${texNumber(current, 3)}\\,\\text{A}$, and $R_{1}$ takes a larger voltage, $V_{1} = IR_{1}$. The battery voltage is shared between $R_{1}$ and the lower part in the ratio of their resistances, and the lower part now has a **smaller share**. So the voltage across it falls from $${texNumber(unloadedVolts, 3)}\\,\\text{V}$ to $${texNumber(outputVolts, 3)}\\,\\text{V}$.`,
        lines: 9,
      },
    ],
    points: [
      { level: 'A', text: `Current without the load $= ${texNumber(unloadedCurrent, 3)}\\,\\text{A}$.` },
      { level: 'A', text: `Voltmeter reading without the load $= ${texNumber(unloadedVolts, 3)}\\,\\text{V}$.` },
      { level: 'M', text: `Parallel resistance of $R_{2}$ and the load $= ${texNumber(bottom, 3)}${OHM}$.` },
      { level: 'M', text: `Voltmeter reading with the load $= ${texNumber(outputVolts, 3)}\\,\\text{V}$.` },
      { level: 'E', text: `The load lowers the resistance below $R_{1}$, so more of the battery voltage is across $R_{1}$ (current up to $${texNumber(current, 3)}\\,\\text{A}$) and the voltage across the lower part falls.` },
    ],
  };
};

const RESISTOR_GRAPH_OHMS = [25, 40, 50] as const;
const GRAPH_POINT_VOLTS = [4, 6, 8, 12] as const;
const GRAPH_MAX_VOLTS = 12;
const GRAPH_MAX_AMPS = 0.6;
const GRAPH_LEFT_X = 70;
const GRAPH_RIGHT_X = 430;
const GRAPH_TOP_Y = 30;
const GRAPH_BOTTOM_Y = 240;
const GRAPH_VOLT_TICKS = [0, 4, 8, 12] as const;
const GRAPH_AMP_TICKS = [0, 0.2, 0.4, 0.6] as const;
const LAMP_SAMPLE_STEP_VOLTS = 0.5;
const LAMP_SAMPLES = Array.from({ length: GRAPH_MAX_VOLTS / LAMP_SAMPLE_STEP_VOLTS + 1 }, (_, index) => index * LAMP_SAMPLE_STEP_VOLTS);
const POINT_RADIUS = 4;
const POINT_LABEL_DROP = 24;
const POINT_LABEL_RISE = 8;
const END_LABEL_GAP = 8;

const graphX = (volts: number) => GRAPH_LEFT_X + (volts / GRAPH_MAX_VOLTS) * (GRAPH_RIGHT_X - GRAPH_LEFT_X);
const graphY = (amps: number) => GRAPH_BOTTOM_Y - (amps / GRAPH_MAX_AMPS) * (GRAPH_BOTTOM_Y - GRAPH_TOP_Y);

type GraphFigureProps = { readonly resistorOhms: number; readonly resistorVolts: number; readonly resistorAmps: number; readonly lampVolts: number; readonly lampAmps: number };

const GraphFigure = ({ resistorOhms, resistorVolts, resistorAmps, lampVolts, lampAmps }: GraphFigureProps) => {
  const lampPoints = LAMP_SAMPLES.map((volts) => `${graphX(volts)},${graphY(currentAt('lamp', volts, 0))}`).join(' ');
  const resistorEndAmps = GRAPH_MAX_VOLTS / resistorOhms;

  return (
    <Diagram width={560} height={295} label={`A graph of current against voltage. The resistor is a straight line through the origin, passing through ${resistorVolts} volts and ${fixed(resistorAmps, 2)} amps. The filament lamp is a curve that bends towards the voltage axis, passing through ${lampVolts} volts and ${fixed(lampAmps, 2)} amps.`}>
      <line x1={GRAPH_LEFT_X} y1={GRAPH_TOP_Y} x2={GRAPH_LEFT_X} y2={GRAPH_BOTTOM_Y} stroke="currentColor" strokeWidth={1.6} />
      <line x1={GRAPH_LEFT_X} y1={GRAPH_BOTTOM_Y} x2={GRAPH_RIGHT_X} y2={GRAPH_BOTTOM_Y} stroke="currentColor" strokeWidth={1.6} />
      {GRAPH_VOLT_TICKS.map((volts) => (
        <Label key={volts} x={graphX(volts)} y={GRAPH_BOTTOM_Y + 18}>
          {String(volts)}
        </Label>
      ))}
      {GRAPH_AMP_TICKS.map((amps) => (
        <Label key={amps} x={GRAPH_LEFT_X - 8} y={graphY(amps) + 4} anchor="end">
          {String(amps)}
        </Label>
      ))}
      <Label x={(GRAPH_LEFT_X + GRAPH_RIGHT_X) / 2} y={GRAPH_BOTTOM_Y + 42}>
        voltage (V)
      </Label>
      <Label x={GRAPH_LEFT_X} y={16}>
        current (A)
      </Label>
      <polyline points={lampPoints} fill="none" stroke="currentColor" strokeWidth={1.6} />
      <line x1={graphX(0)} y1={graphY(0)} x2={graphX(GRAPH_MAX_VOLTS)} y2={graphY(resistorEndAmps)} stroke="currentColor" strokeWidth={1.6} />
      <Label x={GRAPH_RIGHT_X + END_LABEL_GAP} y={graphY(GRAPH_MAX_AMPS) + 4} anchor="start">
        lamp
      </Label>
      <Label x={GRAPH_RIGHT_X + END_LABEL_GAP} y={graphY(resistorEndAmps) + 4} anchor="start">
        resistor
      </Label>
      <circle cx={graphX(resistorVolts)} cy={graphY(resistorAmps)} r={POINT_RADIUS} fill="currentColor" />
      <Label x={graphX(resistorVolts) + END_LABEL_GAP} y={graphY(resistorAmps) + POINT_LABEL_DROP} anchor="start">{`(${resistorVolts} V, ${fixed(resistorAmps, 2)} A)`}</Label>
      <circle cx={graphX(lampVolts)} cy={graphY(lampAmps)} r={POINT_RADIUS} fill="currentColor" />
      <Label x={graphX(lampVolts) - END_LABEL_GAP} y={graphY(lampAmps) - POINT_LABEL_RISE} anchor="end">{`(${lampVolts} V, ${fixed(lampAmps, 2)} A)`}</Label>
    </Diagram>
  );
};

const voltageCurrentGraph: WorksheetTemplate = (random) => {
  const resistorOhms = pick(RESISTOR_GRAPH_OHMS, random);
  const resistorVolts = pick(GRAPH_POINT_VOLTS, random);
  const lampVolts = pick(GRAPH_POINT_VOLTS, random);
  const resistorAmps = Number(currentAt('resistor', resistorVolts, resistorOhms).toFixed(2));
  const lampAmps = Number(currentAt('lamp', lampVolts, 0).toFixed(2));
  const resistorResistance = resistorVolts / resistorAmps;
  const lampResistance = lampVolts / lampAmps;
  const lampPower = lampVolts * lampAmps;

  return {
    subject: 'Current-voltage graphs',
    context: `The graph shows how the current varies with the voltage for a resistor and for a filament lamp. The marked point on the resistor line is $${resistorVolts}\\,\\text{V}$, $${fixed(resistorAmps, 2)}\\,\\text{A}$. The marked point on the lamp curve is $${lampVolts}\\,\\text{V}$, $${fixed(lampAmps, 2)}\\,\\text{A}$.`,
    figure: <GraphFigure resistorOhms={resistorOhms} resistorVolts={resistorVolts} resistorAmps={resistorAmps} lampVolts={lampVolts} lampAmps={lampAmps} />,
    parts: [
      {
        question: 'Use the marked point on the resistor line to calculate the resistance of the resistor, and state whether it obeys Ohm\'s law.',
        model: `$R = \\dfrac{V}{I} = \\dfrac{${resistorVolts}}{${fixed(resistorAmps, 2)}} = ${texNumber(resistorResistance, 3)}${OHM}$. The graph is a **straight line through the origin**, so the current is proportional to the voltage and the resistance is constant: the resistor **obeys** Ohm's law.`,
        lines: 5,
      },
      {
        question: 'Use the marked point on the lamp curve to calculate the resistance of the lamp and the power it transfers at that voltage.',
        model: `$R = \\dfrac{V}{I} = \\dfrac{${lampVolts}}{${fixed(lampAmps, 2)}} = ${texNumber(lampResistance, 3)}${OHM}$. $P = VI = ${lampVolts} \\times ${fixed(lampAmps, 2)} = ${texNumber(lampPower, 3)}\\,\\text{W}$.`,
        lines: 5,
      },
      {
        question: 'Explain fully why the graph for the lamp is a curve while the graph for the resistor is a straight line.',
        model: `For the resistor, $I \\propto V$, so the gradient is constant and $R = V/I$ does not change. For the lamp, the **current rises more slowly than the voltage**, so the gradient falls and the resistance $R = V/I$ **increases** as the voltage increases. A larger current makes the filament **hotter**, so its atoms vibrate more and the electrons **collide with them more often**. This opposes the current more, so the resistance rises and the graph curves towards the voltage axis.`,
        lines: 8,
      },
    ],
    points: [
      { level: 'A', text: `Resistance of the resistor $= ${texNumber(resistorResistance, 3)}${OHM}$.` },
      { level: 'A', text: 'Straight line through the origin, so the resistor obeys Ohm\'s law (constant resistance).' },
      { level: 'M', text: `Resistance of the lamp $= ${texNumber(lampResistance, 3)}${OHM}$.` },
      { level: 'M', text: `Power of the lamp $= ${texNumber(lampPower, 3)}\\,\\text{W}$.` },
      { level: 'E', text: 'The lamp heats up as the current rises, so the atoms vibrate more and collide with the electrons more often: the resistance increases with voltage and the graph curves.' },
    ],
  };
};

export const dcTopicTemplates = [combinationCircuit, meterCircuit, voltageDivider, voltageCurrentGraph] as const;

export const dcTopicQuestions = oneQuestionEach(dcTopicTemplates);
