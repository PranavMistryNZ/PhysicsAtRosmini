export type ExamTopic = 'dc' | 'cap' | 'ind' | 'ac';
export type PointLevel = 'A' | 'M' | 'E';

/** Models and points may hold **bold** and $...$ maths. */
export type ExamPart = { readonly question: string; readonly model: string };
export type MarkPoint = { readonly level: PointLevel; readonly text: string };
export type ExamSetQuestion = { readonly topic: ExamTopic; readonly name: string; readonly context: string; readonly parts: readonly ExamPart[]; readonly points: readonly MarkPoint[] };

export const examQuestions: readonly ExamSetQuestion[] = [
  {
    "topic": "dc",
    "name": "Heater and battery",
    "context": "A battery has an emf of 12.0 V and an internal resistance of 0.80 Ω. It is connected to a heater of resistance 5.2 Ω.",
    "parts": [
      {
        "question": "Calculate the current in the circuit and the terminal voltage of the battery.",
        "model": "I = ε/(R + r) = 12.0/6.0 = **2.0 A**. V = IR = 2.0 × 5.2 = **10.4 V** (or V = ε − Ir = 12.0 − 1.6)."
      },
      {
        "question": "Explain why the terminal voltage is less than the emf.",
        "model": "The emf is the energy given to each coulomb by the battery. The current also flows through the internal resistance, so each coulomb loses some of that energy as heat inside the battery (the lost volts, Ir = 1.6 V). What is left, V = ε − Ir, is the terminal voltage."
      },
      {
        "question": "A second identical heater is connected in parallel with the first. Explain, with calculations, what happens to the terminal voltage and to the total power delivered to the heaters.",
        "model": "Two 5.2 Ω heaters in parallel have a resistance of 2.6 Ω, so the total resistance falls to 3.4 Ω and the current rises to 12.0/3.4 = **3.5 A**. The lost volts rise to 3.5 × 0.80 = 2.8 V, so the terminal voltage falls to **9.2 V**. Total power to the heaters rises from 10.4 × 2.0 = 20.8 W to 9.2 × 3.5 = **32 W**, but each heater now gets only 16 W because the voltage across it is lower."
      }
    ],
    "points": [
      {
        "level": "A",
        "text": "(a) 2.0 A and 10.4 V"
      },
      {
        "level": "A",
        "text": "(b) Mentions internal resistance or lost volts"
      },
      {
        "level": "A",
        "text": "(c) Parallel resistance 2.6 Ω"
      },
      {
        "level": "M",
        "text": "(b) Energy per coulomb is dissipated in the internal resistance, so V = ε − Ir"
      },
      {
        "level": "M",
        "text": "(c) New current 3.5 A and terminal voltage 9.2 V"
      },
      {
        "level": "M",
        "text": "(c) Terminal voltage falls because the larger current gives larger lost volts"
      },
      {
        "level": "E",
        "text": "(c) Complete answer including the power: total rises from 20.8 W to 32 W, while each heater gets less (16 W)"
      }
    ]
  },
  {
    "topic": "dc",
    "name": "Two batteries and Kirchhoff",
    "context": "Battery A (emf 12.0 V, in series with a 2.0 Ω resistor) and battery B (emf 6.0 V, in series with a 4.0 Ω resistor) are connected in parallel with each other across an 8.0 Ω resistor. The positive terminals of both batteries are joined to the top of the 8.0 Ω resistor. Call the current up through battery A I₁, the current up through battery B I₂, and the current down through the 8.0 Ω resistor I₃.",
    "parts": [
      {
        "question": "Write the junction equation for the top junction, and state the conservation law it expresses.",
        "model": "I₁ + I₂ = I₃. Charge is conserved: the charge arriving at the junction each second equals the charge leaving."
      },
      {
        "question": "Write a loop equation for each battery loop (each loop includes the 8.0 Ω resistor), and state the conservation law the loop rule expresses.",
        "model": "Loop A: 12.0 − 2.0I₁ − 8.0I₃ = 0. Loop B: 6.0 − 4.0I₂ − 8.0I₃ = 0. Energy is conserved: around a closed loop the energy gained per coulomb equals the energy lost per coulomb."
      },
      {
        "question": "Solve the equations to find the three currents, and explain what your answer for I₂ shows.",
        "model": "Substituting I₁ = (12.0 − 8.0I₃)/2.0 and I₂ = (6.0 − 8.0I₃)/4.0 into the junction equation gives I₃ = **1.07 A**, so the voltage across the 8.0 Ω resistor is 8.6 V. Then I₁ = **1.71 A** and I₂ = **−0.64 A**. The negative sign means the current in battery B is opposite to the direction assumed: it flows down through B, into its positive terminal. The voltage across the branch (8.6 V) is greater than B's emf (6.0 V), so battery A is driving current backwards through B and charging it."
      }
    ],
    "points": [
      {
        "level": "A",
        "text": "(a) I₁ + I₂ = I₃ and conservation of charge"
      },
      {
        "level": "A",
        "text": "(b) One correct loop equation"
      },
      {
        "level": "A",
        "text": "(b) States the loop rule expresses conservation of energy"
      },
      {
        "level": "M",
        "text": "(b) Both loop equations correct, with consistent signs"
      },
      {
        "level": "M",
        "text": "(c) I₃ = 1.07 A (or 8.6 V across the resistor)"
      },
      {
        "level": "M",
        "text": "(c) I₁ = 1.71 A and I₂ = −0.64 A"
      },
      {
        "level": "E",
        "text": "(c) Interprets the negative sign: current flows backwards through B because 8.6 V is greater than its 6.0 V emf, so B is being charged"
      }
    ]
  },
  {
    "topic": "cap",
    "name": "Charging a capacitor",
    "context": "A 470 µF capacitor is charged from a 9.0 V battery through a 2.2 kΩ resistor. The capacitor is uncharged when the switch is closed.",
    "parts": [
      {
        "question": "Calculate the time constant of the circuit.",
        "model": "τ = RC = 2200 × 470 × 10⁻⁶ = **1.0 s**."
      },
      {
        "question": "Calculate the charge on the capacitor and the energy it stores when it is fully charged.",
        "model": "Q = CV = 470 × 10⁻⁶ × 9.0 = **4.2 × 10⁻³ C**. E = ½QV = ½ × 4.23 × 10⁻³ × 9.0 = **0.019 J**."
      },
      {
        "question": "Describe and explain how the current in the circuit changes with time as the capacitor charges. Include values.",
        "model": "At the instant the switch is closed the capacitor has no charge, so $V_{C}$ = 0 and all 9.0 V is across the resistor: I = 9.0/2200 = **4.1 mA**, its maximum. As charge builds up on the plates, $V_{C}$ = Q/C rises, so the voltage across the resistor, $V_{R}$ = ε − $V_{C}$, falls and the current I = $V_{R}$/R falls. A smaller current adds charge more slowly, so the current falls at a decreasing rate (exponentially). After one time constant (1.0 s) it has fallen to 37% of its initial value, 1.5 mA, and it is effectively zero after about 5 s, when $V_{C}$ = 9.0 V."
      }
    ],
    "points": [
      {
        "level": "A",
        "text": "(a) τ = 1.0 s"
      },
      {
        "level": "A",
        "text": "(b) Q = 4.2 × 10⁻³ C"
      },
      {
        "level": "A",
        "text": "(c) Initial current 4.1 mA"
      },
      {
        "level": "M",
        "text": "(b) E = 0.019 J"
      },
      {
        "level": "M",
        "text": "(c) V_C rises, so the voltage across the resistor falls"
      },
      {
        "level": "M",
        "text": "(c) Current falls, so charge is added more slowly: a decreasing rate"
      },
      {
        "level": "E",
        "text": "(c) Complete chain with values: 4.1 mA at the start, 37% (1.5 mA) after one time constant, zero after about 5τ"
      }
    ]
  },
  {
    "topic": "cap",
    "name": "Capacitors in series and a dielectric",
    "context": "A 20 µF capacitor and a 30 µF capacitor are connected in series across a 12 V battery.",
    "parts": [
      {
        "question": "Calculate the total capacitance.",
        "model": "1/C = 1/20 + 1/30, so C = **12 µF**."
      },
      {
        "question": "Calculate the charge on each capacitor and the voltage across each.",
        "model": "Capacitors in series carry the same charge: Q = CV = 12 × 10⁻⁶ × 12 = **1.44 × 10⁻⁴ C** on each. V = Q/C gives **7.2 V** across the 20 µF and **4.8 V** across the 30 µF."
      },
      {
        "question": "A dielectric with a dielectric constant of 3.0 is now placed between the plates of the 20 µF capacitor, with the battery still connected. Explain, with calculations, what happens to the charge stored and to the voltage across each capacitor.",
        "model": "C ∝ $ε_{r}$, so that capacitor becomes 60 µF. The total capacitance rises to (60 × 30)/90 = **20 µF**. The battery voltage is unchanged, so the charge on each capacitor rises to 20 × 10⁻⁶ × 12 = **2.4 × 10⁻⁴ C**: extra charge flows from the battery. The voltages become 2.4 × 10⁻⁴/60 × 10⁻⁶ = **4.0 V** across the capacitor with the dielectric and **8.0 V** across the 30 µF. They still add to 12 V."
      }
    ],
    "points": [
      {
        "level": "A",
        "text": "(a) 12 µF"
      },
      {
        "level": "A",
        "text": "(b) States that capacitors in series have the same charge"
      },
      {
        "level": "A",
        "text": "(c) New capacitance 60 µF"
      },
      {
        "level": "M",
        "text": "(b) Q = 1.44 × 10⁻⁴ C"
      },
      {
        "level": "M",
        "text": "(b) 7.2 V and 4.8 V"
      },
      {
        "level": "M",
        "text": "(c) New total 20 µF and charge 2.4 × 10⁻⁴ C"
      },
      {
        "level": "E",
        "text": "(c) Complete answer: more charge flows from the battery, and the voltages change to 4.0 V and 8.0 V, still adding to 12 V"
      }
    ]
  },
  {
    "topic": "ind",
    "name": "Changing flux in a coil",
    "context": "A coil of 200 turns has an area of 4.0 × 10⁻³ m². A magnetic field at right angles to the plane of the coil falls steadily from 0.50 T to 0.10 T in 0.020 s.",
    "parts": [
      {
        "question": "Calculate the flux through one turn of the coil at the start.",
        "model": "Φ = BA = 0.50 × 4.0 × 10⁻³ = **2.0 × 10⁻³ Wb**."
      },
      {
        "question": "Calculate the emf induced in the coil.",
        "model": "ΔΦ = (0.10 − 0.50) × 4.0 × 10⁻³ = −1.6 × 10⁻³ Wb. ε = −N ΔΦ/Δt = 200 × 1.6 × 10⁻³/0.020 = **16 V**."
      },
      {
        "question": "The same change in field now takes place in half the time, and the ends of the coil are joined. Explain what happens to the induced emf, and use Lenz's law to explain the direction of the magnetic field produced by the induced current.",
        "model": "The change in flux is the same but it happens in half the time, so the rate of change of flux doubles and the emf doubles to **32 V**. The flux through the coil is decreasing. By Lenz's law the induced current opposes this change, so its magnetic field is in the **same direction** as the original field, trying to keep the flux up. If it acted the other way it would increase the change and energy would not be conserved."
      }
    ],
    "points": [
      {
        "level": "A",
        "text": "(a) 2.0 × 10⁻³ Wb"
      },
      {
        "level": "A",
        "text": "(b) Uses Faraday's law with N = 200"
      },
      {
        "level": "A",
        "text": "(c) States the emf is larger"
      },
      {
        "level": "M",
        "text": "(b) 16 V"
      },
      {
        "level": "M",
        "text": "(c) 32 V, because the rate of change of flux doubles"
      },
      {
        "level": "M",
        "text": "(c) Induced field is in the same direction as the original field"
      },
      {
        "level": "E",
        "text": "(c) Complete Lenz reasoning: it opposes the decrease in flux (not the field), linked to conservation of energy"
      }
    ]
  },
  {
    "topic": "ind",
    "name": "Inductor in a DC circuit",
    "context": "An inductor of inductance 0.40 H and internal resistance 4.0 Ω is connected in series with a 16 Ω resistor, a switch and a 12 V battery.",
    "parts": [
      {
        "question": "Calculate the time constant of the circuit.",
        "model": "τ = L/R, using the total resistance: 0.40/(16 + 4.0) = **0.020 s**."
      },
      {
        "question": "Calculate the steady current, and the energy stored in the inductor when the current is steady.",
        "model": "I = V/R = 12/20 = **0.60 A**. E = ½LI² = ½ × 0.40 × 0.60² = **0.072 J**."
      },
      {
        "question": "Explain why the current does not reach its steady value as soon as the switch is closed, and why a spark may be seen at the switch when it is opened again.",
        "model": "When the switch is closed the current starts to rise, so the flux through the coil is changing. This induces a back emf that opposes the increase (Lenz), so the current rises gradually; as the rate of change falls the back emf falls, until the current is steady at 0.60 A. When the switch is opened the current falls to zero in a very short time, so ΔI/Δt is very large and ε = −L ΔI/Δt is very large, much more than 12 V. This emf tries to keep the current flowing, so a large voltage appears across the switch gap, the air conducts and a spark jumps, releasing the 0.072 J stored in the magnetic field."
      }
    ],
    "points": [
      {
        "level": "A",
        "text": "(a) τ = 0.020 s, using the total resistance of 20 Ω"
      },
      {
        "level": "A",
        "text": "(b) 0.60 A"
      },
      {
        "level": "A",
        "text": "(c) Mentions back emf or induced emf"
      },
      {
        "level": "M",
        "text": "(b) 0.072 J"
      },
      {
        "level": "M",
        "text": "(c) Rising current gives a changing flux, so a back emf opposes the increase"
      },
      {
        "level": "M",
        "text": "(c) Opening the switch gives a very large rate of change of current, so a very large emf"
      },
      {
        "level": "E",
        "text": "(c) Complete answer for both: gradual rise and the spark, with the emf trying to keep the current flowing and the stored energy released"
      }
    ]
  },
  {
    "topic": "ind",
    "name": "Transformer and lamp",
    "context": "A transformer is used to run a 12 V, 36 W lamp from a 240 V AC supply. The primary coil has 2000 turns.",
    "parts": [
      {
        "question": "Calculate the number of turns on the secondary coil.",
        "model": "$N_{s}$ = $N_{p}$ × $V_{s}$/$V_{p}$ = 2000 × 12/240 = **100 turns**."
      },
      {
        "question": "Assuming the transformer is ideal, calculate the current in the primary coil.",
        "model": "Power in = power out: $I_{p}$ = 36/240 = **0.15 A**."
      },
      {
        "question": "Explain why the transformer would not light the lamp if it were connected to a 240 V DC supply, and why the input power of a real transformer is more than 36 W.",
        "model": "An emf is induced in the secondary only while the flux through it is changing. AC in the primary gives a continuously changing flux in the core, which links the secondary and induces an emf in every turn. A steady DC current gives a constant flux, so no emf is induced and the lamp does not light. In a real transformer some energy is wasted: the changing flux induces eddy currents in the iron core, which heat it (reduced by laminating the core); the coils have resistance, so there is I²R heating; and not all the flux links the secondary. The efficiency is below 100%, so the input power must be more than 36 W."
      }
    ],
    "points": [
      {
        "level": "A",
        "text": "(a) 100 turns"
      },
      {
        "level": "A",
        "text": "(b) 0.15 A"
      },
      {
        "level": "A",
        "text": "(c) States that a changing flux (or changing current) is needed"
      },
      {
        "level": "M",
        "text": "(b) Uses power in = power out"
      },
      {
        "level": "M",
        "text": "(c) AC gives a changing flux in the core, which induces an emf in the secondary; DC gives a constant flux, so no emf"
      },
      {
        "level": "M",
        "text": "(c) Names one loss: eddy currents in the core, or resistance heating of the coils"
      },
      {
        "level": "E",
        "text": "(c) Complete answer for both parts, with at least two losses explained and linked to efficiency below 100%"
      }
    ]
  },
  {
    "topic": "ac",
    "name": "Heater on the mains",
    "context": "A 60 Ω heater is connected to a 240 V rms, 50 Hz AC supply.",
    "parts": [
      {
        "question": "Calculate the peak voltage of the supply.",
        "model": "$V_{max}$ = √2 × $V_{rms}$ = 1.414 × 240 = **339 V**."
      },
      {
        "question": "Calculate the average power dissipated in the heater.",
        "model": "P = $V_{rms}$²/R = 240²/60 = **960 W** ($I_{rms}$ = 4.0 A)."
      },
      {
        "question": "Explain why AC voltages are quoted as rms values, and not as peak or average values.",
        "model": "The average of an alternating voltage over a whole cycle is zero, because it is positive for half the cycle and negative for the other half, so the average is no use. The power dissipated in a resistor depends on V² (P = V²/R), which is always positive, so energy is dissipated in both halves of the cycle. The rms value is the steady DC voltage that would dissipate energy in a resistor at the same average rate, so it can be used directly in P = VI. The peak value is reached only for an instant: the peak power is 339²/60 = 1920 W, twice the average."
      }
    ],
    "points": [
      {
        "level": "A",
        "text": "(a) 339 V"
      },
      {
        "level": "A",
        "text": "(b) 960 W"
      },
      {
        "level": "A",
        "text": "(c) States the average of an AC voltage is zero"
      },
      {
        "level": "M",
        "text": "(c) rms is the DC value that gives the same heating effect (same average power)"
      },
      {
        "level": "M",
        "text": "(c) Power depends on V², so it is positive in both halves of the cycle"
      },
      {
        "level": "M",
        "text": "(b) or (c) I_rms = 4.0 A, or peak power 1920 W"
      },
      {
        "level": "E",
        "text": "(c) Complete, linked explanation of why neither the average nor the peak is useful, and what rms represents"
      }
    ]
  },
  {
    "topic": "ac",
    "name": "Series LCR circuit",
    "context": "A 30 Ω resistor, a 0.20 H inductor and a 100 µF capacitor are connected in series to a 12 V rms, 50 Hz AC supply.",
    "parts": [
      {
        "question": "Calculate the reactance of the inductor and of the capacitor.",
        "model": "ω = 2πf = 314 rad s⁻¹. $X_{L}$ = ωL = 314 × 0.20 = **62.8 Ω**. $X_{C}$ = 1/ωC = 1/(314 × 100 × 10⁻⁶) = **31.8 Ω**."
      },
      {
        "question": "Calculate the impedance of the circuit and the rms current.",
        "model": "Z = √(R² + ($X_{L}$ − $X_{C}$)²) = √(30² + 31.0²) = **43 Ω**. I = V/Z = 12/43.1 = **0.28 A**."
      },
      {
        "question": "The frequency of the supply is lowered until the current is a maximum. Calculate this frequency and explain why the current is a maximum.",
        "model": "This is resonance, when $X_{L}$ = $X_{C}$: f₀ = 1/(2π√(LC)) = 1/(2π√(0.20 × 100 × 10⁻⁶)) = **36 Hz**. The voltages across the inductor and the capacitor are 180° out of phase with each other. At resonance they are equal in size, so they cancel. The impedance is then a minimum, Z = R = 30 Ω, so the current I = V/Z = 12/30 = **0.40 A** is a maximum, and the supply voltage is in phase with the current."
      }
    ],
    "points": [
      {
        "level": "A",
        "text": "(a) X_L = 62.8 Ω"
      },
      {
        "level": "A",
        "text": "(a) X_C = 31.8 Ω"
      },
      {
        "level": "A",
        "text": "(c) States resonance, or X_L = X_C"
      },
      {
        "level": "M",
        "text": "(b) Z = 43 Ω"
      },
      {
        "level": "M",
        "text": "(b) I = 0.28 A"
      },
      {
        "level": "M",
        "text": "(c) f₀ = 36 Hz"
      },
      {
        "level": "E",
        "text": "(c) Explanation: V_L and V_C are 180° out of phase and equal, so they cancel; Z = R is a minimum; the current is 0.40 A"
      }
    ]
  }
];
