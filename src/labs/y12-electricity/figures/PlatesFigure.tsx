import { LabFigure } from '../../../components/content/LabFigure';
import { Arrow } from './Arrow';

const CAPTION = 'Between oppositely charged plates the field points from + to − and is the same everywhere. A positive charge is pushed along the field; an electron is pushed against it.';
const FIELD_LINE_XS = [170, 290, 410, 530];
const TOP_SURFACE_Y = 40;
const BOTTOM_SURFACE_Y = 190;
const MIDDLE_Y = (TOP_SURFACE_Y + BOTTOM_SURFACE_Y) / 2;
const GAP_MARKER_X = 90;

export const PlatesFigure = () => (
  <LabFigure caption={CAPTION}>
    <svg viewBox="0 0 640 230" role="img" aria-label={CAPTION}>
      <rect className="f2" x="130" y="30" width="440" height="10" />
      <rect className="f3" x="130" y="190" width="440" height="10" />
      <text className="t2" x="580" y="40" fontSize="14" fontWeight="700">+ plate</text>
      <text className="t3" x="580" y="200" fontSize="14" fontWeight="700">− plate</text>

      {FIELD_LINE_XS.map((x) => (
        <Arrow key={x} from={[x, TOP_SURFACE_Y]} to={[x, BOTTOM_SURFACE_Y]} tone="field" />
      ))}
      <text className="t4" x="176" y="118" fontSize="14" fontWeight="700" fontStyle="italic">E</text>

      <line className="guide" x1="70" y1={TOP_SURFACE_Y} x2="130" y2={TOP_SURFACE_Y} />
      <line className="guide" x1="70" y1={BOTTOM_SURFACE_Y} x2="130" y2={BOTTOM_SURFACE_Y} />
      <Arrow from={[GAP_MARKER_X, MIDDLE_Y]} to={[GAP_MARKER_X, TOP_SURFACE_Y]} tone="motion" />
      <Arrow from={[GAP_MARKER_X, MIDDLE_Y]} to={[GAP_MARKER_X, BOTTOM_SURFACE_Y]} tone="motion" />
      <text className="t3" x="100" y="119" fontSize="14" fontWeight="700" fontStyle="italic">d</text>

      <circle className="f2" cx="230" cy="90" r="11" />
      <text x="230" y="95" textAnchor="middle" fill="#fff" fontSize="16" fontWeight="700">+</text>
      <Arrow from={[230, 106]} to={[230, 150]} tone="force" />
      <text className="t2" x="240" y="135" fontSize="13" fontWeight="700">F = Eq</text>

      <circle className="f3" cx="470" cy="140" r="11" />
      <text x="470" y="145" textAnchor="middle" fill="#fff" fontSize="16" fontWeight="700">−</text>
      <Arrow from={[470, 124]} to={[470, 80]} tone="force" />
      <text className="t2" x="480" y="105" fontSize="13" fontWeight="700">F = Eq</text>

      <text className="mu" x="230" y="170" textAnchor="middle">positive charge</text>
      <text className="mu" x="470" y="170" textAnchor="middle">electron</text>
    </svg>
  </LabFigure>
);
