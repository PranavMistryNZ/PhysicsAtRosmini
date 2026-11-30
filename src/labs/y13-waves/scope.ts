import type { ScopeGroup } from '../../components/content/ScopeChecklist';

/** Rating ids are '<group id>.<item index>', as saved by the old site. The group ids are not in order. Never change them. */
export const scopeGroups: readonly ScopeGroup[] = [
  {
    title: '01 · Wave systems: foundations',
    color: '#f2d16b',
    items: [
      { ratingId: '0.0', text: 'Describe transverse and longitudinal waves and use λ, f, T, A and phase.', note: 'Wave words and graphs', to: 'em/basics' },
      { ratingId: '0.1', text: 'Use v = fλ and f = 1/T, converting units correctly.', note: 'Used in every topic', to: 'em/basics' },
      { ratingId: '0.2', text: 'Explain superposition, constructive and destructive interference, and diffraction.', note: 'The idea behind everything', to: 'em/basics' },
    ],
  },
  {
    title: '01 · Wave systems: interference of light & sound',
    color: '#78d9f7',
    items: [
      { ratingId: '2.0', text: 'Explain coherence and the path-difference conditions nλ and (n + ½)λ.', note: 'Bright / dark, loud / quiet', to: 'em/intro' },
      { ratingId: '2.1', text: 'Use nλ = dx/L, knowing exactly what x and n represent.', note: 'Double slit', to: 'em/interference' },
      { ratingId: '2.2', text: 'Explain and calculate sound interference from two loudspeakers.', note: 'Sound, large angles', to: 'em/sound' },
      { ratingId: '2.3', text: 'Use d sin θ = nλ: convert lines/mm, find the highest order and count the maxima.', note: 'Diffraction grating', to: 'em/grating' },
      { ratingId: '2.4', text: 'Compare double-slit and grating patterns; explain why more slits give sharper maxima.', note: 'Multi-slit interference', to: 'em/clinic' },
    ],
  },
  {
    title: '02 · Standing waves & music',
    color: '#f0a66a',
    items: [
      { ratingId: '1.0', text: 'Explain how a wave and its reflection form a standing wave, including inversion at a fixed end.', note: 'Reflection & superposition', to: 'standing/reflection' },
      { ratingId: '1.1', text: 'Use node spacing λ/2 and node–antinode λ/4; compare standing and travelling waves.', note: 'Pattern geometry', to: 'standing/harmonics' },
      { ratingId: '1.2', text: 'Calculate harmonics on a string fixed at both ends and link tension to wave speed (v = √(τ/μ)).', note: 'fₙ = nv/2L', to: 'standing/harmonics' },
      { ratingId: '1.3', text: 'Calculate harmonics in open and closed pipes; explain why closed pipes give only odd harmonics.', note: 'fₙ = nv/2L and fₙ = nv/4L', to: 'standing/harmonics' },
      { ratingId: '1.4', text: 'Use harmonic and overtone numbering correctly and explain timbre.', note: 'Harmonics vs overtones', to: 'standing/harmonics' },
      { ratingId: '1.5', text: 'Explain resonance, natural frequency and damping, with useful and harmful examples.', note: 'Driven oscillations', to: 'standing/resonance' },
      { ratingId: '1.6', text: 'Find the speed of sound with a resonance tube and explain the end correction.', note: 'Practical skill', to: 'standing/resonance' },
      { ratingId: '1.7', text: 'Explain beats, calculate f_beat = |f₁ − f₂| and use beats to tune an instrument.', note: 'Beats', to: 'standing/beats' },
    ],
  },
  {
    title: '03 · Doppler effect (stationary observer)',
    color: '#c5a2ff',
    items: [
      { ratingId: '3.0', text: 'Explain the Doppler effect through the change in wavelength, with the wave speed unchanged.', note: 'The mechanism', to: 'doppler/intro' },
      { ratingId: '3.1', text: 'Link source speed to the wavefront pattern ahead of and behind the source.', note: 'Simulation', to: 'doppler/simulation' },
      { ratingId: '3.2', text: "Calculate f′ for approaching and receding sources and work out the source speed.", note: 'f′ = f·v_w/(v_w ± vₛ)', to: 'doppler/clinic' },
      { ratingId: '3.3', text: 'Sketch and interpret graphs of observed frequency as a source passes.', note: 'Doppler graphs', to: 'doppler/graph' },
    ],
  },
];
