import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import { useRef, useState, type PointerEvent } from 'react';
import { MathText } from '../../components/content/MathText';
import { ControlBar, Readout, SliderControl } from '../../simulation/controls';
import { clear } from '../../simulation/drawing';
import { fmt } from '../../simulation/format';
import { palette } from '../../simulation/palette';
import { drawRichText } from '../../simulation/richText';
import { SimulationCanvas, type CanvasFrame } from '../../simulation/SimulationCanvas';
import { PARTS, PART_RECTS, partAt, type PartId } from './powerStationParts';
import { powerStation } from './physics';

const NOTE =
  'Energy per fission reaction: $3.20\\times10^{-11}\\,\\mathrm{J}$ (a typical value, about 200 MeV). Energy per day $= P\\,t$, then the number of reactions is $\\frac{E}{E_{\\text{reaction}}}$, and the mass used is that number times the mass of one U-235 nucleus. With efficiency $\\eta$, the reactor must make $P_{\\text{th}} = \\frac{P_{\\text{e}}}{\\eta}$, so more fuel is needed. At 100% the answer is about 3.16 kg per day for 3 GW.';
const PIPE_COLOR = palette.yellow;

export const PowerStationLab = () => {
  const [selected, setSelected] = useState<PartId>('reactor');
  const [tenthsOfGigawatts, setTenths] = useState(30);
  const [efficiency, setEfficiency] = useState(100);
  const size = useRef({ width: 1, height: 1 });
  const part = PARTS.find(({ id }) => id === selected) ?? PARTS[0];
  const station = powerStation((tenthsOfGigawatts / 10) * 1e9, efficiency / 100);

  const onPointerUp = (event: PointerEvent<HTMLCanvasElement>) => {
    const hit = partAt(event.nativeEvent.offsetX / size.current.width, event.nativeEvent.offsetY / size.current.height);
    if (hit) setSelected(hit);
  };

  const draw = ({ context, width, height }: CanvasFrame) => {
    size.current = { width, height };
    clear(context, width, height);
    const rect = (id: PartId) => {
      const [x, y, w, h] = PART_RECTS[id];

      return { x: x * width, y: y * height, w: w * width, h: h * height };
    };
    const reactor = rect('reactor');
    const steam = rect('steam');
    const turbine = rect('turbine');
    const generator = rect('gen');
    const condenser = rect('cond');
    const tower = rect('tower');

    context.strokeStyle = PIPE_COLOR;
    context.lineWidth = 3;
    context.beginPath();
    context.moveTo(reactor.x + reactor.w, reactor.y + 0.2 * height);
    context.lineTo(steam.x, steam.y + 0.12 * height);
    context.moveTo(steam.x + steam.w, steam.y + 0.1 * height);
    context.lineTo(turbine.x, turbine.y + 0.08 * height);
    context.moveTo(turbine.x + turbine.w, turbine.y + 0.08 * height);
    context.lineTo(generator.x, generator.y + 0.1 * height);
    context.moveTo(turbine.x + turbine.w / 2, turbine.y + turbine.h);
    context.lineTo(condenser.x + condenser.w / 2, condenser.y);
    // The condensed water goes back to the steam generator.
    context.moveTo(condenser.x + condenser.w / 2, condenser.y + condenser.h);
    context.lineTo(steam.x + steam.w / 2, steam.y + steam.h);
    context.stroke();

    context.strokeStyle = palette.cyan;
    context.lineWidth = 2;
    context.setLineDash([6, 5]);
    context.beginPath();
    context.moveTo(condenser.x + condenser.w, condenser.y + condenser.h * 0.5);
    context.lineTo(tower.x, tower.y + tower.h * 0.5);
    context.stroke();
    context.setLineDash([]);

    const outline = (id: PartId) => {
      context.strokeStyle = selected === id ? palette.orange : palette.muted;
      context.lineWidth = selected === id ? 3 : 1.6;
    };
    const box = (id: PartId, label: string, labelSize = 10) => {
      const { x, y, w, h } = rect(id);
      context.fillStyle = palette.grid;
      outline(id);
      context.beginPath();
      context.roundRect(x, y, w, h, 8);
      context.fill();
      context.stroke();
      drawRichText(context, label, x + w / 2, y + h / 2 + 4, palette.ink, labelSize, 'center', 'alphabetic');
    };

    box('reactor', '');
    context.fillStyle = 'rgba(240, 166, 106, 0.35)';
    context.fillRect(reactor.x + reactor.w * 0.35, reactor.y + reactor.h * 0.62, reactor.w * 0.3, reactor.h * 0.2);
    drawRichText(context, 'fuel', reactor.x + reactor.w * 0.5, reactor.y + reactor.h * 0.72, palette.ink, 9, 'center', 'alphabetic');
    context.fillStyle = 'rgba(120, 217, 247, 0.25)';
    context.fillRect(reactor.x + 8, reactor.y + reactor.h * 0.2, reactor.w - 16, reactor.h * 0.14);
    drawRichText(context, 'moderator', reactor.x + reactor.w / 2, reactor.y + reactor.h * 0.3, palette.ink, 9, 'center', 'alphabetic');
    context.fillStyle = selected === 'rods' ? palette.orange : palette.ink;
    context.fillRect(reactor.x + reactor.w * 0.7 - 4, reactor.y + 6, 8, reactor.h * 0.45);
    drawRichText(context, 'rods', reactor.x + reactor.w * 0.7 + 8, reactor.y + 18, palette.ink, 9, 'left', 'alphabetic');

    box('steam', 'steam gen.');
    box('turbine', 'turbine');
    outline('gen');
    context.beginPath();
    context.arc(generator.x + generator.w / 2, generator.y + generator.h / 2, Math.min(generator.w, generator.h) / 2, 0, Math.PI * 2);
    context.stroke();
    drawRichText(context, 'generator', generator.x + generator.w / 2, generator.y + generator.h / 2 + 4, palette.ink, 10, 'center', 'alphabetic');
    box('cond', 'condenser');
    box('tower', '');
    drawRichText(context, 'cooling tower', tower.x + tower.w / 2, tower.y + tower.h + 18, palette.ink, 10, 'center', 'alphabetic');
    drawRichText(context, 'click a part to see what it does', 12, height - 10, palette.muted, 10, 'left', 'alphabetic');
  };

  return (
    <div>
      <SimulationCanvas
        label="Diagram of a nuclear power station with clickable reactor, steam generator, turbine, generator, condenser and cooling tower"
        height={{ wide: 420, narrow: 340 }}
        onDraw={draw}
        onPointerUp={onPointerUp}
      />
      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5, my: 1 }} role="group" aria-label="Parts of the power station">
        {PARTS.map(({ id, name }) => (
          <Button key={id} size="small" variant={id === selected ? 'contained' : 'outlined'} aria-pressed={id === selected} onClick={() => setSelected(id)}>
            {name}
          </Button>
        ))}
      </Box>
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
