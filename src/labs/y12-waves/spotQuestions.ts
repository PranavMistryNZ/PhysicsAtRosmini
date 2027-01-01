import type { SpotQuestion } from '../../components/content/examPractice';

export const spotQuestions: readonly SpotQuestion[] = [
  {
    question: 'A ray in air hits a glass block (n = 1.50) at 30° to the surface of the glass. Find the angle of refraction.',
    answer: ['Snell\'s law is $n_{1}\\sin\\theta_{1} = n_{2}\\sin\\theta_{2}$.', 'sin θ₂ = 1.00 × sin 30° ÷ 1.50 = 0.333, so θ₂ = 19.5°.', 'The ray bends towards the normal because glass has the higher refractive index.'],
    bad: 1,
    fix: 'The angles in Snell\'s law are measured from the **normal**, not from the surface. $\\theta_{1} = 90^\\circ - 30^\\circ = 60^\\circ$, so $\\sin\\theta_{2} = \\frac{1.00 \\times \\sin 60^\\circ}{1.50} = 0.577$ and $\\theta_{2} = 35.3^\\circ$.',
  },
  {
    question: 'A diverging lens has a focal length of 20 cm. An object is 60 cm from the lens. Find the image distance.',
    answer: ['Use the lens formula $\\frac{1}{f} = \\frac{1}{d_{o}} + \\frac{1}{d_{i}}$.', '1/dᵢ = 1/20 − 1/60 = 1/30, so dᵢ = +30 cm.', 'So the image is real and 30 cm from the lens.'],
    bad: 1,
    fix: 'A diverging lens has a **negative** focal length: f = −20 cm. $\\frac{1}{d_{i}} = -\\frac{1}{20} - \\frac{1}{60} = -\\frac{1}{15}$, so $d_{i} = -15$ cm: a virtual image, 15 cm from the lens on the same side as the object.',
  },
  {
    question: 'A converging lens of focal length 10 cm is used as a magnifying glass, with the object 6.0 cm from the lens. Describe the image.',
    answer: ['1/dᵢ = 1/10 − 1/6.0 = −1/15, so dᵢ = −15 cm.', 'The image distance is negative, which means the image is real and inverted.', 'The magnification is 15 ÷ 6.0 = 2.5, so it is enlarged.'],
    bad: 1,
    fix: 'A **negative** image distance means a **virtual** image on the same side of the lens as the object. A virtual image from a single lens is upright, so the image is virtual, upright and enlarged 2.5 times.',
  },
  {
    question: 'Light with a wavelength of 600 nm in air enters glass of refractive index 1.50. Find its wavelength in the glass.',
    answer: ['The frequency is unchanged, so the wavelength changes in the same ratio as the speed.', '$\\frac{n_{1}}{n_{2}} = \\frac{\\lambda_{1}}{\\lambda_{2}}$, so $\\lambda_{2} = 600 \\times \\frac{1.50}{1.00} = 900$ nm.', 'So the wavelength in the glass is 900 nm.'],
    bad: 1,
    fix: 'The ratio is inverted. $\\frac{n_{1}}{n_{2}} = \\frac{\\lambda_{2}}{\\lambda_{1}}$, so $\\lambda_{2} = 600 \\times \\frac{1.00}{1.50} = 400$ nm. Light slows down in glass, so its wavelength must get **shorter**.',
  },
  {
    question: 'Light travels in water (n = 1.33) towards the surface with air above it (n = 1.00). Find the critical angle.',
    answer: ['At the critical angle the refraction angle in air is 90°.', 'sin c = n(water) ÷ n(air) = 1.33 ÷ 1.00 = 1.33.', 'A sine cannot be more than 1, so total internal reflection never happens here.'],
    bad: 1,
    fix: 'The indices are the wrong way round. $\\sin c = \\frac{n_{2}}{n_{1}}$, where $n_{1}$ is the medium the light starts in: $\\sin c = \\frac{1.00}{1.33} = 0.752$, so $c = 48.8^\\circ$. TIR does happen, going from water to air.',
  },
  {
    question: 'Green light has a wavelength of 500 nm. Find its frequency in a vacuum, using c = 3.00 × 10⁸ m s⁻¹.',
    answer: ['The wave equation is v = fλ, so f = v ÷ λ.', 'f = 3.00 × 10⁸ ÷ 500 = 6.0 × 10⁵ Hz.', 'So the frequency of the light is 6.0 × 10⁵ Hz.'],
    bad: 1,
    fix: 'The wavelength must be in **metres**: 500 nm = 500 × 10⁻⁹ m. $f = \\frac{3.00\\times10^{8}}{500\\times10^{-9}} = 6.0\\times10^{14}$ Hz.',
  },
  {
    question: 'Water waves of frequency 2.0 Hz travel at 3.0 m s⁻¹ in deep water, then slow to 1.5 m s⁻¹ over a shallow shelf. Find the wavelength on the shelf.',
    answer: ['The wave slows to 1.5 m s⁻¹ in the shallow water.', 'The speed halves, so the frequency halves to 1.0 Hz.', 'λ = v ÷ f = 1.5 ÷ 1.0 = 1.5 m.'],
    bad: 1,
    fix: 'The frequency does **not** change at a boundary. It stays at 2.0 Hz, so $\\lambda = \\frac{v}{f} = \\frac{1.5}{2.0} = 0.75$ m. The wavelength halves along with the speed.',
  },
  {
    question: 'Two speakers play the same 680 Hz tone in phase (speed of sound 340 m s⁻¹). A listener is 0.75 m further from one speaker than the other. Is the sound loud or quiet there?',
    answer: ['The wavelength is 340 ÷ 680 = 0.50 m.', 'The path difference is 0.75 ÷ 0.50 = 1.5 wavelengths, so the waves arrive in phase.', 'Waves in phase interfere constructively, so the sound is loud.'],
    bad: 1,
    fix: 'Only a **whole number** of wavelengths gives waves in phase. 1.5 wavelengths is a half-odd number, so the waves arrive 180° out of phase, interfere destructively and the sound is **quiet**.',
  },
  {
    question: 'A fish in a pond looks nearer the surface than it is. A student draws a ray diagram to explain why.',
    answer: ['Draw rays starting at the observer\'s eye, travelling down into the water to the fish.', 'The rays bend towards the normal as they enter the water, so the rays traced back seem to come from a shallower point.', 'So the fish seems nearer the surface than it is.'],
    bad: 0,
    fix: 'Light travels from the **object to the eye**, so the rays start at the fish and cross from water into air. They bend **away** from the normal, and traced back they appear to come from a shallower virtual image.',
  },
];
