import type { ExamSetQuestion } from '../../components/content/examPractice';

/** The three strands of the paper, one question of each in a timed set. */
export type ExamTopic = 'wave' | 'mirror' | 'refr';

export const EXAM_TOPICS: readonly ExamTopic[] = ['wave', 'mirror', 'refr'];

export const EXAM_TOPIC_NAMES: Readonly<Record<ExamTopic, string>> = { wave: 'Waves', mirror: 'Reflection and lenses', refr: 'Refraction' };

export const examQuestions: readonly ExamSetQuestion<ExamTopic>[] = [
  {
    topic: 'wave',
    name: 'Two speakers in a hall',
    context: 'Two small speakers, S1 and S2, face the same way at the front of a school hall. They play the same pure note of 340 Hz, in phase. A listener stands at point P, which is 6.0 m from S1 and 7.5 m from S2. Take the speed of sound as 340 m s⁻¹.',
    parts: [
      {
        question: 'Show that the wavelength of the sound is 1.0 m.',
        model: '$\\lambda = \\frac{v}{f} = \\frac{340}{340} = \\mathbf{1.0}$ m.',
      },
      {
        question: 'Calculate the path difference at P, in wavelengths.',
        model: 'Path difference $= 7.5 - 6.0 = 1.5$ m. In wavelengths: $\\frac{1.5}{1.0} = \\mathbf{1.5\\lambda}$.',
      },
      {
        question: 'Explain whether the listener at P hears a loud or a quiet sound.',
        model: 'A path difference of $1.5\\lambda$ is a half-odd number of wavelengths. The waves from the two speakers arrive **out of phase** (180° apart): a compression from one meets a rarefaction from the other. They cancel by destructive interference, so P is a **quiet** spot.',
      },
      {
        question: 'The speakers are changed to play 680 Hz. Explain what the listener at P hears now.',
        model: 'The wavelength halves: $\\lambda = \\frac{340}{680} = 0.50$ m. The path difference is still 1.5 m, which is now $\\frac{1.5}{0.50} = 3.0$ wavelengths, a whole number. The waves arrive **in phase**, so they interfere constructively and P is now a **loud** spot.',
      },
    ],
    points: [
      { level: 'A', text: '(a) Wavelength 1.0 m from v = fλ' },
      { level: 'A', text: '(b) Path difference of 1.5 m' },
      { level: 'A', text: '(c) States that the waves interfere destructively (or are out of phase)' },
      { level: 'M', text: '(b) Path difference given as 1.5 wavelengths' },
      { level: 'M', text: '(c) Half-odd number of wavelengths means 180° out of phase, so cancel and the sound is quiet' },
      { level: 'M', text: '(d) New wavelength of 0.50 m' },
      { level: 'E', text: '(d) Path difference is now 3 whole wavelengths, so the waves arrive in phase, add constructively and P is loud' },
    ],
  },
  {
    topic: 'wave',
    name: 'Two radio masts',
    context: 'Two radio masts, M1 and M2, broadcast the same signal in phase at 100 MHz. A car stops at point Q, which is 600.0 m from M1 and 604.5 m from M2. Take the speed of radio waves as 3.00 × 10⁸ m s⁻¹.',
    parts: [
      {
        question: 'Calculate the wavelength of the signal.',
        model: '$\\lambda = \\frac{v}{f} = \\frac{3.00\\times10^{8}}{100\\times10^{6}} = \\mathbf{3.00}$ m.',
      },
      {
        question: 'Calculate the path difference at Q, in wavelengths.',
        model: 'Path difference $= 604.5 - 600.0 = 4.5$ m $= \\frac{4.5}{3.00} = \\mathbf{1.5\\lambda}$.',
      },
      {
        question: 'Explain why the car radio picks up a weak signal at Q.',
        model: 'The path difference is a half-odd number of wavelengths ($1.5\\lambda$), so the two signals arrive **180° out of phase**. Crest meets trough, so they cancel by destructive interference and the signal strength is **weak**.',
      },
      {
        question: 'The car drives on to point R, which is 600.0 m from M1 and 606.0 m from M2. Explain how the signal strength at R compares with Q.',
        model: 'The path difference at R is $606.0 - 600.0 = 6.0$ m $= \\frac{6.0}{3.00} = 2.0\\lambda$, a whole number. The signals arrive **in phase** and add constructively, so the signal at R is **strong**, much stronger than at Q.',
      },
    ],
    points: [
      { level: 'A', text: '(a) Wavelength 3.00 m from v = fλ with f converted to Hz' },
      { level: 'A', text: '(b) Path difference of 4.5 m' },
      { level: 'A', text: '(c) States destructive interference or out of phase' },
      { level: 'M', text: '(b) 1.5 wavelengths' },
      { level: 'M', text: '(c) Half-odd wavelengths, so 180° out of phase, so the signals cancel and the signal is weak' },
      { level: 'M', text: '(d) Path difference at R is 2.0 wavelengths' },
      { level: 'E', text: '(d) Whole number of wavelengths, so in phase and constructive: R is strong while Q is weak' },
    ],
  },
  {
    topic: 'wave',
    name: 'Round the doorway',
    context: 'A student stands in a corridor just beside an open classroom door 0.80 m wide, so she is not in the straight line from anyone inside. A friend inside the room talks to her, with a voice of frequency 500 Hz. She can hear the friend but cannot see them. Take the speed of sound as 340 m s⁻¹. Visible light has a wavelength of about 5.0 × 10⁻⁷ m.',
    parts: [
      {
        question: 'Calculate the wavelength of the 500 Hz sound.',
        model: '$\\lambda = \\frac{v}{f} = \\frac{340}{500} = \\mathbf{0.68}$ m.',
      },
      {
        question: 'State what is meant by diffraction.',
        model: 'Diffraction is the **spreading out** of a wave as it passes through a gap or around the edge of an obstacle.',
      },
      {
        question: 'Explain why the student can hear her friend but cannot see them.',
        model: 'Diffraction is greatest when the gap is about the same size as the wavelength. The sound wavelength (0.68 m) is similar to the door width (0.80 m), so the sound spreads widely round the doorway and reaches her. The wavelength of light (5.0 × 10⁻⁷ m) is far smaller than the door, so light hardly spreads and travels in straight lines. No light reaches her round the corner, so she cannot see the friend.',
      },
      {
        question: 'A long-wave radio signal of 2.0 × 10⁵ Hz reaches a valley behind a hill, but a 1.0 × 10⁸ Hz FM signal is often lost there. Explain why, using the wavelengths. Take $c = 3.00\\times10^{8}$ m s⁻¹.',
        model: 'Long wave: $\\lambda = \\frac{3.00\\times10^{8}}{2.0\\times10^{5}} = 1500$ m. FM: $\\lambda = \\frac{3.00\\times10^{8}}{1.0\\times10^{8}} = 3.0$ m. The long wave is comparable to the size of the hill, so it diffracts strongly round it into the valley. The 3.0 m FM wave is much smaller than the hill, so it diffracts very little, leaving a signal shadow behind the hill.',
      },
    ],
    points: [
      { level: 'A', text: '(a) Wavelength 0.68 m' },
      { level: 'A', text: '(b) Diffraction is the spreading of a wave at a gap or edge' },
      { level: 'A', text: '(c) Sound spreads round the door but light does not' },
      { level: 'M', text: '(c) Diffraction is greatest when the gap is similar to the wavelength' },
      { level: 'M', text: '(d) Wavelengths of 1500 m and 3.0 m' },
      { level: 'E', text: '(c) Compares both wavelengths with the 0.80 m door: sound is similar in size so it spreads, light is far smaller so it does not' },
      { level: 'E', text: '(d) Long wave is comparable to the hill so it diffracts into the valley; the FM wave is much smaller than the hill so it hardly diffracts' },
    ],
  },
  {
    topic: 'wave',
    name: 'Two doorways',
    context: 'A speaker plays one steady note inside a closed room. The room has two open doorways side by side in one wall. A student walks along a corridor wall parallel to that wall, outside the room, and hears the sound alternate between loud and quiet.',
    parts: [
      {
        question: 'Explain why the sound spreads out into the corridor from each doorway.',
        model: 'The sound **diffracts** at each doorway. The gap is about the size of the wavelength of the sound, so each doorway acts as a source spreading the sound out in all directions beyond the wall.',
      },
      {
        question: 'Explain why the two doorways behave like two sources that can interfere.',
        model: 'Both doorways are fed by the same speaker, so the waves leaving them have the same frequency and a fixed phase relationship (they are **coherent**). Waves from the two doorways overlap in the corridor and **interfere**.',
      },
      {
        question: 'State the path difference for the loud and the quiet spots as the student walks past.',
        model: 'Loud spots (antinodal lines) are where the path difference is a whole number of wavelengths: $0, 1\\lambda, 2\\lambda\\ldots$ The waves arrive in phase and add. Quiet spots (nodal lines) are where it is a half-odd number: $0.5\\lambda, 1.5\\lambda, 2.5\\lambda\\ldots$ The waves arrive 180° out of phase and cancel.',
      },
      {
        question: 'A bass note and a high treble note are played one at a time in the same room. The student stands round the corner from one doorway. Explain which note is heard more clearly there.',
        model: 'The bass note has the longer wavelength, which is closer to the width of the doorway, so it diffracts more and spreads round the corner. The treble note has a shorter wavelength, so it diffracts less and is quieter round the corner: the **bass** is heard more clearly.',
      },
    ],
    points: [
      { level: 'A', text: '(a) Names diffraction at the doorways' },
      { level: 'A', text: '(c) Loud where waves are in phase or quiet where out of phase (one correct statement)' },
      { level: 'M', text: '(a) Gap similar to the wavelength, so the sound spreads' },
      { level: 'M', text: '(b) Same source so same frequency and fixed phase (coherent); waves overlap and interfere' },
      { level: 'M', text: '(c) Whole wavelengths (0, 1, 2) give loud; half-odd wavelengths (0.5, 1.5, 2.5) give quiet' },
      { level: 'E', text: '(c) Links in phase to constructive and loud, and 180° out of phase to destructive and quiet, as the student walks' },
      { level: 'E', text: '(d) Longer wavelength diffracts more, so the bass is heard more clearly round the corner' },
    ],
  },
  {
    topic: 'wave',
    name: 'Waves into the shallows',
    context: 'Straight water waves travel across deep water towards a harbour entrance with a sandy shallow area. In the deep water the waves have a frequency of 0.25 Hz and a wavelength of 12 m. In the shallow water the speed of the waves halves.',
    parts: [
      {
        question: 'Calculate the speed of the waves in the deep water.',
        model: '$v = f\\lambda = 0.25 \\times 12 = \\mathbf{3.0}$ m s⁻¹.',
      },
      {
        question: 'Calculate the wavelength in the shallow water.',
        model: 'The frequency does not change, so in the shallows $v = 1.5$ m s⁻¹ and $\\lambda = \\frac{v}{f} = \\frac{1.5}{0.25} = \\mathbf{6.0}$ m.',
      },
      {
        question: 'Calculate how many waves arrive at the harbour entrance in 10 minutes.',
        model: 'Time in seconds: $t = 600$ s. Number of waves $= ft = 0.25 \\times 600 = \\mathbf{150}$ waves. (The frequency is the same in deep and shallow water, so it makes no difference where they are counted.)',
      },
      {
        question: 'The wave fronts meet the edge of the shallow area at an angle. Describe the changes to the speed, wavelength, frequency and amplitude, and the direction of travel, as the waves enter the shallow water.',
        model: 'The speed **falls** (3.0 to 1.5 m s⁻¹) and the wavelength **falls** (12 to 6.0 m). The frequency stays the **same** (0.25 Hz). The amplitude **increases**, as the same energy is squeezed into a shorter wave. The waves slow down, so they bend **towards the normal**.',
      },
    ],
    points: [
      { level: 'A', text: '(a) Speed 3.0 m s⁻¹' },
      { level: 'A', text: '(b) Uses the same frequency with the new speed' },
      { level: 'A', text: '(d) States two correct changes (for example speed and wavelength decrease)' },
      { level: 'M', text: '(b) Wavelength 6.0 m' },
      { level: 'M', text: '(c) Time converted to 600 s, 150 waves from ft' },
      { level: 'M', text: '(d) Speed and wavelength fall, frequency unchanged' },
      { level: 'E', text: '(d) All four: speed down, wavelength down, frequency same, amplitude up; waves bend towards the normal' },
    ],
  },
  {
    topic: 'wave',
    name: 'Satellite pulse',
    context: 'A weather satellite sends a signal of wavelength 0.25 m to a dish on the ground. The signal is a short pulse lasting 5.0 μs. The satellite is 3.6 × 10⁷ m from the dish. Take the speed of electromagnetic waves as 3.00 × 10⁸ m s⁻¹.',
    parts: [
      {
        question: 'Show that the frequency of the signal is 1.2 × 10⁹ Hz.',
        model: '$f = \\frac{v}{\\lambda} = \\frac{3.00\\times10^{8}}{0.25} = \\mathbf{1.2\\times10^{9}}$ Hz.',
      },
      {
        question: 'Calculate the number of complete waves in one 5.0 μs pulse.',
        model: 'Time in seconds: $t = 5.0\\times10^{-6}$ s. Number of waves $= ft = 1.2\\times10^{9} \\times 5.0\\times10^{-6} = \\mathbf{6000}$ waves.',
      },
      {
        question: 'Calculate the time the pulse takes to reach the dish.',
        model: '$t = \\frac{d}{v} = \\frac{3.6\\times10^{7}}{3.00\\times10^{8}} = \\mathbf{0.12}$ s.',
      },
      {
        question: 'Show that the number of wavelengths between the satellite and the dish is the same whether you use the distance or the time.',
        model: 'By distance: $\\frac{d}{\\lambda} = \\frac{3.6\\times10^{7}}{0.25} = 1.44\\times10^{8}$. By time: $ft = 1.2\\times10^{9} \\times 0.12 = 1.44\\times10^{8}$. Both give **$1.4\\times10^{8}$** wavelengths, as $\\frac{d}{\\lambda} = \\frac{vt}{\\lambda} = ft$.',
      },
    ],
    points: [
      { level: 'A', text: '(a) Uses f = v/λ' },
      { level: 'A', text: '(b) Converts 5.0 μs to 5.0 × 10⁻⁶ s' },
      { level: 'A', text: '(c) Uses t = d/v' },
      { level: 'M', text: '(b) 6000 waves' },
      { level: 'M', text: '(c) 0.12 s' },
      { level: 'E', text: '(d) 1.44 × 10⁸ wavelengths by distance (d/λ) and by time (ft)' },
      { level: 'E', text: '(d) Links the two methods with d = vt, so d/λ = ft' },
    ],
  },
  {
    topic: 'wave',
    name: 'Pulses on a spring',
    context: 'Two pulses travel towards each other along a long spring stretched along a squared grid. Both move at 2 squares per second. Pulse P is 3 squares high (upwards) and moves right. Pulse Q is 2 squares high and moves left. At the start the middles of the two pulses are 12 squares apart.',
    parts: [
      {
        question: 'Calculate the distance each pulse moves in 3 s.',
        model: '$d = vt = 2 \\times 3 = \\mathbf{6}$ squares.',
      },
      {
        question: 'Q is upright. State and explain the height of the spring at the middle after 3 s.',
        model: 'Each pulse has moved 6 squares, so their middles meet at the centre. The heights add by superposition: $3 + 2 = \\mathbf{5}$ squares up.',
      },
      {
        question: 'Q is now inverted (2 squares downwards, other details the same). State the height of the spring at the middle after 3 s.',
        model: 'The downward pulse has a negative height: $3 + (-2) = \\mathbf{1}$ square up.',
      },
      {
        question: 'For the original upright pulses, describe the pulses after 5 s, and how far apart their middles are. Explain what has happened to their shapes.',
        model: 'In 5 s each moves $2 \\times 5 = 10$ squares. They have passed through each other: P is 10 squares right of its start, Q is 10 squares left of its start, so the middles are $20 - 12 = \\mathbf{8}$ squares apart, with the pulses having swapped sides. Their shapes (3 and 2 squares high) are **unchanged**: they only add while overlapping and then carry on as before.',
      },
    ],
    points: [
      { level: 'A', text: '(a) 6 squares from d = vt' },
      { level: 'A', text: '(b) Adds the heights of the two pulses' },
      { level: 'M', text: '(b) 5 squares high at the middle after 3 s' },
      { level: 'M', text: '(c) Subtracts for the inverted pulse: 1 square up' },
      { level: 'M', text: '(d) Each pulse moves 10 squares in 5 s' },
      { level: 'E', text: '(d) Middles 8 squares apart on opposite sides of where they were; pulses pass through each other' },
      { level: 'E', text: '(d) Pulses keep their original heights and shape after crossing; they only add while they overlap' },
    ],
  },
  {
    topic: 'wave',
    name: 'Thin rope to thick rope',
    context: 'A pulse 4 squares high travels along a thin rope towards its join with a thick rope. The pulse is upright and moves at 2 squares per second. The join is 8 squares from the middle of the pulse. In the thick rope the pulses travel at 1 square per second. After the pulse meets the join, a reflected pulse 1 square high and a transmitted pulse 3 squares high are produced.',
    parts: [
      {
        question: 'Calculate the time for the middle of the pulse to reach the join.',
        model: '$t = \\frac{d}{v} = \\frac{8}{2} = \\mathbf{4}$ s.',
      },
      {
        question: 'Describe the position, height and direction of the transmitted pulse 6 s after the start.',
        model: 'It starts at the join at 4 s, then travels for $6 - 4 = 2$ s at 1 square per second, so it is **2 squares** past the join, in the thick rope. It is **upright** and 3 squares high.',
      },
      {
        question: 'Describe the position, height and direction of the reflected pulse 6 s after the start.',
        model: 'It travels back along the thin rope for 2 s at 2 squares per second, so it is **4 squares** from the join, on the thin rope side. It is **inverted** (1 square high, pointing downwards).',
      },
      {
        question: 'Explain why the reflected pulse is inverted and smaller than the original, and why the speed changes but the frequency does not.',
        model: 'The thick rope is heavier, so it is slower and pushes back on the thin rope at the join: the reflected pulse is **inverted**. It is smaller because the energy is **shared** between the reflected and the transmitted pulse. The frequency is set by whatever creates the wave: each pulse crossing the join takes the same time, so $f$ is unchanged. The speed changes because the rope is different, so $v = f\\lambda$ means the wavelength changes: it falls in the thick rope (1 square per second), where it is slower.',
      },
    ],
    points: [
      { level: 'A', text: '(a) 4 s from d = vt' },
      { level: 'A', text: '(b) Transmitted pulse is upright' },
      { level: 'M', text: '(b) Transmitted pulse 2 squares past the join (2 s at 1 square per second)' },
      { level: 'M', text: '(c) Reflected pulse 4 squares from the join and inverted' },
      { level: 'M', text: '(d) States the reflection off the thick (slower) rope is inverted' },
      { level: 'E', text: '(d) Reflected pulse is smaller because the energy splits between the reflected and transmitted pulses' },
      { level: 'E', text: '(d) Frequency unchanged across the boundary; speed changes, so the wavelength changes' },
    ],
  },
  {
    topic: 'mirror',
    name: 'Diverging lens',
    context: 'A concave (diverging) lens has a focal length of 15 cm. A 6.0 cm tall object is placed 45 cm from the lens.',
    parts: [
      {
        question: 'Calculate the image distance.',
        model: 'A concave lens has a **negative** focal length: $f = -15$ cm. $\\frac{1}{d_i} = \\frac{1}{f} - \\frac{1}{d_o} = -\\frac{1}{15} - \\frac{1}{45} = -\\frac{4}{45}$, so $d_i = \\mathbf{-11}$ cm (-11.25 cm).',
      },
      {
        question: 'Calculate the magnification and the height of the image.',
        model: '$m = \\frac{d_i}{d_o}$, and the size is $\\frac{11.25}{45} = \\mathbf{0.25}$. Image height $= 0.25 \\times 6.0 = \\mathbf{1.5}$ cm.',
      },
      {
        question: 'Describe the image using three words.',
        model: 'The image distance is negative, so the image is **virtual**. It is on the same side as the object, **upright** and **diminished** (smaller than the object).',
      },
      {
        question: 'Explain whether a screen could show this image, and what happens to the type of image if the object is moved closer to the lens.',
        model: 'A virtual image is where the rays only **appear** to come from, because the lens spreads the rays so they never meet. No light reaches that position, so a screen would show nothing. A concave lens always gives a virtual, upright, diminished image: moving the object closer gives the same type of image, only larger (still smaller than the object).',
      },
    ],
    points: [
      { level: 'A', text: '(a) Uses 1/f = 1/do + 1/di with f negative' },
      { level: 'A', text: '(c) Image is upright or virtual or diminished (one correct description)' },
      { level: 'M', text: '(a) di = -11 cm' },
      { level: 'M', text: '(b) m = 0.25 and image height 1.5 cm' },
      { level: 'M', text: '(c) Virtual, upright, diminished' },
      { level: 'E', text: '(d) Virtual image: rays diverge and only appear to come from it, so no light reaches a screen' },
      { level: 'E', text: '(d) A concave lens always gives a virtual, upright, diminished image, whatever the object distance' },
    ],
  },
  {
    topic: 'mirror',
    name: 'Projecting with a lens',
    context: 'A student uses a convex lens of focal length 10 cm to project an image of a small LED lamp onto a wall.',
    parts: [
      {
        question: 'The lamp is 30 cm from the lens. Calculate the image distance and the magnification.',
        model: '$\\frac{1}{d_i} = \\frac{1}{f} - \\frac{1}{d_o} = \\frac{1}{10} - \\frac{1}{30} = \\frac{2}{30}$, so $d_i = \\mathbf{15}$ cm. $m = \\frac{d_i}{d_o} = \\frac{15}{30} = \\mathbf{0.50}$.',
      },
      {
        question: 'Describe the image in part (a) using three words.',
        model: 'It can be shown on a wall, so it is **real**. It is **inverted** and **diminished** (half the size).',
      },
      {
        question: 'The student wants a real image twice the size of the lamp. Show that the lamp must be 15 cm from the lens, and calculate where the wall must be.',
        model: 'Twice the size means $d_i = 2d_o$. $\\frac{1}{f} = \\frac{1}{d_o} + \\frac{1}{2d_o} = \\frac{3}{2d_o}$, so $d_o = 1.5f = 1.5 \\times 10 = \\mathbf{15}$ cm. Then $d_i = 2 \\times 15 = \\mathbf{30}$ cm, so the wall is 30 cm from the lens.',
      },
      {
        question: 'The lamp is moved to 6.0 cm from the lens. Explain why no image can be shown on the wall, and describe the image.',
        model: '$\\frac{1}{d_i} = \\frac{1}{10} - \\frac{1}{6} = -\\frac{2}{30}$, so $d_i = -15$ cm and $m = \\frac{15}{6.0} = 2.5$. The object is **inside the focal length** (6.0 < 10 cm), so the rays leave the lens still spreading and never meet. The image is **virtual** (rays only appear to come from it), so no light reaches the wall. It is upright and enlarged (2.5 times). This is how a magnifying glass works.',
      },
      {
        question: 'The student swaps the lens for a thicker convex lens made of the same glass. State how its focal length compares, and explain.',
        model: 'The thicker lens has more strongly curved surfaces, so it bends the rays through larger angles and brings them together closer to the lens: its focal length is **shorter**.',
      },
    ],
    points: [
      { level: 'A', text: '(a) Uses 1/f = 1/do + 1/di with f = 10 cm' },
      { level: 'A', text: '(b) One correct description (real or inverted or diminished)' },
      { level: 'M', text: '(a) di = 15 cm and m = 0.50' },
      { level: 'M', text: '(b) Real, inverted, diminished' },
      { level: 'M', text: '(d) di = -15 cm, so the image is virtual, upright and enlarged' },
      { level: 'M', text: '(e) Thicker lens has a shorter focal length' },
      { level: 'E', text: '(c) Sets di = 2do and solves to show do = 15 cm, di = 30 cm' },
      { level: 'E', text: '(d) Object inside the focal length, so the rays diverge and only appear to come from the image: nothing for the wall to show' },
    ],
  },
  {
    topic: 'mirror',
    name: "Dentist's mirror",
    context: "A dentist uses a small concave mirror of focal length 4.0 cm to look at a tooth 6.0 mm tall. The tooth is 2.5 cm from the mirror.",
    parts: [
      {
        question: 'Calculate the image distance.',
        model: '$\\frac{1}{d_i} = \\frac{1}{f} - \\frac{1}{d_o} = \\frac{1}{4.0} - \\frac{1}{2.5} = -0.15$, so $d_i = \\mathbf{-6.7}$ cm. The negative sign means the image is behind the mirror.',
      },
      {
        question: 'Calculate the magnification and the height of the image of the tooth.',
        model: '$m = \\frac{d_i}{d_o}$, size $= \\frac{6.67}{2.5} = \\mathbf{2.7}$. Image height $= 2.67 \\times 6.0 = \\mathbf{16}$ mm.',
      },
      {
        question: 'Describe the image using three words.',
        model: 'The image distance is negative, so the image is **virtual**. It is **upright** and **enlarged**.',
      },
      {
        question: 'Explain why the dentist uses this mirror rather than a flat mirror, and why the image could not be captured on a screen.',
        model: 'A flat mirror gives an image the **same size** as the tooth, but laterally inverted. The concave mirror, held closer than its focal length, gives an **enlarged**, upright image. The tooth is **inside the focal length** (2.5 < 4.0 cm), so the reflected rays still spread out and never meet. They only **appear** to come from a point behind the mirror, where there is no light, so a screen would show nothing. The dentist can still see it because the spreading rays enter the eye.',
      },
    ],
    points: [
      { level: 'A', text: '(a) Uses 1/f = 1/do + 1/di with f = 4.0 cm and do = 2.5 cm' },
      { level: 'A', text: '(c) One correct description (virtual or upright or enlarged)' },
      { level: 'M', text: '(a) di = -6.7 cm' },
      { level: 'M', text: '(b) m = 2.7 and image height 16 mm' },
      { level: 'M', text: '(c) Virtual, upright, enlarged' },
      { level: 'M', text: '(d) A flat mirror gives an image the same size; the concave mirror enlarges' },
      { level: 'E', text: '(d) Object inside the focal length, so reflected rays diverge and only appear to come from behind the mirror' },
      { level: 'E', text: '(d) No light reaches the image position, so no screen image; the eye can still focus the spreading rays' },
    ],
  },
  {
    topic: 'mirror',
    name: 'Shaving mirror',
    context: 'A concave shaving mirror has a focal length of 20 cm. A small object is held in front of it.',
    parts: [
      {
        question: 'The object is 50 cm from the mirror. Calculate the image distance and the magnification.',
        model: '$\\frac{1}{d_i} = \\frac{1}{20} - \\frac{1}{50} = \\frac{3}{100}$, so $d_i = \\mathbf{33}$ cm (33.3 cm). $m = \\frac{33.3}{50} = \\mathbf{0.67}$.',
      },
      {
        question: 'State what is meant by a real image, and describe the image in part (a).',
        model: 'A real image is where the light **actually meets**, so it can be shown on a screen. The image is **real**, inverted and **diminished**.',
      },
      {
        question: 'The object is now 10 cm from the mirror. Calculate the image distance and magnification.',
        model: '$\\frac{1}{d_i} = \\frac{1}{20} - \\frac{1}{10} = -\\frac{1}{20}$, so $d_i = \\mathbf{-20}$ cm. $m = \\frac{20}{10} = \\mathbf{2.0}$.',
      },
      {
        question: 'Describe the image in part (c) and explain why it is useful for shaving.',
        model: 'The image distance is negative, so the image is **virtual**, behind the mirror. It is **upright** and **enlarged** ($m = 2.0 > 1$). A face seen upright and twice as large shows fine detail the right way up.',
      },
    ],
    points: [
      { level: 'A', text: '(a) Uses 1/f = 1/do + 1/di with f = 20 cm' },
      { level: 'A', text: '(b) One correct description of the image in (a)' },
      { level: 'M', text: '(a) di = 33 cm and m = 0.67' },
      { level: 'M', text: '(b) Real image: light actually meets there and can be projected; inverted and diminished' },
      { level: 'M', text: '(c) di = -20 cm and m = 2.0' },
      { level: 'E', text: '(d) Virtual, upright, enlarged because the object is inside the focal length (m > 1)' },
    ],
  },
  {
    topic: 'mirror',
    name: 'Car park mirror',
    context: 'A convex mirror in a car park has a focal length of magnitude 1.5 m. A car 1.5 m high is 6.0 m from the mirror.',
    parts: [
      {
        question: 'Calculate the image distance. Remember the sign of f for a convex mirror.',
        model: 'A convex mirror has a **negative** focal length: $f = -1.5$ m. $\\frac{1}{d_i} = \\frac{1}{f} - \\frac{1}{d_o} = -\\frac{1}{1.5} - \\frac{1}{6.0} = -\\frac{5}{6.0}$, so $d_i = \\mathbf{-1.2}$ m.',
      },
      {
        question: 'Calculate the magnification and the height of the image of the car.',
        model: '$m = \\frac{d_i}{d_o}$, size $= \\frac{1.2}{6.0} = \\mathbf{0.20}$. Image height $= 0.20 \\times 1.5 = \\mathbf{0.30}$ m.',
      },
      {
        question: 'Describe the image using three words.',
        model: 'The image distance is negative, so the image is **virtual**. It is **upright** and **diminished**.',
      },
      {
        question: 'Explain why a convex mirror is used here instead of a flat mirror of the same size.',
        model: 'The curved surface makes the reflected rays **diverge**, so a wide area of the car park reflects rays into the driver\'s eye. A flat mirror shows only a narrow field of view. The cost is that the image is diminished, so objects look smaller and further away than they really are. The image is virtual, upright and diminished wherever the object is, so there is no confusing upside-down image.',
      },
    ],
    points: [
      { level: 'A', text: '(a) Uses 1/f = 1/do + 1/di' },
      { level: 'A', text: '(c) One correct description (virtual or upright or diminished)' },
      { level: 'M', text: '(a) f taken as negative, di = -1.2 m' },
      { level: 'M', text: '(b) m = 0.20 and image height 0.30 m' },
      { level: 'M', text: '(c) Virtual, upright, diminished' },
      { level: 'E', text: '(d) Convex mirror diverges the rays, giving a wider field of view than a flat mirror' },
      { level: 'E', text: '(d) Links the wide view to the diminished image: objects look smaller and further away' },
    ],
  },
  {
    topic: 'refr',
    name: 'Light in glass',
    context: 'Red light travels in a glass block at 2.00 × 10⁸ m s⁻¹. In air its wavelength is 660 nm. Take the speed of light in air as 3.00 × 10⁸ m s⁻¹.',
    parts: [
      {
        question: 'Show that the refractive index of the glass is 1.50.',
        model: '$n = \\frac{c}{v} = \\frac{3.00\\times10^{8}}{2.00\\times10^{8}} = \\mathbf{1.50}$.',
      },
      {
        question: 'Calculate the wavelength of the red light in the glass.',
        model: 'The ratio of the wavelengths is the same as the ratio of the speeds: $\\lambda_{glass} = \\frac{\\lambda_{air}}{n} = \\frac{660}{1.50} = \\mathbf{440}$ nm.',
      },
      {
        question: 'Show that the frequency of the light is the same in the air and in the glass.',
        model: 'In air: $f = \\frac{3.00\\times10^{8}}{660\\times10^{-9}} = 4.5\\times10^{14}$ Hz. In glass: $f = \\frac{2.00\\times10^{8}}{440\\times10^{-9}} = 4.5\\times10^{14}$ Hz. They are **equal**.',
      },
      {
        question: 'Explain what it means that the glass has a refractive index of 1.5, using the speed of light. Explain also why the light stays red inside the glass.',
        model: 'A refractive index of 1.5 means light travels **1.5 times slower** in the glass than in air: $v = \\frac{c}{1.5}$. It is a ratio of speeds, not a measure of how crowded or "dense" the glass is. Because the speed is lower while the frequency is unchanged, the wavelength is also 1.5 times shorter. The colour is set by the **frequency**, which does not change, so the light stays red.',
      },
    ],
    points: [
      { level: 'A', text: '(a) Uses n = c/v' },
      { level: 'A', text: '(b) Wavelength decreases in the glass' },
      { level: 'M', text: '(b) 440 nm using the same ratio as the speeds' },
      { level: 'M', text: '(c) Calculates 4.5 × 10¹⁴ Hz in both media' },
      { level: 'M', text: '(d) Light is slower in the glass than in air' },
      { level: 'E', text: '(d) Light travels 1.5 times slower; wavelength 1.5 times shorter; frequency unchanged' },
      { level: 'E', text: '(d) Colour is set by the frequency, which is unchanged' },
    ],
  },
  {
    topic: 'refr',
    name: 'Torch on a pond',
    context: 'A torch beam in air strikes the flat surface of a pond. The beam makes an angle of 35° with the water surface. The refractive index of water is 1.33. Take the speed of light in air as 3.00 × 10⁸ m s⁻¹.',
    parts: [
      {
        question: 'State the angle of incidence.',
        model: 'The 35° angle is from the **surface**, not the normal. The normal is 90° from the surface, so the angle of incidence is $90 - 35 = \\mathbf{55}$°.',
      },
      {
        question: 'Calculate the angle of refraction in the water.',
        model: '$n_1 \\sin\\theta_1 = n_2 \\sin\\theta_2$, so $1.00 \\times \\sin 55° = 1.33 \\times \\sin\\theta_2$. $\\sin\\theta_2 = \\frac{0.8192}{1.33} = 0.6159$ so $\\theta_2 = \\mathbf{38}$°.',
      },
      {
        question: 'Calculate the speed of light in the water.',
        model: '$v = \\frac{c}{n} = \\frac{3.00\\times10^{8}}{1.33} = \\mathbf{2.26\\times10^{8}}$ m s⁻¹.',
      },
      {
        question: 'Explain, using speed, why the beam bends towards the normal as it enters the water. State the wavelength of the light in the water if its wavelength in air is 600 nm.',
        model: 'The light slows down in the water. The edge of each wave front that reaches the water first slows first, while the rest is still in the faster air, so the wave front swings round and the beam bends **towards the normal** (38° is less than 55°). The wavelength is $\\frac{600}{1.33} = \\mathbf{451}$ nm, shorter, while the frequency is unchanged.',
      },
    ],
    points: [
      { level: 'A', text: '(a) Angle of incidence 55° (angle from the normal, not 35°)' },
      { level: 'A', text: '(c) Uses v = c/n' },
      { level: 'M', text: '(b) Uses Snell\'s law with 55° to get 38°' },
      { level: 'M', text: '(c) Speed of 2.26 × 10⁸ m s⁻¹' },
      { level: 'M', text: '(d) Light slows down in water and bends towards the normal' },
      { level: 'E', text: '(d) Explains the bending with the wave fronts: one edge slows first so the front swings round' },
      { level: 'E', text: '(d) Wavelength 451 nm, with the frequency unchanged' },
    ],
  },
  {
    topic: 'refr',
    name: 'Oil on water',
    context: 'In a fish tank, a layer of cooking oil of refractive index 1.45 floats on water of refractive index 1.33. A ray of light in the air above makes an angle of incidence of 50° with the normal at the oil surface. The surfaces are parallel.',
    parts: [
      {
        question: 'Calculate the angle of refraction in the oil.',
        model: '$1.00 \\times \\sin 50° = 1.45 \\times \\sin\\theta_{oil}$, so $\\sin\\theta_{oil} = \\frac{0.7660}{1.45} = 0.5283$ and $\\theta_{oil} = \\mathbf{32}$°.',
      },
      {
        question: 'Calculate the speed of light in the oil. Take the speed of light in air as 3.00 × 10⁸ m s⁻¹.',
        model: '$v = \\frac{c}{n} = \\frac{3.00\\times10^{8}}{1.45} = \\mathbf{2.07\\times10^{8}}$ m s⁻¹.',
      },
      {
        question: 'Calculate the angle of refraction in the water.',
        model: 'The surfaces are parallel, so the angle in the oil is also the angle of incidence at the water: $1.45 \\times \\sin 31.9° = 1.33 \\times \\sin\\theta_{w}$. $\\sin\\theta_{w} = \\frac{0.7660}{1.33} = 0.5759$ and $\\theta_{w} = \\mathbf{35}$°.',
      },
      {
        question: 'Explain why the angle in the water is the same as it would be if the oil layer were not there.',
        model: 'At each parallel boundary $n \\sin\\theta$ is the same on both sides, so $n\\sin\\theta$ stays constant through the whole chain: $1.00 \\sin 50° = 1.45 \\sin\\theta_{oil} = 1.33 \\sin\\theta_{w}$. The oil term cancels, so the final angle depends only on air and water: $\\sin\\theta_{w} = \\frac{\\sin 50°}{1.33}$, which gives 35° with or without the oil.',
      },
    ],
    points: [
      { level: 'A', text: '(a) Uses n1 sin θ1 = n2 sin θ2' },
      { level: 'A', text: '(b) Uses v = c/n' },
      { level: 'M', text: '(a) Angle in oil of 32°' },
      { level: 'M', text: '(b) Speed of 2.07 × 10⁸ m s⁻¹' },
      { level: 'M', text: '(c) Uses the angle in the oil as the angle of incidence at the water: 35°' },
      { level: 'E', text: '(d) n sin θ is the same through the layers so the oil cancels: 1.00 sin 50° = 1.33 sin θw' },
    ],
  },
  {
    topic: 'refr',
    name: 'Optical fibre',
    context: 'A fibre in a broadband cable has a glass core of refractive index 1.50 surrounded by a glass cladding of refractive index 1.42. Light travels along the core by total internal reflection.',
    parts: [
      {
        question: 'State the two conditions for total internal reflection.',
        model: '(1) The light must travel from a material of **higher** refractive index to **lower** refractive index (here core to cladding). (2) The angle of incidence must be **greater than the critical angle**.',
      },
      {
        question: 'Calculate the critical angle at the core-cladding boundary.',
        model: 'At the critical angle the refracted ray is at 90°. $\\sin c = \\frac{n_2}{n_1} = \\frac{1.42}{1.50} = 0.9467$ so $c = \\mathbf{71}$°.',
      },
      {
        question: 'A ray hits the boundary at an angle of incidence of 80°, and another at 60°. State what happens to each.',
        model: 'The 80° ray is above 71° (the critical angle), so it is **totally internally reflected** and stays in the core. The 60° ray is below 71°, so most of it is **refracted into the cladding** and the signal is lost.',
      },
      {
        question: 'Explain why the cladding could not be made from glass of refractive index 1.55.',
        model: 'Light would then go from the lower index (1.50) to the higher index (1.55). Total internal reflection can only happen when light goes to a **lower** refractive index. Instead $\\sin\\theta_2 = \\frac{1.50 \\sin\\theta_1}{1.55} < 1$ for every angle, so refraction always occurs and there is no critical angle: light would leak out into the cladding at every angle.',
      },
    ],
    points: [
      { level: 'A', text: '(a) States one condition for total internal reflection' },
      { level: 'A', text: '(b) Uses sin c = n2/n1' },
      { level: 'M', text: '(a) Both conditions: higher to lower refractive index, and angle greater than the critical angle' },
      { level: 'M', text: '(b) Critical angle 71°' },
      { level: 'M', text: '(c) 80° is totally reflected; 60° is refracted out' },
      { level: 'E', text: '(c) Compares each angle with 71° to justify the outcome' },
      { level: 'E', text: '(d) Cladding of 1.55 has a higher index than the core, so there is no critical angle and no total internal reflection' },
    ],
  },
  {
    topic: 'refr',
    name: 'Gemstone',
    context: 'A jeweller\'s gemstone has a refractive index of 2.42. Take the speed of light in air as 3.00 × 10⁸ m s⁻¹. Green light of wavelength 530 nm in air enters the gem.',
    parts: [
      {
        question: 'Calculate the speed of light in the gemstone.',
        model: '$v = \\frac{c}{n} = \\frac{3.00\\times10^{8}}{2.42} = \\mathbf{1.24\\times10^{8}}$ m s⁻¹.',
      },
      {
        question: 'Calculate the wavelength of the green light in the gemstone, and state what happens to its frequency.',
        model: 'The wavelength changes in the same ratio as the speed: $\\lambda = \\frac{530}{2.42} = \\mathbf{219}$ nm. The frequency is **unchanged**, so the light is still green.',
      },
      {
        question: 'Define the critical angle, and show that it is about 24° for this gem in air.',
        model: 'The critical angle is the angle of incidence in the denser-index material at which the angle of refraction is **90°**. $\\sin c = \\frac{n_{air}}{n_{gem}} = \\frac{1.00}{2.42} = 0.4132$, so $c = \\mathbf{24}$° (24.4°).',
      },
      {
        question: 'Explain why a light ray inside the gem is very likely to be totally internally reflected at the gem-air surface.',
        model: 'Total internal reflection needs light going from a **higher** to a **lower** refractive index (gem to air), and an angle of incidence **greater than the critical angle**. The critical angle is small (24°), so most rays inside the gem hit the surface at more than 24° and are reflected back inside. The light bounces around the gem before escaping, which makes it sparkle.',
      },
    ],
    points: [
      { level: 'A', text: '(a) Uses v = c/n' },
      { level: 'A', text: '(c) Defines the critical angle as the angle of incidence giving a 90° angle of refraction' },
      { level: 'M', text: '(a) Speed of 1.24 × 10⁸ m s⁻¹' },
      { level: 'M', text: '(b) Wavelength 219 nm, frequency unchanged' },
      { level: 'M', text: '(c) Uses sin c = 1/2.42 to show 24°' },
      { level: 'E', text: '(d) Both conditions: higher to lower index and angle greater than the critical angle' },
      { level: 'E', text: '(d) A small critical angle means most rays are totally reflected inside' },
    ],
  },
];
