import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import { useRef, useState, type PointerEvent } from 'react';
import { ControlBar, Readout, SelectControl } from '../../../simulation/controls';
import { arrow, clear, line, plotFrame, type PlotArea } from '../../../simulation/drawing';
import { fixed } from '../../../simulation/format';
import { palette } from '../../../simulation/palette';
import { drawRichText } from '../../../simulation/richText';
import { NARROW_WIDTH_PX, SimulationCanvas } from '../../../simulation/SimulationCanvas';
import { SimLegend } from '../../../simulation/SimLegend';
import { fillLevels, isClosedShell, SHELL_CAPACITIES, SHELL_NUCLIDES, type ShellNuclide } from './nucleonShells';
import { findNuclide } from './nuclides';

const DISPLAY_NAMES: Record<ShellNuclide, string> = {
  'H-2': 'Hydrogen-2',
  'H-3': 'Hydrogen-3',
  'He-3': 'Helium-3',
  'He-4': 'Helium-4',
  'Li-6': 'Lithium-6',
  'Li-7': 'Lithium-7',
  'Be-9': 'Beryllium-9',
  'B-11': 'Boron-11',
  'C-12': 'Carbon-12',
  'N-14': 'Nitrogen-14',
  'O-16': 'Oxygen-16',
};
const OPTIONS = SHELL_NUCLIDES.map((name) => ({ value: name, label: DISPLAY_NAMES[name] }));
const LEGEND = [
  { color: palette.red, label: 'Protons' },
  { color: palette.blue, label: 'Neutrons' },
  { color: palette.green, label: 'Full level' },
];
const LEVEL_NAMES = ['1s', '1p'];

const ENERGY_MAX = 9;
const WELLS_SHARE = 0.55;
const NARROW_WELLS_SHARE = 0.5;
const AXIS_MARGIN = 34;
const WELL_GAP = 10;
const WELL_TITLE_ROOM = 28;
const LEVEL_FLOOR_GAP = 18;
const UPPER_LEVEL_FRACTION = 0.3;
const NUCLEON_LEFT_PAD = 30;
const NUCLEON_RIGHT_PAD = 34;
const MAX_SLOT_PX = 22;
const MAX_RADIUS_PX = 6;
const SPIN_ARROW_GAP = 8;
const SPIN_ARROW_LENGTH = 12;
const FULL_BAND_HEIGHT = 34;
const FULL_BAND_ALPHA = 0.18;
const CHART_LEFT_ROOM = 44;
const CHART_RIGHT_ROOM = 16;
const CHART_TOP_ROOM = 20;
const CHART_LABEL_ROOM = 50;
const BAR_FILL = 0.7;
const LABEL_TILT = -Math.PI / 4;
const ZERO_WIDTH = '​';

const countOf = (count: number, word: string) => `${count} ${word}${count === 1 ? '' : 's'}`;

const shellCounts = (name: ShellNuclide) => {
  const { a, z, bindingPerNucleon } = findNuclide(name);

  return { protons: z, neutrons: a - z, bindingPerNucleon };
};

const describeFilling = (protons: number, neutrons: number) => {
  const [, protonsUp = 0] = fillLevels(protons);
  const [, neutronsUp = 0] = fillLevels(neutrons);
  const isClosed = isClosedShell(protons) && isClosedShell(neutrons);
  if (isClosed && protonsUp > 0) return 'Both levels are full for protons and neutrons (8 is a magic number).';
  if (isClosed) return 'The lowest level is full for both.';
  if (protonsUp + neutronsUp === 0) return 'The lowest level is not yet full.';

  const upper = [protonsUp && countOf(protonsUp, 'proton'), neutronsUp && countOf(neutronsUp, 'neutron')].filter(Boolean).join(' and ');
  const verb = protonsUp + neutronsUp === 1 ? 'has' : 'have';

  return `${upper} ${verb} to sit in the higher level, less tightly held.`;
};

