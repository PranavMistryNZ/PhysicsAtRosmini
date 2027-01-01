import type { TermGroup } from '../../components/content/KeyTerms';

export const KEY_TERM_GROUPS: readonly TermGroup[] = [
  {
    "title": "Electric fields",
    "to": "field/intro",
    "linkText": "Open Electric fields →",
    "terms": [
      {
        "name": "Charge",
        "meaning": "A property of matter that causes electric forces. It is positive or negative and is measured in coulombs (C)."
      },
      {
        "name": "Coulomb (C)",
        "meaning": "The unit of charge. One coulomb is the charge on about $6.25\\times10^{18}$ electrons."
      },
      {
        "name": "Electron",
        "meaning": "A negatively charged particle outside the nucleus, with charge $-1.6\\times10^{-19}\\,\\mathrm{C}$ and a very small mass. Objects become charged by gaining or losing electrons."
      },
      {
        "name": "Proton",
        "meaning": "A positively charged particle in the nucleus, with charge $+1.6\\times10^{-19}\\,\\mathrm{C}$ and about 1800 times the mass of an electron."
      },
      {
        "name": "Like and unlike charges",
        "meaning": "Like charges (+ + or − −) repel each other; unlike charges (+ −) attract."
      },
      {
        "name": "Electric field",
        "meaning": "The region around a charged object where another charge feels a force. Its direction is the direction of the force on a positive charge."
      },
      {
        "name": "Electric field lines",
        "meaning": "Lines drawn to show a field: arrows point away from positive and towards negative, and closer lines mean a stronger field."
      },
      {
        "name": "Electric field strength (E)",
        "meaning": "The force per coulomb on a charge in the field: $E = \\frac{F}{q}$. Between parallel plates $E = \\frac{V}{d}$. Units: N C⁻¹ or V m⁻¹."
      },
      {
        "name": "Uniform field",
        "meaning": "A field with the same strength and direction everywhere, such as between parallel plates. Its field lines are parallel and evenly spaced."
      },
      {
        "name": "Parallel plates",
        "meaning": "Two flat metal plates facing each other with a voltage between them, giving a uniform electric field in the gap."
      },
      {
        "name": "Electric (electrostatic) force",
        "meaning": "The force on a charge in an electric field: $F = Eq$. On a positive charge it acts along the field; on a negative charge it acts against it."
      },
      {
        "name": "Electric potential energy",
        "meaning": "The energy a charge has because of its position in an electric field. Moving a distance d along a uniform field changes it by $\\Delta E_{p} = Eqd$."
      },
      {
        "name": "Voltage between plates",
        "meaning": "The energy change per coulomb for a charge moving from one plate to the other: $V = \\frac{\\Delta E}{q}$."
      },
      {
        "name": "Cathode ray tube",
        "meaning": "A vacuum tube in which electrons from a hot negative electrode (the cathode) are accelerated towards a positive electrode (the anode) by an electric field."
      },
      {
        "name": "Millikan's experiment",
        "meaning": "An experiment that balanced the weight of charged oil drops against an electric force ($Eq = mg$) to measure the charge on an electron."
      }
    ]
  },
  {
    "title": "DC electricity",
    "to": "dc/intro",
    "linkText": "Open DC electricity →",
    "terms": [
      {
        "name": "Current (I)",
        "meaning": "The rate of flow of charge: $\\mathrm{I} = \\frac{q}{t}$. Measured in amperes (A); one ampere is one coulomb per second."
      },
      {
        "name": "Conventional current",
        "meaning": "Current drawn flowing from the positive terminal to the negative terminal, opposite to the direction the electrons actually move."
      },
      {
        "name": "Voltage (V)",
        "meaning": "The energy transferred per coulomb of charge: $V = \\frac{\\Delta E}{q}$. Measured in volts (V); one volt is one joule per coulomb. Also called potential difference."
      },
      {
        "name": "Resistance (R)",
        "meaning": "How strongly a component opposes current: $R = \\frac{V}{\\mathrm{I}}$. Measured in ohms (Ω)."
      },
      {
        "name": "Ohm's law",
        "meaning": "For a conductor at constant temperature, the current is proportional to the voltage across it: $V = \\mathrm{I}R$ with R constant."
      },
      {
        "name": "Ohmic conductor",
        "meaning": "A component whose resistance stays constant, giving a straight V–I graph through the origin (a resistor at constant temperature)."
      },
      {
        "name": "Non-ohmic conductor",
        "meaning": "A component whose resistance changes as the current or voltage changes, giving a curved V–I graph (a filament lamp, a diode)."
      },
      {
        "name": "Diode",
        "meaning": "A component that lets current through in one direction only."
      },
      {
        "name": "Series circuit",
        "meaning": "Components connected one after another in a single loop. The current is the same in each; the voltages add up to the supply voltage; $R_{T} = R_{1} + R_{2} + \\dots$"
      },
      {
        "name": "Parallel circuit",
        "meaning": "Components connected on separate branches. The voltage is the same across each branch; the branch currents add up to the supply current; $\\frac{1}{R_{T}} = \\frac{1}{R_{1}} + \\frac{1}{R_{2}} + \\dots$"
      },
      {
        "name": "Combination circuit",
        "meaning": "A circuit with some components in series and some in parallel. Simplify the parallel groups first."
      },
      {
        "name": "Voltage divider",
        "meaning": "Two or more resistors in series that share the supply voltage in proportion to their resistances."
      },
      {
        "name": "Power (P)",
        "meaning": "The rate at which energy is transferred: $P = V\\mathrm{I} = \\frac{\\Delta E}{t}$. Measured in watts (W)."
      },
      {
        "name": "Lamp brightness",
        "meaning": "How bright a lamp is depends on its power, $P = V\\mathrm{I}$: more power means more energy changed to light each second."
      },
      {
        "name": "Ammeter",
        "meaning": "A meter that measures current. It is connected in series and has a very low resistance."
      },
      {
        "name": "Voltmeter",
        "meaning": "A meter that measures voltage. It is connected in parallel across a component and has a very high resistance."
      },
      {
        "name": "Short circuit",
        "meaning": "A very low resistance path that lets current bypass a component. That component gets no current and the total current becomes large."
      }
    ]
  },
  {
    "title": "Magnetism",
    "to": "mag/intro",
    "linkText": "Open Magnetism →",
    "terms": [
      {
        "name": "Magnetic field",
        "meaning": "The region around a magnet or a current where a magnetic material, a moving charge or a current feels a force. Field lines run from N to S outside a magnet."
      },
      {
        "name": "Magnetic field strength (B)",
        "meaning": "How strong a magnetic field is, measured in tesla (T)."
      },
      {
        "name": "Tesla (T)",
        "meaning": "The unit of magnetic field strength. A 1 T field gives a force of 1 N on each metre of wire carrying 1 A at right angles to it."
      },
      {
        "name": "Right-hand grip rule (wire)",
        "meaning": "Point your right thumb along the conventional current; your fingers curl in the direction of the magnetic field around the wire."
      },
      {
        "name": "Solenoid",
        "meaning": "A coil of wire. With a current in it, its field is like a bar magnet's, with a uniform field inside."
      },
      {
        "name": "Right-hand grip rule (solenoid)",
        "meaning": "Curl your right fingers in the direction of the current around the coil; your thumb points to the N pole."
      },
      {
        "name": "Electromagnet",
        "meaning": "A solenoid, usually with a soft-iron core, that is a magnet only while current flows. It is stronger with more current, more turns or an iron core."
      },
      {
        "name": "Motor effect",
        "meaning": "The force on a current-carrying wire in a magnetic field. It is the reason electric motors turn."
      },
      {
        "name": "Force on a wire",
        "meaning": "$F = BIL$ for a wire of length L at right angles to the field. The force is zero if the wire is parallel to the field."
      },
      {
        "name": "Force on a moving charge",
        "meaning": "$F = Bqv$ for a charge moving at right angles to the field. The force is at right angles to the velocity, so the path curves."
      },
      {
        "name": "Right-hand slap rule",
        "meaning": "Fingers along the field, thumb along the movement of positive charge (conventional current, or the velocity of a positive charge): the palm pushes in the direction of the force. Reverse it for a negative charge."
      },
      {
        "name": "Perpendicular",
        "meaning": "At right angles (90°). $F = BIL$, $F = Bqv$ and $V = BvL$ use the parts of the motion or current that are perpendicular to the field."
      }
    ]
  },
  {
    "title": "Electromagnetic induction",
    "to": "induct/intro",
    "linkText": "Open Induction →",
    "terms": [
      {
        "name": "Electromagnetic induction",
        "meaning": "Producing a voltage across a conductor by moving it across magnetic field lines, or by changing the field through a coil."
      },
      {
        "name": "Induced voltage",
        "meaning": "The voltage produced by induction. For a straight conductor of length L moving at speed v at right angles to a field B: $V = BvL$."
      },
      {
        "name": "Induced current",
        "meaning": "The current that flows when an induced voltage is connected in a complete circuit: $\\mathrm{I} = \\frac{V}{R}$."
      },
      {
        "name": "Lenz's law",
        "meaning": "An induced current flows in the direction that opposes the change causing it. A moving conductor feels a force opposing its motion."
      },
      {
        "name": "Generator",
        "meaning": "A device that turns kinetic energy into electrical energy by rotating a coil in a magnetic field (or a magnet near a coil)."
      },
      {
        "name": "Energy in induction",
        "meaning": "Work must be done to move the conductor against the opposing magnetic force. That work is transformed into electrical energy, then heat in the circuit."
      }
    ]
  }
];
