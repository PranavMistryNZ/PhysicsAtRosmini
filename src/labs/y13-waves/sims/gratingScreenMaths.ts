import { texNumber } from '../../../simulation/texNumber';
import type { WorkingStep } from '../../../simulation/WorkingSteps';
import { gratingAngle, gratingMaxOrder, gratingSpacing } from './gratingMaths';

const METRES_PER_NM = 1e-9;
const ORDER_TOLERANCE = 1e-10;
const SHORTEST_NM = 400;
const LONGEST_NM = 700;
const FIRST_OVERLAPPING_ORDER = 2;

export type ScreenCount = {
  /** floor(d / lambda): the order the equation allows, even when it sits exactly on 90 degrees. */
  readonly maxOrder: number;
  readonly isMaxOrderAtNinety: boolean;
  /** Highest order that lands on a screen, so it is below 90 degrees. */
  readonly lastOrderOnScreen: number;
  readonly spots: number;
};

export const screenCount = (spacing: number, nm: number): ScreenCount => {
  const maxOrder = gratingMaxOrder(spacing, nm);
  const isMaxOrderAtNinety = maxOrder > 0 && Math.abs(spacing / (nm * METRES_PER_NM) - maxOrder) < ORDER_TOLERANCE;
  const lastOrderOnScreen = isMaxOrderAtNinety ? maxOrder - 1 : maxOrder;

  return { maxOrder, isMaxOrderAtNinety, lastOrderOnScreen, spots: 2 * lastOrderOnScreen + 1 };
};

/** Spot position along a flat screen: x = L tan(theta). Same units as the distance. */
export const flatScreenPosition = (distance: number, theta: number) => distance * Math.tan(theta);

/** Spots a flat screen of the given half-width catches: the orders on a screen whose x = L tan(theta) is within the edge, on both sides, plus the centre. */
export const flatScreenSpots = (spacing: number, nm: number, distance: number, halfWidth: number) => {
  const orders = Array.from({ length: screenCount(spacing, nm).lastOrderOnScreen }, (_, i) => i + 1);
  const caughtOrders = orders.filter((order) => {
    const theta = gratingAngle(spacing, nm, order);

    return theta !== null && Math.abs(flatScreenPosition(distance, theta)) <= halfWidth;
  });

  return 2 * caughtOrders.length + 1;
};

/** Small-angle estimate x = n lambda L / d. */
export const smallAnglePosition = (distance: number, spacing: number, nm: number, order: number) => (order * nm * METRES_PER_NM * distance) / spacing;

/** How far the small-angle estimate is from the exact position, as a percentage of the exact one. Null when the order has no angle. */
export const smallAngleErrorPercent = (distance: number, spacing: number, nm: number, order: number) => {
  const theta = gratingAngle(spacing, nm, order);
  if (theta === null) return null;

  const exact = flatScreenPosition(distance, theta);

  return (Math.abs(smallAnglePosition(distance, spacing, nm, order) - exact) / Math.abs(exact)) * 100;
};

/** Orders whose whole spectrum (violet to red) lands on a screen, on each side. */
export const completeSpectra = (spacing: number) => screenCount(spacing, LONGEST_NM).lastOrderOnScreen;

/** Red of order 2 passes violet of order 3 once that violet order exists. */
export const spectraOverlap = (spacing: number) => spacing / (SHORTEST_NM * METRES_PER_NM) > FIRST_OVERLAPPING_ORDER + 1;

export type ScreenWorkingSetting = {
  readonly linesPerMm: number;
  readonly nm: number;
  readonly distance: number;
  readonly isFlat: boolean;
  readonly isWhite: boolean;
  readonly halfWidth: number;
};

const FIGURES = 3;
const MM_PER_M = 1000;
const RADIANS_TO_DEGREES = 180 / Math.PI;

const spacingStep = (linesPerMm: number, spacing: number): WorkingStep => ({
  title: 'Slit spacing',
  text: `$d = \\dfrac{1}{\\text{lines per metre}} = \\dfrac{1}{${texNumber(linesPerMm * MM_PER_M)}\\ \\text{m}^{-1}} = ${texNumber(spacing, FIGURES)}\\ \\text{m}$. Convert lines per mm to lines per metre first.`,
});

const whiteLightWorking = (linesPerMm: number, spacing: number): WorkingStep[] => {
  const spectra = completeSpectra(spacing);
  const redTex = texNumber(LONGEST_NM * METRES_PER_NM, FIGURES);
  const overlapReason = spectraOverlap(spacing)
    ? `Here $d / ${SHORTEST_NM}\\ \\text{nm}$ is above 3, so violet of order 3 exists and sits at a smaller angle than red of order 2: the spectra overlap.`
    : `Here $d / ${SHORTEST_NM}\\ \\text{nm}$ is not above 3, so violet of order 3 does not exist and red of order 2 has nothing to overlap yet.`;

  return [
    spacingStep(linesPerMm, spacing),
    {
      title: 'Complete spectra',
      text: `Red is the longest visible wavelength (${LONGEST_NM} nm), so it is the last colour of an order to appear. $n = \\left\\lfloor \\dfrac{d}{\\lambda_{red}} \\right\\rfloor = \\left\\lfloor \\dfrac{${texNumber(spacing, FIGURES)}}{${redTex}} \\right\\rfloor = ${spectra}$. So **${spectra}** complete spectra fit on each side.`,
    },
    {
      title: 'Why orders overlap',
      text: `Order $n$ spreads from $\\sin\\theta = n\\lambda_{violet}/d$ to $n\\lambda_{red}/d$, and the spread grows with $n$. ${overlapReason}`,
    },
    { title: 'Sense check', text: 'Overlap starts between orders 2 and 3, because $2 \\times 700 > 3 \\times 400$. Order 1 is always a clean spectrum.' },
  ];
};

