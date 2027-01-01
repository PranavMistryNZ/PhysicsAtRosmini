import { Arrow, Diagram, Label, Measure } from '../../../components/content/worksheet/Diagram';
import { pick, type WorksheetTemplate } from '../../../components/content/worksheet/worksheet';
import { texNumber } from '../../../simulation/texNumber';
import { fringeSpacingMm, gratingAngle, gratingMaxOrder, gratingSpacing } from '../sims/gratingMaths';

const DEGREES_PER_RADIAN = 180 / Math.PI;
const METRES_PER_NM = 1e-9;
const LASER_WAVELENGTHS_NM = [405, 450, 532, 594, 633, 650] as const;
const SLIT_SPACINGS_MM = [0.2, 0.25, 0.3, 0.4, 0.5] as const;
const SCREEN_DISTANCES_M = [1.5, 1.8, 2.0, 2.5, 3.0] as const;
const LINES_PER_MM = [300, 400, 500, 600] as const;
const GRATING_WAVELENGTHS_NM = [450, 480, 520, 560, 600, 650] as const;

const SLIT_X = 150;
const SCREEN_X = 520;
const AXIS_Y = 110;
const FRINGE_GAP = 26;
const BRIGHT_FRINGES = [-3, -2, -1, 0, 1, 2, 3];

const DoubleSlitFigure = () => (
  <Diagram width={600} height={220} label="A laser shines on two narrow slits a distance d apart. A screen a distance L away shows evenly spaced bright fringes, with the spacing x between neighbouring bright fringes marked.">
    <rect x={20} y={AXIS_Y - 14} width={70} height={28} fill="none" stroke="currentColor" strokeWidth={1.6} />
    <Label x={55} y={AXIS_Y + 5}>
      laser
    </Label>
    <Arrow from={[90, AXIS_Y]} to={[SLIT_X - 4, AXIS_Y]} />
    <line x1={SLIT_X} y1={20} x2={SLIT_X} y2={AXIS_Y - 14} stroke="currentColor" strokeWidth={4} />
    <line x1={SLIT_X} y1={AXIS_Y - 6} x2={SLIT_X} y2={AXIS_Y + 6} stroke="currentColor" strokeWidth={4} />
    <line x1={SLIT_X} y1={AXIS_Y + 14} x2={SLIT_X} y2={200} stroke="currentColor" strokeWidth={4} />
    <Measure from={[SLIT_X + 14, AXIS_Y - 10]} to={[SLIT_X + 14, AXIS_Y + 10]} label="d" side="right" />
    <line x1={SCREEN_X} y1={20} x2={SCREEN_X} y2={200} stroke="currentColor" strokeWidth={2} />
    {BRIGHT_FRINGES.map((fringe) => (
      <rect key={fringe} x={SCREEN_X + 2} y={AXIS_Y + fringe * FRINGE_GAP - 5} width={14} height={10} fill="currentColor" />
    ))}
    <Label x={SCREEN_X + 22} y={24} anchor="start">
      screen
    </Label>
    <Measure from={[SCREEN_X + 36, AXIS_Y]} to={[SCREEN_X + 36, AXIS_Y + FRINGE_GAP]} label="x" side="right" />
    <line x1={SLIT_X + 40} y1={AXIS_Y} x2={SCREEN_X} y2={AXIS_Y} stroke="currentColor" strokeWidth={0.8} strokeDasharray="4 4" />
    <Measure from={[SLIT_X, 212]} to={[SCREEN_X, 212]} label="L" side="above" />
  </Diagram>
);

const doubleSlit: WorksheetTemplate = (random) => {
  const nm = pick(LASER_WAVELENGTHS_NM, random);
  const slitMm = pick(SLIT_SPACINGS_MM, random);
  const screenM = pick(SCREEN_DISTANCES_M, random);
  const spacingMm = fringeSpacingMm(nm, slitMm, screenM);
  const halvedSpacingMm = 2 * spacingMm;

  return {
    subject: 'Double-slit interference',
    context: `A student shines a laser of wavelength $${nm}\\,\\text{nm}$ at two narrow slits $d = ${slitMm}\\,\\text{mm}$ apart. A pattern of bright and dark fringes forms on a screen $L = ${screenM}\\,\\text{m}$ from the slits.`,
    figure: <DoubleSlitFigure />,
    parts: [
      {
        question: 'Calculate the distance $x$ between neighbouring bright fringes on the screen.',
        model: `$x = \\dfrac{\\lambda L}{d} = \\dfrac{${nm} \\times 10^{-9} \\times ${screenM}}{${slitMm} \\times 10^{-3}} = ${texNumber(spacingMm / 1000, 3)}\\,\\text{m}$, which is $${texNumber(spacingMm, 3)}\\,\\text{mm}$.`,
        lines: 4,
      },
      {
        question: 'Explain why a dark fringe forms at a point on the screen where the path difference from the two slits is half a wavelength.',
        model: 'A path difference of half a wavelength means the waves from the two slits arrive **in antiphase**: a crest from one slit meets a trough from the other. They interfere **destructively** and cancel, so no light reaches that point.',
        lines: 5,
      },
      {
        question: 'The student replaces the slits with a pair that are half as far apart, and keeps everything else the same. Explain fully what happens to the fringe pattern. Calculate the new fringe spacing.',
        model: `$x \\propto \\dfrac{1}{d}$, so halving $d$ doubles the spacing to $${texNumber(halvedSpacingMm, 3)}\\,\\text{mm}$. With the slits closer together, the path difference $d\\sin\\theta$ grows more slowly as you move along the screen, so the path difference reaches one whole wavelength further from the centre. The fringes spread out and fewer fit on the screen.`,
        lines: 6,
      },
    ],
    points: [
      { level: 'A', text: `Fringe spacing $x = ${texNumber(spacingMm, 3)}\\,\\text{mm}$, with units.` },
      { level: 'A', text: 'Half a wavelength path difference: waves arrive in antiphase (crest meets trough).' },
      { level: 'M', text: 'Antiphase waves interfere destructively and cancel, so the point is dark.' },
      { level: 'M', text: `New spacing $${texNumber(halvedSpacingMm, 3)}\\,\\text{mm}$: $x$ doubles because $x \\propto 1/d$.` },
      { level: 'E', text: 'Links the change to path difference: smaller $d$ means a larger angle is needed for a path difference of one wavelength, so the fringes spread out.' },
    ],
  };
};

