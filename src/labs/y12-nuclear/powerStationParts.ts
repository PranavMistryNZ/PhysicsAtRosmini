export type PartId = 'reactor' | 'rods' | 'mod' | 'steam' | 'turbine' | 'gen' | 'cond' | 'tower';

export const PARTS: readonly { readonly id: PartId; readonly name: string; readonly job: string }[] = [
  { id: 'reactor', name: 'Nuclear reactor', job: 'Where the fission chain reactions happen and release heat. The fuel is usually uranium-235, and the reactor vessel holds the fuel, coolant and moderator.' },
  { id: 'rods', name: 'Control rods', job: 'Rods that absorb neutrons without undergoing fission. Moving them in or out controls how many neutrons are available to cause further fission.' },
  { id: 'mod', name: 'Moderator', job: 'A substance such as graphite or water that slows the fast neutrons from fission so that they can cause more fission reactions.' },
  { id: 'steam', name: 'Steam generator', job: 'Uses the heat from the reactor to turn water into high-pressure steam. The steam expands in volume and drives the turbine.' },
  { id: 'turbine', name: 'Turbine', job: 'Captures some of the kinetic energy of the expanding steam, so the blades spin.' },
  { id: 'gen', name: 'Electrical generator', job: 'Converts the kinetic energy of the spinning turbine into electrical energy.' },
  { id: 'cond', name: 'Condenser', job: 'Lets heat escape from the steam so it condenses back into liquid water, which is pumped back to the steam generator.' },
  { id: 'tower', name: 'Cooling tower', job: 'Lets the waste heat in the cooling water escape before the water is discharged into the environment.' },
];

/** Each part as x, y, width, height, as fractions of the canvas. The drawing fits each part inside its own box. */
export const PART_RECTS: Readonly<Record<PartId, readonly [number, number, number, number]>> = {
  reactor: [0.03, 0.2, 0.15, 0.62],
  rods: [0.06, 0.1, 0.09, 0.3],
  mod: [0.045, 0.5, 0.12, 0.26],
  steam: [0.25, 0.18, 0.1, 0.62],
  turbine: [0.42, 0.2, 0.18, 0.24],
  gen: [0.65, 0.2, 0.1, 0.24],
  cond: [0.42, 0.58, 0.18, 0.22],
  tower: [0.8, 0.16, 0.17, 0.66],
};

/** Small parts sit on top of the reactor, so they are tested first. */
const HIT_ORDER: readonly PartId[] = ['rods', 'mod', 'reactor', 'steam', 'turbine', 'gen', 'cond', 'tower'];

export const partAt = (fractionX: number, fractionY: number): PartId | null =>
  HIT_ORDER.find((id) => {
    const [x, y, width, height] = PART_RECTS[id];

    return fractionX >= x && fractionX <= x + width && fractionY >= y && fractionY <= y + height;
  }) ?? null;
