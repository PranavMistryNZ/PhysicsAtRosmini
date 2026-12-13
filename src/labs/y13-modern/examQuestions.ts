import type { ExamSetQuestion } from '../../components/content/examPractice';

export type ExamTopic = 'photo' | 'atom' | 'nuc';

export const examQuestions: readonly ExamSetQuestion<ExamTopic>[] = [
  {
    topic: 'photo',
    name: 'Violet light on a metal plate',
    context: 'A metal plate has a work function of 3.00 × 10⁻¹⁹ J. Light of wavelength 400 nm shines on it.',
    parts: [
      {
        question: 'Calculate the energy of one photon of this light, and the maximum kinetic energy of the electrons emitted.',
        model: '$E = hc/\\lambda$ = (6.63 × 10⁻³⁴ × 3.00 × 10⁸) / (4.00 × 10⁻⁷) = **4.97 × 10⁻¹⁹ J**. $E_k = hf - \\phi$ = 4.97 × 10⁻¹⁹ − 3.00 × 10⁻¹⁹ = **1.97 × 10⁻¹⁹ J**.',
      },
      {
        question: 'Calculate the stopping voltage for this light.',
        model: 'The work done by the stopping voltage equals the maximum kinetic energy: $eV_s = E_k$. $V_s$ = 1.97 × 10⁻¹⁹ / 1.60 × 10⁻¹⁹ = **1.23 V**.',
      },
      {
        question: 'The violet light is replaced by very intense red light of wavelength 700 nm. Explain, with a calculation, whether electrons are emitted.',
        model: 'A 700 nm photon has energy hc/λ = 2.84 × 10⁻¹⁹ J, which is less than the work function of 3.00 × 10⁻¹⁹ J. An electron absorbs the energy of one photon only, all in one go, so no single photon can free an electron. Making the light more intense only delivers more photons each second, and every one of them is still too weak. Electrons cannot add up the energy of several photons, so **no electrons are emitted**, however intense the light is.',
      },
    ],
    points: [
      { level: 'A', text: '(a) Photon energy 4.97 × 10⁻¹⁹ J' },
      { level: 'A', text: '(b) Uses $eV_s = E_k$' },
      { level: 'A', text: '(c) Finds the 700 nm photon energy (2.84 × 10⁻¹⁹ J) or states it is less than the work function' },
      { level: 'M', text: '(a) Maximum kinetic energy 1.97 × 10⁻¹⁹ J' },
      { level: 'M', text: '(b) Stopping voltage 1.23 V' },
      { level: 'M', text: '(c) One photon gives its energy to one electron, and a photon with less than the work function cannot free it' },
      { level: 'E', text: '(c) Complete answer: more intensity means more photons, not more energy per photon, and electrons cannot combine photons, so none are emitted' },
    ],
  },
  {
    topic: 'photo',
    name: 'Stopping voltage against frequency',
    context: 'A metal has a threshold frequency of 5.20 × 10¹⁴ Hz. Light of frequency 7.50 × 10¹⁴ Hz shines on it. A student plots the stopping voltage against the frequency of the light for several frequencies.',
    parts: [
      {
        question: 'Calculate the work function of the metal.',
        model: 'At the threshold frequency the photon energy only just equals the work function: $\\phi = hf_0$ = 6.63 × 10⁻³⁴ × 5.20 × 10¹⁴ = **3.45 × 10⁻¹⁹ J**.',
      },
      {
        question: 'Calculate the stopping voltage for the 7.50 × 10¹⁴ Hz light.',
        model: '$E_k = hf - \\phi$ = 6.63 × 10⁻³⁴ × (7.50 × 10¹⁴ − 5.20 × 10¹⁴) = 1.52 × 10⁻¹⁹ J. $V_s = E_k/e$ = 1.52 × 10⁻¹⁹ / 1.60 × 10⁻¹⁹ = **0.953 V**.',
      },
      {
        question: 'Explain why the graph is a straight line, and what its gradient is. A second metal has a larger work function. Explain how the line for that metal differs.',
        model: 'Since $eV_s = hf - \\phi$, then $V_s = (h/e)f - \\phi/e$. This is a straight line with gradient h/e = 6.63 × 10⁻³⁴ / 1.60 × 10⁻¹⁹ = **4.14 × 10⁻¹⁵ V s**. The gradient depends only on constants, so the line for the second metal has the **same gradient** and is parallel. It crosses the frequency axis at $f_0 = \\phi/h$, which is larger when φ is larger, so the line is shifted to the right.',
      },
    ],
    points: [
      { level: 'A', text: '(a) Work function 3.45 × 10⁻¹⁹ J' },
      { level: 'A', text: '(b) Uses $E_k = hf - \\phi$' },
      { level: 'A', text: '(c) States the graph is a straight line with gradient h/e' },
      { level: 'M', text: '(b) Maximum kinetic energy 1.52 × 10⁻¹⁹ J and stopping voltage 0.953 V' },
      { level: 'M', text: '(c) Derives $V_s = (h/e)f - \\phi/e$ from $eV_s = hf - \\phi$ and evaluates the gradient (4.14 × 10⁻¹⁵ V s)' },
      { level: 'M', text: '(c) The line for the second metal is parallel but shifted right' },
      { level: 'E', text: '(c) Links both ideas: the gradient is constant because it depends only on h and e, and the intercept moves because $f_0 = \\phi/h$ is larger' },
    ],
  },
  {
    topic: 'atom',
    name: 'Hydrogen spectrum lines',
    context: 'Hydrogen atoms can emit light when an electron falls from a higher energy level to a lower one. Use R = 1.097 × 10⁷ m⁻¹.',
    parts: [
      {
        question: 'Calculate the wavelength of the light emitted when an electron falls from n = 3 to n = 2.',
        model: '$1/\\lambda = R(1/S^2 - 1/L^2)$ = 1.097 × 10⁷ × (1/4 − 1/9) = 1.52 × 10⁶ m⁻¹, so λ = **6.56 × 10⁻⁷ m** (656 nm).',
      },
      {
        question: 'Calculate the energy of one of these photons, and explain why hydrogen gives a line spectrum rather than a continuous spectrum.',
        model: '$E = hc/\\lambda$ = (6.63 × 10⁻³⁴ × 3.00 × 10⁸) / 6.56 × 10⁻⁷ = **3.03 × 10⁻¹⁹ J**. An electron in an atom can only have certain energies. The photon energy equals the difference between two of those energies, so only certain photon energies, and so only certain wavelengths, can be emitted. Each allowed difference appears as one line.',
      },
      {
        question: 'A sample is excited so that electrons are in the n = 4 level. State how many different wavelengths could be emitted, and calculate the longest of them.',
        model: 'Electrons can fall 4→3, 4→2, 4→1, 3→2, 3→1 and 2→1, so **six** different wavelengths. The longest wavelength has the smallest energy, which is the 4→3 transition: 1/λ = 1.097 × 10⁷ × (1/9 − 1/16) = 5.33 × 10⁵ m⁻¹, so λ = **1.88 × 10⁻⁶ m**.',
      },
    ],
    points: [
      { level: 'A', text: '(a) Uses the Rydberg formula with S = 2 and L = 3' },
      { level: 'A', text: '(b) Photon energy 3.03 × 10⁻¹⁹ J' },
      { level: 'A', text: '(c) Six possible wavelengths' },
      { level: 'M', text: '(a) Wavelength 6.56 × 10⁻⁷ m' },
      { level: 'M', text: '(b) The photon energy equals the difference between two energy levels' },
      { level: 'M', text: '(c) The longest wavelength comes from the smallest energy gap, 4 to 3, and is 1.88 × 10⁻⁶ m' },
      { level: 'E', text: '(b) Complete explanation: energy levels are discrete, so only certain energy differences, frequencies and wavelengths are possible, which gives separate lines' },
    ],
  },
  {
    topic: 'atom',
    name: 'Absorbing and ionising photons',
    context: 'A hydrogen atom is in its ground state, n = 1. Its ionisation energy is 2.18 × 10⁻¹⁸ J, so $E_n = -2.18 \\times 10^{-18} / n^2$ J. Photons of energy 1.80 × 10⁻¹⁸ J and 2.50 × 10⁻¹⁸ J are directed at the atom.',
    parts: [
      {
        question: 'Calculate the energy a photon needs to raise the electron from n = 1 to n = 2, and the wavelength of that photon.',
        model: '$E_1 = -2.18 \\times 10^{-18}$ J and $E_2 = -2.18 \\times 10^{-18}/4$ = −5.45 × 10⁻¹⁹ J. $\\Delta E$ = −5.45 × 10⁻¹⁹ − (−2.18 × 10⁻¹⁸) = **1.64 × 10⁻¹⁸ J**. $\\lambda = hc/\\Delta E$ = (6.63 × 10⁻³⁴ × 3.00 × 10⁸) / 1.635 × 10⁻¹⁸ = **1.22 × 10⁻⁷ m**.',
      },
      {
        question: 'Explain why the 1.80 × 10⁻¹⁸ J photon cannot be absorbed by the atom, but the 2.50 × 10⁻¹⁸ J photon can.',
        model: 'An atom only absorbs a photon that raises the electron to an allowed level, so the photon energy must match a gap exactly. From n = 1 the gaps are 1.64 × 10⁻¹⁸ J (to n = 2) and 1.94 × 10⁻¹⁸ J (to n = 3). The 1.80 × 10⁻¹⁸ J photon matches neither, and it is too small to ionise the atom, so it passes by. The 2.50 × 10⁻¹⁸ J photon is larger than the ionisation energy, so it can free the electron. Once the electron is free it is not restricted to allowed energies, so any extra energy is simply carried away as its kinetic energy.',
      },
      {
        question: 'Calculate the kinetic energy of the electron released by the 2.50 × 10⁻¹⁸ J photon.',
        model: 'The electron is freed using the ionisation energy, so $E_k$ = 2.50 × 10⁻¹⁸ − 2.18 × 10⁻¹⁸ = **3.20 × 10⁻¹⁹ J** (2.0 eV).',
      },
    ],
    points: [
      { level: 'A', text: '(a) Energy of level 2, −5.45 × 10⁻¹⁹ J' },
      { level: 'A', text: '(b) States that the photon energy must match an energy gap, or exceed the ionisation energy' },
      { level: 'A', text: '(c) Subtracts the ionisation energy from the photon energy' },
      { level: 'M', text: '(a) Energy 1.64 × 10⁻¹⁸ J and wavelength 1.22 × 10⁻⁷ m' },
      { level: 'M', text: '(b) The 1.80 × 10⁻¹⁸ J photon matches no gap and is below the ionisation energy' },
      { level: 'M', text: '(c) Kinetic energy 3.20 × 10⁻¹⁹ J' },
      { level: 'E', text: '(b) Complete explanation including why a photon above the ionisation energy works: the freed electron is not limited to allowed energies, so the excess becomes kinetic energy' },
    ],
  },
  {
    topic: 'nuc',
    name: 'Binding energy of helium-4',
    context: 'Use $m_p$ = 1.00728 u, $m_n$ = 1.00867 u, the mass of a helium-4 nucleus = 4.00151 u, the mass of a deuterium nucleus = 2.01355 u, and 1 u ≡ 931.5 MeV.',
    parts: [
      {
        question: 'Calculate the mass defect and the binding energy of helium-4 in MeV, and the binding energy per nucleon.',
        model: '$\\Delta m = Zm_p + Nm_n - m_{nucleus}$ = 2 × 1.00728 + 2 × 1.00867 − 4.00151 = **0.03039 u**. Binding energy = 0.03039 × 931.5 = **28.3 MeV**. Per nucleon: 28.3 / 4 = **7.08 MeV**.',
      },
      {
        question: 'Explain why a helium-4 nucleus has less mass than the separate protons and neutrons.',
        model: 'Energy is released when the nucleons join, so the nucleus has less energy than the separated nucleons. Mass and energy are equivalent ($\\Delta E = \\Delta mc^2$), so the nucleus has less mass. The missing mass is the mass defect, and it is the same as the energy needed to pull the nucleus apart again.',
      },
      {
        question: 'Two deuterium nuclei fuse to make one helium-4 nucleus. Calculate the energy released, and use binding energy per nucleon to explain why energy is released.',
        model: 'Mass before = 2 × 2.01355 = 4.02710 u, mass after = 4.00151 u, so Δm = 0.02559 u and the energy released is 0.02559 × 931.5 = **23.8 MeV**. Deuterium has a binding energy of only 1.12 MeV per nucleon, while helium-4 has 7.08 MeV per nucleon. The product is more tightly bound, so its total binding energy is greater (28.3 MeV against 2 × 2.24 MeV). The difference, 23.8 MeV, is released.',
      },
    ],
    points: [
      { level: 'A', text: '(a) Mass defect 0.03039 u' },
      { level: 'A', text: '(b) Links the lost mass to energy released or to the energy needed to separate the nucleons' },
      { level: 'A', text: '(c) Total mass before the reaction 4.02710 u' },
      { level: 'M', text: '(a) Binding energy 28.3 MeV and 7.08 MeV per nucleon' },
      { level: 'M', text: '(b) Energy is released when the nucleus forms, and mass and energy are equivalent, so the nucleus has less mass' },
      { level: 'M', text: '(c) Energy released 23.8 MeV' },
      { level: 'E', text: '(c) Complete answer: helium-4 has a higher binding energy per nucleon than deuterium, so the product is more tightly bound and the difference in total binding energy is released' },
    ],
  },
  {
    topic: 'nuc',
    name: 'A fission reaction',
    context: 'A uranium-235 nucleus absorbs a neutron and splits into barium-141, krypton-92 and x neutrons. Atomic masses: U-235 235.04393 u, neutron 1.00867 u, Ba-141 140.91441 u, Kr-92 91.92615 u. 1 u ≡ 931.5 MeV and 1 MeV = 1.60 × 10⁻¹³ J. The proton numbers are U 92, Ba 56 and Kr 36.',
    parts: [
      {
        question: 'Find x, showing the conservation laws you use.',
        model: 'Nucleon number is conserved: 235 + 1 = 141 + 92 + x, so x = **3**. Proton number is conserved: 92 + 0 = 56 + 36 + 0, which already balances.',
      },
      {
        question: 'Calculate the energy released by one fission, in MeV and in joules.',
        model: 'Mass before = 235.04393 + 1.00867 = 236.05260 u. Mass after = 140.91441 + 91.92615 + 3 × 1.00867 = 235.86657 u. Δm = **0.18603 u**. Energy = 0.18603 × 931.5 = **173 MeV**, which is 173.29 × 1.60 × 10⁻¹³ = **2.77 × 10⁻¹¹ J**.',
      },
      {
        question: 'Explain where this energy comes from, using binding energy per nucleon.',
        model: 'The total mass of the products is less than the total mass of the reactants, and this lost mass appears as energy ($\\Delta E = \\Delta mc^2$). Uranium-235 has a lower binding energy per nucleon than barium and krypton, so the products are more tightly bound than the original nucleus. Their total binding energy is greater, and the difference is released as kinetic energy of the fragments and neutrons, and as gamma radiation.',
      },
    ],
    points: [
      { level: 'A', text: '(a) x = 3' },
      { level: 'A', text: '(b) Finds the mass before and after, or the mass decrease' },
      { level: 'A', text: '(c) States that mass is lost and converted to energy' },
      { level: 'M', text: '(a) Uses conservation of nucleon number and proton number' },
      { level: 'M', text: '(b) Mass decrease 0.18603 u and energy 173 MeV' },
      { level: 'M', text: '(b) Converts to joules: 2.77 × 10⁻¹¹ J' },
      { level: 'E', text: '(c) Complete answer: the products have a higher binding energy per nucleon, are more tightly bound, and the extra binding energy is released as kinetic energy and radiation, matching the mass decrease' },
    ],
  },
];
