export type ExamTopic = 'em' | 'standing' | 'doppler';

export type MarkLevel = 'A' | 'M' | 'E';

export type ExamTask = {
  readonly topic: ExamTopic;
  readonly name: string;
  readonly context: string;
  readonly parts: readonly { readonly question: string; readonly model: string }[];
  readonly points: readonly { readonly level: MarkLevel; readonly text: string }[];
};

export const examTasks: readonly ExamTask[] = [
  {
    "topic": "em",
    "name": "Laser, double slit and grating",
    "context": "A laser produces light of wavelength 633 nm. The light passes through a double slit with slit spacing 0.25 mm and falls on a screen 2.4 m away.",
    "parts": [
      {
        "question": "Calculate the spacing of the bright fringes on the screen.",
        "model": "x = λL/d = (6.33 × 10⁻⁷ × 2.4)/(2.5 × 10⁻⁴) = 6.08 × 10⁻³ m = **6.1 mm**."
      },
      {
        "question": "Explain how a dark fringe forms midway between two bright fringes.",
        "model": "At that point the path difference from the two slits is a whole number of wavelengths plus a half, (n + ½)λ. The two waves arrive 180° out of phase, so they interfere destructively and cancel: a dark fringe."
      },
      {
        "question": "The double slit is replaced by a diffraction grating with 300 lines per mm. Explain, with calculations, how the pattern on the screen changes.",
        "model": "d = 1/300 000 = 3.33 × 10⁻⁶ m. First order: sin θ = λ/d = 0.190, θ = 10.9°, so x = 2.4 × tan 10.9° = **0.46 m** from the centre, instead of 6.1 mm. The slits are much closer together, so the maxima are much further apart. With many slits the maxima are also much sharper and brighter. $n_{\\text{max}}$ = d/λ = 5.3, so only orders up to 5 are seen (11 maxima)."
      }
    ],
    "points": [
      {
        "level": "A",
        "text": "(a) Correct equation and unit conversions, giving 6.1 × 10⁻³ m"
      },
      {
        "level": "A",
        "text": "(b) States the waves are out of phase or interfere destructively"
      },
      {
        "level": "A",
        "text": "(c) d = 3.33 × 10⁻⁶ m"
      },
      {
        "level": "M",
        "text": "(b) Links a path difference of (n + ½)λ to arriving 180° out of phase and cancelling"
      },
      {
        "level": "M",
        "text": "(c) First-order angle 10.9° or position 0.46 m"
      },
      {
        "level": "M",
        "text": "(c) States the maxima are further apart and sharper or brighter"
      },
      {
        "level": "E",
        "text": "(c) Complete answer: calculation, the reasons (smaller d gives larger angles; many slits give sharp, bright maxima) and the limit of 5 orders"
      }
    ]
  },
  {
    "topic": "em",
    "name": "Two loudspeakers",
    "context": "Two loudspeakers are 1.5 m apart and emit the same 680 Hz note in phase. The speed of sound is 340 m s⁻¹. A student walks along a line 8.0 m in front of the speakers.",
    "parts": [
      {
        "question": "Calculate the wavelength of the sound.",
        "model": "λ = v/f = 340/680 = **0.50 m**."
      },
      {
        "question": "At point P the student is 8.20 m from one speaker and 8.95 m from the other. Determine whether the sound at P is loud or quiet.",
        "model": "Path difference = 8.95 − 8.20 = 0.75 m = 1.5λ. This is a whole number of wavelengths plus a half, so the waves arrive 180° out of phase and interfere destructively: **quiet**."
      },
      {
        "question": "The frequency is doubled to 1360 Hz. Explain what happens to the spacing of the loud positions along the line, and what the student now hears at P.",
        "model": "The speed of sound is unchanged, so λ halves to 0.25 m. The spacing of loud positions is proportional to λ, so the loud positions are about half as far apart. At P the path difference is still 0.75 m, which is now 3λ, a whole number of wavelengths. The waves arrive in phase and interfere constructively, so P is now **loud**."
      }
    ],
    "points": [
      {
        "level": "A",
        "text": "(a) λ = 0.50 m"
      },
      {
        "level": "A",
        "text": "(b) Path difference = 0.75 m"
      },
      {
        "level": "A",
        "text": "(c) New wavelength 0.25 m"
      },
      {
        "level": "M",
        "text": "(b) 1.5λ, so 180° out of phase, destructive, quiet"
      },
      {
        "level": "M",
        "text": "(c) Loud positions closer together because λ is shorter"
      },
      {
        "level": "M",
        "text": "(c) 0.75 m = 3λ, so in phase and loud at P"
      },
      {
        "level": "E",
        "text": "(c) Both effects fully explained and linked to the unchanged speed of sound and the unchanged path difference"
      }
    ]
  },
  {
    "topic": "standing",
    "name": "Guitar string",
    "context": "A guitar string of length 0.65 m vibrates in its fundamental mode at 196 Hz.",
    "parts": [
      {
        "question": "Calculate the speed of the waves on the string.",
        "model": "For the fundamental, λ = 2L = 1.30 m. v = fλ = 196 × 1.30 = **255 m s⁻¹**."
      },
      {
        "question": "Explain how a standing wave forms on the string.",
        "model": "Waves travel along the string, reflect at the fixed ends and superpose with the waves travelling the other way. Two waves of the same frequency and amplitude travelling in opposite directions form a standing wave, with nodes (always 180° out of phase) at the fixed ends and an antinode between them."
      },
      {
        "question": "A finger lightly touches the string one third of the way along while it is plucked. State the frequency now heard and explain your answer.",
        "model": "The finger stops the string moving at that point, so it forces a node one third of the way along. Only harmonics with a node there can exist; the lowest is the 3rd harmonic (three loops). Its wavelength is 2L/3. The wave speed on the string is unchanged, so f = v/λ = 3f₁ = **588 Hz**."
      }
    ],
    "points": [
      {
        "level": "A",
        "text": "(a) λ = 2L = 1.30 m"
      },
      {
        "level": "A",
        "text": "(b) Mentions reflection and superposition"
      },
      {
        "level": "A",
        "text": "(c) 588 Hz"
      },
      {
        "level": "M",
        "text": "(a) v = 255 m s⁻¹"
      },
      {
        "level": "M",
        "text": "(b) Two waves of the same frequency in opposite directions, with nodes at the fixed ends"
      },
      {
        "level": "M",
        "text": "(c) A node at L/3 means three loops: the 3rd harmonic"
      },
      {
        "level": "E",
        "text": "(c) Complete chain: forced node, the 1st and 2nd harmonics cannot exist, λ = 2L/3, speed unchanged, so f = 3f₁"
      }
    ]
  },
  {
    "topic": "standing",
    "name": "Organ pipe and tuning fork",
    "context": "An organ pipe is closed at one end and has a length of 0.386 m. The speed of sound in the air is 343 m s⁻¹.",
    "parts": [
      {
        "question": "Calculate the fundamental frequency of the pipe.",
        "model": "λ = 4L = 1.544 m. f₁ = v/λ = 343/1.544 = **222 Hz**."
      },
      {
        "question": "State the frequency of the next harmonic the pipe can produce and explain why it is not twice the fundamental.",
        "model": "The closed end must be a displacement node and the open end an antinode. The next pattern that fits has L = 3λ/4, so the next frequency is 3f₁ = **666 Hz**. A frequency of 2f₁ would need L = λ/2, which would put a node (or an antinode) at both ends, so it cannot exist in this pipe."
      },
      {
        "question": "The pipe is sounded together with a 220 Hz tuning fork and beats are heard. Calculate the beat frequency, and explain what happens to the beat frequency as the air in the pipe warms up.",
        "model": "$f_{\\text{beat}}$ = 222 − 220 = **2 Hz**. The two waves have slightly different frequencies, so they drift in and out of phase and the loudness rises and falls. As the air warms, the speed of sound increases. The wavelength is fixed by the pipe length (λ = 4L), so the pipe frequency f = v/λ increases. It moves further from 220 Hz, so the beat frequency **increases**."
      }
    ],
    "points": [
      {
        "level": "A",
        "text": "(a) 222 Hz"
      },
      {
        "level": "A",
        "text": "(b) 666 Hz, or states only odd harmonics"
      },
      {
        "level": "A",
        "text": "(c) Beat frequency about 2 Hz"
      },
      {
        "level": "M",
        "text": "(b) Node at the closed end and antinode at the open end, so L = 3λ/4"
      },
      {
        "level": "M",
        "text": "(c) Beats explained by the two waves drifting in and out of phase"
      },
      {
        "level": "M",
        "text": "(c) Speed of sound increases, so the pipe frequency increases"
      },
      {
        "level": "E",
        "text": "(c) Complete chain: λ = 4L unchanged, v increases, f increases, further from 220 Hz, so the beat frequency increases"
      }
    ]
  },
  {
    "topic": "doppler",
    "name": "Train horn",
    "context": "A train sounds a horn of frequency 420 Hz as it travels at a steady 28 m s⁻¹ along a straight track towards a person standing on the platform edge. The speed of sound is 340 m s⁻¹.",
    "parts": [
      {
        "question": "Calculate the frequency the person hears as the train approaches.",
        "model": "f′ = f·$v_{\\text{w}}$/($v_{\\text{w}}$ − $v_{\\text{s}}$) = 420 × 340/(340 − 28) = **458 Hz**."
      },
      {
        "question": "Explain why this frequency is higher than 420 Hz.",
        "model": "The train emits each wavefront from a position closer to the person, so the wavefronts in front of the train are closer together: the wavelength is shorter. The speed of sound in the air is constant, so since f = v/λ the frequency heard increases."
      },
      {
        "question": "The person says, “The pitch got higher and higher as the train came closer, then dropped.” Discuss this statement, including a calculation of the frequency heard after the train has passed.",
        "model": "After passing: f′ = 420 × 340/(340 + 28) = **388 Hz**. The train’s speed is steady and directly towards the person, so the frequency is a constant 458 Hz during the approach; it does not keep rising. What increases is the loudness, because the train is getting closer. As the train passes, the frequency drops from 458 Hz to a constant 388 Hz, because behind the train the wavelength is longer."
      }
    ],
    "points": [
      {
        "level": "A",
        "text": "(a) 458 Hz"
      },
      {
        "level": "A",
        "text": "(b) States the wavelength in front is shorter"
      },
      {
        "level": "A",
        "text": "(c) 388 Hz"
      },
      {
        "level": "M",
        "text": "(b) Shorter wavelength and constant wave speed, so f = v/λ is higher"
      },
      {
        "level": "M",
        "text": "(c) Frequency is constant during the approach because the speed is constant"
      },
      {
        "level": "M",
        "text": "(c) Pitch drops as it passes because the wavelength behind is longer"
      },
      {
        "level": "E",
        "text": "(c) Full discussion: constant 458 Hz, then 388 Hz, and the person confused increasing loudness with pitch"
      }
    ]
  },
  {
    "topic": "doppler",
    "name": "Finding the speed of a car",
    "context": "A car sounds its horn as it drives at constant speed along a straight road past a stationary observer. The observer hears 545 Hz as the car approaches and 455 Hz as it moves away. The speed of sound is 340 m s⁻¹.",
    "parts": [
      {
        "question": "Show that the speed of the car is about 31 m s⁻¹.",
        "model": "545 = f·340/(340 − $v_{\\text{s}}$) and 455 = f·340/(340 + $v_{\\text{s}}$). Dividing: 545/455 = (340 + $v_{\\text{s}}$)/(340 − $v_{\\text{s}}$), so $v_{\\text{s}}$ = 340 × (545 − 455)/(545 + 455) = **30.6 m s⁻¹**."
      },
      {
        "question": "Calculate the frequency of the horn.",
        "model": "f = 545 × (340 − 30.6)/340 = **496 Hz**."
      },
      {
        "question": "Explain what the observer hears at the instant the car is level with them, and why the horn frequency is not the average of 545 Hz and 455 Hz.",
        "model": "When the car is level with the observer, the component of its velocity towards the observer is zero, so the wavelength reaching them is unchanged and they hear the true frequency, 496 Hz. The average of 545 and 455 is 500 Hz. The motion shortens the wavelength in front by the same amount as it lengthens it behind, so it is the wavelengths that are equally spaced about the true value. Because f = v/λ, equal changes in wavelength do not give equal changes in frequency: the rise on approach is bigger than the drop when receding."
      }
    ],
    "points": [
      {
        "level": "A",
        "text": "(a) Writes the Doppler equation for both the approaching and receding cases"
      },
      {
        "level": "A",
        "text": "(b) 496 Hz"
      },
      {
        "level": "A",
        "text": "(c) States f′ = f (496 Hz) when the car is level"
      },
      {
        "level": "M",
        "text": "(a) Solves the pair of equations to get 30.6 m s⁻¹, with unrounded working shown"
      },
      {
        "level": "M",
        "text": "(c) Component of velocity towards the observer is zero, so the wavelength is unchanged"
      },
      {
        "level": "M",
        "text": "(c) States the rise on approach is bigger than the drop on receding"
      },
      {
        "level": "E",
        "text": "(c) Explains why: wavelengths change by equal amounts, but f = v/λ is not a straight-line relationship"
      }
    ]
  }
];
