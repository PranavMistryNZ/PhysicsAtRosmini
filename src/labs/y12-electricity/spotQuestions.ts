import type { SpotQuestion } from '../../components/content/examPractice';

export const spotQuestions: readonly SpotQuestion[] = [
  {
    question: 'There is 600 V across two parallel plates that are 3.0 cm apart. Find the force on a charge of 2.0 × 10⁻⁶ C between them.',
    answer: ['The field between parallel plates is uniform, so E = V/d.', 'E = 600 ÷ 3.0 = 200 V m⁻¹.', 'So the force is F = Eq = 200 × 2.0 × 10⁻⁶ = 4.0 × 10⁻⁴ N.'],
    bad: 1,
    fix: 'The gap must be in **metres**: 3.0 cm = 0.030 m. $E = \\frac{600}{0.030} = 2.0\\times10^{4}$ V m⁻¹, so $F = Eq = 2.0\\times10^{4} \\times 2.0\\times10^{-6} = 0.040$ N.',
  },
  {
    question: 'Resistors of 6.0 Ω and 3.0 Ω are connected in parallel across a 12 V battery. Find the current from the battery.',
    answer: ['The battery supplies both resistors, so I need their total resistance first.', 'The resistors are in parallel, so R = 6.0 + 3.0 = 9.0 Ω.', 'I = V ÷ R = 12 ÷ 9.0 = 1.3 A from the battery.'],
    bad: 1,
    fix: 'Resistors in **series** add. For parallel, $\\frac{1}{R} = \\frac{1}{6.0} + \\frac{1}{3.0} = \\frac{1}{2.0}$, so $R = 2.0$ Ω and $I = \\frac{12}{2.0} = 6.0$ A.',
  },
  {
    question: 'A rod 40 cm long moves at 3.0 m s⁻¹ at right angles to a field of 0.25 T. Find the induced voltage.',
    answer: ['The induced voltage between the ends of the rod is V = BvL.', 'V = 0.25 × 3.0 × 40 = 30 V.', 'If the rod moves twice as fast, the voltage doubles to 60 V.'],
    bad: 1,
    fix: 'The length must be in **metres**: 40 cm = 0.40 m. $V = BvL = 0.25 \\times 3.0 \\times 0.40 = 0.30$ V. The rest of the working is right: doubling $v$ doubles $V$.',
  },
  {
    question: 'A wire carries a current to the right in a field that points into the page. Find the direction of the force on the wire.',
    answer: ['Fingers along the field (into the page) and thumb along the movement of positive charge (conventional current, to the right).', 'The palm faces down, so the force on the wire is down the page.', 'The force is at right angles to both the wire and the field.'],
    bad: 1,
    fix: 'With the fingers pointing into the page and the thumb along the movement of positive charge (conventional current, to the right), the palm faces **up**. The force is up the page. Check: reversing either the field or the current would reverse the force.',
  },
  {
    question: 'An electron is accelerated from rest through 200 V, and then through 400 V instead. Compare the final speeds. The plates are the same distance apart.',
    answer: ['The energy gained is qV, which becomes kinetic energy ½mv².', 'V doubles from 200 V to 400 V, so the speed doubles as well.', 'Doubling the gap at the same voltage would leave the speed unchanged.'],
    bad: 1,
    fix: 'Since $qV = \\frac{1}{2}mv^2$, the speed is proportional to $\\sqrt{V}$. Doubling $V$ doubles the **energy** (and $v^2$), so $v$ rises by a factor of $\\sqrt{2} = 1.4$, not 2.',
  },
  {
    question: 'An oil drop of weight 4.0 × 10⁻¹⁴ N hangs still in a field of 5.0 × 10⁴ V m⁻¹. Find the number of extra electrons on the drop.',
    answer: ['The drop is stationary, so the electric force equals its weight.', 'Eq = mg, so q = 4.0 × 10⁻¹⁴ ÷ 5.0 × 10⁴ = 8.0 × 10⁻¹⁹ C.', 'So the drop has 8.0 × 10⁻¹⁹ extra electrons.'],
    bad: 2,
    fix: 'The charge is $q = 8.0\\times10^{-19}$ C, but that is not a number of electrons. Divide by the charge of one electron: $n = \\frac{q}{e} = \\frac{8.0\\times10^{-19}}{1.60\\times10^{-19}} = 5$ electrons.',
  },
  {
    question: 'A lamp is connected directly across a battery. A second identical lamp is then added in parallel with it. What happens to the first lamp?',
    answer: ['Adding a lamp in parallel lowers the total resistance of the circuit.', 'The battery voltage stays the same, so the current in the first lamp falls.', 'So the first lamp becomes dimmer.'],
    bad: 1,
    fix: 'The first lamp still has the full battery voltage across it and its resistance is unchanged, so $I = \\frac{V}{R}$ is **unchanged**. It stays equally bright. Only the current from the battery rises.',
  },
];
