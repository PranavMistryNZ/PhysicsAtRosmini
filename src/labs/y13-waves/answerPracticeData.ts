export type CeoPart = 'C' | 'E' | 'O' | 'X';

export type CeoSentence = { readonly part: CeoPart; readonly text: string; readonly why?: string };

/** Sentences of one model answer. Two of them (part X) contain wrong physics and are left out. */
export type CeoTask = { readonly title: string; readonly question: string; readonly sentences: readonly CeoSentence[] };

/** A student answer with one classic error in the sentence at badIndex. */
export type SpotTask = { readonly question: string; readonly sentences: readonly string[]; readonly badIndex: number; readonly fix: string };

export const ceoTasks: readonly CeoTask[] = [
  {
    "title": "White light through a grating",
    "question": "White light shines through a diffraction grating. The central maximum is white, but the first-order maximum on each side is a spectrum with red furthest from the centre. Explain these observations.",
    "sentences": [
      {
        "part": "C",
        "text": "This is interference of light from many slits. A bright maximum forms where light from neighbouring slits arrives in phase."
      },
      {
        "part": "C",
        "text": "White light is a mixture of wavelengths, from violet (about 400 nm) to red (about 700 nm)."
      },
      {
        "part": "E",
        "text": "At the centre the path difference is zero for every wavelength, so all colours arrive in phase at the same place."
      },
      {
        "part": "E",
        "text": "For the first order the path difference must equal one wavelength, so d sin θ = λ."
      },
      {
        "part": "E",
        "text": "Red light has the longest wavelength, so sin θ = λ/d is largest for red and it is found at the largest angle."
      },
      {
        "part": "O",
        "text": "So the central maximum is white because all colours overlap there, and the first order is spread into a spectrum from violet (nearest) to red (furthest)."
      },
      {
        "part": "X",
        "text": "Red light travels more slowly in air than violet light, so it falls behind and lands further out.",
        "why": "In air all colours travel at the same speed. The colours separate because their wavelengths differ, not their speeds."
      },
      {
        "part": "X",
        "text": "The grating absorbs different colours at different angles.",
        "why": "A grating does not absorb colours selectively. Each colour interferes constructively at its own angle."
      }
    ]
  },
  {
    "title": "Standing wave on a guitar string",
    "question": "A guitar string is plucked. Explain how a standing wave forms on the string, and why the string can vibrate only at certain frequencies.",
    "sentences": [
      {
        "part": "C",
        "text": "Plucking sends waves along the string in both directions. They reflect at the two fixed ends."
      },
      {
        "part": "C",
        "text": "The reflected waves superpose with the waves still travelling the other way: two waves of the same frequency and amplitude moving in opposite directions."
      },
      {
        "part": "E",
        "text": "At some points the two waves are always 180° out of phase and cancel. These are nodes. The fixed ends cannot move, so each end must be a node."
      },
      {
        "part": "E",
        "text": "Halfway between nodes the waves are in phase and give the maximum amplitude. These are antinodes."
      },
      {
        "part": "E",
        "text": "Nodes are half a wavelength apart, so a whole number of half wavelengths must fit the length: L = nλ/2."
      },
      {
        "part": "O",
        "text": "So only wavelengths 2L/n fit. The wave speed on the string is fixed, so only the frequencies f = nv/2L (the harmonics) are possible."
      },
      {
        "part": "X",
        "text": "The wave stops moving when it reaches the end of the string, which is why it is called a standing wave.",
        "why": "The waves keep travelling and reflecting. The pattern looks stationary because the nodes and antinodes stay in the same places."
      },
      {
        "part": "X",
        "text": "The nodes are one wavelength apart.",
        "why": "Adjacent nodes are half a wavelength apart."
      }
    ]
  },
  {
    "title": "Doppler effect beside the road",
    "question": "A person stands 20 m back from a straight road. A car with a steady horn drives past at constant speed. Explain why the frequency the person hears falls gradually, instead of dropping suddenly as the car passes.",
    "sentences": [
      {
        "part": "C",
        "text": "This is the Doppler effect: a moving source and a stationary observer. The speed of sound in the air is constant."
      },
      {
        "part": "C",
        "text": "The car is not moving straight at the person, so only the component of its velocity towards the person changes the wavelength of the sound reaching them."
      },
      {
        "part": "E",
        "text": "When the car is far away, almost all of its velocity is towards the person. The wavelength reaching them is shortened the most, so the frequency is highest."
      },
      {
        "part": "E",
        "text": "As the car gets closer, the angle between its velocity and the line to the person increases, so the component towards the person decreases and the frequency heard decreases."
      },
      {
        "part": "E",
        "text": "When the car is level with the person the component towards them is zero, so the wavelength is unchanged and f′ = f. After that the component is away from them and grows, so the frequency keeps falling."
      },
      {
        "part": "O",
        "text": "So the frequency falls smoothly from above f, through f when the car is level, to below f. It is not a sudden drop, because the component of velocity changes gradually."
      },
      {
        "part": "X",
        "text": "The frequency falls gradually because the car slows down as it passes the person.",
        "why": "The car moves at constant speed. It is the component of velocity towards the person that changes."
      },
      {
        "part": "X",
        "text": "The frequency falls because the sound gets quieter as the car moves away.",
        "why": "Loudness depends on distance. It has nothing to do with the frequency heard."
      }
    ]
  },
  {
    "title": "Resonance tube",
    "question": "A vibrating tuning fork is held above a tube with water in it. As the water level is lowered, the sound becomes much louder at certain air-column lengths. Explain why.",
    "sentences": [
      {
        "part": "C",
        "text": "The air column is a pipe closed at one end (the water surface) and open at the top. It has natural frequencies."
      },
      {
        "part": "C",
        "text": "Sound from the fork travels down the tube, reflects at the water and superposes with the incoming wave."
      },
      {
        "part": "E",
        "text": "A standing wave fits only when there is a displacement node at the water and an antinode at the open end, so the length must be λ/4, 3λ/4, 5λ/4…"
      },
      {
        "part": "E",
        "text": "At these lengths a natural frequency of the air column equals the frequency of the fork."
      },
      {
        "part": "E",
        "text": "The fork then drives the air at its natural frequency, so energy is transferred efficiently every cycle and the amplitude of the standing wave becomes large. This is resonance."
      },
      {
        "part": "O",
        "text": "So the sound is loud only at lengths of λ/4, 3λ/4, 5λ/4…, and successive loud positions are half a wavelength apart."
      },
      {
        "part": "X",
        "text": "At these lengths the frequency of the sound increases, which makes it louder.",
        "why": "The frequency stays the same as the fork. At resonance it is the amplitude that increases."
      },
      {
        "part": "X",
        "text": "The water surface is an antinode because the water moves up and down with the sound.",
        "why": "The air cannot move into the water, so the water surface is a displacement node."
      }
    ]
  }
];