const drawWell = (context: CanvasRenderingContext2D, left: number, width: number, top: number, bottom: number, count: number, title: string, color: string) => {
  const right = left + width;
  const levelYs = [bottom - LEVEL_FLOOR_GAP, top + (bottom - top) * UPPER_LEVEL_FRACTION];
  const slot = Math.min(MAX_SLOT_PX, (width - NUCLEON_LEFT_PAD - NUCLEON_RIGHT_PAD) / Math.max(...SHELL_CAPACITIES));
  const radius = Math.min(MAX_RADIUS_PX, slot / 2 - 1);

  drawRichText(context, title, left + width / 2, top - 10, color, 13, 'center');
  line(context, left, top, left, bottom, palette.axis, 2);
  line(context, left, bottom, right, bottom, palette.axis, 2);
  line(context, right, bottom, right, top, palette.axis, 2);

  fillLevels(count).forEach((filled, level) => {
    const levelY = levelYs[level] ?? bottom;
    const isFull = filled === SHELL_CAPACITIES[level];

    if (isFull) {
      context.save();
      context.globalAlpha = FULL_BAND_ALPHA;
      context.fillStyle = palette.green;
      context.fillRect(left + 2, levelY - FULL_BAND_HEIGHT + 6, width - 4, FULL_BAND_HEIGHT);
      context.restore();
      drawRichText(context, 'full', right - 6, levelY - 6, palette.green, 11, 'right');
    }
    line(context, left, levelY, right, levelY, isFull ? palette.green : palette.muted, 2);
    drawRichText(context, LEVEL_NAMES[level] ?? '', left + 6, levelY - 6, palette.muted, 11);

    for (let index = 0; index < filled; index++) {
      const x = left + NUCLEON_LEFT_PAD + slot * (index + 0.5);
      const y = levelY - radius;
      const arrowBase = y - radius - SPIN_ARROW_GAP + SPIN_ARROW_LENGTH;
      const isSpinUp = index % 2 === 0;

      context.fillStyle = color;
      context.beginPath();
      context.arc(x, y, radius, 0, 2 * Math.PI);
      context.fill();
      if (isSpinUp) arrow(context, x, arrowBase, x, arrowBase - SPIN_ARROW_LENGTH, palette.ink, 1.5, 5);
      else arrow(context, x, arrowBase - SPIN_ARROW_LENGTH, x, arrowBase, palette.ink, 1.5, 5);
    }
  });
};

