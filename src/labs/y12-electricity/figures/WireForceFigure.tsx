import { LabFigure } from '../../../components/content/LabFigure';
import { Arrow, IntoPage } from './Arrow';

const CAPTION = 'A wire carrying current to the right in a field into the page. Slap rule: fingers into the page (B), thumb along the movement of positive charge (conventional current I, to the right), palm faces up, so the force F = BIL is up the page.';
const WIRE_Y = 125;
const FIELD_XS = [70, 140, 210, 280, 350];
const FIELD_YS = [25, 60, 190, 225];

export const WireForceFigure = () => (
  <LabFigure caption={CAPTION}>
    <svg viewBox="0 0 640 240" role="img" aria-label={CAPTION}>
      <rect className="guide" x="30" y="8" width="360" height="228" />
      {FIELD_YS.flatMap((y) => FIELD_XS.map((x) => <IntoPage key={`${x}-${y}`} x={x} y={y} />))}
      <line x1="45" y1={WIRE_Y} x2="375" y2={WIRE_Y} stroke="currentColor" strokeWidth="6" strokeLinecap="round" />

      <Arrow from={[120, 150]} to={[260, 150]} tone="motion" />
      <text className="t3" x="195" y="172" textAnchor="middle" fontSize="14" fontWeight="700" fontStyle="italic">I</text>
      <Arrow from={[175, 113]} to={[175, 72]} tone="force" />
      <text className="t2" x="185" y="95" fontSize="14" fontWeight="700">F = BIL</text>

      <text className="t1" x="430" y="40" fontSize="14" fontWeight="700">Right-hand slap rule</text>
      <text className="t1" x="430" y="75">Fingers: B, into the page</text>
      <text className="t3" x="430" y="105">Thumb: + charge movement (I), right</text>
      <text className="t2" x="430" y="135">Palm: F, up the page</text>
      <text className="mu" x="430" y="175">Reverse I or B and F reverses.</text>
    </svg>
  </LabFigure>
);
