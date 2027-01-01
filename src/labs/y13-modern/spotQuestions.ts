import type { SpotQuestion } from '../../components/content/examPractice';

export const spotQuestions: readonly SpotQuestion[] = [
  {
    question: 'Very bright light of frequency below the threshold frequency shines on a metal. Explain whether electrons are emitted.',
    answer: [
      'Each electron absorbs the energy of one photon.',
      'Each photon has energy hf, which is less than the work function, so it cannot free an electron.',
      'If the light is bright enough, many photons together give one electron enough energy and it escapes.',
    ],
    bad: 2,
    fix: 'An electron cannot combine the energy of several photons. Brightness only means **more photons per second**, each still too weak, so no electrons are emitted.',
  },
  {
    question: 'Light above the threshold frequency has its intensity doubled while the frequency stays the same. Describe the effect on the emitted electrons.',
    answer: [
      'Twice as many photons arrive at the surface each second.',
      'So twice as many electrons are emitted each second and the photocurrent doubles.',
      'Each electron also leaves with twice the maximum kinetic energy.',
    ],
    bad: 2,
    fix: 'The maximum kinetic energy is $E_k = hf - \\phi$, which depends on the **frequency**, not the intensity. It stays the same.',
  },
  {
    question: 'A graph of stopping voltage against frequency is a straight line. Explain what its gradient shows.',
    answer: [
      'The energy equation $eV_s = hf - \\phi$ can be rearranged to $V_s = (h/e)f - \\phi/e$.',
      'So the gradient of the line is the work function of the metal.',
      'The line crosses the frequency axis at the threshold frequency.',
    ],
    bad: 1,
    fix: 'The gradient is **h/e**, which is the same for every metal. The work function is found from the intercepts, not the gradient.',
  },
  {
    question: 'An electron in a hydrogen atom moves from n = 2 to n = 4. Describe what happens.',
    answer: [
      'The electron moves to a higher energy level.',
      'The atom emits a photon equal to the difference in energy between the two levels.',
      'The electron is now less strongly bound to the nucleus.',
    ],
    bad: 1,
    fix: 'Moving **up** a level needs energy, so the atom **absorbs** a photon whose energy equals the gap. It emits a photon when an electron moves down.',
  },
  {
    question: 'A hydrogen atom is in the ground state. Describe which photons it can absorb without being ionised.',
    answer: [
      'A photon is absorbed if its energy exactly matches the gap to a higher level.',
      'A photon with slightly more energy than the gap to the next level is absorbed too, and the extra becomes kinetic energy of the atom.',
      'A photon with more energy than the ionisation energy can free the electron, and the extra becomes its kinetic energy.',
    ],
    bad: 1,
    fix: 'The photon energy must **match a gap exactly**. A photon that is a little too large is not absorbed at all.',
  },
  {
    question: 'An electron falls from n = 3 to n = 1 in one atom, and from n = 3 to n = 2 in another. Compare the photons emitted.',
    answer: [
      'The gap from n = 3 to n = 1 is larger than the gap from n = 3 to n = 2.',
      'So the photon from 3 to 1 has more energy.',
      'More energy means a longer wavelength, because $E = hc/\\lambda$.',
    ],
    bad: 2,
    fix: 'Since $\\lambda = hc/E$, more energy means a **shorter** wavelength. The 3 to 1 photon has the shorter wavelength.',
  },
  {
    question: 'The ground state energy of hydrogen is -13.6 eV. Explain what the negative sign means.',
    answer: [
      'Zero energy is taken as the electron completely free from the atom.',
      'A bound electron has less energy than a free one, so its energy is negative, and 13.6 eV must be supplied to free it.',
      'The sign is negative because the electron has a negative charge.',
    ],
    bad: 2,
    fix: 'The sign is not about charge. It shows the electron is **bound**: it has less energy than a free electron, and zero is defined as the free electron at rest.',
  },
  {
    question: 'A helium-4 nucleus has less mass than its separate nucleons. Explain why.',
    answer: [
      'Energy is released when the nucleons join, and the same energy must be supplied to separate them again.',
      'So the separated nucleons have more energy than the nucleus, and so more mass.',
      'The missing mass was destroyed when the nucleus formed.',
    ],
    bad: 2,
    fix: 'Mass is not destroyed. The lost mass was **released as energy** ($\\Delta E = \\Delta mc^2$) when the nucleus formed.',
  },
  {
    question: 'The total mass of the products of a nuclear reaction is 0.0200 u less than the reactants. Explain how much energy is released.',
    answer: [
      'The mass decreases, so energy is released.',
      'Since 1 u is equivalent to 931.5 MeV, the energy released is 0.0200 × 931.5 = 18.6 MeV.',
      'The nucleon number of the products is also 0.0200 less than that of the reactants.',
    ],
    bad: 2,
    fix: 'The nucleon number is a whole number and is **always conserved**. The small mass change in u is not a change in nucleon number.',
  },
];
