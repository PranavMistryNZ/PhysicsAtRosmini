import { Label } from '../../../components/content/worksheet/Diagram';
import { pick, type WorksheetTemplate } from '../../../components/content/worksheet/worksheet';
import { texNumber } from '../../../simulation/texNumber';
import { dropReadings, MASS_UNIT_KG } from '../millikan';
import { ELECTRON_CHARGE_C, ELECTRON_MASS_KG, PROTON_MASS_KG } from '../plates';
import { PLATE_BOTTOM, PLATE_TOP, PlatesDiagram } from './PlatesDiagram';

const MM_PER_M = 1000;
const PARTICLE_X = 215;
const PARTICLE_RADIUS = 9;
const PARTICLE_GAP = PARTICLE_RADIUS + 3;

type ReleasedParticle = { readonly name: string; readonly symbol: string; readonly massKg: number; readonly startsOnPositivePlate: boolean };

const PARTICLES: readonly [ReleasedParticle, ...ReleasedParticle[]] = [
  { name: 'electron', symbol: 'e⁻', massKg: ELECTRON_MASS_KG, startsOnPositivePlate: false },
  { name: 'proton', symbol: 'p⁺', massKg: PROTON_MASS_KG, startsOnPositivePlate: true },
];
const VOLTAGES_V = [200, 400, 600, 800] as const;
const GAPS_MM = [20, 25, 40, 50] as const;

export const acceleratedParticle:WorksheetTemplate = (random) => {
  const particle = pick(PARTICLES, random);
  const volts = pick(VOLTAGES_V, random);
  const gapMm = pick(GAPS_MM, random);
  const gapM = gapMm / MM_PER_M;
  const field = volts / gapM;
  const force = ELECTRON_CHARGE_C * field;
  const acceleration = force / particle.massKg;
  const speed = Math.sqrt(2 * acceleration * gapM);
  const { name, symbol, startsOnPositivePlate } = particle;
  const startPlate = startsOnPositivePlate ? 'positive' : 'negative';
  const startY = startsOnPositivePlate ? PLATE_TOP + PARTICLE_GAP : PLATE_BOTTOM - PARTICLE_GAP;
  const direction = startsOnPositivePlate ? 'the same direction as the field (down the page, towards the negative plate)' : 'the opposite direction to the field (up the page, towards the positive plate)';

  return {
    subject: 'Charged particle between parallel plates',
    context: `Two parallel metal plates are $${gapMm}\\,\\text{mm}$ apart in a vacuum, with a potential difference of $${volts}\\,\\text{V}$ across them. A ${name} is released from rest at the ${startPlate} plate, as shown. Ignore gravity. The charge on the ${name} has size $1.60 \\times 10^{-19}\\,\\text{C}$ and its mass is $${texNumber(particle.massKg, 3)}\\,\\text{kg}$.`,
    figure: (
      <PlatesDiagram label={`Two horizontal parallel plates, the top one positive, with uniform electric field lines pointing down between them. A ${name} sits on the ${startPlate} plate. The plate gap is ${gapMm} millimetres.`} gapText={`d = ${gapMm} mm`} voltageText={`Potential difference = ${volts} V`}>
        <circle cx={PARTICLE_X} cy={startY} r={PARTICLE_RADIUS} fill="none" stroke="currentColor" strokeWidth={1.6} />
        <Label x={PARTICLE_X} y={startY + 4}>
          {symbol}
        </Label>
      </PlatesDiagram>
    ),
    parts: [
      {
        question: `Calculate the size of the electric field between the plates, and the size of the force on the ${name}.`,
        model: `$E = \\dfrac{V}{d} = \\dfrac{${volts}}{${texNumber(gapM, 3)}} = ${texNumber(field, 3)}\\,\\text{V m}^{-1}$. $F = qE = ${texNumber(ELECTRON_CHARGE_C, 3)} \\times ${texNumber(field, 3)} = ${texNumber(force, 3)}\\,\\text{N}$.`,
        lines: 5,
      },
      {
        question: `Calculate the acceleration of the ${name}, and state its direction.`,
        model: `$a = \\dfrac{F}{m} = \\dfrac{${texNumber(force, 3)}}{${texNumber(particle.massKg, 3)}} = ${texNumber(acceleration, 3)}\\,\\text{m s}^{-2}$, in ${direction}.`,
        lines: 4,
      },
      {
        question: `Calculate the speed of the ${name} when it reaches the other plate. Explain fully why its acceleration stays the same as it crosses the gap.`,
        model: `$v^{2} = u^{2} + 2ad = 0 + 2 \\times ${texNumber(acceleration, 3)} \\times ${texNumber(gapM, 3)}$, so $v = ${texNumber(speed, 3)}\\,\\text{m s}^{-1}$. The field between the plates is **uniform**, so $E = V/d$ has the same value at every point. The force $F = qE$ on the ${name} is therefore **constant**, and with a constant mass $a = F/m$ is constant as well.`,
        lines: 7,
      },
    ],
    points: [
      { level: 'A', text: `Field strength $= ${texNumber(field, 3)}\\,\\text{V m}^{-1}$.` },
      { level: 'A', text: `Force $= ${texNumber(force, 3)}\\,\\text{N}$.` },
      { level: 'M', text: `Acceleration $= ${texNumber(acceleration, 3)}\\,\\text{m s}^{-2}$.` },
      { level: 'M', text: `Direction of acceleration: ${direction}.` },
      { level: 'E', text: `Speed $= ${texNumber(speed, 3)}\\,\\text{m s}^{-1}$, and a uniform field gives a constant force, so a constant acceleration.` },
    ],
  };
};