const GRATING_X = 170;
const FAN_LENGTH = 200;
const FIGURE_ANGLE = 0.42;

const GratingFigure = () => {
  const [tipX, tipDy] = [GRATING_X + FAN_LENGTH * Math.cos(FIGURE_ANGLE), FAN_LENGTH * Math.sin(FIGURE_ANGLE)];
  const arc = `M${GRATING_X + 70} ${AXIS_Y} A70 70 0 0 0 ${GRATING_X + 70 * Math.cos(FIGURE_ANGLE)} ${AXIS_Y - 70 * Math.sin(FIGURE_ANGLE)}`;

  return (
    <Diagram width={600} height={220} label="Light passes through a diffraction grating. The straight-through beam makes the central maximum; two first-order beams leave at angle theta either side of it.">
      <Arrow from={[30, AXIS_Y]} to={[GRATING_X - 4, AXIS_Y]} />
      <Label x={80} y={AXIS_Y - 10}>
        light
      </Label>
      <line x1={GRATING_X} y1={30} x2={GRATING_X} y2={190} stroke="currentColor" strokeWidth={2} strokeDasharray="2 3" />
      <Label x={GRATING_X} y={206}>
        grating
      </Label>
      <Arrow from={[GRATING_X, AXIS_Y]} to={[GRATING_X + FAN_LENGTH + 60, AXIS_Y]} />
      <Arrow from={[GRATING_X, AXIS_Y]} to={[tipX, AXIS_Y - tipDy]} />
      <Arrow from={[GRATING_X, AXIS_Y]} to={[tipX, AXIS_Y + tipDy]} />
      <path d={arc} fill="none" stroke="currentColor" strokeWidth={1} />
      <Label x={GRATING_X + 84} y={AXIS_Y - 10} anchor="start">
        θ
      </Label>
      <Label x={GRATING_X + FAN_LENGTH + 66} y={AXIS_Y + 4} anchor="start">
        central maximum
      </Label>
      <Label x={tipX + 6} y={AXIS_Y - tipDy + 4} anchor="start">
        first order
      </Label>
      <Label x={tipX + 6} y={AXIS_Y + tipDy + 4} anchor="start">
        first order
      </Label>
    </Diagram>
  );
};

const grating: WorksheetTemplate = (random) => {
  const linesPerMm = pick(LINES_PER_MM, random);
  const nm = pick(GRATING_WAVELENGTHS_NM, random);
  const spacing = gratingSpacing(linesPerMm);
  const degrees = (gratingAngle(spacing, nm, 1) ?? 0) * DEGREES_PER_RADIAN;
  const orderRatio = spacing / (nm * METRES_PER_NM);
  const maxOrder = gratingMaxOrder(spacing, nm);

  return {
    subject: 'Diffraction grating',
    context: `Light of wavelength $${nm}\\,\\text{nm}$ shines straight at a diffraction grating with $${linesPerMm}$ lines per millimetre.`,
    figure: <GratingFigure />,
    parts: [
      {
        question: 'Calculate the angle $\\theta$ between the central maximum and a first-order maximum.',
        model: `$d = \\dfrac{1 \\times 10^{-3}}{${linesPerMm}} = ${texNumber(spacing, 3)}\\,\\text{m}$. $\\sin\\theta = \\dfrac{\\lambda}{d} = \\dfrac{${nm} \\times 10^{-9}}{${texNumber(spacing, 3)}}$, so $\\theta = ${texNumber(degrees, 3)}^{\\circ}$.`,
        lines: 4,
      },
      {
        question: 'Calculate the highest order of maximum that can be seen.',
        model: `$\\sin\\theta$ cannot be more than 1, so $n \\le \\dfrac{d}{\\lambda} = ${texNumber(orderRatio, 3)}$. The highest order is $n = ${maxOrder}$.`,
        lines: 4,
      },
      {
        question: 'The grating is replaced by a double slit with the same slit spacing. Explain why the maxima from the grating are brighter and much sharper than those from the double slit.',
        model: 'The grating has many more slits, so much more light gets through and adds at each maximum: the maxima are brighter. At the exact angle of a maximum the waves from every slit arrive in phase. Move a little off that angle and the waves from the many slits have a spread of phases that cancel each other out, so the brightness drops to zero very close to the maximum: the maxima are narrow and sharp.',
        lines: 6,
      },
    ],
    points: [
      { level: 'A', text: `Slit spacing $d = ${texNumber(spacing, 3)}\\,\\text{m}$.` },
      { level: 'A', text: `First-order angle $\\theta = ${texNumber(degrees, 3)}^{\\circ}$.` },
      { level: 'M', text: `Highest order $n = ${maxOrder}$, because $\\sin\\theta \\le 1$ (rounds down, not up).` },
      { level: 'M', text: 'More slits let more light through, so the maxima are brighter.' },
      { level: 'E', text: 'Off the exact angle, waves from many slits have a spread of phases and cancel, so each maximum is narrow and sharp.' },
    ],
  };
};

export const interferenceTemplates = [doubleSlit, grating] as const;
