export type CeoPart = 'C' | 'E' | 'O' | 'X';

/** X sentences hold wrong physics and carry the reason in `why`. */
export type CeoSentence = { readonly part: CeoPart; readonly text: string; readonly why?: string };

export type CeoQuestion = { readonly title: string; readonly question: string; readonly sentences: readonly CeoSentence[] };

export const ceoQuestions: readonly CeoQuestion[] = [
  {
    "title": "Magnet falling into a coil",
    "question": "A bar magnet is dropped, north pole first, towards a coil whose ends are joined together. Explain why the magnet falls with an acceleration less than g as it approaches the coil.",
    "sentences": [
      {
        "part": "C",
        "text": "This is electromagnetic induction. An emf is induced in a coil whenever the magnetic flux through it is changing (Faraday's law)."
      },
      {
        "part": "C",
        "text": "Lenz's law: the induced current flows in the direction that opposes the change in flux that caused it."
      },
      {
        "part": "E",
        "text": "As the magnet approaches, the field through the coil gets stronger, so the flux through the coil is increasing."
      },
      {
        "part": "E",
        "text": "The changing flux induces an emf, and because the coil is a closed circuit a current flows."
      },
      {
        "part": "E",
        "text": "The induced current makes the top of the coil a north pole, which opposes the increase in flux and repels the approaching magnet."
      },
      {
        "part": "O",
        "text": "So there is an upward force on the magnet, the net force is less than its weight, and it accelerates at less than g. The kinetic energy it does not gain becomes electrical energy and then heat in the coil."
      },
      {
        "part": "X",
        "text": "A current is induced because there is a magnetic flux through the coil.",
        "why": "Flux alone induces nothing. The flux must be changing."
      },
      {
        "part": "X",
        "text": "The coil attracts the magnet as it approaches, because unlike poles attract.",
        "why": "The coil repels an approaching magnet. Attraction would speed the magnet up and create energy from nothing."
      }
    ]
  },
  {
    "title": "Why a transformer needs AC",
    "question": "A transformer is connected to a steady DC supply. Explain why there is no voltage across the secondary coil, although there would be with an AC supply.",
    "sentences": [
      {
        "part": "C",
        "text": "A transformer is two coils on the same iron core. Current in the primary coil produces a magnetic flux in the core, and the core links that flux to the secondary coil."
      },
      {
        "part": "C",
        "text": "An emf is induced in the secondary coil only while the flux through it is changing (Faraday's law)."
      },
      {
        "part": "E",
        "text": "With AC, the primary current changes continuously, so the flux in the core changes continuously."
      },
      {
        "part": "E",
        "text": "This changing flux passes through every turn of the secondary coil and induces an emf in each turn."
      },
      {
        "part": "E",
        "text": "With steady DC, the primary current is constant, so the flux in the core is constant and its rate of change is zero."
      },
      {
        "part": "O",
        "text": "So with DC no emf is induced in the secondary and the output voltage is zero, except for a brief pulse when the supply is switched on or off. With AC there is a continuous alternating output."
      },
      {
        "part": "X",
        "text": "The current flows through the iron core from the primary coil to the secondary coil.",
        "why": "No current passes through the core between the coils. The coils are linked only by the changing magnetic flux."
      },
      {
        "part": "X",
        "text": "DC has a frequency that is too high for the transformer to respond to.",
        "why": "Steady DC does not change at all. The problem is that the flux is constant."
      }
    ]
  },
  {
    "title": "High-voltage transmission",
    "question": "Power stations step the voltage up to 220 kV before sending electrical power along transmission lines. Explain why this reduces the energy wasted in the lines.",
    "sentences": [
      {
        "part": "C",
        "text": "The lines have resistance, so power is dissipated as heat in them: P = I²R."
      },
      {
        "part": "C",
        "text": "The power sent along the line is P = VI, so the same power can be sent as a high voltage with a low current, or a low voltage with a high current."
      },
      {
        "part": "E",
        "text": "A step-up transformer increases the voltage, so for the same power the current in the lines is much smaller."
      },
      {
        "part": "E",
        "text": "The power lost in the lines depends on the current squared, so a small reduction in current gives a large reduction in the loss."
      },
      {
        "part": "E",
        "text": "For example, making the voltage 10 times bigger makes the current 10 times smaller and the power lost 100 times smaller."
      },
      {
        "part": "O",
        "text": "So transmitting at high voltage means a low current and a much smaller I²R loss, and more of the power reaches the consumer. Transformers then step the voltage down again to a safe value."
      },
      {
        "part": "X",
        "text": "A higher voltage makes the electrons travel faster, so they spend less time in the wires losing energy.",
        "why": "The loss depends on the current in the line (P = I²R), not on how long charges spend in the wire."
      },
      {
        "part": "X",
        "text": "Stepping up the voltage increases the power, so the losses are a smaller fraction.",
        "why": "A transformer cannot increase power. Power out is at most equal to power in."
      }
    ]
  },
  {
    "title": "Spark at a switch",
    "question": "A coil with a large inductance carries a steady current from a 12 V battery. When the switch is opened, a spark jumps across the switch contacts. Explain why.",
    "sentences": [
      {
        "part": "C",
        "text": "An inductor produces an induced emf whenever the current through it changes: ε = −L ΔI/Δt."
      },
      {
        "part": "C",
        "text": "By Lenz's law this emf acts in the direction that opposes the change in current."
      },
      {
        "part": "E",
        "text": "Opening the switch makes the current fall to zero in a very short time, so the rate of change of current is very large."
      },
      {
        "part": "E",
        "text": "The flux through the coil collapses quickly, so the induced emf is very large, much greater than 12 V."
      },
      {
        "part": "E",
        "text": "The emf acts to keep the current flowing in the same direction, so a large voltage appears across the gap in the switch."
      },
      {
        "part": "O",
        "text": "So the voltage across the gap is large enough to make the air conduct and a spark jumps. The energy stored in the magnetic field of the coil, ½LI², is released in the spark."
      },
      {
        "part": "X",
        "text": "The spark happens because the battery voltage builds up across the open switch.",
        "why": "The battery gives only 12 V, which cannot make air conduct. The large voltage comes from the emf induced in the coil."
      },
      {
        "part": "X",
        "text": "The induced emf opposes the current, so it stops the current instantly.",
        "why": "The emf opposes the change in current. Here it tries to keep the current flowing."
      }
    ]
  }
];
