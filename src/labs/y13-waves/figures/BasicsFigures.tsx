import { LabFigure } from '../../../components/content/LabFigure';
import { palette } from '../../../simulation/palette';
import { hyperbolaPath, hyperbolaX, sinePoints } from './basicsFiguresMaths';

const PHASE_WAVE = { left: 40, wavelength: 360, mid: 120, amplitude: 70 };
const PHASE_MARKS = [
  { name: 'A', x: 130, label: '' },
  { name: 'D', x: 220, label: '¼λ → 90°' },
  { name: 'B', x: 310, label: '½λ → 180° (exactly out of phase)' },
  { name: 'C', x: 490, label: '1λ → 360° (in phase)' },
];

/** A wave with A, D, B and C a quarter, half and whole wavelength along it. */
export const PhaseAlongWave = () => (
  <LabFigure caption="A wave with points A, D, B and C marked. D is a quarter wavelength from A, B is half a wavelength from A and C is one wavelength from A">
    <svg viewBox="0 0 820 290" role="img" aria-label="A wave with points A, D, B and C marked. D is a quarter wavelength from A, B is half a wavelength from A and C is one wavelength from A">
      <line x1="40" y1="120" x2="780" y2="120" stroke={palette.axis} strokeDasharray="4 5" />
      <polyline points={sinePoints({ ...PHASE_WAVE, right: 780 })} fill="none" stroke={palette.cyan} strokeWidth="2.4" />
      <text x="662" y="28" fill={palette.muted} fontSize="14">
        wave direction →
      </text>
      {PHASE_MARKS.map(({ name, x, label }) => (
        <g key={name}>
          <circle cx={x} cy={120 - PHASE_WAVE.amplitude * Math.sin(((x - PHASE_WAVE.left) / PHASE_WAVE.wavelength) * 2 * Math.PI)} r="6" fill={palette.orange} />
          <text x={x} y={name === 'A' ? 36 : 120 + 66} fill={palette.orange} fontSize="17" fontWeight="600" textAnchor="middle">
            {name}
          </text>
          {label ? (
            <text x="40" y={name === 'D' ? 214 : name === 'B' ? 246 : 278} fill={palette.yellow} fontSize="14">
              {label}
            </text>
          ) : null}
        </g>
      ))}
    </svg>
  </LabFigure>
);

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
            <text x={x} y="30" fill={palette.yellow} fontSize="14">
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
                    <path d={`M ${left - 18} ${beyondY + 18} A 18 18 0 0 1 ${left} ${beyondY} L ${right} ${beyondY} A 18 18 0 0 1 ${right + 18} ${beyondY + 18}`} />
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
