/** A student answer with one wrong sentence. `fix` may hold **bold** and $...$ maths. */
export type SpotQuestion = { readonly question: string; readonly answer: readonly string[]; readonly bad: number; readonly fix: string };

export const spotQuestions: readonly SpotQuestion[] = [
  {
    "question": "Two resistors, 2 Ω and 8 Ω, are connected in parallel across a battery. Describe the current in each.",
    "answer": [
      "Both resistors have the same voltage across them.",
      "Current takes the path of least resistance, so all of the current flows through the 2 Ω resistor.",
      "The total current is the sum of the branch currents."
    ],
    "bad": 1,
    "fix": "Current divides between the branches. Every branch carries some current: the 2 Ω resistor carries **four times** the current of the 8 Ω resistor, not all of it."
  },
  {
    "question": "A battery supplies a larger current when a second lamp is added in parallel. Explain what happens to the terminal voltage.",
    "answer": [
      "The battery has internal resistance.",
      "When the current increases, the emf of the battery decreases.",
      "So the voltage across the terminals is lower."
    ],
    "bad": 1,
    "fix": "The **emf does not change**. The lost volts, Ir, increase, so the terminal voltage V = ε − Ir decreases."
  },
  {
    "question": "Describe what happens when a capacitor is connected to a battery through a resistor.",
    "answer": [
      "Electrons flow onto one plate and off the other plate.",
      "The current flows through the gap between the plates of the capacitor.",
      "The voltage across the capacitor rises until it equals the battery voltage."
    ],
    "bad": 1,
    "fix": "No charge crosses the gap. Charge flows **onto one plate and off the other** through the rest of the circuit, and that flow is the current."
  },
  {
    "question": "A 100 µF capacitor is charged through a 10 kΩ resistor. How long does it take to charge?",
    "answer": [
      "The time constant is τ = RC = 1.0 s.",
      "After one time constant the capacitor is fully charged.",
      "The current then falls to zero."
    ],
    "bad": 1,
    "fix": "After one time constant the capacitor has reached **63%** of its final voltage. It is fully charged after about five time constants (5 s)."
  },
  {
    "question": "Two capacitors, 4 µF and 6 µF, are connected in series. Find the total capacitance.",
    "answer": [
      "Capacitors in series add together, like resistors in series.",
      "So the total capacitance is 10 µF."
    ],
    "bad": 0,
    "fix": "Capacitors combine the opposite way to resistors. In series, 1/C = 1/4 + 1/6, so C = **2.4 µF**. They add in parallel."
  },
  {
    "question": "A coil sits in a strong, steady magnetic field. Explain whether there is an induced emf.",
    "answer": [
      "There is a large magnetic flux through the coil.",
      "Because the flux is large, a large emf is induced in the coil.",
      "If the coil is part of a circuit, a current flows."
    ],
    "bad": 1,
    "fix": "A steady flux induces **no emf**. An emf is induced only while the flux is **changing**; its size depends on the rate of change."
  },
  {
    "question": "State Lenz's law.",
    "answer": [
      "An induced current produces its own magnetic field.",
      "This field always opposes the magnetic field that caused it.",
      "This is a consequence of conservation of energy."
    ],
    "bad": 1,
    "fix": "The induced field opposes the **change** in flux, not the field itself. If the flux is decreasing, the induced field is in the **same** direction as the original field."
  },
  {
    "question": "An inductor and a resistor are connected in series to a battery. Describe the voltage across the inductor a long time after the switch is closed.",
    "answer": [
      "The current has reached a steady value.",
      "The inductor now has its maximum voltage across it, because the current through it is a maximum.",
      "The current is limited only by the resistance in the circuit."
    ],
    "bad": 1,
    "fix": "In the steady state the current is not changing, so the back emf is **zero**. An ideal inductor then has no voltage across it. The voltage is a maximum at the instant the switch is closed."
  },
  {
    "question": "An ideal transformer steps 240 V up to 2400 V. Describe the power output.",
    "answer": [
      "The secondary coil has 10 times as many turns as the primary coil.",
      "The voltage is 10 times bigger, so the power out is 10 times bigger than the power in.",
      "The secondary current is smaller than the primary current."
    ],
    "bad": 1,
    "fix": "A transformer cannot create power. For an ideal transformer **power out = power in**, so the current is 10 times smaller."
  },
  {
    "question": "The mains supply is 240 V rms. Find the peak voltage.",
    "answer": [
      "The rms voltage is the DC voltage that gives the same heating effect.",
      "V_max = V_rms / √2",
      "So the peak voltage is 170 V."
    ],
    "bad": 1,
    "fix": "The peak is bigger than the rms value: $V_{max}$ = √2 × $V_{rms}$ = **339 V**."
  },
  {
    "question": "The frequency of an AC supply connected to a capacitor is increased. Describe the effect on the current.",
    "answer": [
      "The reactance of a capacitor is X_C = 1/ωC.",
      "So when the frequency increases, the reactance of the capacitor increases.",
      "The current changes because I = V/X_C."
    ],
    "bad": 1,
    "fix": "$X_{C}$ = 1/ωC, so a higher frequency gives a **smaller** reactance and a larger current. It is the inductor whose reactance rises with frequency."
  },
  {
    "question": "Describe a series LCR circuit at resonance.",
    "answer": [
      "At resonance the reactances are equal: X_L = X_C.",
      "The impedance of the circuit is a maximum.",
      "The supply voltage is in phase with the current."
    ],
    "bad": 1,
    "fix": "$V_{L}$ and $V_{C}$ cancel, so the impedance is a **minimum** (Z = R) and the current is a maximum."
  }
];
