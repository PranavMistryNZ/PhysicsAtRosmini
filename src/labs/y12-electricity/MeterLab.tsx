import Checkbox from '@mui/material/Checkbox';
import FormControlLabel from '@mui/material/FormControlLabel';
import FormGroup from '@mui/material/FormGroup';
import FormLabel from '@mui/material/FormLabel';
import { useState } from 'react';
import { ControlBar, Readout, SliderControl } from '../../simulation/controls';
import { clear } from '../../simulation/drawing';
import { palette } from '../../simulation/palette';
import { drawRichText } from '../../simulation/richText';
import { SegmentedControl } from '../../simulation/SegmentedControl';
import { NARROW_WIDTH_PX, SimulationCanvas, type CanvasFrame } from '../../simulation/SimulationCanvas';
import { MAX_RESISTANCE_OHMS, MAX_SUPPLY_VOLTS, MIN_RESISTANCE_OHMS, MIN_SUPPLY_VOLTS } from './circuits';
import { METER_RADIUS_PX, VOLTMETER_DROP_PX, terminalOffsetPx, TEACHING_TOGGLE_LABEL } from './circuitStyle';
import {
  ammeterColor,
  drawAmmeterSlot,
  drawMeter,
  drawResistor,
  drawSupply,
  junction,
  labelResistor,
  meterLoopH,
  resistorLengthPx,
  strokeWire,
  supplySpan,
  terminalsAround,
  voltmeterBelow,
  voltmeterColor,
  voltmeterRight,
} from './meterDrawing';
import { formatReading, solveMeters, type AmmeterSite, type MeterLayout, type Ohms, type VoltmeterSite } from './meters';
import { TeachingToggle } from '../../simulation/TeachingToggle';

const DEFAULT_VOLTS = 12;
const DEFAULT_OHMS: Ohms = [4, 8];
/** Room above the top wire for the wrong-way ammeter's loop. */
const TOP_PX = 130;
const BOTTOM_MARGIN_PX = 36;
const BRANCH_RESISTOR_LENGTH_PX = 60;
const BRANCH_SLOT_DROP_PX = 34;
const BRANCH_BOTTOM_GAP_PX = 30;
/** The wrong-way ammeter's loop hangs above the wire, clear of the resistor label, joined this far outside the part. */
const WRONG_AMMETER_DROP_PX = -2 * VOLTMETER_DROP_PX;
const WRONG_AMMETER_OUTER_PX = 24;
/** Wrong-way meters are red in both modes, so they never pass as the right way to connect. */
const WRONG_COLOR = palette.red;
const NARROW_SUPPLY_X_PX = 64;
const NARROW_METER_DROP_PX = 28;
const LAYOUT_OPTIONS = [
  ['series', 'Series'],
  ['parallel', 'Parallel'],
] as const;

type Option<Site> = readonly [site: Site, label: string];

const AMMETER_OPTIONS: Readonly<Record<MeterLayout, readonly Option<AmmeterSite>[]>> = {
  series: [
    ['a1', 'A1 before R1'],
    ['a2', 'A2 between R1 and R2'],
    ['a3', 'A3 after R2'],
  ],
  parallel: [
    ['a1', 'A1 in the main line'],
    ['a2', 'A2 in the R1 branch'],
    ['a3', 'A3 in the R2 branch'],
  ],
};
const WRONG_AMMETER_OPTIONS: Readonly<Record<MeterLayout, readonly Option<AmmeterSite>[]>> = {
  series: [['across-r1', 'Ammeter across R1 (wrong)']],
  parallel: [],
};
const VOLTMETER_OPTIONS: readonly Option<VoltmeterSite>[] = [
  ['r1', 'Across R1'],
  ['r2', 'Across R2'],
  ['supply', 'Across the supply'],
  ['wire', 'Across the wire at A1'],
];
const WRONG_VOLTMETER_OPTIONS: readonly Option<VoltmeterSite>[] = [['in-line', 'Voltmeter in the main line (wrong)']];

const toggled = <Site,>(sites: readonly Site[], site: Site) => (sites.includes(site) ? sites.filter((other) => other !== site) : [...sites, site]);

type SiteChecksProps<Site> = {
  readonly label: string;
  readonly options: readonly Option<Site>[];
  readonly selected: readonly Site[];
  readonly onToggle: (site: Site) => void;
};

const SiteChecks = <Site extends string>({ label, options, selected, onToggle }: SiteChecksProps<Site>) => (
  <FormGroup row aria-label={label} sx={{ gridColumn: '1 / -1' }}>
    <FormLabel component="span" sx={{ alignSelf: 'center', mr: 1.5, fontSize: 13 }}>
      {label}
    </FormLabel>
    {options.map(([site, text]) => (
      <FormControlLabel
        key={site}
        label={text}
        slotProps={{ typography: { sx: { fontSize: 13 } } }}
        control={<Checkbox size="small" checked={selected.includes(site)} onChange={() => onToggle(site)} />}
      />
    ))}
  </FormGroup>
);

