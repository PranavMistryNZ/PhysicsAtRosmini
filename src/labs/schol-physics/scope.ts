import type { ScopeGroup } from '../../components/content/ScopeChecklist';

/** Rating ids are '<group index>.<item index>'. Never reorder. */
export const scopeGroups: readonly ScopeGroup[] = [
  {
    title: 'Mechanics derivations',
    color: '#78d9f7',
    items: [
      { ratingId: '0.0', text: 'Derive the projectile range, then change it for a launch from a height or a constant horizontal force', to: 'mech/range' },
      { ratingId: '0.1', text: 'Derive the speed of a rolling object from energy and explain the race order of a hoop, disc and sphere', to: 'mech/rolling' },
      { ratingId: '0.2', text: 'Derive the speeds after a one-dimensional elastic collision and check the limits of the mass ratio', to: 'mech/collide' },
      { ratingId: '0.3', text: 'Derive the period of a circular orbit and use it for a geostationary satellite', to: 'mech/orbit' },
      { ratingId: '0.4', text: 'Prove that a motion is SHM and find the effective spring constant of springs in series and parallel', to: 'mech/shm' },
    ],
  },
  {
    title: 'Waves derivations',
    color: '#c5a2ff',
    items: [
      { ratingId: '1.0', text: 'Derive the Doppler shift for a moving source, a moving observer and both, and check the limits', to: 'waves/doppler' },
      { ratingId: '1.1', text: 'Find $v = \\sqrt{T/\\mu}$ by dimensions and explain what stays constant when the pitch changes', to: 'waves/strings' },
      { ratingId: '1.2', text: 'Explain open and closed pipes with pressure and displacement, and find the end correction from a graph', to: 'waves/pipes' },
      { ratingId: '1.3', text: 'Use path and phase difference for a thin film and for a slab over one slit', to: 'waves/films' },
    ],
  },
  {
    title: 'Electricity derivations',
    color: '#ff8a7a',
    items: [
      { ratingId: '2.0', text: 'Derive $P = \\varepsilon^{2}R/(R+r)^{2}$, show the maximum is at $R = r$ and check the limits', to: 'elec/power' },
      { ratingId: '2.1', text: 'Use Kirchhoff\'s laws for identical cells in series and parallel and explain why parallel cells do not cancel', to: 'elec/cells' },
      { ratingId: '2.2', text: 'Compare a dielectric inserted with the switch closed (constant $V$) and open (constant $Q$)', to: 'elec/dielectric' },
      { ratingId: '2.3', text: 'Derive the terminal speed of a rod on inclined rails by force and by power', to: 'elec/rails' },
      { ratingId: '2.4', text: 'Explain LCR resonance and find $L$ and $C$ from two frequencies with the same impedance', to: 'elec/lcr' },
    ],
  },
  {
    title: 'Modern derivations',
    color: '#7ee0a5',
    items: [
      { ratingId: '3.0', text: 'Contrast the photoelectric effect with absorption in an atom', to: 'modern/photo' },
      { ratingId: '3.1', text: 'Find the distance of closest approach and show why a recoiling nucleus makes it larger', to: 'modern/closest' },
      { ratingId: '3.2', text: 'Find the energy released from a mass deficit and share it between the products by momentum', to: 'modern/binding' },
      { ratingId: '3.3', text: 'Use $p = h/\\lambda$ for the force of light that is absorbed or reflected', to: 'modern/photonp' },
    ],
  },
  {
    title: 'Exam technique',
    color: '#f0a66a',
    items: [
      { ratingId: '4.0', text: 'Name the principle first, do the algebra before the numbers and keep sig figs from the data', to: 'map/skills' },
      { ratingId: '4.1', text: 'Check an answer with dimensions and with limiting cases', to: 'check/units' },
      { ratingId: '4.2', text: 'Write a linked explanation that says what stays constant', to: 'practice/explain' },
    ],
  },
];