/** Exam working for the grating-on-a-screen sim, built from the same maths as the picture and the readout. */
export const gratingScreenWorking = ({ linesPerMm, nm, distance, isFlat, isWhite, halfWidth }: ScreenWorkingSetting): WorkingStep[] => {
  const spacing = gratingSpacing(linesPerMm);
  if (isWhite) return whiteLightWorking(linesPerMm, spacing);

  const { maxOrder, isMaxOrderAtNinety, lastOrderOnScreen, spots } = screenCount(spacing, nm);
  const wavelength = nm * METRES_PER_NM;
  const spacingTex = texNumber(spacing, FIGURES);
  const wavelengthTex = texNumber(wavelength, FIGURES);
  const ninety = isMaxOrderAtNinety ? ` Here $d/\\lambda$ is exactly ${maxOrder}, so order ${maxOrder} is at exactly $90^\\circ$ and runs along the grating. It never reaches a screen.` : '';
  const steps: WorkingStep[] = [
    spacingStep(linesPerMm, spacing),
    {
      title: 'Highest order',
      text: `$n_{max} = \\left\\lfloor \\dfrac{d}{\\lambda} \\right\\rfloor = \\left\\lfloor \\dfrac{${spacingTex}}{${wavelengthTex}} \\right\\rfloor = \\lfloor ${texNumber(spacing / wavelength, FIGURES)} \\rfloor = ${maxOrder}$. Round **down**, because $\\sin\\theta$ cannot pass 1.${ninety}`,
    },
    { title: 'Spots that exist', text: `Orders $-${lastOrderOnScreen}$ to $+${lastOrderOnScreen}$ plus the centre: $2n + 1 = 2 \\times ${lastOrderOnScreen} + 1 = ${spots}$ spots.` },
  ];

  const theta = gratingAngle(spacing, nm, 1);
  if (theta === null) return [...steps, { title: 'First order', text: 'There is no first order, because $\\lambda > d$ and $\\sin\\theta$ would be above 1. Only the central spot appears.' }];

  const degrees = theta * RADIANS_TO_DEGREES;
  steps.push({ title: 'First-order angle', text: `$\\sin\\theta = \\dfrac{\\lambda}{d} = \\dfrac{${wavelengthTex}}{${spacingTex}} = ${texNumber(Math.sin(theta), FIGURES)}$, so $\\theta = ${texNumber(degrees, FIGURES)}^\\circ$.` });

  if (!isFlat) {
    return [
      ...steps,
      {
        title: 'Position on a curved screen',
        text: `The screen is a circle of radius $L$ centred on the grating, so the spot is an arc $L\\theta = ${texNumber(distance, FIGURES)} \\times ${texNumber(theta, FIGURES)} = ${texNumber(distance * theta, FIGURES)}\\ \\text{m}$ from the centre ($\\theta$ in radians). It catches all **${spots}** spots.`,
      },
      { title: 'Sense check', text: 'The angle never depends on the screen. Only a flat screen needs $\\tan\\theta$, and the small-angle estimate $n\\lambda L/d$ fails at large angles.' },
    ];
  }

  const exact = flatScreenPosition(distance, theta);
  const estimate = smallAnglePosition(distance, spacing, nm, 1);
  const errorPercent = smallAngleErrorPercent(distance, spacing, nm, 1) ?? 0;

  return [
    ...steps,
    {
      title: 'Position on a flat screen',
      text: `$x = L\\tan\\theta = ${texNumber(distance, FIGURES)} \\times \\tan ${texNumber(degrees, FIGURES)}^\\circ = ${texNumber(exact, FIGURES)}\\ \\text{m}$ (${texNumber(exact * MM_PER_M, FIGURES)} mm) from the centre.`,
    },
    {
      title: 'Spots on this screen',
      text: `A flat screen only reaches $x = \\pm ${texNumber(halfWidth, FIGURES)}\\ \\text{m}$. Orders further out fall off the edge, so it catches **${flatScreenSpots(spacing, nm, distance, halfWidth)}** of the ${spots} spots.`,
    },
    {
      title: 'Small-angle estimate',
      text: `$x \\approx \\dfrac{n\\lambda L}{d} = ${texNumber(estimate, FIGURES)}\\ \\text{m}$, which is $${texNumber(errorPercent, 2)}\\%$ away from the exact value.`,
    },
    { title: 'Sense check', text: 'The estimate swaps $\\tan\\theta$ for $\\sin\\theta$, so it only works for small angles. At large angles it fails badly: use $L\\tan\\theta$.' },
  ];
};