const DROP_ELECTRONS = [2, 3, 4, 5] as const;
const DROP_MASS_UNITS = [1.2, 1.6, 2, 2.4] as const;
const DROP_GAPS_MM = [8, 10, 12, 15] as const;
const DROP_X = 260;
const DROP_Y = 130;
const DROP_RADIUS = 7;
const RAISED_VOLTAGE_FACTOR = 1.2;

export const oilDrop:WorksheetTemplate = (random) => {
  const electrons = pick(DROP_ELECTRONS, random);
  const massUnits = pick(DROP_MASS_UNITS, random);
  const gapMm = pick(DROP_GAPS_MM, random);
  const volts = Number(dropReadings(1, gapMm, electrons, massUnits).balanceVolts.toPrecision(3));
  const { gap, field, weight } = dropReadings(volts, gapMm, electrons, massUnits);
  const massKg = massUnits * MASS_UNIT_KG;
  const charge = weight / field;
  const foundElectrons = Math.round(charge / ELECTRON_CHARGE_C);
  const biggerVolts = Math.round(volts * RAISED_VOLTAGE_FACTOR);

  return {
    subject: 'Charged oil drop held between plates',
    context: `A small oil drop of mass $${texNumber(massKg, 3)}\\,\\text{kg}$ is held at rest between two horizontal plates $${gapMm}\\,\\text{mm}$ apart, with a potential difference of $${texNumber(volts, 3)}\\,\\text{V}$ across them. The top plate is positive. Take $g = 9.8\\,\\text{m s}^{-2}$ and the charge on one electron as $1.60 \\times 10^{-19}\\,\\text{C}$.`,
    figure: (
      <PlatesDiagram label={`Two horizontal parallel plates ${gapMm} millimetres apart, the top one positive, with an oil drop at rest midway between them.`} gapText={`d = ${gapMm} mm`} voltageText={`Potential difference = ${texNumber(volts, 3)} V`}>
        <circle cx={DROP_X} cy={DROP_Y} r={DROP_RADIUS} fill="currentColor" />
        <Label x={DROP_X + 16} y={DROP_Y + 4} anchor="start">
          oil drop
        </Label>
      </PlatesDiagram>
    ),
    parts: [
      {
        question: 'Calculate the weight of the drop and the electric field strength between the plates.',
        model: `$W = mg = ${texNumber(massKg, 3)} \\times 9.8 = ${texNumber(weight, 3)}\\,\\text{N}$. $E = \\dfrac{V}{d} = \\dfrac{${texNumber(volts, 3)}}{${texNumber(gap, 3)}} = ${texNumber(field, 3)}\\,\\text{V m}^{-1}$.`,
        lines: 4,
      },
      {
        question: 'Calculate the charge on the drop, and the number of extra electrons it carries.',
        model: `The drop is at rest, so $qE = W$ and $q = \\dfrac{W}{E} = \\dfrac{${texNumber(weight, 3)}}{${texNumber(field, 3)}} = ${texNumber(charge, 3)}\\,\\text{C}$. Number of electrons $= \\dfrac{${texNumber(charge, 3)}}{${texNumber(ELECTRON_CHARGE_C, 3)}} = ${foundElectrons}$.`,
        lines: 5,
      },
      {
        question: `Explain fully why the top plate must be positive, and what happens to the drop if the potential difference is increased to $${biggerVolts}\\,\\text{V}$.`,
        model: `The weight pulls the drop **down**, so the electric force must act **up** to balance it. The drop carries extra electrons, so it is **negative**. A negative charge is pushed **opposite** to the field, so the field must point down and the top plate is positive. If the voltage rises, $E = V/d$ gets larger, so the electric force $qE$ gets larger while the weight stays the same. The electric force is now **greater than the weight**, so there is a net force upward and the drop **accelerates upward**.`,
        lines: 8,
      },
    ],
    points: [
      { level: 'A', text: `Weight $= ${texNumber(weight, 3)}\\,\\text{N}$.` },
      { level: 'A', text: `Field strength $= ${texNumber(field, 3)}\\,\\text{V m}^{-1}$.` },
      { level: 'M', text: `Charge $= ${texNumber(charge, 3)}\\,\\text{C}$, using $qE = mg$.` },
      { level: 'M', text: `${foundElectrons} extra electrons.` },
      { level: 'E', text: 'The drop is negative so the electric force acts up; a bigger voltage gives a bigger field and force, so the electric force exceeds the weight and the drop accelerates up.' },
    ],
  };
};

export const fieldTemplates = [acceleratedParticle, oilDrop] as const;
