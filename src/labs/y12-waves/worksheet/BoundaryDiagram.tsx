import { Arrow, Diagram, Label, type Point } from '../../../components/content/worksheet/Diagram';

const WIDTH = 640;
const HEIGHT = 260;
const BOUNDARY_Y = 130;
const HIT_X = 320;
const RAY_LENGTH = 105;
const ARC_GAP = 34;
const RADIANS_PER_DEGREE = Math.PI / 180;

type BoundaryDiagramProps = {
  readonly label: string;
  readonly incidenceDegrees: number;
  readonly refractionDegrees: number;
  readonly upperName: string;
  readonly lowerName: string;
  readonly rayName: string;
};

/** A ray arriving from the upper medium and bending at a horizontal boundary, drawn with a dashed normal. */
export const BoundaryDiagram = ({ label, incidenceDegrees, refractionDegrees, upperName, lowerName, rayName }: BoundaryDiagramProps) => {
  const hit: Point = [HIT_X, BOUNDARY_Y];
  const incidence = incidenceDegrees * RADIANS_PER_DEGREE;
  const refraction = refractionDegrees * RADIANS_PER_DEGREE;
  const start: Point = [HIT_X - RAY_LENGTH * Math.sin(incidence), BOUNDARY_Y - RAY_LENGTH * Math.cos(incidence)];
  const end: Point = [HIT_X + RAY_LENGTH * Math.sin(refraction), BOUNDARY_Y + RAY_LENGTH * Math.cos(refraction)];

  return (
    <Diagram width={WIDTH} height={HEIGHT} label={label}>
      <line x1={20} y1={BOUNDARY_Y} x2={620} y2={BOUNDARY_Y} stroke="currentColor" strokeWidth={1.4} />
      <line x1={HIT_X} y1={10} x2={HIT_X} y2={HEIGHT - 10} stroke="currentColor" strokeWidth={1} strokeDasharray="5 4" />
      <Arrow from={start} to={hit} />
      <Arrow from={hit} to={end} />
      <Label x={start[0] - 6} y={start[1] - 6} anchor="end">
        {rayName}
      </Label>
      <Label x={HIT_X - ARC_GAP} y={BOUNDARY_Y - ARC_GAP - 8}>
        θ₁
      </Label>
      <Label x={HIT_X + ARC_GAP} y={BOUNDARY_Y + ARC_GAP + 16}>
        θ₂
      </Label>
      <Label x={HIT_X + 8} y={22} anchor="start">
        normal
      </Label>
      <Label x={610} y={BOUNDARY_Y - 12} anchor="end">
        {upperName}
      </Label>
      <Label x={610} y={BOUNDARY_Y + 24} anchor="end">
        {lowerName}
      </Label>
    </Diagram>
  );
};
