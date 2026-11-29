export type KeyTerm = { readonly term: string; readonly definition: string };

export type KeyTermGroup = {
  readonly title: string;
  readonly terms: readonly KeyTerm[];
  /** The lab view that practises this group. */
  readonly link: { readonly to: string; readonly label: string };
};

export const KEY_TERM_GROUPS: readonly KeyTermGroup[] = [
  {
    title: 'Atoms and nuclei',
    link: { to: 'atom/isotopes', label: 'Open the isotope builder →' },
    terms: [
      { term: 'Nucleus', definition: 'The dense centre of an atom, made of protons and neutrons, holding nearly all of its mass.' },
      { term: 'Proton', definition: 'A positively charged particle in the nucleus. The number of protons (Z) decides which element an atom is.' },
      { term: 'Neutron', definition: 'A particle with no charge found in the nucleus. Neutrons add mass and help hold the nucleus together.' },
      { term: 'Electron', definition: 'A negatively charged particle that moves around the nucleus.' },
      { term: 'Atomic number (Z)', definition: 'The number of protons in a nucleus. It defines the element.' },
      {
        term: 'Mass number (A)',
        definition:
          'The total number of protons and neutrons in a nucleus. It is always a whole number. (The relative atomic mass of an element is the weighted average over its isotopes.)',
      },
      { term: 'Nuclide', definition: 'A specific nucleus, described by its Z and A (for example carbon-14).' },
      { term: 'Isotope', definition: 'Atoms of the same element (same Z) with different numbers of neutrons, so different mass numbers.' },
      { term: 'Rest mass', definition: 'The mass an object has when it is not moving. Rest masses are used in E = mc² calculations.' },
      {
        term: 'Mass defect (Δm)',
        definition: 'The difference between the total mass of the separate nucleons and the mass of the nucleus they form, or the mass lost in a reaction.',
      },
      {
        term: 'Binding energy',
        definition: 'The energy needed to split a nucleus into its separate nucleons. The mass defect is equivalent to this energy.',
      },
    ],
  },
  {
    title: 'Radioactivity',
    link: { to: 'radio/graph', label: 'Open the half-life graph →' },
    terms: [
      { term: 'Alpha particle', definition: 'A helium-4 nucleus (2 protons and 2 neutrons) emitted from a heavy nucleus. Positively charged.' },
      { term: 'Beta particle', definition: 'An electron emitted from a nucleus during beta decay. Negatively charged.' },
      { term: 'Gamma ray', definition: 'High-energy electromagnetic radiation with no mass or charge, emitted from a nucleus.' },
      {
        term: 'Penetrating ability',
        definition: 'How far a type of radiation can travel into or through a material. Alpha is least penetrating, beta is middle, gamma is most.',
      },
      { term: 'Ionisation', definition: 'A process that removes electrons from atoms, leaving them positively charged ions.' },
      { term: 'Parent nuclide', definition: 'The nucleus that undergoes a nuclear change, such as radioactive decay.' },
      { term: 'Daughter nuclide', definition: 'The nucleus that is produced by the nuclear change.' },
      { term: 'Half-life (τ)', definition: 'The average time for half the nuclei in a sample to decay. Each half-life, the count halves.' },
    ],
  },
  {
    title: 'Nuclear reactions and power',
    link: { to: 'energy/bind', label: 'Open the binding energy lab →' },
    terms: [
      { term: 'Fission', definition: 'A reaction in which a large nucleus splits into smaller nuclei, releasing energy.' },
      { term: 'Fusion', definition: 'A reaction in which small nuclei join to form a larger nucleus, releasing energy.' },
      { term: 'Chain reaction', definition: 'A process where each nuclear reaction triggers further reactions, so the rate can grow quickly.' },
      { term: 'Nuclear reactor', definition: 'The part of a nuclear power station that contains and controls the fission reactions.' },
      { term: 'Control rod', definition: 'A rod that absorbs neutrons, moved in and out to control how many neutrons can cause fission.' },
      { term: 'Moderator', definition: 'A material that slows the fast neutrons from fission so they can cause more fission.' },
    ],
  },
];

/** Groups with only the terms whose name or definition holds the filter text. Empty groups are dropped. */
export const filterKeyTerms = (filter: string): readonly KeyTermGroup[] => {
  const needle = filter.trim().toLowerCase();
  if (!needle) return KEY_TERM_GROUPS;

  return KEY_TERM_GROUPS.map((group) => ({
    ...group,
    terms: group.terms.filter(({ term, definition }) => `${term} ${definition}`.toLowerCase().includes(needle)),
  })).filter((group) => group.terms.length > 0);
};

export const KEY_TERM_COUNT = KEY_TERM_GROUPS.reduce((count, group) => count + group.terms.length, 0);
