import { LabFigure } from '../../../components/content/LabFigure';
import { palette } from '../../../simulation/palette';

const ARROW = { fill: 'none', stroke: palette.orange, strokeWidth: 3 };
const RADIAL_ARROWS = [
  'M600 136 L770 136 M760 127 L770 136 L760 145',
  'M600 136 L718 54 M706 55 L718 54 L714 66',
  'M600 136 L482 54 M486 66 L482 54 L494 55',
  'M600 136 L430 136 M440 127 L430 136 L440 145',
  'M600 136 L718 218 M714 206 L718 218 L706 217',
  'M600 136 L482 218 M494 217 L482 218 L486 206',
];
const CIRCLE_DELAYS = [0, -1, -2];
const TRANSVERSE_PATH = 'M-60 345 C-40 315 -20 315 0 345 S40 375 60 345 S100 315 120 345 S160 375 180 345 S220 315 240 345 S280 375 300 345 S340 315 360 345';

/** Plane, circular and transverse wavefronts, animated as in the old page. */
export const WavefrontKinds = () => (
  <LabFigure caption="Wavefronts show where the wave has the same phase. In the transverse-wave sketch, the blue wavefronts pass through the crests only. The arrows show the direction of propagation, which is perpendicular to the wavefronts.">
    <svg viewBox="0 0 820 390" role="img" aria-label="Plane wavefronts, circular wavefronts, and a transverse wave showing wavefronts through the crests">
      <defs>
        <clipPath id="y13PlaneClip">
          <rect x="60" y="55" width="250" height="160" />
        </clipPath>
        <clipPath id="y13TransClip">
          <rect x="58" y="312" width="304" height="62" />
        </clipPath>
      </defs>
      <text x="32" y="34" fill={palette.ink} fontSize="16" fontWeight="700">
        Plane wavefronts
      </text>
      <g stroke={palette.cyan} strokeWidth="3" clipPath="url(#y13PlaneClip)">
        <g>
          {[10, 75, 140, 205, 270].map((x) => (
            <line key={x} x1={x} x2={x} y1="62" y2="210" />
          ))}
          <animateTransform attributeName="transform" type="translate" from="0 0" to="65 0" dur="1.6s" repeatCount="indefinite" />
        </g>
      </g>
      <path d="M88 136 L315 136 M305 127 L315 136 L305 145" {...ARROW} />
      <text x="117" y="123" fill={palette.orange} fontSize="13">
        direction of travel
      </text>
      <path d="M140 230 L205 230 M140 222 L140 238 M205 222 L205 238" fill="none" stroke={palette.violet} strokeWidth="2" />
      <text x="165" y="251" fill={palette.violet} fontSize="14">
        λ
      </text>
      <text x="445" y="34" fill={palette.ink} fontSize="16" fontWeight="700">
        Circular wavefronts
      </text>
      <circle cx="600" cy="136" r="14" fill={palette.orange} />
      <text x="585" y="140" fill={palette.background} fontSize="12" fontWeight="700">
        source
      </text>
      <g fill="none" stroke={palette.cyan} strokeWidth="3">
        {CIRCLE_DELAYS.map((begin) => (
          <circle key={begin} cx="600" cy="136" r="20">
            <animate attributeName="r" from="16" to="140" begin={`${begin}s`} dur="3s" repeatCount="indefinite" />
            <animate attributeName="opacity" from="1" to="0.1" begin={`${begin}s`} dur="3s" repeatCount="indefinite" />
          </circle>
        ))}
      </g>
      <path d={RADIAL_ARROWS.join(' ')} {...ARROW} />
      <text x="650" y="122" fill={palette.orange} fontSize="13">
        waves travel outward
      </text>
      <line x1="28" y1="275" x2="792" y2="275" stroke={palette.grid} strokeWidth="1.2" />
      <text x="32" y="302" fill={palette.ink} fontSize="16" fontWeight="700">
        Transverse wave and its wavefronts
      </text>
      <line x1="60" y1="345" x2="345" y2="345" stroke={palette.ink} strokeWidth="1.2" />
      <g clipPath="url(#y13TransClip)">
        <g>
          <path d={TRANSVERSE_PATH} fill="none" stroke={palette.orange} strokeWidth="3" />
          {[-30, 90, 210, 330].map((x) => (
            <line key={x} x1={x} x2={x} y1="320" y2="370" stroke={palette.cyan} strokeWidth="3" />
          ))}
          <animateTransform attributeName="transform" type="translate" from="0 0" to="120 0" dur="2.4s" repeatCount="indefinite" />
        </g>
      </g>
      <path d="M90 378 L210 378 M90 370 L90 386 M210 370 L210 386" fill="none" stroke={palette.violet} strokeWidth="2" />
      <text x="147" y="374" fill={palette.violet} fontSize="14">
        λ
      </text>
      {['Each blue line passes through a crest.', 'These crests are all in the same phase,', 'so they can be represented by wavefronts.'].map((text, row) => (
        <text key={text} x="404" y={326 + row * 22} fill={palette.ink} fontSize="13">
          {text}
        </text>
      ))}
    </svg>
  </LabFigure>
);

const SPOT_COLUMNS = 17;
const SPOT_ROWS = 5;
const SPOT_GAP = 44;
const SPOT_LEFT = 80;
const SPOT_TOP = 77;
const MIN_SPOT_OPACITY = 0.06;

const spotOpacity = (column: number, row: number) => MIN_SPOT_OPACITY + (1 - MIN_SPOT_OPACITY) * Math.exp(-((column - 8) ** 2 / 20 + (row - 2) ** 2 / 3));

export const FabricSpots = () => (
  <LabFigure caption="Each direction follows the usual rule, with d the thread spacing in that direction.">
    <svg viewBox="0 0 820 300" role="img" aria-label="A rectangular grid of bright laser spots, brightest at the centre and fading towards the edges">
      <text x="30" y="30" fill={palette.ink} fontSize="16" fontWeight="700">
        Laser through fine woven fabric: a grid of bright spots
      </text>
      {Array.from({ length: SPOT_COLUMNS * SPOT_ROWS }, (_, index) => {
        const column = index % SPOT_COLUMNS;
        const row = Math.floor(index / SPOT_COLUMNS);
        const opacity = spotOpacity(column, row);

        return <circle key={index} cx={SPOT_LEFT + column * SPOT_GAP} cy={SPOT_TOP + row * SPOT_GAP} r={3.4 + opacity * 3} fill={palette.red} opacity={opacity} />;
      })}
    </svg>
  </LabFigure>
);
