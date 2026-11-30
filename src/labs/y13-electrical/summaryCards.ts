/** A summary card on the first page of the course map. Points, say and watch may hold **bold** and $...$ maths. */
export type SummaryCard = {
  readonly number: string;
  readonly title: string;
  readonly where: string;
  readonly color: string;
  readonly points: readonly string[];
  /** `given` marks an equation listed in the supplied formulae. `tex` is bare TeX. */
  readonly equations: readonly { readonly tex: string; readonly given: boolean }[];
  readonly say: string;
  readonly watch: string;
  /** `to` is 'topic/view'. */
  readonly links: readonly { readonly to: string; readonly label: string }[];
};

export const summaryCards: readonly SummaryCard[] = [
  {
    "number": "01",
    "title": "DC circuits: emf and Kirchhoff",
    "where": "Tabs 1.1 to 1.3",
    "color": "#8fd694",
    "points": [
      "**emf** ($\\varepsilon$) is the energy given to each coulomb by the source. **Potential difference** is the energy each coulomb loses in a component.",
      "A real battery has **internal resistance** $r$. The \"lost volts\" are $\\mathrm{I}r$, so the terminal voltage is $V = \\varepsilon - \\mathrm{I}r$.",
      "More current means more lost volts, so the terminal voltage falls. With no current, $V = \\varepsilon$.",
      "On a graph of $V$ against $\\mathrm{I}$: the gradient is $-r$ and the intercept is $\\varepsilon$.",
      "**Junction rule:** current in = current out (charge is conserved). **Loop rule:** the voltages around any closed loop add to zero (energy is conserved)."
    ],
    "equations": [
      {
        "tex": "\\varepsilon = V + \\mathrm{I}r",
        "given": false
      },
      {
        "tex": "V = \\mathrm{I}R",
        "given": false
      },
      {
        "tex": "P = V\\mathrm{I}",
        "given": false
      },
      {
        "tex": "\\Sigma \\mathrm{I} = 0",
        "given": false
      },
      {
        "tex": "\\Sigma V = 0",
        "given": false
      }
    ],
    "say": "“The current increases, so the lost volts $\\mathrm{I}r$ increase. The emf is constant, so the terminal voltage $V = \\varepsilon - \\mathrm{I}r$ decreases.”",
    "watch": "the emf does not change when the current changes. Current does not take the “path of least resistance”: every branch carries some.",
    "links": [
      {
        "to": "dc/intro",
        "label": "1.1 Introduction"
      },
      {
        "to": "dc/battery",
        "label": "1.2 Battery lab"
      },
      {
        "to": "dc/kirchhoff",
        "label": "1.3 Kirchhoff"
      }
    ]
  },
  {
    "number": "02",
    "title": "Capacitors in DC circuits",
    "where": "Tabs 2.1 to 2.4",
    "color": "#ff9eb5",
    "points": [
      "A capacitor stores charge on its plates: $Q = CV$. Bigger plate area, a smaller gap or a dielectric all increase $C$.",
      "Energy stored is the area under the $V$–$Q$ graph: $E = \\tfrac{1}{2}QV$.",
      "**Charging:** as charge builds up, $V_C$ rises, so the voltage across the resistor falls, so the current falls. Charging slows down (exponential).",
      "**Time constant** $\\tau = RC$: 63% charged after $\\tau$; when discharging, 37% is left after $\\tau$. About $5\\tau$ to finish.",
      "**Parallel:** same voltage, capacitances add. **Series:** same charge, $1/C$ adds. The opposite way round to resistors."
    ],
    "equations": [
      {
        "tex": "Q = CV",
        "given": true
      },
      {
        "tex": "C = \\dfrac{\\varepsilon_0\\varepsilon_r A}{d}",
        "given": true
      },
      {
        "tex": "E = \\tfrac{1}{2}QV",
        "given": true
      },
      {
        "tex": "\\tau = RC",
        "given": true
      },
      {
        "tex": "C_{\\text{par}} = C_1 + C_2",
        "given": false
      }
    ],
    "say": "“As the capacitor charges, $V_C$ increases, so the voltage across the resistor decreases and the current $\\mathrm{I} = V_R/R$ decreases.”",
    "watch": "no charge crosses the gap between the plates. A capacitor is not full after one time constant. Convert µF to F.",
    "links": [
      {
        "to": "cap/intro",
        "label": "2.1 Introduction"
      },
      {
        "to": "cap/plates",
        "label": "2.2 Plate builder"
      },
      {
        "to": "cap/rc",
        "label": "2.3 RC circuit"
      },
      {
        "to": "cap/combine",
        "label": "2.4 Combining"
      }
    ]
  },
  {
    "number": "03",
    "title": "Flux, Faraday and Lenz",
    "where": "Tabs 3.1 to 3.3",
    "color": "#f0a66a",
    "points": [
      "**Magnetic flux** through a coil: $\\Phi = BA$, with the area at right angles to the field.",
      "**Faraday:** an emf is induced only while the flux is **changing**. Its size is the rate of change of flux, times the number of turns.",
      "On a $\\Phi$–$t$ graph the emf is the (negative) **gradient**. Steady flux gives zero emf.",
      "**Lenz:** the induced current flows in the direction that **opposes the change** in flux. This is conservation of energy.",
      "A rod of length $L$ moving at speed $v$ across a field has an emf $\\varepsilon = BvL$."
    ],
    "equations": [
      {
        "tex": "\\Phi = BA",
        "given": true
      },
      {
        "tex": "\\varepsilon = -\\dfrac{\\Delta\\Phi}{\\Delta t}",
        "given": true
      },
      {
        "tex": "\\varepsilon = -N\\dfrac{\\Delta\\Phi}{\\Delta t}",
        "given": false
      },
      {
        "tex": "\\varepsilon = BvL",
        "given": false
      }
    ],
    "say": "“The flux through the coil is increasing, so an emf is induced. The induced current produces a field that opposes this increase.”",
    "watch": "Lenz opposes the **change** in flux, not the flux. A large steady flux induces nothing.",
    "links": [
      {
        "to": "ind/flux",
        "label": "3.1 Flux & Faraday"
      },
      {
        "to": "ind/magnet",
        "label": "3.2 Magnet & coil"
      },
      {
        "to": "ind/graphs",
        "label": "3.3 Graphs"
      }
    ]
  },
  {
    "number": "04",
    "title": "Inductors in DC circuits",
    "where": "Tabs 3.4 to 3.7",
    "color": "#78d9f7",
    "points": [
      "A changing current in a coil changes its own flux, which induces a **back emf** that opposes the change in current.",
      "**Switch on:** the back emf is largest at the start, so the current rises gradually (exponentially) to $\\varepsilon/R$.",
      "**Time constant** $\\tau = L/R$, where $R$ is the **total** resistance, including the inductor's own. 63% of the final current after $\\tau$.",
      "**Steady current:** no change in flux, so no back emf. An ideal inductor then acts like a plain wire.",
      "**Switch off:** the current falls very quickly, so the induced emf is very large: a spark. The energy $\\tfrac{1}{2}L\\mathrm{I}^2$ stored in the magnetic field is released."
    ],
    "equations": [
      {
        "tex": "\\varepsilon = -L\\dfrac{\\Delta \\mathrm{I}}{\\Delta t}",
        "given": true
      },
      {
        "tex": "\\tau = \\dfrac{L}{R}",
        "given": true
      },
      {
        "tex": "E = \\tfrac{1}{2}L\\mathrm{I}^{2}",
        "given": true
      }
    ],
    "say": "“The current is changing, so the flux through the coil is changing. This induces a back emf that opposes the change in current.”",
    "watch": "an inductor opposes a **change** in current, not the current. More inductance does not change the final current, only how long it takes.",
    "links": [
      {
        "to": "ind/intro",
        "label": "3.4 Inductors"
      },
      {
        "to": "ind/coil",
        "label": "3.5 Coil builder"
      },
      {
        "to": "ind/lr",
        "label": "3.6 LR circuit"
      },
      {
        "to": "ind/off",
        "label": "3.7 Switching off"
      }
    ]
  },
  {
    "number": "05",
    "title": "Capacitor and inductor side by side",
    "where": "Tabs 2.3, 3.6",
    "color": "#78d9f7",
    "points": [
      "**At the instant the switch closes:** a capacitor has $V_C = 0$ and the current is a maximum, $\\varepsilon/R$. An inductor has the full supply voltage across it and the current is zero.",
      "**A long time later:** a capacitor has $V_C = \\varepsilon$ and the current is zero. An inductor has no back emf and the current is a maximum, $\\varepsilon/R$.",
      "Capacitor current **decays**; inductor current **grows**. Both are exponential with a time constant.",
      "A capacitor stores energy in the **electric field** between its plates; an inductor stores energy in its **magnetic field**.",
      "Bigger $R$ makes an RC circuit slower ($\\tau = RC$) but an LR circuit faster ($\\tau = L/R$)."
    ],
    "equations": [
      {
        "tex": "\\tau = RC",
        "given": true
      },
      {
        "tex": "\\tau = \\dfrac{L}{R}",
        "given": true
      },
      {
        "tex": "E = \\tfrac{1}{2}QV",
        "given": true
      },
      {
        "tex": "E = \\tfrac{1}{2}L\\mathrm{I}^{2}",
        "given": true
      }
    ],
    "say": "“At first the capacitor behaves like a wire and the inductor like a break in the circuit. In the steady state it is the other way round.”",
    "watch": "read 63% and 37% from the graph instead of guessing. Decide first: is the quantity growing or decaying?",
    "links": [
      {
        "to": "cap/rc",
        "label": "2.3 RC circuit"
      },
      {
        "to": "ind/lr",
        "label": "3.6 LR circuit"
      }
    ]
  },
  {
    "number": "06",
    "title": "Transformers and transmission",
    "where": "Tabs 3.8 to 3.10",
    "color": "#c5a2ff",
    "points": [
      "AC in the primary coil gives a **changing flux** in the iron core. The core links this flux to the secondary coil, where it induces an emf in every turn.",
      "The voltage ratio equals the turns ratio. More turns on the secondary: step up.",
      "A transformer needs AC. Steady DC gives a constant flux, so no emf is induced.",
      "**Ideal:** power in = power out, so stepping the voltage up steps the current down.",
      "**Transmission:** power lost in the lines is $\\mathrm{I}^2R$. A high voltage means a low current for the same power, so much less is wasted.",
      "Real losses: eddy currents in the core (reduced by laminations), resistance of the coils, flux that does not link the secondary."
    ],
    "equations": [
      {
        "tex": "\\dfrac{V_s}{V_p} = \\dfrac{N_s}{N_p}",
        "given": true
      },
      {
        "tex": "V_p \\mathrm{I}_p = V_s \\mathrm{I}_s",
        "given": false
      },
      {
        "tex": "P_{\\text{loss}} = \\mathrm{I}^{2}R",
        "given": false
      }
    ],
    "say": "“The alternating current in the primary produces a changing flux in the core, which links the secondary and induces an emf in it.”",
    "watch": "a transformer never increases power. No current flows through the core from one coil to the other.",
    "links": [
      {
        "to": "ind/tx",
        "label": "3.8 Transformers"
      },
      {
        "to": "ind/txlab",
        "label": "3.9 Transformer lab"
      },
      {
        "to": "ind/grid",
        "label": "3.10 Transmission"
      }
    ]
  },
  {
    "number": "07",
    "title": "AC: rms, phase and reactance",
    "where": "Tabs 4.1 to 4.3",
    "color": "#ff8a7a",
    "points": [
      "AC voltage and current vary as sine curves. The average over a cycle is zero, so we use **rms** values: the DC value with the same heating effect.",
      "Peak is bigger than rms: $V_{\\text{max}} = \\sqrt{2}\\,V_{\\text{rms}}$. Use rms values in $P = V\\mathrm{I}$ for average power.",
      "**Resistor:** voltage and current are in phase. **Inductor:** voltage leads the current by 90°. **Capacitor:** voltage lags the current by 90°.",
      "**Reactance** is the opposition of an inductor or capacitor to AC, in ohms. $X_L$ rises with frequency; $X_C$ falls with frequency.",
      "Only the resistor dissipates energy. Inductors and capacitors store energy and return it each cycle."
    ],
    "equations": [
      {
        "tex": "V_{\\text{rms}} = \\dfrac{V_{\\text{max}}}{\\sqrt{2}}",
        "given": true
      },
      {
        "tex": "\\omega = 2\\pi f",
        "given": true
      },
      {
        "tex": "X_L = \\omega L",
        "given": true
      },
      {
        "tex": "X_C = \\dfrac{1}{\\omega C}",
        "given": true
      }
    ],
    "say": "“A higher frequency means the current changes more rapidly, so the back emf in the inductor is larger and its reactance $X_L = \\omega L$ increases.”",
    "watch": "do not mix peak and rms values in one calculation. Use $\\omega = 2\\pi f$, not $f$, in the reactance formulas.",
    "links": [
      {
        "to": "ac/intro",
        "label": "4.1 Introduction"
      },
      {
        "to": "ac/rms",
        "label": "4.2 rms & power"
      },
      {
        "to": "ac/phase",
        "label": "4.3 Phase & reactance"
      }
    ]
  },
  {
    "number": "08",
    "title": "Series LCR and resonance",
    "where": "Tab 4.4",
    "color": "#ff8a7a",
    "points": [
      "In a series circuit the current is the same everywhere, so draw the current phasor first. $V_R$ is in phase with it, $V_L$ is 90° ahead, $V_C$ is 90° behind.",
      "$V_L$ and $V_C$ are 180° out of phase, so they subtract. The supply voltage is the **phasor sum**, not the ordinary sum: $V_s = \\sqrt{V_R^2 + (V_L - V_C)^2}$.",
      "**Impedance** $Z$ is the total opposition to AC: $V = \\mathrm{I}Z$.",
      "**Resonance:** when $X_L = X_C$, the voltages $V_L$ and $V_C$ cancel. $Z = R$ (a minimum), the current is a maximum, and the supply voltage is in phase with the current.",
      "Below $f_0$ the circuit is capacitive ($X_C > X_L$); above $f_0$ it is inductive."
    ],
    "equations": [
      {
        "tex": "V = \\mathrm{I}Z",
        "given": true
      },
      {
        "tex": "Z = \\sqrt{R^{2} + (X_L - X_C)^{2}}",
        "given": false
      },
      {
        "tex": "f_0 = \\dfrac{1}{2\\pi\\sqrt{LC}}",
        "given": false
      }
    ],
    "say": "“At resonance $X_L = X_C$, so $V_L$ and $V_C$ are equal and opposite and cancel. The impedance is a minimum, $Z = R$, so the current is a maximum.”",
    "watch": "voltages in an AC circuit add as phasors: $V_R + V_L + V_C$ can be more than the supply voltage. At resonance $V_L$ and $V_C$ are not zero, they cancel.",
    "links": [
      {
        "to": "ac/lcr",
        "label": "4.4 LCR resonance"
      }
    ]
  }
];
