import type { ScopeGroup } from '../../components/content/ScopeChecklist';

/** Rating ids are '<group index>.<item index>', as saved by the old site. Never reorder. */
export const scopeGroups: readonly ScopeGroup[] = [
  {
    title: '01 · The photoelectric effect',
    color: '#78d9f7',
    items: [
      { ratingId: '0.0', text: 'Use $E = hf$ and $c = f\\lambda$ to find the energy of a photon, in joules and electronvolts', to: 'photo/intro' },
      { ratingId: '0.1', text: 'Describe the observations of the photoelectric effect and explain why the wave model cannot explain them', to: 'photo/classical' },
      { ratingId: '0.2', text: 'Use $E_{k} = hf - \\phi$ and find the threshold frequency and stopping voltage', to: 'photo/pe' },
      { ratingId: '0.3', text: 'Find Planck\'s constant and the work function from a graph of $E_{k}$ versus $f$', to: 'photo/pe' },
      { ratingId: '0.4', text: 'Explain why brighter light gives more current but not more energetic electrons', to: 'photo/pe' },
      { ratingId: '0.5', text: 'Explain how quantised energy, $E = nhf$, solved the ultraviolet catastrophe', to: 'photo/intro' },
    ],
  },
  {
    title: '02 · Models of the atom and spectra',
    color: '#c5a2ff',
    items: [
      { ratingId: '1.0', text: 'Describe emission and absorption line spectra and explain why they are discrete', to: 'atom/levels' },
      { ratingId: '1.1', text: 'Use $E_{n} = -hcR/n^{2}$ to find the energy levels of hydrogen and the ionisation energy', to: 'atom/levels' },
      { ratingId: '1.2', text: 'Use $1/\\lambda = R(1/S^{2} - 1/L^{2})$ to find the wavelength of a spectral line and name its series', to: 'atom/levels' },
      { ratingId: '1.3', text: 'Describe the Bohr model and its limitations', to: 'atom/intro' },
      { ratingId: '1.4', text: 'Explain why Rutherford\'s nuclear model cannot account for stable atoms or line spectra', to: 'atom/intro' },
    ],
  },
  {
    title: '03 · Nuclear reactions',
    color: '#ff8a7a',
    items: [
      { ratingId: '2.0', text: 'Write and balance nuclear equations, conserving nucleon number and charge', to: 'nuc/react' },
      { ratingId: '2.1', text: 'Explain mass defect and binding energy, and use $\\Delta E = \\Delta mc^{2}$', to: 'nuc/binding' },
      { ratingId: '2.2', text: 'Convert between atomic mass units, kilograms, joules and MeV', to: 'nuc/react' },
      { ratingId: '2.3', text: 'Use the binding energy per nucleon curve to explain why fission and fusion both release energy', to: 'nuc/binding' },
      { ratingId: '2.4', text: 'Calculate the energy released in fission, fusion and radioactive decay', to: 'nuc/react' },
      { ratingId: '2.5', text: 'Explain chain reactions and the conditions needed for fusion', to: 'nuc/intro' },
    ],
  },
];
