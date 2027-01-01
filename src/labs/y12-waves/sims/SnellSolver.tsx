import { WorkedSolver, type SolverField, type SolverStep } from '../../../components/content/WorkedSolver';
import { texNumber as n } from '../../../simulation/texNumber';

const FIELDS: readonly SolverField[] = [
  { label: 'n₁, the medium the light starts in', initial: '1.00' },
  { label: 'Angle of incidence, θ₁ (degrees)', initial: '30' },
  { label: 'n₂, the medium the light goes into', initial: '1.50' },
];

const SPEED_OF_LIGHT = 3.0e8;
const RIGHT_ANGLE = 90;
const toDegrees = (radians: number) => (radians * 180) / Math.PI;
const toRadians = (degrees: number) => (degrees * Math.PI) / 180;

/** The worked steps for a ray crossing from n₁ into n₂, ending in a critical angle when one exists; undefined for numbers that cannot describe a ray. */
export const snellSteps = ([n1 = NaN, angle = NaN, n2 = NaN]: readonly number[]): readonly SolverStep[] | undefined => {
  if (!(n1 > 0 && n2 > 0 && angle >= 0 && angle < RIGHT_ANGLE)) return undefined;

  const sine = (n1 * Math.sin(toRadians(angle))) / n2;
  const isTotal = sine > 1;
  // Words go in the titles, which wrap; a formula line does not, so each one stays short enough for a phone.
  const speeds = { title: '1 · Speeds, from v = c/n.', tex: `\\begin{aligned} v_{1} &= ${n(SPEED_OF_LIGHT / n1)}\\,\\mathrm{m\\,s^{-1}} \\\\ v_{2} &= ${n(SPEED_OF_LIGHT / n2)}\\,\\mathrm{m\\,s^{-1}} \\end{aligned}` };
  const law = { title: "2 · Snell's law, n₁ sin θ₁ = n₂ sin θ₂.", tex: `\\sin\\theta_{2} = \\frac{${n(n1)}\\sin ${n(angle)}^\\circ}{${n(n2)}} = ${n(sine)}` };
  const bend = n2 > n1 ? 'towards' : n2 < n1 ? 'away from' : 'neither towards nor away from';
  const refraction: SolverStep = isTotal
    ? { title: '3 · No refracted ray: all the light reflects, total internal reflection.', tex: '\\sin\\theta_{2} > 1' }
    : { title: `3 · Angle of refraction: it bends ${bend} the normal.`, tex: `\\theta_{2} = \\sin^{-1}(${n(sine)}) = ${n(toDegrees(Math.asin(sine)))}^\\circ` };
  if (n1 <= n2) return [speeds, law, refraction];

  const critical = toDegrees(Math.asin(n2 / n1));

  return [
    speeds,
    law,
    refraction,
    { title: '4 · Critical angle: above it, the light totally internally reflects.', tex: `\\sin\\theta_{c} = \\frac{${n(n2)}}{${n(n1)}} \\Rightarrow \\theta_{c} = ${n(critical)}^\\circ` },
  ];
};

export const SnellSolver = () => <WorkedSolver fields={FIELDS} solve={snellSteps} invalidText="Enter two positive refractive indices and an angle from 0° up to (not including) 90°." />;
