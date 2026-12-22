import type { SpotQuestion } from '../../components/content/examPractice';

export const spotQuestions: readonly SpotQuestion[] = [
  {
    question: 'A photon of 11 eV strikes a hydrogen atom in its ground state. Will it be absorbed?',
    answer: ['The ionisation energy of hydrogen is 13.6 eV.', 'The photon has energy above the first gap of 10.2 eV, so it has enough energy.', 'So the photon is absorbed and the electron moves up to $n = 2$.'],
    bad: 2,
    fix: 'An atom absorbs a photon only if $hf$ **equals** a gap. The gaps are 10.2 eV and 12.1 eV, so 11 eV is not absorbed.',
  },
  {
    question: 'Describe the pressure at the closed end of a pipe in a standing wave.',
    answer: ['At the closed end the air cannot move, so it is a displacement node.', 'A node means the pressure is steady there.', 'So the pressure there equals atmospheric pressure at all times.'],
    bad: 1,
    fix: 'A displacement node is a **pressure antinode**: the air is squeezed and released there, so the pressure varies the most.',
  },
  {
    question: 'Two cells of 1.5 V and 1.2 V are joined in parallel. State the emf of the pair.',
    answer: ['Cells in parallel share a terminal voltage.', 'So the emf of the pair is $1.5 + 1.2 = 2.7$ V.', 'A current circulates between the cells.'],
    bad: 1,
    fix: 'Emfs add for cells in **series**. In parallel the voltage lies between the two emfs, here about 1.3 V with no load.',
  },
  {
    question: 'A slab of dielectric is slid into a capacitor that is still connected to a battery. State what stays constant.',
    answer: ['The slab increases the capacitance.', 'Charge is stored on the plates, so $Q$ is constant.', 'The voltage across the capacitor therefore falls.'],
    bad: 1,
    fix: 'The battery fixes the **voltage**. $V$ stays constant, and the charge $Q = CV$ rises.',
  },
  {
    question: 'The same force acts at the rim of a wheel, then near the axle. Compare the angular accelerations.',
    answer: ['The forces are equal.', 'Angular acceleration depends on the force, so the angular accelerations are equal.', 'The wheel has the same moment of inertia both times.'],
    bad: 1,
    fix: 'Angular acceleration depends on the **torque**, $\\alpha = \\tau/I$, and $\\tau = Fr$ differs: the force at the rim gives the larger angular acceleration.',
  },
  {
    question: 'A skater pulls in her arms and spins faster. Explain why.',
    answer: ['No external torque acts, so angular momentum is conserved.', 'Her arms apply a torque on her body, which increases $\\omega$.', 'So $I\\omega$ stays constant and $\\omega$ rises as $I$ falls.'],
    bad: 1,
    fix: 'The torque from her arms is **internal**, so it cannot change her angular momentum. $\\omega$ rises only because $I$ falls and $I\\omega$ is conserved.',
  },
];
