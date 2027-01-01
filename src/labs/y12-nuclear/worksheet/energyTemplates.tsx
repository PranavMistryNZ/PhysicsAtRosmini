import { Arrow, Diagram, Label } from '../../../components/content/worksheet/Diagram';
import { pick, type WorksheetTemplate } from '../../../components/content/worksheet/worksheet';
import { texNumber } from '../../../simulation/texNumber';
import { energyFromMassLost, powerStation, TYPICAL_FISSION_ENERGY_J } from '../physics';

const MASSES_LOST_KG = [2.9e-28, 3.1e-28, 3.3e-28, 3.5e-28] as const;
const THERMAL_POWERS_MW = [600, 900, 1200, 2000] as const;
const ELECTRICAL_POWERS_MW = [300, 500, 800, 1000] as const;
const EFFICIENCIES = [0.3, 0.33, 0.35, 0.4] as const;

const WATTS_PER_MEGAWATT = 1e6;
const SPEED_OF_LIGHT_TEX = '3.00 \\times 10^{8}\\,\\text{m s}^{-1}';

const FISSION_Y = 100;
const FRAGMENT_RADIUS = 22;

const FissionFigure = () => (
  <Diagram width={540} height={210} label="A neutron hits a uranium-235 nucleus, which splits into two smaller fragment nuclei and releases three neutrons.">
    <circle cx={20} cy={FISSION_Y} r={5} fill="currentColor" />
    <Label x={20} y={FISSION_Y - 14}>
      n
    </Label>
    <Arrow from={[30, FISSION_Y]} to={[100, FISSION_Y]} />
    <circle cx={150} cy={FISSION_Y} r={40} fill="none" stroke="currentColor" strokeWidth={1.6} />
    <Label x={150} y={FISSION_Y + 5}>
      U-235
    </Label>
    <Arrow from={[200, FISSION_Y]} to={[250, FISSION_Y]} />
    <circle cx={330} cy={FISSION_Y - 40} r={FRAGMENT_RADIUS + 6} fill="none" stroke="currentColor" strokeWidth={1.6} />
    <circle cx={330} cy={FISSION_Y + 50} r={FRAGMENT_RADIUS} fill="none" stroke="currentColor" strokeWidth={1.6} />
    <Label x={292} y={FISSION_Y - 35} anchor="end">
      fragment
    </Label>
    <Label x={302} y={FISSION_Y + 55} anchor="end">
      fragment
    </Label>
    <Arrow from={[365, FISSION_Y - 20]} to={[440, FISSION_Y - 50]} />
    <Arrow from={[360, FISSION_Y + 5]} to={[440, FISSION_Y + 5]} />
    <Arrow from={[365, FISSION_Y + 30]} to={[440, FISSION_Y + 60]} />
    <Label x={470} y={FISSION_Y + 10} anchor="start">
      3 neutrons
    </Label>
    <Label x={270} y={190}>
      mass after is less than mass before
    </Label>
  </Diagram>
);

const fissionEnergy: WorksheetTemplate = (random) => {
  const massLostKg = pick(MASSES_LOST_KG, random);
  const thermalPowerMw = pick(THERMAL_POWERS_MW, random);
  const thermalPowerW = thermalPowerMw * WATTS_PER_MEGAWATT;
  const energyJ = energyFromMassLost(massLostKg);
  const fissionsPerSecond = thermalPowerW / energyJ;

  return {
    subject: 'Nuclear energy',
    context: `In a nuclear reactor, a neutron causes a uranium-235 nucleus to split (fission). The mass of the products of one fission is $${texNumber(massLostKg, 2)}\\,\\text{kg}$ less than the mass of the uranium nucleus and the neutron before. The reactor has a thermal power of $${thermalPowerMw}\\,\\text{MW}$. $c = ${SPEED_OF_LIGHT_TEX}$.`,
    figure: <FissionFigure />,
    parts: [
      {
        question: 'Calculate the energy released in one fission.',
        model: `$E = \\Delta m\\,c^{2} = ${texNumber(massLostKg, 2)} \\times (3.00 \\times 10^{8})^{2} = ${texNumber(energyJ, 3)}\\,\\text{J}$`,
        lines: 3,
      },
      {
        question: 'Calculate the number of fissions that happen in the reactor every second.',
        model: `Power is energy per second, so the number of fissions per second $= \\dfrac{P}{E} = \\dfrac{${thermalPowerMw} \\times 10^{6}}{${texNumber(energyJ, 3)}} = ${texNumber(fissionsPerSecond, 3)}$`,
        lines: 4,
      },
      {
        question: 'Explain fully where the energy released in fission comes from, and how the neutrons released keep the reactor running.',
        model: 'The total mass of the fragments and neutrons is **less** than the mass of the uranium nucleus and the neutron that started it. The missing mass is **converted to energy**, following $E = mc^{2}$, and appears as the **kinetic energy** of the fragments and neutrons, which heats the reactor. Each fission releases neutrons. If at least one of them goes on to hit another uranium-235 nucleus and split it, the process continues as a **chain reaction**, so energy is released steadily.',
        lines: 8,
      },
    ],
    points: [
      { level: 'A', text: `Uses $E = mc^{2}$ with the mass lost in kilograms and $c = 3.00 \\times 10^{8}\\,\\text{m s}^{-1}$.` },
      { level: 'A', text: `Energy per fission $= ${texNumber(energyJ, 3)}\\,\\text{J}$.` },
      { level: 'M', text: 'Power is energy per second, so the number of fissions is the power divided by the energy per fission.' },
      { level: 'M', text: `Fissions per second $= ${texNumber(fissionsPerSecond, 3)}$.` },
      { level: 'E', text: 'Mass is lost and converted to energy ($E = mc^{2}$); the neutrons released cause further fissions in a chain reaction.' },
    ],
  };
};

