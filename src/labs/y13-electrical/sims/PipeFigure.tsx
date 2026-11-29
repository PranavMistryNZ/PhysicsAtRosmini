import { styled } from '@mui/material/styles';
import type { ReactNode } from 'react';
import { MathText } from '../../../components/content/MathText';

const FIELD = '#87bbec';
const EDDY = '#ffd76a';
const EDDY_FIELD = '#8fd694';
const FORCE = '#5fd39a';
const WEIGHT = '#f0a66a';
const SPEED = '#c9ced9';

const Frame = styled('figure')(({ theme }) => ({
  margin: '8px 0 12px',
  padding: 10,
  background: '#0a1020',
  border: '1px solid #2b3350',
  borderRadius: 8,
  '& svg': { width: '100%', maxWidth: 640, height: 'auto', display: 'block', margin: '0 auto' },
  '& figcaption': { fontSize: 13, color: theme.vars.palette.text.secondary, textAlign: 'center', marginTop: 6, lineHeight: 1.7 },
  '& .side': { display: 'none' },
  '& .notes': { fontSize: 13, margin: '6px 0', paddingLeft: 18 },
  [`@media (min-width: 601px)`]: { '& .side': { display: 'inline' }, '& .notes': { display: 'none' } },
}));

const Key = styled('span')<{ swatch: string }>(({ swatch }) => ({
  display: 'inline-flex',
  alignItems: 'center',
  gap: 6,
  margin: '0 10px',
  '&::before': { content: '""', width: 18, height: 3, borderRadius: 2, background: swatch },
}));

const marker = (id: string, size: number, color: string, refX: number) => (
  <marker id={id} markerUnits="userSpaceOnUse" markerWidth={size} markerHeight={size} refX={refX} refY={size / 2} orient="auto">
    <path d={`M0,0 L${size},${size / 2} L0,${size} z`} fill={color} />
  </marker>
);

const triangle = (x: number, y: number, isUp: boolean, color: string) => <path d={isUp ? 'M0,-7 L6,5 L-6,5 z' : 'M0,7 L6,-5 L-6,-5 z'} transform={`translate(${x},${y})`} fill={color} />;

const Text = ({ x, y, color = 'currentColor', size = 12.5, anchor, bold, children }: { x: number; y: number; color?: string; size?: number; anchor?: 'middle'; bold?: boolean; children: ReactNode }) => (
  <text x={x} y={y} fill={color} fontSize={size} textAnchor={anchor} fontWeight={bold ? 700 : undefined}>
    {children}
  </text>
);

