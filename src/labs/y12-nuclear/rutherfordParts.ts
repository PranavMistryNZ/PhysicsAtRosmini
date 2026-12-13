export type PartId = 'source' | 'shield' | 'collimator' | 'foil' | 'screen' | 'chamber' | 'mount';

/** The ways the apparatus can be spoiled, each tied to the part it breaks. */
export type Fault = 'none' | 'air' | 'no-shield' | 'no-collimator' | 'thick-foil';

export type ApparatusPart = {
  readonly id: PartId;
  readonly name: string;
  /** What the part is and what it does, in exam wording. */
  readonly purpose: string;
  /** What goes wrong without it. */
  readonly without: string;
  readonly fault?: Exclude<Fault, 'none'>;
};

export const PARTS: readonly [ApparatusPart, ...ApparatusPart[]] = [
  {
    id: 'source',
    name: 'Alpha source',
    purpose:
      'A radioactive material such as radium or polonium that gives out alpha particles. Alpha particles are positively charged and fast, so they are a small, charged probe that can be fired at the atoms of the foil.',
    without: 'There is no beam of positively charged particles, so there is nothing to be scattered by the atoms.',
  },
  {
    id: 'shield',
    name: 'Lead block around the source',
    purpose: 'Lead absorbs the alpha particles (and most gamma rays) that are given out in other directions. It keeps people safe and stops stray particles from reaching the screen.',
    without: 'Radiation is given out in all directions. It is unsafe, and stray alpha particles reach the screen directly, so the flashes of real scattering are lost among them.',
    fault: 'no-shield',
  },
  {
    id: 'collimator',
    name: 'Collimator (lead slits)',
    purpose: 'Two lead plates with a narrow gap that let only a thin, parallel beam through. The alpha particles all arrive at the foil along the same line, so the angle of each deflection is known.',
    without: 'The beam spreads out and hits the foil from many directions, so the angle through which a particle was deflected can no longer be worked out.',
    fault: 'no-collimator',
  },
  {
    id: 'foil',
    name: 'Thin gold foil',
    purpose:
      'Gold can be beaten into a layer only a few atoms thick, so an alpha particle is deflected by at most one nucleus on its way through. Gold nuclei are heavy and carry a large positive charge, so they deflect the alpha particles strongly.',
    without:
      'A thick foil makes each alpha particle pass many nuclei and be deflected many times (multiple scattering). The small deflections add up and blur the result, so one large deflection can no longer be tied to a single nucleus.',
    fault: 'thick-foil',
  },
  {
    id: 'screen',
    name: 'Zinc sulfide screen and microscope',
    purpose:
      'Zinc sulfide gives a tiny flash of light (a scintillation) where an alpha particle hits it. The microscope lets the observer see and count each flash, so the number of alpha particles arriving at that angle is found.',
    without: 'Alpha particles cannot be seen, so there is no way to detect them or to count how many arrive at each angle.',
  },
  {
    id: 'chamber',
    name: 'Evacuated chamber',
    purpose:
      'The air is pumped out of the sealed chamber. Alpha particles travel only a few centimetres in air before they are stopped, because they collide with air molecules and are scattered by them. In a vacuum they reach the foil and the screen.',
    without: 'The alpha particles are stopped by the air within a few centimetres, so none reach the foil or the screen, and air molecules scatter them in all directions.',
    fault: 'air',
  },
  {
    id: 'mount',
    name: 'Rotating mount',
    purpose: 'The screen and microscope turn about the foil to any angle, including back towards the source. The count at each angle shows how the scattering depends on the angle, including very large deflections.',
    without: 'Only one angle could be checked, so the experiment could not show that most go straight through and that a very few are deflected through large angles or back.',
  },
];

const CORRECT_SETUP_TEXT =
  'Correct set-up: a vacuum, a lead-shielded source, a narrow beam and a foil only a few atoms thick. The count is highest straight through, falls as the angle grows, and is very small for back-scattering.';

/** The explanation for the chosen set-up: the part's consequence, or the success text. */
export const setupText = (fault: Fault) => (fault === 'none' ? CORRECT_SETUP_TEXT : (PARTS.find((part) => part.fault === fault)?.without ?? CORRECT_SETUP_TEXT));

export const FAULT_OPTIONS = [
  ['none', 'Correct set-up'],
  ['air', 'Let air in'],
  ['no-collimator', 'Remove collimator'],
  ['thick-foil', 'Thick foil'],
  ['no-shield', 'Remove lead shield'],
] as const satisfies readonly (readonly [Fault, string])[];