export const NucleonShellsSim = () => {
  const [selected, setSelected] = useState<ShellNuclide>('He-4');
  const chartArea = useRef<PlotArea>({ x: 0, y: 0, width: 1, height: 1 });
  const selectedIndex = SHELL_NUCLIDES.indexOf(selected);
  const { protons, neutrons, bindingPerNucleon } = shellCounts(selected);
  const previous = SHELL_NUCLIDES[selectedIndex - 1];
  const next = SHELL_NUCLIDES[selectedIndex + 1];

  const pick = (event: PointerEvent<HTMLCanvasElement>) => {
    const bounds = event.currentTarget.getBoundingClientRect();
    const x = event.clientX - bounds.left;
    const y = event.clientY - bounds.top;
    const { x: left, y: top, width, height } = chartArea.current;
    const isInChart = y >= top && y <= top + height + CHART_LABEL_ROOM;
    const picked = SHELL_NUCLIDES[Math.floor(((x - left) / width) * SHELL_NUCLIDES.length)];
    if (isInChart && picked) setSelected(picked);
  };

  const chooseByName = (value: string) => {
    const chosen = SHELL_NUCLIDES.find((name) => name === value);
    if (chosen) setSelected(chosen);
  };

  return (
    <div>
      <SimulationCanvas
        label="Energy wells for protons and neutrons filling levels two at a time with spin arrows, beside a bar chart of binding energy per nucleon for light nuclei"
        height={{ wide: 360, narrow: 560 }}
        onPointerDown={pick}
        onDraw={({ context, width, height }) => {
          clear(context, width, height);

          const isNarrow = width < NARROW_WIDTH_PX;
          const wellsWidth = isNarrow ? width : width * WELLS_SHARE;
          const wellsHeight = isNarrow ? height * NARROW_WELLS_SHARE : height;
          const wellsTop = WELL_TITLE_ROOM;
          const wellsBottom = wellsHeight - 12;
          const wellWidth = (wellsWidth - AXIS_MARGIN - WELL_GAP * 2) / 2;
          const protonLeft = AXIS_MARGIN;
          const neutronLeft = AXIS_MARGIN + wellWidth + WELL_GAP;

          arrow(context, 16, wellsBottom, 16, wellsTop + 14, palette.ink, 1.5, 7);
          drawRichText(context, 'Energy', 4, wellsTop, palette.ink, 11, 'left');
          drawWell(context, protonLeft, wellWidth, wellsTop, wellsBottom, protons, 'Protons', palette.red);
          drawWell(context, neutronLeft, wellWidth, wellsTop, wellsBottom, neutrons, 'Neutrons', palette.blue);

          const chartLeft = isNarrow ? 0 : wellsWidth;
          const chartTop = isNarrow ? wellsHeight : 0;
          const area = {
            x: chartLeft + CHART_LEFT_ROOM,
            y: chartTop + CHART_TOP_ROOM,
            width: width - chartLeft - CHART_LEFT_ROOM - CHART_RIGHT_ROOM,
            height: height - chartTop - CHART_TOP_ROOM - CHART_LABEL_ROOM,
          };
          chartArea.current = area;

          const { toY } = plotFrame(context, area, { xMin: 0, xMax: SHELL_NUCLIDES.length, yMin: 0, yMax: ENERGY_MAX }, { y: 'MeV per nucleon', formatY: (value) => fixed(value, 0) });
          const step = area.width / SHELL_NUCLIDES.length;

          SHELL_NUCLIDES.forEach((name, index) => {
            const counts = shellCounts(name);
            const isClosed = isClosedShell(counts.protons) && isClosedShell(counts.neutrons);
            const barLeft = area.x + step * (index + (1 - BAR_FILL) / 2);
            const barTop = toY(counts.bindingPerNucleon);

            context.fillStyle = isClosed ? palette.green : palette.grey;
            context.fillRect(barLeft, barTop, step * BAR_FILL, area.y + area.height - barTop);
            if (name === selected) {
              context.strokeStyle = palette.ink;
              context.lineWidth = 2;
              context.strokeRect(barLeft, barTop, step * BAR_FILL, area.y + area.height - barTop);
            }

            context.save();
            context.translate(area.x + step * (index + 0.5), area.y + area.height + 8);
            context.rotate(LABEL_TILT);
            drawRichText(context, `${ZERO_WIDTH}${name}`, 0, 0, name === selected ? palette.ink : palette.muted, 10, 'right', 'middle');
            context.restore();
          });
        }}
      />
      <SimLegend items={LEGEND} />
      <ControlBar>
        <SelectControl label="Nucleus" value={selected} options={OPTIONS} onChange={chooseByName} />
        <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
          <Button variant="outlined" size="small" disabled={!previous} onClick={() => previous && setSelected(previous)}>
            Previous
          </Button>
          <Button variant="outlined" size="small" disabled={!next} onClick={() => next && setSelected(next)}>
            Next
          </Button>
        </Box>
        <Readout>
          {`${DISPLAY_NAMES[selected]}: ${countOf(protons, 'proton')}, ${countOf(neutrons, 'neutron')}. ${describeFilling(protons, neutrons)} ${fixed(bindingPerNucleon, 2)} MeV per nucleon.`}
        </Readout>
      </ControlBar>
    </div>
  );
};
