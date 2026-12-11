import Box from '@mui/material/Box';
import { LabFigure } from '../../../components/content/LabFigure';
import { NARROW_WIDTH_PX } from '../../../simulation/SimulationCanvas';
import { ArrowMarker } from './levelSpacing/ArrowMarker';
import { EnergyGraph } from './levelSpacing/EnergyGraph';
import { LevelsAndLines } from './levelSpacing/LevelsAndLines';
import { FIGURE_HEIGHT } from './levelSpacing/scale';

const WIDE_WIDTH = 640;
const WIDE_LEVELS_X = 300;
const PHONE_WIDTH = 310;
const PHONE_GRAPH_GUIDE_END = 290;
const PHONE_LEVELS_X = 8;

/** Side by side the panels are too small to read on a phone, so there they stack: the graph, then the levels and lines. */
const NARROW = `@container (width < ${NARROW_WIDTH_PX}px)`;
const WIDE_ONLY = { [NARROW]: { display: 'none' } };
const PHONE_ONLY = { display: 'none', [NARROW]: { display: 'block' } };

const GRAPH_LABEL = 'A graph of energy against n for n = 2 to 10: the points rise steeply at first, then level off towards a dashed asymptote at E = 0.';
const LEVELS_LABEL =
  'An energy level diagram on the same energy scale, where the levels crowd together near the top. Arrows from levels 3 to 8 drop to level 2, and dotted lines carry each level on to a vertical frequency strip, where the Balmer lines crowd together towards the series limit at the top.';

/** Each level of E = -13.6 / n^2 carried across from the graph to the level diagram, then on to the Balmer line it makes. */
export const LevelSpacingFigure = () => (
  <LabFigure caption="The graph: the energy of each level, E = −13.6/n² eV, levels off towards E = 0. The level diagram: carried across, the levels crowd together near the top. The Balmer lines: each drop to n = 2 gives a line at a frequency proportional to the drop, so the lines crowd together the same way, up to the series limit. The graph and levels start at n = 2; n = 1 is at −13.6 eV, far below.">
    <Box sx={{ containerType: 'inline-size' }}>
      <Box sx={WIDE_ONLY}>
        <svg viewBox={`0 0 ${WIDE_WIDTH} ${FIGURE_HEIGHT}`} role="img" aria-label={`Three linked panels. ${GRAPH_LABEL} Dotted lines carry each point across to the level diagram. ${LEVELS_LABEL}`}>
          <EnergyGraph guideEnd={WIDE_LEVELS_X} markerId="spacingArrowWide" />
          <g transform={`translate(${WIDE_LEVELS_X} 0)`}>
            <LevelsAndLines markerId="spacingArrowWide" />
          </g>
          <ArrowMarker id="spacingArrowWide" />
        </svg>
      </Box>
      <Box sx={PHONE_ONLY}>
        <svg viewBox={`0 0 ${PHONE_WIDTH} ${FIGURE_HEIGHT}`} role="img" aria-label={GRAPH_LABEL}>
          <EnergyGraph guideEnd={PHONE_GRAPH_GUIDE_END} markerId="spacingArrowPhoneGraph" />
          <ArrowMarker id="spacingArrowPhoneGraph" />
        </svg>
        <svg viewBox={`0 0 ${PHONE_WIDTH} ${FIGURE_HEIGHT}`} role="img" aria-label={LEVELS_LABEL}>
          <g transform={`translate(${PHONE_LEVELS_X} 0)`}>
            <LevelsAndLines markerId="spacingArrowPhoneLevels" />
          </g>
          <ArrowMarker id="spacingArrowPhoneLevels" />
        </svg>
      </Box>
    </Box>
  </LabFigure>
);
