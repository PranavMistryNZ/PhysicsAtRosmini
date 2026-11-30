import type { TermGroup } from '../../components/content/KeyTerms';

export const termGroups: readonly TermGroup[] = [
  {
    "title": "Resistors in DC circuits",
    "to": "dc/intro",
    "linkText": "1.1 Introduction →",
    "terms": [
      {
        "name": "Charge (Q)",
        "meaning": "A property of matter that can be positive or negative. Moving charge is what makes a current. Unit: coulomb (C). One coulomb is the charge of about 6.24 × 10¹⁸ electrons."
      },
      {
        "name": "Current (i)",
        "meaning": "The rate of flow of charge past a point: $\\mathrm{I} = Q/t$. In a metal wire the moving charges are electrons. Unit: ampere (A)."
      },
      {
        "name": "Ampere (A)",
        "meaning": "The unit of current. One ampere is one coulomb of charge passing a point each second."
      },
      {
        "name": "Voltage",
        "meaning": "A general word for an emf or a potential difference, measured in volts (V). One volt is one joule per coulomb."
      },
      {
        "name": "Potential difference (pd)",
        "meaning": "The electrical energy each coulomb of charge loses between two points in a circuit, as it is changed to heat, light or other forms. Unit: V."
      },
      {
        "name": "emf (ε)",
        "meaning": "Electromotive force: the energy a source gives to each coulomb of charge. It is not a force. It equals the terminal voltage when no current flows. Unit: V."
      },
      {
        "name": "Terminal voltage",
        "meaning": "The pd across the terminals of a cell or battery while it is supplying current: $V = \\varepsilon - \\mathrm{I}r$. It is less than the emf because of the internal resistance."
      },
      {
        "name": "Internal resistance (r)",
        "meaning": "The resistance inside a cell, battery or power supply. Current through it uses up some of the emf (“lost volts”, $\\mathrm{I}r$), which limits the pd available to the external circuit."
      },
      {
        "name": "Resistance (R)",
        "meaning": "A measure of how strongly a component opposes current: $R = V/\\mathrm{I}$. Unit: ohm (Ω)."
      },
      {
        "name": "Ohm (Ω)",
        "meaning": "The unit of resistance. A 1 Ω resistor carries a current of 1 A when the pd across it is 1 V."
      },
      {
        "name": "Ohm's law",
        "meaning": "For a conductor at constant temperature, the current is proportional to the pd across it: $V = \\mathrm{I}R$ with R constant."
      },
      {
        "name": "Equivalent resistance",
        "meaning": "The single resistance that could replace a group of resistors and draw the same current from the same supply."
      },
      {
        "name": "Series circuit",
        "meaning": "A circuit with only one path, so the same current passes through every component. The pds add up to the supply voltage."
      },
      {
        "name": "Parallel circuit",
        "meaning": "A circuit in which the current divides into two or more branches and then recombines. Every branch has the same pd across it."
      },
      {
        "name": "Combination circuit",
        "meaning": "A circuit with some components in series and some in parallel."
      },
      {
        "name": "Junction",
        "meaning": "A point where three or more wires meet, so the current can divide or recombine."
      },
      {
        "name": "Loop",
        "meaning": "Any closed path around a circuit, or around part of a circuit, that returns to its starting point."
      },
      {
        "name": "Kirchhoff's current law",
        "meaning": "The total current entering a junction equals the total current leaving it. This is conservation of charge."
      },
      {
        "name": "Kirchhoff's voltage law",
        "meaning": "Around any closed loop, the sum of the emfs equals the sum of the pds (the rises and drops in potential add to zero). This is conservation of energy."
      },
      {
        "name": "Power (P)",
        "meaning": "The rate at which energy is transferred: $P = V\\mathrm{I} = \\mathrm{I}^{2}R = V^{2}/R$. Unit: watt (W)."
      },
      {
        "name": "Watt (W)",
        "meaning": "The unit of power. One watt is one joule of energy transferred each second."
      }
    ]
  },
  {
    "title": "Capacitors in DC circuits",
    "to": "cap/intro",
    "linkText": "2.1 Introduction →",
    "terms": [
      {
        "name": "Capacitor",
        "meaning": "A component that stores charge, and so stores energy in the electric field between its plates. The simplest kind is two parallel metal plates separated by an insulator."
      },
      {
        "name": "Capacitance (C)",
        "meaning": "The charge stored per volt of pd across the capacitor: $C = Q/V$. Unit: farad (F)."
      },
      {
        "name": "Farad (F)",
        "meaning": "The unit of capacitance. A 1 F capacitor stores 1 C of charge for each volt across it. Practical values are usually in µF, nF or pF."
      },
      {
        "name": "Electric field",
        "meaning": "A region in which a charged object experiences a force. Between parallel plates the field is uniform: $E = V/d$."
      },
      {
        "name": "Positively charged object",
        "meaning": "An object that has lost electrons, so it has more positive charge than negative charge."
      },
      {
        "name": "Negatively charged object",
        "meaning": "An object that has gained electrons, so it has more negative charge than positive charge."
      },
      {
        "name": "Capacitor construction equation",
        "meaning": "$C = \\varepsilon_0\\varepsilon_r A/d$. Capacitance is larger for a bigger overlapping plate area, a smaller plate separation and a dielectric with a higher constant."
      },
      {
        "name": "Overlapping area (A)",
        "meaning": "The area of one plate that directly faces the other plate. Only this area contributes to the field and the capacitance. Unit: m²."
      },
      {
        "name": "Plate separation (d)",
        "meaning": "The distance between the two plates. Halving it doubles the capacitance. Unit: m."
      },
      {
        "name": "Permittivity of free space (ε₀)",
        "meaning": "A constant that sets how strong an electric field is produced in a vacuum by a given charge: $8.85\\times10^{-12}\\ \\text{F m}^{-1}$."
      },
      {
        "name": "Dielectric",
        "meaning": "The insulating material between the plates of a capacitor. Its molecules polarise in the field, which reduces the field for a given charge and so increases the capacitance."
      },
      {
        "name": "Dielectric constant ($ε_{r}$)",
        "meaning": "Also called relative permittivity. The factor by which a dielectric increases the capacitance compared with a vacuum. It has no unit (air ≈ 1)."
      },
      {
        "name": "Energy stored in a capacitor",
        "meaning": "Stored in the electric field between the plates: $E = \\tfrac{1}{2}QV = \\tfrac{1}{2}CV^{2}$. Unit: J."
      },
      {
        "name": "RC circuit",
        "meaning": "A circuit containing a resistor and a capacitor. The resistor limits the current, so the capacitor takes time to charge or discharge."
      },
      {
        "name": "Time constant (RC circuit)",
        "meaning": "$\\tau = RC$. The time for the capacitor voltage to rise to 63% of its final value when charging, or fall to 37% of its starting value when discharging. Unit: s."
      },
      {
        "name": "Capacitance of a series network",
        "meaning": "$1/C_T = 1/C_1 + 1/C_2 + \\dots$ The total is smaller than the smallest capacitor."
      },
      {
        "name": "Charge in a series network",
        "meaning": "Every capacitor in series stores the same charge, equal to the charge supplied by the source."
      },
      {
        "name": "Voltage in a series network",
        "meaning": "The supply voltage is shared: the voltages across the capacitors add up to it. The smallest capacitor gets the largest voltage."
      },
      {
        "name": "Capacitance of a parallel network",
        "meaning": "$C_T = C_1 + C_2 + \\dots$ The total is larger than any single capacitor."
      },
      {
        "name": "Charge in a parallel network",
        "meaning": "The total charge is the sum of the charges on each capacitor: $Q_T = Q_1 + Q_2 + \\dots$ The largest capacitor stores the most."
      },
      {
        "name": "Voltage in a parallel network",
        "meaning": "Every capacitor in parallel has the same voltage across it."
      },
      {
        "name": "Combination capacitor network",
        "meaning": "A network with some capacitors in series and some in parallel. Simplify it in stages, one group at a time."
      }
    ]
  },
  {
    "title": "Induction, inductors and transformers",
    "to": "ind/flux",
    "linkText": "3.1 Flux & Faraday →",
    "terms": [
      {
        "name": "Magnetic flux (Φ)",
        "meaning": "A measure of the total magnetic field passing through an area: $\\Phi = BA$ when the field is at right angles to the area. Unit: weber (Wb)."
      },
      {
        "name": "Weber (Wb)",
        "meaning": "The unit of magnetic flux. 1 Wb = 1 T m²."
      },
      {
        "name": "Tesla (T)",
        "meaning": "The unit of magnetic field strength (flux density), B. 1 T = 1 Wb m⁻²."
      },
      {
        "name": "Electromagnetic induction",
        "meaning": "The production of an emf in a conductor when the magnetic flux through it changes."
      },
      {
        "name": "Faraday's law",
        "meaning": "The induced emf equals the rate of change of flux linkage: $\\varepsilon = -N\\,\\Delta\\Phi/\\Delta t$. A faster change, or more turns, gives a larger emf."
      },
      {
        "name": "Lenz's law",
        "meaning": "The induced current flows in the direction that opposes the change in flux that caused it. This is conservation of energy, and it is the minus sign in Faraday's law."
      },
      {
        "name": "Lorentz force",
        "meaning": "The force on a moving charge in electric and magnetic fields. In a wire moving through a magnetic field, this force pushes the charges along the wire, which produces the induced emf."
      },
      {
        "name": "Eddy currents",
        "meaning": "Loops of current induced inside a solid piece of metal by a changing magnetic flux. They heat the metal and, by Lenz's law, oppose the motion or change that caused them."
      },
      {
        "name": "Inductor",
        "meaning": "A coil of wire, often wound on an iron core, that opposes any change in the current through it."
      },
      {
        "name": "Inductance (L)",
        "meaning": "The property of a coil that produces an emf when its current changes: $\\varepsilon = -L\\,\\Delta \\mathrm{I}/\\Delta t$. Unit: henry (H)."
      },
      {
        "name": "Henry (H)",
        "meaning": "The unit of inductance. A 1 H inductor has an induced emf of 1 V when its current changes at 1 A s⁻¹."
      },
      {
        "name": "Self-induction",
        "meaning": "A changing current in a coil changes the coil's own flux, which induces an emf in that same coil."
      },
      {
        "name": "Back emf",
        "meaning": "The emf induced in an inductor by its own changing current. It always opposes the change in current."
      },
      {
        "name": "Mutual inductance",
        "meaning": "A changing current in one coil induces an emf in a second coil nearby, because the first coil's changing flux passes through the second."
      },
      {
        "name": "RL circuit",
        "meaning": "A circuit containing a resistor and an inductor connected to a source. The inductor delays the growth and decay of the current."
      },
      {
        "name": "Time constant (RL circuit)",
        "meaning": "$\\tau = L/R$. The time for the current to rise to 63% of its final value after switching on (or fall to 37% when decaying). Unit: s."
      },
      {
        "name": "Energy stored in an inductor",
        "meaning": "Stored in the magnetic field of the coil: $E = \\tfrac{1}{2}L\\mathrm{I}^{2}$. Unit: J."
      },
      {
        "name": "Primary windings",
        "meaning": "The transformer coil connected to the supply. Its alternating current produces the changing flux in the core. $N_p$ is its number of turns."
      },
      {
        "name": "Secondary windings",
        "meaning": "The transformer coil in which an emf is induced by the changing flux. It supplies the load. $N_s$ is its number of turns."
      },
      {
        "name": "Step-up transformer",
        "meaning": "A transformer with more secondary turns than primary turns, so the output voltage is higher than the input voltage (and the output current is lower)."
      },
      {
        "name": "Step-down transformer",
        "meaning": "A transformer with fewer secondary turns than primary turns, so the output voltage is lower than the input voltage (and the output current is higher)."
      },
      {
        "name": "Isolating transformer",
        "meaning": "A transformer with equal turns on each coil. The voltage is unchanged, but the output has no conducting connection to the mains supply, which makes it safer."
      },
      {
        "name": "Ideal and real transformers",
        "meaning": "An ideal transformer is 100% efficient: $V_p \\mathrm{I}_p = V_s \\mathrm{I}_s$. A real one loses some energy to resistance heating in the coils, eddy currents in the core and flux leakage."
      }
    ]
  },
  {
    "title": "AC circuits",
    "to": "ac/intro",
    "linkText": "4.1 Introduction →",
    "terms": [
      {
        "name": "Sinusoidal curve",
        "meaning": "The smooth, repeating wave shape of a sine function. Mains AC voltage and current vary sinusoidally with time."
      },
      {
        "name": "Frequency (f)",
        "meaning": "The number of complete cycles each second. NZ mains is 50 Hz. Unit: Hz."
      },
      {
        "name": "Period (T)",
        "meaning": "The time for one complete cycle: $T = 1/f$. Unit: s."
      },
      {
        "name": "Angular frequency (ω)",
        "meaning": "The rate of change of phase, in radians per second: $\\omega = 2\\pi f$. Unit: rad s⁻¹."
      },
      {
        "name": "Instantaneous voltage or current",
        "meaning": "The value at one particular moment: $V = V_{\\text{max}}\\sin\\omega t$."
      },
      {
        "name": "Peak voltage or current",
        "meaning": "The maximum value reached in each cycle ($V_{\\text{max}}$, $\\mathrm{I}_{\\text{max}}$): the amplitude of the waveform."
      },
      {
        "name": "rms voltage or current",
        "meaning": "Root mean square: the steady DC value that would give the same heating effect in a resistor. $V_{\\text{rms}} = V_{\\text{max}}/\\sqrt{2}$."
      },
      {
        "name": "Average power",
        "meaning": "The mean rate of energy transfer over a whole cycle: $P = V_{\\text{rms}}\\,\\mathrm{I}_{\\text{rms}}$ for a resistor. It is half the peak power."
      },
      {
        "name": "In phase",
        "meaning": "Reaching their maximum, zero and minimum values at the same times. The voltage across a resistor is in phase with the current through it."
      },
      {
        "name": "Phase angle (φ)",
        "meaning": "A phase difference written as an angle, where one full cycle is 360° (2π rad). In an LCR circuit it is the angle between the supply voltage and the current."
      },
      {
        "name": "Leading",
        "meaning": "Reaching its peak earlier in the cycle. In a capacitor the current leads the voltage by 90°."
      },
      {
        "name": "Lagging",
        "meaning": "Reaching its peak later in the cycle. In an inductor the current lags the voltage by 90°."
      },
      {
        "name": "Phasor",
        "meaning": "A rotating arrow that represents an alternating voltage or current. Its length is the peak (or rms) value and its angle is the phase. Phasors are added like vectors."
      },
      {
        "name": "Reactance (X)",
        "meaning": "The opposition of a capacitor or inductor to alternating current: $X = V/\\mathrm{I}$. Unlike resistance, it depends on frequency and dissipates no energy. Unit: Ω."
      },
      {
        "name": "Capacitive reactance ($X_{C}$)",
        "meaning": "$X_C = 1/(\\omega C)$. It falls as the frequency rises, so a capacitor passes high-frequency AC easily and blocks DC."
      },
      {
        "name": "Inductive reactance ($X_{L}$)",
        "meaning": "$X_L = \\omega L$. It rises with frequency, so an inductor passes DC easily and opposes high-frequency AC."
      },
      {
        "name": "Impedance (Z)",
        "meaning": "The total opposition of a circuit to AC, combining resistance and reactance: $Z = \\sqrt{R^{2} + (X_L - X_C)^{2}}$ and $V = \\mathrm{I}Z$. Unit: Ω."
      },
      {
        "name": "Resonance",
        "meaning": "In a series LCR circuit, the condition $X_L = X_C$. $V_L$ and $V_C$ cancel, the impedance is a minimum (Z = R) and the current is a maximum."
      },
      {
        "name": "Resonant frequency (f₀)",
        "meaning": "The frequency at which resonance occurs: $f_0 = \\dfrac{1}{2\\pi\\sqrt{LC}}$. It is the natural frequency of the circuit."
      }
    ]
  }
];
