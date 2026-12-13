import Typography from '@mui/material/Typography';
import { useRef, useState, type PointerEvent } from 'react';
import { MathText } from '../../components/content/MathText';
import { ControlBar, Readout, SliderControl } from '../../simulation/controls';
import { clear } from '../../simulation/drawing';
import { fmt } from '../../simulation/format';
import { palette } from '../../simulation/palette';
import { drawRichText } from '../../simulation/richText';
import { SegmentedControl } from '../../simulation/SegmentedControl';
import { SimLegend } from '../../simulation/SimLegend';
import { SimulationCanvas, type CanvasFrame } from '../../simulation/SimulationCanvas';
import { FLOWS, drawPowerStation } from './drawPowerStation';
import { PARTS, partAt, type PartId } from './powerStationParts';
import { powerStation } from './physics';

const NOTE =
  'Energy per fission reaction: $3.20\\times10^{-11}\\,\\mathrm{J}$ (a typical value, about 200 MeV). Energy per day $= P\\,t$, then the number of reactions is $\\frac{E}{E_{\\text{reaction}}}$, and the mass used is that number times the mass of one U-235 nucleus. With efficiency $\\eta$, the reactor must make $P_{\\text{th}} = \\frac{P_{\\text{e}}}{\\eta}$, so more fuel is needed. At 100% the answer is about 3.16 kg per day for 3 GW.';
const FLOW_LEGEND = Object.values(FLOWS);
const PART_OPTIONS = PARTS.map(({ id, name }) => [id, name] as const);

export const PowerStationLab = () => {
  const [selected, setSelected] = useState<PartId>('reactor');
  const [tenthsOfGigawatts, setTenths] = useState(30);
  const [efficiency, setEfficiency] = useState(100);
  const size = useRef({ width: 1, height: 1 });
  const seconds = useRef(0);
  const part = PARTS.find(({ id }) => id === selected) ?? PARTS[0];
  const station = powerStation((tenthsOfGigawatts / 10) * 1e9, efficiency / 100);

  const onPointerUp = (event: PointerEvent<HTMLCanvasElement>) => {
    const hit = partAt(event.nativeEvent.offsetX / size.current.width, event.nativeEvent.offsetY / size.current.height);
    if (hit) setSelected(hit);
  };

  const draw = ({ context, width, height }: CanvasFrame) => {
    size.current = { width, height };
    clear(context, width, height);
    drawPowerStation(context, width, height, selected, seconds.current);
    drawRichText(context, 'click a part to see what it does', 12, height - 10, palette.muted, 10, 'left', 'alphabetic');
  };

  return (
    <div>
      <SimulationCanvas
        label="Diagram of a nuclear power station with clickable reactor, steam generator, turbine, generator, condenser and cooling tower"
        height={{ wide: 420, narrow: 340 }}
        onDraw={draw}
        onAdvance={(dt) => (seconds.current += dt)}
        onPointerUp={onPointerUp}
      />
      <SimLegend items={FLOW_LEGEND} />
      <SegmentedControl label="Parts of the power station" value={selected} options={PART_OPTIONS} onChange={setSelected} />
      <Typography component="h3" sx={{ fontSize: 16, fontWeight: 700 }}>
        {part?.name}
      </Typography>
      <Typography sx={{ mb: 1 }}>{part?.job}</Typography>
      <ControlBar>
        <SliderControl label="Electrical output wanted, Pₑ" value={tenthsOfGigawatts} text={`${(tenthsOfGigawatts / 10).toFixed(1)} GW`} min={5} max={30} step={1} onChange={setTenths} />
        <SliderControl label="Efficiency, η" value={efficiency} text={`${efficiency} %`} min={30} max={100} step={1} onChange={setEfficiency} />
        <Readout>
          Thermal output needed <strong>{fmt(station.thermalPowerW / 1e9)} GW</strong> · Reactions per second <strong>{station.reactionsPerSecond.toExponential(2)} reactions/s</strong> · U-235
          used per day <strong>{fmt(station.uraniumKgPerDay)} kg U-235 per day</strong>
          <br />
          <MathText>{NOTE}</MathText>
        </Readout>
      </ControlBar>
    </div>
  );
};