/** The zoomed side view of the falling magnet in the copper pipe, with its eddy currents and forces. */
export const PipeFigure = () => (
  <Frame>
    <svg viewBox="0 0 620 340" role="img" aria-label="Zoomed-in side view of the falling magnet inside the copper pipe, showing the magnet's field lines and the eddy current loops above and below it with their own fields">
      <defs>
        {marker('pfI', 13, EDDY, 9)}
        {marker('pfV', 14, SPEED, 10)}
        {marker('pfF', 14, FORCE, 10)}
        {marker('pfW', 14, WEIGHT, 10)}
      </defs>
      <path d="M180,92 A80,14 0 0 1 340,92" fill="none" stroke={EDDY} strokeWidth={3} strokeDasharray="5 4" opacity={0.55} />
      <path d="M180,242 A80,14 0 0 1 340,242" fill="none" stroke={EDDY} strokeWidth={3} strokeDasharray="5 4" opacity={0.55} />
      <rect x="170" y="20" width="20" height="310" fill="#b8692f" opacity={0.75} />
      <rect x="330" y="20" width="20" height="310" fill="#b8692f" opacity={0.75} />
      <Text x={180} y={14} size={11} anchor="middle">copper wall</Text>
      <Text x={340} y={14} size={11} anchor="middle">copper wall</Text>
      <g fill="none" stroke={FIELD} strokeWidth={1.6}>
        <path d="M248,202 C248,268 148,268 148,170 C148,72 248,72 248,138" />
        <path d="M272,202 C272,268 372,268 372,170 C372,72 272,72 272,138" />
        <path d="M256,202 C256,232 214,240 214,170 C214,100 256,108 256,138" opacity={0.7} />
        <path d="M264,202 C264,232 306,240 306,170 C306,100 264,108 264,138" opacity={0.7} />
      </g>
      {triangle(148, 168, true, FIELD)}
      {triangle(372, 168, true, FIELD)}
      <rect x="236" y="138" width="48" height="32" fill="#4a7fd4" />
      <rect x="236" y="170" width="48" height="32" fill="#d9534f" />
      <Text x={260} y={159} color="#fff" size={15} anchor="middle" bold>S</Text>
      <Text x={260} y={191} color="#fff" size={15} anchor="middle" bold>N</Text>
      <g fill="none" stroke={EDDY} strokeWidth={3}>
        <path d="M180,92 A80,14 0 0 0 340,92" />
        <path d="M276,106 L240,106" markerEnd="url(#pfI)" />
        <path d="M180,242 A80,14 0 0 0 340,242" />
        <path d="M244,256 L280,256" markerEnd="url(#pfI)" />
      </g>
      <g fill="none" stroke={EDDY_FIELD} strokeWidth={2.5} strokeDasharray="6 3">
        <circle cx="180" cy="92" r="30" />
        <circle cx="340" cy="92" r="30" />
        <circle cx="180" cy="242" r="30" />
        <circle cx="340" cy="242" r="30" />
      </g>
      {triangle(210, 92, false, EDDY_FIELD)}
      {triangle(150, 92, true, EDDY_FIELD)}
      {triangle(310, 92, false, EDDY_FIELD)}
      {triangle(370, 92, true, EDDY_FIELD)}
      {triangle(210, 242, true, EDDY_FIELD)}
      {triangle(150, 242, false, EDDY_FIELD)}
      {triangle(310, 242, true, EDDY_FIELD)}
      {triangle(370, 242, false, EDDY_FIELD)}
      <g fill="#0a1020" stroke={EDDY} strokeWidth={1.6}>
        <circle cx="180" cy="242" r="7" />
        <circle cx="340" cy="242" r="7" />
        <circle cx="180" cy="92" r="7" />
        <circle cx="340" cy="92" r="7" />
      </g>
      <circle cx="180" cy="242" r="2.2" fill={EDDY} />
      <circle cx="340" cy="92" r="2.2" fill={EDDY} />
      <path d="M336,238 L344,246 M344,238 L336,246 M176,88 L184,96 M184,88 L176,96" stroke={EDDY} strokeWidth={1.8} />
      <path d="M296,124 L296,172" stroke={SPEED} strokeWidth={3} markerEnd="url(#pfV)" />
      <text x="304" y="140" fill={SPEED} fontSize={16} fontStyle="italic">v</text>
      <Text x={58} y={62} color="#9aa6bd" size={11} anchor="middle">forces on the magnet</Text>
      <rect x="46" y="160" width="24" height="10" fill="#4a7fd4" />
      <rect x="46" y="170" width="24" height="10" fill="#d9534f" />
      <path d="M58,158 L58,102" stroke={FORCE} strokeWidth={3.5} markerEnd="url(#pfF)" />
      <path d="M58,182 L58,238" stroke={WEIGHT} strokeWidth={3.5} markerEnd="url(#pfW)" />
      <text x="70" y="112" fill={FORCE} fontSize={16} fontStyle="italic">F<tspan fontSize={10} fontStyle="normal" dy={4}>mag</tspan></text>
      <Text x={70} y={128} color={FORCE}>magnetic force</Text>
      <text x="70" y="232" fill={WEIGHT} fontSize={16} fontStyle="italic">mg</text>
      <Text x={70} y={248} color={WEIGHT}>weight</Text>
      <Text x={58} y={276} anchor="middle">at terminal speed:</Text>
      <text x="58" y="292" fontSize={12.5} textAnchor="middle" fill="currentColor"><tspan fontStyle="italic">F</tspan><tspan fontSize={10} dy={3}>mag</tspan><tspan dy={-3}> = </tspan><tspan fontStyle="italic">mg</tspan></text>
      <g className="side">
        <Text x={382} y={74} color={EDDY} size={13} bold>eddy current above the magnet</Text>
        <Text x={382} y={92}>flux through this ring is falling, so</Text>
        <Text x={382} y={108}>its field points down (N face underneath):</Text>
        <text x="382" y="124" fill="currentColor" fontSize={12.5}>it <tspan fontWeight={700}>attracts</tspan> the magnet's S pole upwards</text>
        <Text x={382} y={224} color={EDDY} size={13} bold>eddy current below the magnet</Text>
        <Text x={382} y={242}>flux through this ring is rising, so</Text>
        <Text x={382} y={258}>its field points up (N face on top):</Text>
        <text x="382" y="274" fill="currentColor" fontSize={12.5}>it <tspan fontWeight={700}>repels</tspan> the magnet's N pole upwards</text>
      </g>
    </svg>
    <ul className="notes">
      <li>
        <strong>Eddy current above the magnet:</strong> flux through it is falling, so its field points down (N face underneath). It <strong>attracts</strong> the magnet's S pole upwards.
      </li>
      <li>
        <strong>Eddy current below the magnet:</strong> flux through it is rising, so its field points up (N face on top). It <strong>repels</strong> the magnet's N pole upwards.
      </li>
    </ul>
    <figcaption>
      <Key swatch={FIELD}>magnet's field</Key>
      <Key swatch={EDDY}>eddy currents (arrow: the side nearest you; ⊗ into and ⊙ out of the page at the walls)</Key>
      <Key swatch={EDDY_FIELD}>field from the eddy currents</Key>
      <Key swatch={FORCE}>
        <MathText>{'$F_{\\text{mag}}$: magnetic force from the eddy currents, upwards'}</MathText>
      </Key>
      <Key swatch={WEIGHT}>
        <MathText>{'$mg$: weight, downwards'}</MathText>
      </Key>
      <br />
      Zoomed in on the copper-pipe magnet, falling with its N pole down. Both eddy currents push the magnet <strong>up</strong>, against its motion.
    </figcaption>
  </Frame>
);
