import type { TermGroup } from '../../components/content/KeyTerms';

export const KEY_TERM_GROUPS: readonly TermGroup[] = [
  {
    title: 'Atoms and nuclei',
    to: 'atom/isotopes',
    linkText: 'Open the isotope builder →',
    terms: [
      { name: 'Nucleus', meaning: 'The dense centre of an atom, made of protons and neutrons, holding nearly all of its mass.' },
      { name: 'Proton', meaning: 'A positively charged particle in the nucleus. The number of protons (Z) decides which element an atom is.' },
      { name: 'Neutron', meaning: 'A particle with no charge found in the nucleus. Neutrons add mass and help hold the nucleus together.' },
      { name: 'Electron', meaning: 'A negatively charged particle that moves around the nucleus.' },
      { name: 'Atomic number (Z)', meaning: 'The number of protons in a nucleus. It defines the element.' },
      {
        name: 'Mass number (A)',
        meaning:
          'The total number of protons and neutrons in a nucleus. It is always a whole number. (The relative atomic mass of an element is the weighted average over its isotopes.)',
      },
      { name: 'Nuclide', meaning: 'A specific nucleus, described by its Z and A (for example carbon-14).' },
      { name: 'Isotope', meaning: 'Atoms of the same element (same Z) with different numbers of neutrons, so different mass numbers.' },
      { name: 'Rest mass', meaning: 'The mass an object has when it is not moving. Rest masses are used in E = mc² calculations.' },
      {
        name: 'Mass defect (Δm)',
        meaning: 'The difference between the total mass of the separate nucleons and the mass of the nucleus they form, or the mass lost in a reaction.',
      },
      {
        name: 'Binding energy',
        meaning: 'The energy needed to split a nucleus into its separate nucleons. The mass defect is equivalent to this energy.',
      },
    ],
  },
  {
    title: 'Radioactivity',
    to: 'radio/graph',
    linkText: 'Open the half-life graph →',
    terms: [
      { name: 'Alpha particle', meaning: 'A helium-4 nucleus (2 protons and 2 neutrons) emitted from a heavy nucleus. Positively charged.' },
      { name: 'Beta particle', meaning: 'An electron emitted from a nucleus during beta decay. Negatively charged.' },
      { name: 'Gamma ray', meaning: 'High-energy electromagnetic radiation with no mass or charge, emitted from a nucleus.' },
      {
        name: 'Penetrating ability',
        meaning: 'How far a type of radiation can travel into or through a material. Alpha is least penetrating, beta is middle, gamma is most.',
      },
      { name: 'Ionisation', meaning: 'A process that removes electrons from atoms, leaving them positively charged ions.' },
      { name: 'Parent nuclide', meaning: 'The nucleus that undergoes a nuclear change, such as radioactive decay.' },
      { name: 'Daughter nuclide', meaning: 'The nucleus that is produced by the nuclear change.' },
      { name: 'Half-life (τ)', meaning: 'The time for half of the radioactive nuclei in a sample to decay. Each half-life, the count halves.' },
    ],
  },
  {
    title: 'Nuclear reactions and power',
    to: 'energy/bind',
    linkText: 'Open the binding energy lab →',
    terms: [
      { name: 'Fission', meaning: 'A reaction in which a large nucleus splits into smaller nuclei, releasing energy.' },
      { name: 'Fusion', meaning: 'A reaction in which small nuclei join to form a larger nucleus, releasing energy.' },
      { name: 'Chain reaction', meaning: 'A process where each nuclear reaction triggers further reactions, so the rate can grow quickly.' },
      { name: 'Nuclear reactor', meaning: 'The part of a nuclear power station that contains and controls the fission reactions.' },
      { name: 'Control rod', meaning: 'A rod that absorbs neutrons, moved in and out to control how many neutrons can cause fission.' },
      { name: 'Moderator', meaning: 'A material that slows the fast neutrons from fission so they can cause more fission.' },
    ],
  },
];