export const MeterLab = () => {
  const [layout, setLayout] = useState<MeterLayout>('series');
  const [volts, setVolts] = useState(DEFAULT_VOLTS);
  const [ohms, setOhms] = useState<Ohms>(DEFAULT_OHMS);
  const [chosenAmmeters, setChosenAmmeters] = useState<readonly AmmeterSite[]>(['a1']);
  const [chosenVoltmeters, setChosenVoltmeters] = useState<readonly VoltmeterSite[]>(['r1']);
  const [isWrongWayShown, setIsWrongWayShown] = useState(false);
  const [isTeaching, setIsTeaching] = useState(true);

  const ammeterOptions = [...AMMETER_OPTIONS[layout], ...(isWrongWayShown ? WRONG_AMMETER_OPTIONS[layout] : [])];
  const voltmeterOptions = [...VOLTMETER_OPTIONS, ...(isWrongWayShown ? WRONG_VOLTMETER_OPTIONS : [])];
  const ammeters = chosenAmmeters.filter((site) => ammeterOptions.some(([option]) => option === site));
  const voltmeters = chosenVoltmeters.filter((site) => voltmeterOptions.some(([option]) => option === site));

  const readings = solveMeters(layout, volts, ohms, { ammeters, voltmeters });
  const ammeterText = (site: AmmeterSite) => {
    const amps = readings.ammeters[site];

    return amps === undefined ? undefined : formatReading(amps, 'A');
  };
  const voltmeterText = (site: VoltmeterSite) => {
    const reading = readings.voltmeters[site];

    return reading === undefined ? undefined : formatReading(reading, 'V');
  };

  const draw = ({ context, width, height }: CanvasFrame) => {
    clear(context, width, height);
    const isNarrow = width < NARROW_WIDTH_PX;
    const bottom = height - BOTTOM_MARGIN_PX;
    const supplyX = isNarrow ? NARROW_SUPPLY_X_PX : 0.1 * width;
    const resistorLength = resistorLengthPx(width);
    const a1X = isNarrow ? supplyX + 48 : 0.2 * width;
    const meterDrop = isNarrow ? NARROW_METER_DROP_PX : VOLTMETER_DROP_PX;
    const resistorName = (index: number) => (isNarrow ? `R${index + 1}` : `R${index + 1} = ${ohms[index]} Ω`);

    drawSupply(context, supplyX, TOP_PX, bottom, isTeaching, `${volts} V`);

    if (layout === 'series') {
      const rightX = (isNarrow ? 0.97 : 0.94) * width;
      const resistorXs = isNarrow ? [0.56 * width, 0.84 * width] : [0.44 * width, 0.76 * width];
      const [r1X = 0, r2X = 0] = resistorXs;
      const [, r1RightJoin] = terminalsAround(r1X - resistorLength / 2, r1X + resistorLength / 2);
      const [r2LeftJoin] = terminalsAround(r2X - resistorLength / 2, r2X + resistorLength / 2);

      strokeWire(context, [[supplyX, TOP_PX], [rightX, TOP_PX], [rightX, bottom], [supplyX, bottom]]);
      resistorXs.forEach((x, index) => {
        drawResistor(context, x, TOP_PX, resistorLength, false);
        labelResistor(context, resistorName(index), x, TOP_PX, resistorLength, false, isTeaching);
      });
      drawAmmeterSlot(context, (r1RightJoin + r2LeftJoin) / 2, TOP_PX, false, 'A2', isTeaching, ammeterText('a2'));
      drawAmmeterSlot(context, 0.5 * width, bottom, false, 'A3', isTeaching, ammeterText('a3'));

      const partsWithText = [
        [r1X, voltmeterText('r1')],
        [r2X, voltmeterText('r2')],
      ] as const;
      for (const [x, text] of partsWithText) {
        if (text) voltmeterBelow(context, x - resistorLength / 2, x + resistorLength / 2, TOP_PX, isTeaching, text);
      }

      const acrossText = ammeterText('across-r1');
      if (acrossText) {
        const wrongText = `WRONG: shorts R1 · ${acrossText}`;
        meterLoopH(context, r1X - resistorLength / 2, r1X + resistorLength / 2, TOP_PX, WRONG_AMMETER_DROP_PX, 'A', WRONG_COLOR, wrongText, WRONG_AMMETER_OUTER_PX);
      }
    } else {
      const firstBranchX = (isNarrow ? 0.5 : 0.4) * width;
      const lastBranchX = (isNarrow ? 0.82 : 0.7) * width;
      const branchXs = [firstBranchX, lastBranchX];
      const resistorY = bottom - BRANCH_BOTTOM_GAP_PX - terminalOffsetPx(BRANCH_RESISTOR_LENGTH_PX) - BRANCH_RESISTOR_LENGTH_PX / 2;
      const resistorTop = resistorY - BRANCH_RESISTOR_LENGTH_PX / 2;
      const resistorBottom = resistorY + BRANCH_RESISTOR_LENGTH_PX / 2;

      strokeWire(context, [[supplyX, TOP_PX], [lastBranchX, TOP_PX], [lastBranchX, bottom], [supplyX, bottom]]);
      strokeWire(context, [[firstBranchX, TOP_PX], [firstBranchX, bottom]]);
      junction(context, firstBranchX, TOP_PX);
      junction(context, firstBranchX, bottom);
      branchXs.forEach((x, index) => {
        drawResistor(context, x, resistorY, BRANCH_RESISTOR_LENGTH_PX, true);
        labelResistor(context, isTeaching ? `R${index + 1}` : resistorName(index), x, resistorY, BRANCH_RESISTOR_LENGTH_PX, true, isTeaching);
        drawAmmeterSlot(context, x, TOP_PX + BRANCH_SLOT_DROP_PX, true, `A${index + 2}`, isTeaching, ammeterText(index === 0 ? 'a2' : 'a3'));
      });

      const partsWithText = [
        [firstBranchX, voltmeterText('r1')],
        [lastBranchX, voltmeterText('r2')],
      ] as const;
      for (const [x, text] of partsWithText) {
        if (text) voltmeterRight(context, x, resistorTop, resistorBottom, isTeaching, isNarrow ? '' : text, meterDrop);
      }
    }

    // The main-line slot, which a voltmeter in the line replaces.
    const inLineText = voltmeterText('in-line');
    if (inLineText) {
      drawMeter(context, a1X, TOP_PX, 'V', WRONG_COLOR);
      drawRichText(context, `WRONG: in series · ${inLineText}`, a1X, TOP_PX + 30, WRONG_COLOR, 12, 'center', 'middle');
    } else {
      drawAmmeterSlot(context, a1X, TOP_PX, false, 'A1', isTeaching, ammeterText('a1'));
    }

    const wireText = voltmeterText('wire');
    if (wireText) {
      voltmeterBelow(context, a1X - METER_RADIUS_PX, a1X + METER_RADIUS_PX, TOP_PX, isTeaching, wireText);
    }

    const supplyText = voltmeterText('supply');
    if (supplyText) {
      const [supplyTop, supplyLow] = supplySpan(TOP_PX, bottom);

      voltmeterRight(context, supplyX, supplyTop, supplyLow, isTeaching, supplyText, meterDrop);
    }
  };

  const supplyCurrentText = formatReading(readings.supplyCurrent, 'A');

  return (
    <div>
      <SimulationCanvas label="Circuit with places to connect ammeters and voltmeters" height={{ wide: 400, narrow: 380 }} onDraw={draw} />
      <ControlBar>
        <SegmentedControl label="Circuit" value={layout} options={LAYOUT_OPTIONS} onChange={setLayout} />
        <SliderControl label="Supply voltage" value={volts} text={`${volts} V`} min={MIN_SUPPLY_VOLTS} max={MAX_SUPPLY_VOLTS} step={0.5} onChange={setVolts} />
        {ohms.map((value, index) => (
          <SliderControl
            key={index}
            label={`R${index + 1}`}
            value={value}
            text={`${value} Ω`}
            min={MIN_RESISTANCE_OHMS}
            max={MAX_RESISTANCE_OHMS}
            step={1}
            onChange={(next) => setOhms(([first, second]) => (index === 0 ? [next, second] : [first, next]))}
          />
        ))}
        <SiteChecks label="Ammeters (in series)" options={ammeterOptions} selected={ammeters} onToggle={(site) => setChosenAmmeters((all) => toggled(all, site))} />
        <SiteChecks label="Voltmeters (across)" options={voltmeterOptions} selected={voltmeters} onToggle={(site) => setChosenVoltmeters((all) => toggled(all, site))} />
        <TeachingToggle label={TEACHING_TOGGLE_LABEL} isOn={isTeaching} onChange={setIsTeaching} />
        <FormControlLabel
          sx={{ gridColumn: '1 / -1', m: 0 }}
          label="Show the wrong ways to connect a meter"
          slotProps={{ typography: { sx: { fontSize: 13 } } }}
          control={<Checkbox size="small" checked={isWrongWayShown} onChange={(event) => setIsWrongWayShown(event.target.checked)} />}
        />
        <Readout>
          Supply current <strong>{supplyCurrentText}</strong> · R1 current <strong>{formatReading(readings.currents[0], 'A')}</strong> · R2 current{' '}
          <strong>{formatReading(readings.currents[1], 'A')}</strong>
          {ammeters.includes('across-r1') && <div>The ammeter across R1 is a short circuit: R1 gets no current and the supply current rises to {supplyCurrentText}.</div>}
          {voltmeters.includes('in-line') && <div>The voltmeter in the main line lets only {supplyCurrentText} through, so the lamps stay off, and it reads about the supply voltage.</div>}
        </Readout>
      </ControlBar>
    </div>
  );
};
