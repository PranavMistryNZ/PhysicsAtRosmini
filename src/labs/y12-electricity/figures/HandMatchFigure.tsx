import { LabFigure } from '../../../components/content/LabFigure';
import { Arrow } from './Arrow';

const CAPTION =
  'A wire in the same directions as the slap rule hand. The field B points left, from the N pole to the S pole. The wire carries current I up the page. The force F on the wire comes out of the page towards you (⊙). Hold your right hand up to the screen and it lines up with the drawing.';
const WIRE_X = 210;
/** Field rows sit clear of the middle, where the force mark and the current arrow go. */
const FIELD_YS = [50, 95, 165, 210];
const MIDDLE_Y = 130;
const FORCE_MARK_RADIUS = 14;
const FORCE_MARK_X = WIRE_X - 30;
const [FIELD_FROM_X, FIELD_TO_X] = [330, 90];
const POLE_WIDTH = 40;

type PoleProps = { readonly x: number; readonly name: string };

const Pole = ({ x, name }: PoleProps) => (
  <>
    <rect x={x} y="20" width={POLE_WIDTH} height="220" fill="none" stroke="currentColor" strokeWidth="1.5" />
    <text x={x + POLE_WIDTH / 2} y={MIDDLE_Y + 6} textAnchor="middle" fontSize="18" fontWeight="700" fill="currentColor">
      {name}
    </text>
  </>
);

/** Example 1 for the slap rule: a wire drawn in exactly the hand's directions, so students can match the hand to it before turning it. */
export const HandMatchFigure = () => (
  <LabFigure caption={CAPTION}>
    <svg viewBox="0 0 640 260" role="img" aria-label={CAPTION}>
      <Pole x={40} name="S" />
      <Pole x={340} name="N" />
      {FIELD_YS.map((y) => (
        <Arrow key={y} from={[FIELD_FROM_X, y]} to={[FIELD_TO_X, y]} tone="field" />
      ))}
      <text className="t4" x="100" y="40" fontSize="14" fontWeight="700" fontStyle="italic">
        B
      </text>

      <line x1={WIRE_X} y1="4" x2={WIRE_X} y2="256" stroke="currentColor" strokeWidth="6" strokeLinecap="round" />
      <Arrow from={[WIRE_X + 26, MIDDLE_Y + 22]} to={[WIRE_X + 26, MIDDLE_Y - 22]} tone="motion" />
      <text className="t3" x={WIRE_X + 36} y={MIDDLE_Y + 5} fontSize="14" fontWeight="700" fontStyle="italic">
        I
      </text>

      {/* Beside the wire, not on it, so the wire reads as one unbroken conductor. */}
      <circle className="c2" cx={FORCE_MARK_X} cy={MIDDLE_Y} r={FORCE_MARK_RADIUS} />
      <circle className="f2" cx={FORCE_MARK_X} cy={MIDDLE_Y} r="4.5" />
      <text className="t2" x={FORCE_MARK_X - 20} y={MIDDLE_Y + 5} textAnchor="end" fontSize="14" fontWeight="700">
        F
      </text>

      <text className="t1" x="420" y="40" fontSize="14" fontWeight="700">
        Match it with your hand
      </text>
      <text className="t4" x="420" y="75">
        Fingers: B, to the left
      </text>
      <text className="t3" x="420" y="105">
        Thumb: + charge movement (I), up
      </text>
      <text className="t2" x="420" y="135">
        Palm: F, out of the page
      </text>
      <text className="mu" x="420" y="175">
        Hold your right hand up to the
      </text>
      <text className="mu" x="420" y="192">
        screen: it lines up with the wire.
      </text>
    </svg>
  </LabFigure>
);
