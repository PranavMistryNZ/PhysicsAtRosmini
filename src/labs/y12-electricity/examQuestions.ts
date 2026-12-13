import type { ExamSetQuestion } from '../../components/content/examPractice';

/** The three strands of the paper, one question of each in a timed set. */
export type ExamTopic = 'field' | 'dc' | 'mag';

export const EXAM_TOPICS: readonly ExamTopic[] = ['field', 'dc', 'mag'];

export const EXAM_TOPIC_NAMES: Readonly<Record<ExamTopic, string>> = { field: 'Electric fields', dc: 'DC circuits', mag: 'Magnetism and induction' };

export const examQuestions: readonly ExamSetQuestion<ExamTopic>[] = [
  {
    topic: 'field',
    name: 'Electron gun',
    context: 'An electron gun in a cathode-ray display has two parallel plates 2.0 cm apart with 500 V across them. An electron starts from rest at the negative plate. Take the charge of an electron as 1.60 × 10⁻¹⁹ C and its mass as 9.11 × 10⁻³¹ kg.',
    parts: [
      {
        question: 'Show that the electric field strength between the plates is 2.5 × 10⁴ V m⁻¹.',
        model: 'The gap must be in metres: $d = 0.020$ m. $E = \\frac{V}{d} = \\frac{500}{0.020} = 25\\,000 = \\mathbf{2.5\\times10^{4}}$ V m⁻¹.',
      },
      {
        question: 'Calculate the force on the electron, and state its direction.',
        model: '$F = Eq = 2.5\\times10^{4} \\times 1.60\\times10^{-19} = \\mathbf{4.0\\times10^{-15}}$ N. The electron is negative, so the force is opposite to the field: **towards the positive plate**.',
      },
      {
        question: 'Calculate the speed of the electron when it reaches the positive plate.',
        model: 'The work done by the field becomes kinetic energy: $qV = \\frac{1}{2}mv^2$. $v = \\sqrt{\\frac{2qV}{m}} = \\sqrt{\\frac{2 \\times 1.60\\times10^{-19} \\times 500}{9.11\\times10^{-31}}} = \\mathbf{1.3\\times10^{7}}$ m s⁻¹.',
      },
      {
        question: 'The plates are moved apart to 4.0 cm with the same 500 V across them. Explain whether the final speed of the electron changes.',
        model: 'The speed does **not** change. $E = \\frac{V}{d}$, so doubling $d$ halves the field and halves the force $F = Eq$. The electron is accelerated over twice the distance, so the work done, $Fd$, is unchanged: it is still $qV$. Since $qV = \\frac{1}{2}mv^2$ with $q$, $V$ and $m$ unchanged, $v$ is still $1.3\\times10^{7}$ m s⁻¹. The electron takes longer to arrive, but not faster.',
      },
    ],
    points: [
      { level: 'A', text: '(a) Uses E = V/d with the gap converted to 0.020 m' },
      { level: 'A', text: '(b) Uses F = Eq with the field from (a)' },
      { level: 'A', text: '(c) States that the work done, qV, becomes the kinetic energy ½mv²' },
      { level: 'M', text: '(b) 4.0 × 10⁻¹⁵ N, towards the positive plate (opposite to the field because the charge is negative)' },
      { level: 'M', text: '(c) Speed of 1.3 × 10⁷ m s⁻¹' },
      { level: 'M', text: '(d) The field halves, so the force halves' },
      { level: 'E', text: '(d) The distance doubles as the force halves, so the work done (qV) is unchanged and the speed is the same' },
    ],
  },
  {
    topic: 'field',
    name: 'Oil drop held still',
    context: 'A tiny oil drop of mass 4.1 × 10⁻¹⁵ kg hangs motionless between two horizontal plates 1.5 cm apart. There is 750 V across the plates. The drop carries a few extra electrons. Take g = 9.8 m s⁻² and the charge of an electron as 1.60 × 10⁻¹⁹ C.',
    parts: [
      {
        question: 'Show that the electric field strength between the plates is 5.0 × 10⁴ V m⁻¹.',
        model: '$E = \\frac{V}{d} = \\frac{750}{0.015} = 50\\,000 = \\mathbf{5.0\\times10^{4}}$ V m⁻¹.',
      },
      {
        question: 'Name the two forces on the drop. State which plate is positive, and explain how you know.',
        model: 'The weight of the drop acts **down**. The electric force acts **up** and is equal in size, so the drop does not move. The drop has extra electrons, so it is negative. A force on a negative charge is opposite to the field, so the field points down. The field points from positive to negative, so the **top plate is positive**.',
      },
      {
        question: 'Calculate the charge on the drop, and the number of extra electrons it carries.',
        model: 'The forces balance: $Eq = mg$. $q = \\frac{mg}{E} = \\frac{4.1\\times10^{-15} \\times 9.8}{5.0\\times10^{4}} = 8.0\\times10^{-19}$ C. $n = \\frac{q}{e} = \\frac{8.0\\times10^{-19}}{1.60\\times10^{-19}} = \\mathbf{5}$ extra electrons.',
      },
      {
        question: 'The drop is moved closer to the top plate and held there for a moment. Explain why the electric force on it is the same. Then explain what would happen if the voltage were raised to 900 V.',
        model: 'The field between parallel plates is uniform, $E = \\frac{V}{d}$, so it has the same value at every point between the plates. The charge $q$ has not changed, so $F = Eq$ is the same: still equal to the weight, and the drop stays balanced. At 900 V the field is $\\frac{900}{0.015} = 6.0\\times10^{4}$ V m⁻¹, which is 1.2 times bigger. The electric force is 1.2 times the weight, so there is a net force **upwards** and the drop accelerates up.',
      },
    ],
    points: [
      { level: 'A', text: '(a) Uses E = V/d with the gap converted to 0.015 m' },
      { level: 'A', text: '(b) Names one force correctly (weight down, or electric force up)' },
      { level: 'A', text: '(c) Balances the forces: Eq = mg' },
      { level: 'M', text: '(b) Electric force up equal to the weight, and top plate positive because the drop is negative' },
      { level: 'M', text: '(c) Charge 8.0 × 10⁻¹⁹ C (8.04 × 10⁻¹⁹ C also correct)' },
      { level: 'M', text: '(d) The field is uniform, so the force is the same everywhere between the plates' },
      { level: 'E', text: '(c) Divides by e to get 5 extra electrons' },
      { level: 'E', text: '(d) F = Eq is unchanged so the drop stays balanced; at 900 V E is 1.2 times larger, so the electric force exceeds the weight and the drop accelerates upwards' },
    ],
  },
  {
    topic: 'dc',
    name: 'Torch bulbs',
    context: 'A torch has a 6.0 V battery and three identical bulbs, A, B and C, each of resistance 4.0 Ω. Bulb A is in series with the battery. Bulbs B and C are in parallel with each other, and that pair is in series with bulb A.',
    parts: [
      {
        question: 'Show that the total resistance of the circuit is 6.0 Ω.',
        model: 'The parallel pair: $\\frac{1}{R} = \\frac{1}{4.0} + \\frac{1}{4.0} = \\frac{1}{2.0}$, so $R = 2.0$ Ω. In series with A: $R_{total} = 4.0 + 2.0 = \\mathbf{6.0}$ Ω.',
      },
      {
        question: 'Calculate the current from the battery and the voltage across bulb A.',
        model: '$I = \\frac{V}{R} = \\frac{6.0}{6.0} = \\mathbf{1.0}$ A. $V_A = IR = 1.0 \\times 4.0 = \\mathbf{4.0}$ V.',
      },
      {
        question: 'Calculate the power of bulb B.',
        model: 'The pair has $6.0 - 4.0 = 2.0$ V across it, so $V_B = 2.0$ V. $P = \\frac{V^2}{R} = \\frac{2.0^2}{4.0} = \\mathbf{1.0}$ W. (Check: $I_B = 0.50$ A and $P = VI = 2.0 \\times 0.50 = 1.0$ W.)',
      },
      {
        question: 'Bulb C is unscrewed and removed. Explain what happens to the brightness of bulb A and of bulb B.',
        model: 'Removing C takes away a parallel path, so the resistance of the pair rises from 2.0 Ω to 4.0 Ω and the total rises to 8.0 Ω. The current from the battery falls to $\\frac{6.0}{8.0} = 0.75$ A. The voltage across A is $0.75 \\times 4.0 = 3.0$ V, down from 4.0 V, so $P_A = \\frac{V^2}{R}$ falls from 4.0 W to 2.25 W: **A is dimmer**. The battery voltage is fixed, so the voltage across the pair rises from 2.0 V to 3.0 V. Now B has 3.0 V across it, so $P_B$ rises from 1.0 W to 2.25 W: **B is brighter**.',
      },
    ],
    points: [
      { level: 'A', text: '(a) Parallel pair of 4.0 Ω bulbs gives 2.0 Ω' },
      { level: 'A', text: '(b) Current of 1.0 A' },
      { level: 'A', text: '(d) States that removing C raises the total resistance' },
      { level: 'M', text: '(a) Adds the 4.0 Ω of bulb A to show 6.0 Ω in total' },
      { level: 'M', text: '(b) Voltage across A is 4.0 V' },
      { level: 'M', text: '(c) 2.0 V across B, so power 1.0 W' },
      { level: 'M', text: '(d) Total current falls (0.75 A), so the voltage across A falls and A is dimmer' },
      { level: 'E', text: '(d) Complete chain: the voltage across the pair rises, so B is brighter (1.0 W to 2.25 W) while A is dimmer (4.0 W to 2.25 W)' },
    ],
  },
  {
    topic: 'dc',
    name: 'Rear-window demister',
    context: 'The rear-window demister of a car has two identical heating elements, each of resistance 8.0 Ω, connected in parallel to the 12 V car supply. An ammeter in series with the supply measures the total current.',
    parts: [
      {
        question: 'Show that the equivalent resistance of the two elements is 4.0 Ω.',
        model: '$\\frac{1}{R} = \\frac{1}{8.0} + \\frac{1}{8.0} = \\frac{1}{4.0}$, so $R = \\mathbf{4.0}$ Ω.',
      },
      {
        question: 'Calculate the reading on the ammeter and the total power of the demister.',
        model: '$I = \\frac{V}{R} = \\frac{12}{4.0} = \\mathbf{3.0}$ A. $P = VI = 12 \\times 3.0 = \\mathbf{36}$ W.',
      },
      {
        question: 'A third identical element is switched on in parallel with the first two. Calculate the new ammeter reading and the new total power.',
        model: '$\\frac{1}{R} = \\frac{3}{8.0}$, so $R = 2.67$ Ω. $I = \\frac{12}{2.67} = \\mathbf{4.5}$ A. $P = VI = 12 \\times 4.5 = \\mathbf{54}$ W. (Check: each element gives $\\frac{V^2}{R} = \\frac{12^2}{8.0} = 18$ W, and $3 \\times 18 = 54$ W.)',
      },
      {
        question: 'A student wrongly connects the ammeter across one heating element instead of in series. Explain what happens.',
        model: 'An ammeter has a very small resistance. Connected across the element it gives the current an easy path that bypasses the element. The current in that path is $I = \\frac{V}{R}$ with a tiny $R$, so it becomes **very large**: the supply is almost short-circuited, the fuse blows or the ammeter is damaged. The element has almost no voltage across it, so it does not heat.',
      },
    ],
    points: [
      { level: 'A', text: '(a) Two 8.0 Ω elements in parallel give 4.0 Ω' },
      { level: 'A', text: '(b) Ammeter reading 3.0 A' },
      { level: 'A', text: '(c) Equivalent resistance of three elements, 2.67 Ω' },
      { level: 'M', text: '(b) Total power 36 W' },
      { level: 'M', text: '(c) New current 4.5 A and power 54 W' },
      { level: 'M', text: '(d) The ammeter has very small resistance, so it gives the current a short path' },
      { level: 'E', text: '(d) Current becomes very large (I = V/R with R almost zero), so the fuse blows or the ammeter is damaged, and the element is bypassed so it gets almost no voltage' },
    ],
  },
  {
    topic: 'mag',
    name: 'Speaker coil',
    context: 'In a loudspeaker, a straight section of the coil wire is 0.080 m long. It lies at right angles to a uniform magnetic field of 0.35 T that points into the page. The wire carries a current of 1.5 A to the right.',
    parts: [
      {
        question: 'Calculate the size of the force on this section of wire.',
        model: '$F = BIL = 0.35 \\times 1.5 \\times 0.080 = \\mathbf{0.042}$ N.',
      },
      {
        question: 'State the direction of this force and show how you found it.',
        model: 'Right-hand slap rule: fingers along the field (into the page), thumb along the movement of positive charge (conventional current, to the right), and the palm faces up. The force is **up the page**.',
      },
      {
        question: 'The current is now reversed and increased to 3.0 A. State the size and direction of the force.',
        model: 'The force is proportional to the current: $F = 0.35 \\times 3.0 \\times 0.080 = \\mathbf{0.084}$ N. Reversing the current reverses the force, so it now acts **down the page**.',
      },
      {
        question: 'The coil is joined to the speaker cone and carries an alternating current. Explain how this makes the cone vibrate, and why a bigger current gives a louder sound.',
        model: 'The current reverses direction many times each second. By the slap rule, each reversal reverses the force on the coil, so the coil and cone are pushed out, then in, and so vibrate. $F = BIL$: a bigger current gives a bigger force, so the cone moves further and makes a bigger sound wave, which is louder. The cone vibrates at the same frequency as the current.',
      },
    ],
    points: [
      { level: 'A', text: '(a) Uses F = BIL with the values substituted' },
      { level: 'A', text: '(b) Force is up the page' },
      { level: 'A', text: '(d) States that the current reverses, so the force reverses' },
      { level: 'M', text: '(a) 0.042 N' },
      { level: 'M', text: '(b) Slap rule shown: fingers into the page, thumb along the movement of positive charge (conventional current, to the right), palm up' },
      { level: 'M', text: '(c) 0.084 N, directed down the page' },
      { level: 'M', text: '(d) The force pushes the coil and cone back and forth, so the cone vibrates' },
      { level: 'E', text: '(d) Links F = BIL: a bigger current gives a bigger force and larger movement, so a louder sound, at the frequency of the current' },
    ],
  },
  {
    topic: 'mag',
    name: 'Rod on rails',
    context: 'A metal rod of length 0.40 m slides to the right at a steady 4.0 m s⁻¹ along two horizontal metal rails. The rails are joined at one end by a 0.80 Ω resistor. A uniform field of 0.15 T points out of the page. Ignore the resistance of the rod and rails.',
    parts: [
      {
        question: 'Calculate the voltage induced across the rod.',
        model: '$V = BvL = 0.15 \\times 4.0 \\times 0.40 = \\mathbf{0.24}$ V.',
      },
      {
        question: 'State which end of the rod is positive, and the direction of the current in the rod.',
        model: 'Slap rule for a positive charge: fingers out of the page, thumb along the movement of positive charge (the velocity of the + charge, to the right), palm faces down. Positive charge is pushed to the **bottom end**, which is positive. The rod is the source in this circuit, so the current in the rod flows **down** it, towards its positive end.',
      },
      {
        question: 'Calculate the current in the resistor, and the magnetic force on the rod. State the direction of the force.',
        model: '$I = \\frac{V}{R} = \\frac{0.24}{0.80} = \\mathbf{0.30}$ A. $F = BIL = 0.15 \\times 0.30 \\times 0.40 = \\mathbf{0.018}$ N. Slap rule: fingers out of the page, thumb along the movement of positive charge (conventional current, down), palm faces left. The force is **to the left**, opposite to the motion.',
      },
      {
        question: 'Explain why a steady push is needed to keep the rod moving at constant speed, and show that the power of the push equals the electrical power.',
        model: 'The magnetic force of 0.018 N acts to the left, so an equal push of 0.018 N to the right is needed to keep the net force zero. Power of the push: $P = Fv = 0.018 \\times 4.0 = 0.072$ W. Electrical power: $P = VI = 0.24 \\times 0.30 = 0.072$ W. They are equal: the work done by the push becomes electrical energy, which the resistor turns into heat.',
      },
    ],
    points: [
      { level: 'A', text: '(a) Uses V = BvL with the values substituted' },
      { level: 'A', text: '(b) Marks the bottom end as positive' },
      { level: 'A', text: '(c) Uses I = V/R or F = BIL correctly' },
      { level: 'M', text: '(a) 0.24 V' },
      { level: 'M', text: '(c) Current 0.30 A and force 0.018 N' },
      { level: 'M', text: '(c) Force to the left, opposite to the motion' },
      { level: 'E', text: '(d) A push of 0.018 N is needed to balance the magnetic force' },
      { level: 'E', text: '(d) Fv = 0.072 W equals VI = 0.072 W, so the work done becomes electrical energy and then heat' },
    ],
  },
  {
    topic: 'mag',
    name: 'Wind generator',
    context: 'A small wind generator has a rectangular coil that is turned by the blades in a uniform magnetic field between two magnets. The coil is joined to a lamp by wires.',
    parts: [
      {
        question: 'Explain why a voltage is induced between the ends of the coil as it turns.',
        model: 'The sides of the coil move through the magnetic field, so the free charges in them move through the field as well. Each feels a magnetic force at right angles to its velocity and the field, which pushes positive and negative charges to opposite ends of the wire. This separation of charge is an induced voltage, $V = BvL$.',
      },
      {
        question: 'State where the coil is when the voltage is largest and where it is when the voltage is zero. Explain each.',
        model: 'The voltage is **largest** when the sides of the coil move at right angles to the field (the plane of the coil is parallel to the field): all of the velocity is across the field, so $V = BvL$ is at its maximum. It is **zero** when the sides move parallel to the field (the plane of the coil is at right angles to the field): there is no force on the charges, so no voltage. The coil is still moving at that moment, so zero voltage does not mean no motion.',
      },
      {
        question: 'The wind speed doubles and the coil turns twice as fast. Describe the change in the peak voltage and in the frequency of the voltage.',
        model: 'The sides move twice as fast, so $v$ doubles and the peak $V = BvL$ **doubles**. The coil completes twice as many turns each second, so the frequency **doubles** too.',
      },
      {
        question: 'The blades turn much more easily when the lamp is disconnected than when it is connected. Explain why.',
        model: 'With the lamp disconnected there is a voltage but no current, so there is no magnetic force on the coil. With the lamp connected a current flows in the coil sides, which are in the field, so each feels a force $F = BIL$. By the slap rule the force opposes the motion of the coil, so the blades are harder to turn. The extra push needed provides the electrical energy that the lamp transfers as light and heat.',
      },
    ],
    points: [
      { level: 'A', text: '(a) The coil sides move through the field, so the charges feel a force' },
      { level: 'A', text: '(b) Gives one position correctly (maximum when moving across the field, or zero when moving parallel to it)' },
      { level: 'A', text: '(c) Peak voltage doubles (or frequency doubles)' },
      { level: 'M', text: '(a) The force separates positive and negative charge, giving a voltage' },
      { level: 'M', text: '(b) Both positions, with the reason: sides moving across the field give the maximum, sides moving parallel give zero' },
      { level: 'M', text: '(c) Both peak voltage and frequency double, with v doubled in V = BvL' },
      { level: 'M', text: '(d) A current flows when the lamp is connected, and this current has a force on it' },
      { level: 'E', text: '(d) F = BIL opposes the motion by the slap rule, so more work must be done to turn the blades, which supplies the energy to the lamp' },
    ],
  },
];