export const spotTasks: readonly SpotTask[] = [
  {
    "question": "Two notes of 256 Hz and 260 Hz are played together. Explain why beats are heard.",
    "sentences": [
      "Two sound waves with slightly different frequencies superpose.",
      "At some places the path difference is a whole number of wavelengths, so the sound is loud, and at other places it is quiet.",
      "The loudness rises and falls 4 times each second."
    ],
    "badIndex": 1,
    "fix": "Beats are not caused by path difference. The phase difference between the two waves changes with **time** because their frequencies differ: in phase gives loud, 180° out of phase gives quiet."
  },
  {
    "question": "A police car with its siren on drives at a steady speed straight towards a person. Describe and explain what the person hears.",
    "sentences": [
      "The wavefronts in front of the car are closer together, so the wavelength is shorter.",
      "The speed of sound in the air is unchanged, so the frequency heard is higher than the siren frequency.",
      "As the car gets closer, the pitch rises higher and higher."
    ],
    "badIndex": 2,
    "fix": "At a steady speed straight towards the person the frequency is **constant** (and high). It is the loudness that increases as the car gets closer."
  },
  {
    "question": "Explain why the frequency heard in front of a moving source is higher.",
    "sentences": [
      "The source moves towards the observer while it emits waves.",
      "The sound waves in front of the source are pushed along by it, so they travel faster and arrive more often.",
      "The observer therefore hears a higher frequency."
    ],
    "badIndex": 1,
    "fix": "The wave speed is set by the air and does **not** change. The wavelength in front is shorter, and since f = v/λ with v constant, the frequency increases."
  },
  {
    "question": "A pipe closed at one end has a fundamental frequency of 150 Hz. State the next two resonant frequencies.",
    "sentences": [
      "The closed end is a node and the open end is an antinode.",
      "The next harmonics are whole-number multiples of the fundamental.",
      "So the next two frequencies are 300 Hz and 450 Hz."
    ],
    "badIndex": 2,
    "fix": "A closed pipe has only **odd** harmonics, so the next two are 3f₁ = 450 Hz and 5f₁ = 750 Hz."
  },
  {
    "question": "Explain how a dark fringe forms in a double-slit pattern.",
    "sentences": [
      "Light diffracts at each slit, so the waves from the two slits overlap.",
      "At a dark fringe the path difference is a whole number of wavelengths.",
      "The waves arrive 180° out of phase and interfere destructively."
    ],
    "badIndex": 1,
    "fix": "A whole number of wavelengths gives a **bright** fringe. For a dark fringe the path difference is a whole number of wavelengths plus a half: (n + ½)λ."
  },
  {
    "question": "A speaker makes a wine glass vibrate strongly when it plays one particular note. Explain.",
    "sentences": [
      "The glass has a natural frequency of vibration.",
      "When the note from the speaker matches it, the frequency of the glass increases until it is very large.",
      "Energy is transferred efficiently on every cycle."
    ],
    "badIndex": 1,
    "fix": "At resonance the **amplitude** increases, not the frequency. The glass vibrates at the driving frequency, which equals its natural frequency."
  },
  {
    "question": "A grating has 500 lines per mm. Calculate the slit spacing d.",
    "sentences": [
      "The slit spacing is one divided by the number of lines per metre.",
      "d = 1/500",
      "d = 2.0 × 10⁻³ m"
    ],
    "badIndex": 1,
    "fix": "Convert first: 500 lines per mm = 500 000 lines per metre, so d = 1/500 000 = **2.0 × 10⁻⁶ m**."
  },
  {
    "question": "A standing wave on a string has adjacent nodes 0.30 m apart. Find the wavelength.",
    "sentences": [
      "Adjacent nodes are one wavelength apart.",
      "So the wavelength is 0.30 m."
    ],
    "badIndex": 0,
    "fix": "Adjacent nodes are **half** a wavelength apart, so λ = 2 × 0.30 = 0.60 m."
  },
  {
    "question": "Explain why the fringes on a screen are formed when laser light passes through a double slit.",
    "sentences": [
      "The light passes through the two slits.",
      "The bright and dark fringes are caused by diffraction of the light.",
      "Bright fringes are where the waves arrive in phase."
    ],
    "badIndex": 1,
    "fix": "**Diffraction** spreads the light out at each slit so the waves overlap. The fringes are caused by **interference** (superposition) of the overlapping waves."
  }
];
