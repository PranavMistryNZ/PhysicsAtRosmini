import type { QuizQuestion } from '../../components/content/Quiz';

export type QuizTopic = 'field' | 'dc' | 'mag' | 'induct';

/** Every question of the old lab, in the old order. The quick checks and the mixed challenge draw from these. */
export const QUESTION_POOL: Readonly<Record<QuizTopic, readonly QuizQuestion[]>> = {
  "field": [
    {
      "id": "field-1",
      "prompt": "Electric field lines point in the direction of the force on…",
      "options": [
        "an electron",
        "a positive charge",
        "a neutron",
        "any charge"
      ],
      "answerIndex": 1,
      "explanation": "By definition the field points the way a positive test charge would be pushed: away from +, towards −."
    },
    {
      "id": "field-2",
      "prompt": "The field between two parallel plates is…",
      "options": [
        "strongest near the positive plate",
        "strongest in the middle",
        "the same strength everywhere between them",
        "zero in the middle"
      ],
      "answerIndex": 2,
      "explanation": "Between parallel plates the field lines are parallel and evenly spaced: a uniform field (away from the edges)."
    },
    {
      "id": "field-3",
      "prompt": "There is 60 V across plates 3.0 mm apart. The field strength is…",
      "options": [
        "20 V m⁻¹",
        "180 V m⁻¹",
        "2.0 × 10⁴ V m⁻¹",
        "0.18 V m⁻¹"
      ],
      "answerIndex": 2,
      "explanation": "\\(E = \\frac{V}{d} = \\frac{60}{3.0 \\times 10^{-3}} = 2.0 \\times 10^{4}\\,\\mathrm{V\\,m^{-1}}\\). Convert mm to m first."
    },
    {
      "id": "field-4",
      "prompt": "An electron is in a field of 5000 V m⁻¹. The force on it is…",
      "options": [
        "8.0 × 10⁻¹⁶ N",
        "3.1 × 10²² N",
        "5000 N",
        "8.0 × 10⁻²³ N"
      ],
      "answerIndex": 0,
      "explanation": "\\(F = Eq = 5000 \\times 1.60 \\times 10^{-19} = 8.0 \\times 10^{-16}\\,\\mathrm{N}\\)."
    },
    {
      "id": "field-5",
      "prompt": "An electron is released between two charged plates. It moves…",
      "options": [
        "towards the negative plate",
        "towards the positive plate",
        "parallel to the plates",
        "it doesn't move"
      ],
      "answerIndex": 1,
      "explanation": "Unlike charges attract: the negative electron is pushed opposite to the field, towards the positive plate."
    },
    {
      "id": "field-6",
      "prompt": "The voltage across a pair of plates is doubled and their separation is halved. The field strength…",
      "options": [
        "stays the same",
        "doubles",
        "quadruples",
        "halves"
      ],
      "answerIndex": 2,
      "explanation": "\\(E = \\frac{V}{d}\\): doubling V doubles E and halving d doubles it again, so four times."
    },
    {
      "id": "field-7",
      "prompt": "A proton moves 0.010 m along a field of 2.0 × 10⁴ V m⁻¹. The change in its potential energy has size…",
      "options": [
        "3.2 × 10⁻¹⁷ J",
        "3.2 × 10⁻¹⁵ J",
        "200 J",
        "1.6 × 10⁻¹⁹ J"
      ],
      "answerIndex": 0,
      "explanation": "\\(\\Delta E_{p} = Eqd = 2.0 \\times 10^{4} \\times 1.60 \\times 10^{-19} \\times 0.010 = 3.2 \\times 10^{-17}\\,\\mathrm{J}\\)."
    },
    {
      "id": "field-8",
      "prompt": "A charge moves at right angles to the field lines in a uniform field. Its electric potential energy…",
      "options": [
        "increases",
        "decreases",
        "doesn't change",
        "becomes zero"
      ],
      "answerIndex": 2,
      "explanation": "The force is along the field lines, so moving at 90° to them does no work: d along the field is zero."
    },
    {
      "id": "field-9",
      "prompt": "What is the unit of electric field strength?",
      "options": [
        "N C⁻¹ (or V m⁻¹)",
        "C N⁻¹",
        "J C⁻¹",
        "V A⁻¹"
      ],
      "answerIndex": 0,
      "explanation": "\\(E = \\frac{F}{q}\\) gives N C⁻¹; \\(E = \\frac{V}{d}\\) gives V m⁻¹. They are the same unit."
    },
    {
      "id": "field-10",
      "prompt": "An electron is accelerated from rest through 100 V. The energy it gains is…",
      "options": [
        "100 J",
        "1.6 × 10⁻¹⁷ J",
        "1.6 × 10⁻²¹ J",
        "6.25 × 10²⁰ J"
      ],
      "answerIndex": 1,
      "explanation": "Across the whole gap \\(Eqd = qV = 1.60 \\times 10^{-19} \\times 100 = 1.6 \\times 10^{-17}\\,\\mathrm{J}\\)."
    }
  ],
  "dc": [
    {
      "id": "dc-1",
      "prompt": "A current of 0.25 A flows for 2.0 minutes. The charge that flows is…",
      "options": [
        "0.5 C",
        "30 C",
        "8.0 C",
        "480 C"
      ],
      "answerIndex": 1,
      "explanation": "\\(q = \\mathrm{I}t = 0.25 \\times 120 = 30\\,\\mathrm{C}\\). Convert minutes to seconds."
    },
    {
      "id": "dc-2",
      "prompt": "A 6.0 V battery moves 20 C of charge. The energy it transfers is…",
      "options": [
        "3.3 J",
        "26 J",
        "120 J",
        "0.30 J"
      ],
      "answerIndex": 2,
      "explanation": "\\(\\Delta E = qV = 20 \\times 6.0 = 120\\,\\mathrm{J}\\)."
    },
    {
      "id": "dc-3",
      "prompt": "A resistor has 9.0 V across it and 0.30 A through it. Its resistance is…",
      "options": [
        "2.7 Ω",
        "30 Ω",
        "0.033 Ω",
        "9.3 Ω"
      ],
      "answerIndex": 1,
      "explanation": "\\(R = \\frac{V}{\\mathrm{I}} = \\frac{9.0}{0.30} = 30\\,\\Omega\\)."
    },
    {
      "id": "dc-4",
      "prompt": "Resistors of 4.0 Ω and 12 Ω are connected in parallel. The total resistance is…",
      "options": [
        "16 Ω",
        "8.0 Ω",
        "3.0 Ω",
        "0.33 Ω"
      ],
      "answerIndex": 2,
      "explanation": "\\(\\frac{1}{R_{T}} = \\frac{1}{4.0} + \\frac{1}{12} = \\frac{1}{3.0}\\), so \\(R_{T} = 3.0\\,\\Omega\\), less than the smaller resistor."
    },
    {
      "id": "dc-5",
      "prompt": "In a series circuit, which is the same for every component?",
      "options": [
        "Voltage",
        "Current",
        "Power",
        "Resistance"
      ],
      "answerIndex": 1,
      "explanation": "There's only one path, so the same current flows through everything."
    },
    {
      "id": "dc-6",
      "prompt": "How should a voltmeter be connected?",
      "options": [
        "In series with the component",
        "In parallel across the component",
        "Across the battery only",
        "Either way"
      ],
      "answerIndex": 1,
      "explanation": "A voltmeter compares two points, so it goes across (in parallel with) the component."
    },
    {
      "id": "dc-7",
      "prompt": "A 60 W lamp runs on 240 V. The current through it is…",
      "options": [
        "4.0 A",
        "0.25 A",
        "14 400 A",
        "180 A"
      ],
      "answerIndex": 1,
      "explanation": "\\(\\mathrm{I} = \\frac{P}{V} = \\frac{60}{240} = 0.25\\,\\mathrm{A}\\)."
    },
    {
      "id": "dc-8",
      "prompt": "Another lamp is added in parallel to a lamp across a battery. The current from the battery…",
      "options": [
        "decreases",
        "stays the same",
        "increases",
        "drops to zero"
      ],
      "answerIndex": 2,
      "explanation": "An extra branch lowers the total resistance, so the supply current goes up. The first lamp is unchanged."
    },
    {
      "id": "dc-9",
      "prompt": "As a filament lamp gets hotter, its resistance…",
      "options": [
        "decreases",
        "stays constant",
        "increases",
        "becomes zero"
      ],
      "answerIndex": 2,
      "explanation": "Hotter metal atoms vibrate more and get in the way of the electrons more, so the resistance rises: a non-ohmic component."
    },
    {
      "id": "dc-10",
      "prompt": "A 2.0 kW kettle runs for 3.0 minutes. The energy it uses is…",
      "options": [
        "6.0 kJ",
        "360 kJ",
        "6.0 J",
        "667 J"
      ],
      "answerIndex": 1,
      "explanation": "\\(\\Delta E = Pt = 2000 \\times 180 = 3.6 \\times 10^{5}\\,\\mathrm{J}\\)."
    },
    {
      "id": "dc-11",
      "prompt": "Conventional current flows…",
      "options": [
        "from − to + outside the battery",
        "from + to − outside the battery",
        "only inside the battery",
        "the same way as the electrons"
      ],
      "answerIndex": 1,
      "explanation": "Conventional current goes from + round the circuit to −. Electrons drift the opposite way."
    },
    {
      "id": "dc-12",
      "prompt": "Two identical resistors are in series across 12 V. The voltage across each is…",
      "options": [
        "12 V",
        "6.0 V",
        "24 V",
        "3.0 V"
      ],
      "answerIndex": 1,
      "explanation": "In series the supply voltage is shared. Equal resistors share it equally."
    }
  ],
  "mag": [
    {
      "id": "mag-1",
      "prompt": "Outside a bar magnet, the field lines go from…",
      "options": [
        "S to N",
        "N to S",
        "the middle outwards",
        "N to N"
      ],
      "answerIndex": 1,
      "explanation": "Field lines leave the N pole and return to the S pole outside the magnet."
    },
    {
      "id": "mag-2",
      "prompt": "A 0.50 m wire carries 2.0 A at right angles to a 0.30 T field. The force on it is…",
      "options": [
        "0.30 N",
        "3.3 N",
        "1.2 N",
        "0.075 N"
      ],
      "answerIndex": 0,
      "explanation": "\\(F = BIL = 0.30 \\times 2.0 \\times 0.50 = 0.30\\,\\mathrm{N}\\)."
    },
    {
      "id": "mag-3",
      "prompt": "A current-carrying wire lies parallel to a magnetic field. The force on it is…",
      "options": [
        "at its maximum",
        "zero",
        "along the wire",
        "BIL"
      ],
      "answerIndex": 1,
      "explanation": "There's only a force when the current crosses the field lines. Parallel to the field, F = 0."
    },
    {
      "id": "mag-4",
      "prompt": "The field is into the page and the current flows to the right. The force on the wire is…",
      "options": [
        "up the page",
        "down the page",
        "into the page",
        "to the left"
      ],
      "answerIndex": 0,
      "explanation": "Slap rule: fingers into the page, thumb to the right, palm faces up."
    },
    {
      "id": "mag-5",
      "prompt": "An electron moving to the right enters a field pointing into the page. The force on it is…",
      "options": [
        "up the page",
        "down the page",
        "to the right",
        "zero"
      ],
      "answerIndex": 1,
      "explanation": "For a positive charge the force would be up (as for a current to the right). The electron is negative, so the force is down."
    },
    {
      "id": "mag-6",
      "prompt": "Why does a charge moving across a uniform magnetic field move in a circle?",
      "options": [
        "The force is always at right angles to its velocity",
        "The field slows it down",
        "The force points along its velocity",
        "Gravity pulls it round"
      ],
      "answerIndex": 0,
      "explanation": "A constant-size force always at 90° to the velocity changes only the direction: that's a centripetal force."
    },
    {
      "id": "mag-7",
      "prompt": "How much work does a magnetic force do on a moving charge?",
      "options": [
        "Bqv",
        "Bqv × distance",
        "None",
        "It depends on the charge"
      ],
      "answerIndex": 2,
      "explanation": "The force is at right angles to the motion, so it does no work. The speed and kinetic energy stay constant."
    },
    {
      "id": "mag-8",
      "prompt": "A proton at 3.0 × 10⁵ m s⁻¹ moves across a 0.20 T field. The force on it is…",
      "options": [
        "9.6 × 10⁻¹⁵ N",
        "6.0 × 10⁴ N",
        "9.6 × 10⁻²⁰ N",
        "4.8 × 10⁻¹⁴ N"
      ],
      "answerIndex": 0,
      "explanation": "\\(F = Bqv = 0.20 \\times 1.60 \\times 10^{-19} \\times 3.0 \\times 10^{5} = 9.6 \\times 10^{-15}\\,\\mathrm{N}\\)."
    },
    {
      "id": "mag-9",
      "prompt": "The magnetic field round a long straight wire is…",
      "options": [
        "straight lines along the wire",
        "circles round the wire",
        "radial lines out from the wire",
        "zero"
      ],
      "answerIndex": 1,
      "explanation": "Concentric circles; the right-hand grip rule gives their direction."
    },
    {
      "id": "mag-10",
      "prompt": "Two parallel wires carry currents in the same direction. The wires…",
      "options": [
        "attract",
        "repel",
        "feel no force",
        "twist"
      ],
      "answerIndex": 0,
      "explanation": "Each wire is in the other's field. Same-direction currents attract; opposite directions repel."
    },
    {
      "id": "mag-11",
      "prompt": "How can you make a solenoid's magnetic field stronger?",
      "options": [
        "Reverse the current",
        "Use fewer turns",
        "Increase the current",
        "Use a copper core"
      ],
      "answerIndex": 2,
      "explanation": "More current or more turns (or an iron core) make a stronger field. Reversing the current only swaps the poles."
    }
  ],
  "induct": [
    {
      "id": "induct-1",
      "prompt": "A 0.40 m rod moves at 5.0 m s⁻¹ across a 0.25 T field. The induced voltage is…",
      "options": [
        "0.50 V",
        "8.0 V",
        "2.0 V",
        "0.020 V"
      ],
      "answerIndex": 0,
      "explanation": "\\(V = BvL = 0.25 \\times 5.0 \\times 0.40 = 0.50\\,\\mathrm{V}\\)."
    },
    {
      "id": "induct-2",
      "prompt": "A rod moves along the direction of the magnetic field lines. The induced voltage is…",
      "options": [
        "BvL",
        "zero",
        "a maximum",
        "negative"
      ],
      "answerIndex": 1,
      "explanation": "The rod doesn't cut any field lines, so there is no force along it on its charges and no voltage."
    },
    {
      "id": "induct-3",
      "prompt": "Where does the voltage across a moving rod come from?",
      "options": [
        "Friction with the rails",
        "The magnetic force Bqv on its free charges, along the rod",
        "The resistor",
        "Gravity"
      ],
      "answerIndex": 1,
      "explanation": "The free charges move with the rod across the field, so each feels F = Bqv along the rod and they gather at one end."
    },
    {
      "id": "induct-4",
      "prompt": "A moving rod in a complete circuit carries an induced current. The magnetic force on the rod…",
      "options": [
        "helps it move",
        "opposes its motion",
        "is zero",
        "points into the page"
      ],
      "answerIndex": 1,
      "explanation": "Lenz's law: the induced current makes a force that opposes the change that caused it."
    },
    {
      "id": "induct-5",
      "prompt": "Why must the induced current oppose the motion?",
      "options": [
        "Charge is conserved",
        "Energy is conserved",
        "The resistor is too big",
        "The field is uniform"
      ],
      "answerIndex": 1,
      "explanation": "If it helped the motion, the rod would speed up by itself and make energy from nothing."
    },
    {
      "id": "induct-6",
      "prompt": "A rod moving on rails induces 0.60 V in a 3.0 Ω circuit. The current is…",
      "options": [
        "1.8 A",
        "0.20 A",
        "5.0 A",
        "3.6 A"
      ],
      "answerIndex": 1,
      "explanation": "\\(\\mathrm{I} = \\frac{V}{R} = \\frac{0.60}{3.0} = 0.20\\,\\mathrm{A}\\)."
    },
    {
      "id": "induct-7",
      "prompt": "A magnet is held still inside a coil. The meter connected to the coil reads…",
      "options": [
        "a steady current",
        "zero",
        "an alternating current",
        "the maximum"
      ],
      "answerIndex": 1,
      "explanation": "A voltage is only induced while something changes: the magnet must move relative to the coil."
    },
    {
      "id": "induct-8",
      "prompt": "Which change does NOT increase the induced voltage across a moving rod?",
      "options": [
        "Moving it faster",
        "Using a stronger field",
        "Using a longer rod in the field",
        "Using a rod with a higher resistance"
      ],
      "answerIndex": 3,
      "explanation": "\\(V = BvL\\): resistance doesn't appear. A higher resistance only reduces the current."
    },
    {
      "id": "induct-9",
      "prompt": "A rod is pushed at constant speed with an induced current flowing. The work done by the push becomes…",
      "options": [
        "kinetic energy of the rod",
        "electrical energy, then heat in the resistor",
        "magnetic energy stored forever",
        "nothing; it's lost"
      ],
      "answerIndex": 1,
      "explanation": "At constant speed the kinetic energy doesn't change, so all the work becomes electrical energy, which the resistor turns into heat."
    },
    {
      "id": "induct-10",
      "prompt": "A generator's coil turns steadily in a magnetic field. The voltage it produces…",
      "options": [
        "is constant",
        "reverses direction every half turn",
        "is zero",
        "only appears once"
      ],
      "answerIndex": 1,
      "explanation": "Each side of the coil cuts the field one way and then the other, so the output is alternating (AC)."
    }
  ]
};
