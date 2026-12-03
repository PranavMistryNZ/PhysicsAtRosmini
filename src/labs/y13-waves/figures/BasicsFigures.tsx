import { LabFigure } from '../../../components/content/LabFigure';
import { palette } from '../../../simulation/palette';
import { hyperbolaPath, hyperbolaX } from './basicsFiguresMaths';

const GAP_PANELS = [
  { x: 30, gap: 34, title: 'Gap width ≈ wavelength', note: 'Strong diffraction: nearly semicircular wavefronts' },
  { x: 430, gap: 160, title: 'Gap width ≫ wavelength', note: 'Weak diffraction: straight wavefronts, curved only at the edges' },
];
const BARRIER_Y = 150;
const FRONT_SPACING = 34;
const FRONT_COUNT = 4;
const WIDE_GAP = 100;

export const DiffractionGap = () => (
  <LabFigure caption="Plane waves passing through a narrow gap spread into semicircles, while through a wide gap they stay mostly straight with curved edges">
    <svg viewBox="0 0 820 296" role="img" aria-label="Plane waves passing through a narrow gap spread into semicircles, while through a wide gap they stay mostly straight with curved edges">
      {GAP_PANELS.map(({ x, gap, title, note }) => {
        const centre = x + 180;
        const left = centre - gap / 2;
        const right = centre + gap / 2;
        const isWide = gap > WIDE_GAP;

        return (
          <g key={x}>
            <text x={x} y="30" fill={palette.ink} fontSize="14">
              {title}
            </text>
            <line x1={x} y1={BARRIER_Y} x2={left} y2={BARRIER_Y} stroke={palette.orange} strokeWidth="4" />
            <line x1={right} y1={BARRIER_Y} x2={x + 360} y2={BARRIER_Y} stroke={palette.orange} strokeWidth="4" />
            {Array.from({ length: FRONT_COUNT }, (_, k) => {
              const radius = (k + 1) * FRONT_SPACING;
              const beyondY = BARRIER_Y + radius - 14;
              return (
                <g key={k} fill="none" stroke={palette.cyan} strokeWidth="1.8">
                  <line x1={x} y1={BARRIER_Y - radius + 14} x2={x + 360} y2={BARRIER_Y - radius + 14} />
                  {isWide ? (
                    <path d={`M ${left - 18} ${beyondY - 18} A 18 18 0 0 0 ${left} ${beyondY} L ${right} ${beyondY} A 18 18 0 0 0 ${right + 18} ${beyondY - 18}`} />
                  ) : (
                    <path d={`M ${centre - radius} ${BARRIER_Y + 4} A ${radius} ${radius} 0 0 0 ${centre + radius} ${BARRIER_Y + 4}`} />
                  )}
                </g>
              );
            })}
            <text x={x} y="278" fill={palette.muted} fontSize="13">
              {note}
            </text>
          </g>
        );
      })}
    </svg>
  </LabFigure>
);

const WAVELENGTH = 34;
const SOURCE_SEPARATION = 3 * WAVELENGTH;
const CENTRE_X = 410;
const SOURCE_Y = 380;
const TOP_Y = 60;

const antinodalOrders = [0, 1, 2];
const nodalOrders = [0.5, 1.5, 2.5];

const lineAt = (order: number, side: 1 | -1) => ({ order, side, wavelength: WAVELENGTH, separation: SOURCE_SEPARATION, centreX: CENTRE_X, sourceY: SOURCE_Y, topY: TOP_Y });

/** Two in-phase sources, d = 3 wavelengths, with antinodal (solid) and nodal (dashed) lines. */
export const TwoSourceLines = () => (
  <LabFigure caption="Antinodal lines (solid) have a path difference of nλ. Nodal lines (dashed) have a path difference of (n + ½)λ.">
    <svg viewBox="0 0 820 400" role="img" aria-label="Two in-phase point sources with circular wavefronts. Solid antinodal lines for n equals 0, 1 and 2 fan out from between the sources, with dashed nodal lines between them">
      <text x="30" y="26" fill={palette.green} fontSize="14">
        Antinodal lines (solid): path difference = nλ
      </text>
      <text x="790" y="26" fill={palette.pink} fontSize="14" textAnchor="end">
        Nodal lines (dashed): path difference = (n + ½)λ
      </text>
      {[-1, 1].map((side) =>
        [1, 2, 3, 4, 5].map((k) => (
          <circle key={`${side}-${k}`} cx={CENTRE_X + (side * SOURCE_SEPARATION) / 2} cy={SOURCE_Y} r={k * WAVELENGTH} fill="none" stroke={palette.grid} strokeWidth="1" />
        )),
      )}
      {antinodalOrders.flatMap((order) =>
        ([1, -1] as const).map((side) => (
          <path key={`a${order}${side}`} d={hyperbolaPath(lineAt(order, side))} fill="none" stroke={palette.green} strokeWidth="2" />
        )),
      )}
      {nodalOrders.flatMap((order) =>
        ([1, -1] as const).map((side) => (
          <path key={`n${order}${side}`} d={hyperbolaPath(lineAt(order, side))} fill="none" stroke={palette.pink} strokeWidth="1.6" strokeDasharray="6 5" />
        )),
      )}
      {antinodalOrders.flatMap((order) =>
        ([1, -1] as const).map((side) =>
          order === 0 && side === -1 ? null : (
            <text key={`l${order}${side}`} x={hyperbolaX(lineAt(order, side), TOP_Y)} y="44" fill={palette.green} fontSize="14" textAnchor="middle">
              n = {order}
            </text>
          ),
        ),
      )}
      <circle cx={CENTRE_X - SOURCE_SEPARATION / 2} cy={SOURCE_Y} r="6" fill={palette.orange} />
      <circle cx={CENTRE_X + SOURCE_SEPARATION / 2} cy={SOURCE_Y} r="6" fill={palette.orange} />
      <text x={CENTRE_X - SOURCE_SEPARATION / 2 - 12} y={SOURCE_Y - 10} fill={palette.orange} fontSize="15" textAnchor="end">
        S₁
      </text>
      <text x={CENTRE_X + SOURCE_SEPARATION / 2 + 12} y={SOURCE_Y - 10} fill={palette.orange} fontSize="15">
        S₂
      </text>
      <text x={CENTRE_X} y={SOURCE_Y + 16} fill={palette.muted} fontSize="14" textAnchor="middle">
        d = 3λ
      </text>
    </svg>
  </LabFigure>
);