const STATION_Y = 70;
const STATION_BOX_WIDTH = 100;
const STATION_BOX_HEIGHT = 50;
const STATION_XS = [10, 150, 290, 430] as const;
const STATION_NAMES = ['reactor', 'steam turbine', 'generator', 'grid'] as const;

const StationFigure = () => (
  <Diagram width={540} height={170} label="The energy path in a nuclear power station: the reactor heats water to make steam, the steam drives a turbine, the turbine turns a generator, and the generator supplies electrical energy to the grid. Waste heat leaves the station.">
    {STATION_NAMES.map((name, index) => (
      <g key={name}>
        <rect x={STATION_XS[index]} y={STATION_Y} width={STATION_BOX_WIDTH} height={STATION_BOX_HEIGHT} fill="none" stroke="currentColor" strokeWidth={1.6} />
        <Label x={(STATION_XS[index] ?? 0) + STATION_BOX_WIDTH / 2} y={STATION_Y + STATION_BOX_HEIGHT / 2 + 5}>
          {name}
        </Label>
      </g>
    ))}
    {STATION_XS.slice(0, -1).map((x, index) => (
      <Arrow key={STATION_NAMES[index]} from={[x + STATION_BOX_WIDTH, STATION_Y + STATION_BOX_HEIGHT / 2]} to={[STATION_XS[index + 1] ?? x, STATION_Y + STATION_BOX_HEIGHT / 2]} />
    ))}
    <Arrow from={[200, STATION_Y + STATION_BOX_HEIGHT]} to={[200, 150]} />
    <Label x={200} y={165}>
      waste heat
    </Label>
    <Label x={60} y={STATION_Y - 12}>
      thermal power
    </Label>
    <Label x={480} y={STATION_Y - 12}>
      electrical power
    </Label>
  </Diagram>
);

const powerStationCase: WorksheetTemplate = (random) => {
  const electricalPowerMw = pick(ELECTRICAL_POWERS_MW, random);
  const efficiency = pick(EFFICIENCIES, random);
  const { thermalPowerW, reactionsPerSecond } = powerStation(electricalPowerMw * WATTS_PER_MEGAWATT, efficiency);
  const thermalPowerMw = thermalPowerW / WATTS_PER_MEGAWATT;
  const percent = Math.round(efficiency * 100);
  const wasteMw = thermalPowerMw - electricalPowerMw;

  return {
    subject: 'Nuclear energy',
    context: `A nuclear power station supplies $${electricalPowerMw}\\,\\text{MW}$ of electrical power and is $${percent}\\%$ efficient. Each fission of a uranium-235 nucleus releases $${texNumber(TYPICAL_FISSION_ENERGY_J, 2)}\\,\\text{J}$. The diagram shows the energy path through the station.`,
    figure: <StationFigure />,
    parts: [
      {
        question: 'Calculate the thermal power produced by the reactor.',
        model: `$\\text{efficiency} = \\dfrac{P_{\\text{out}}}{P_{\\text{in}}}$, so $P_{\\text{in}} = \\dfrac{${electricalPowerMw}}{${texNumber(efficiency, 2)}} = ${texNumber(thermalPowerMw, 3)}\\,\\text{MW}$`,
        lines: 3,
      },
      {
        question: 'Calculate the number of fissions in the reactor every second.',
        model: `$\\dfrac{${texNumber(thermalPowerW, 3)}}{${texNumber(TYPICAL_FISSION_ENERGY_J, 2)}} = ${texNumber(reactionsPerSecond, 3)}$ fissions per second`,
        lines: 4,
      },
      {
        question: 'Explain fully the energy changes in the station, and why the electrical power is less than the power produced by the reactor.',
        model: `Fission releases **nuclear** energy as the **kinetic (thermal) energy** of the fragments, which heats the water to steam. The steam's thermal energy becomes the **kinetic energy** of the turbine, and the generator changes this to **electrical energy**. At every step some energy is transferred to the surroundings as **waste heat** ($${texNumber(wasteMw, 3)}\\,\\text{MW}$ here) and cannot be used, so the useful electrical output is only $${percent}\\%$ of the reactor's power. Energy is still conserved: the total out equals the total in.`,
        lines: 8,
      },
    ],
    points: [
      { level: 'A', text: 'Thermal power $= \\dfrac{P_{\\text{out}}}{\\text{efficiency}}$.' },
      { level: 'A', text: `Thermal power $= ${texNumber(thermalPowerMw, 3)}\\,\\text{MW}$.` },
      { level: 'M', text: 'Fissions per second is the thermal power divided by the energy per fission.' },
      { level: 'M', text: `Fissions per second $= ${texNumber(reactionsPerSecond, 3)}$.` },
      { level: 'E', text: 'Nuclear to thermal to kinetic to electrical energy, with waste heat at each step so the output is less than the input, and total energy conserved.' },
    ],
  };
};

export const energyTemplates = [fissionEnergy, powerStationCase] as const;
