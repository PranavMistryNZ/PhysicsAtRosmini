import type { ScopeGroup } from '../../components/content/ScopeChecklist';

/** Rating ids are '<group index>.<item index>', as saved by the old site. Never reorder. */
export const scopeGroups: readonly ScopeGroup[] = [
  {
    title: '01 · Resistors in DC circuits',
    color: '#8fd694',
    items: [
      { ratingId: '0.0', text: 'Distinguish emf from potential difference and terminal voltage', to: 'dc/intro' },
      { ratingId: '0.1', text: 'Use $\\varepsilon = V + \\mathrm{I}r$ and explain why terminal voltage falls as current rises', to: 'dc/battery' },
      { ratingId: '0.2', text: 'Find emf and internal resistance from a $V$–I graph', to: 'dc/battery' },
      { ratingId: '0.3', text: 'Apply Kirchhoff\'s junction and loop rules to find currents', to: 'dc/kirchhoff' },
    ],
  },
  {
    title: '02 · Capacitors in DC circuits',
    color: '#ff9eb5',
    items: [
      { ratingId: '1.0', text: 'Use $Q = CV$ and $C = \\varepsilon _{0}\\varepsilon _{r}A/d$, and explain the effect of a dielectric', to: 'cap/plates' },
      { ratingId: '1.1', text: 'Calculate the energy stored, $E = \\tfrac{1}{2}QV$, as the area under a $V$–Q graph', to: 'cap/plates' },
      { ratingId: '1.2', text: 'Combine capacitors in series and parallel and find the charge and voltage on each', to: 'cap/combine' },
      { ratingId: '1.3', text: 'Explain charging and discharging, and sketch $V$–t and $\\mathrm{I}$–t graphs', to: 'cap/rc' },
      { ratingId: '1.4', text: 'Calculate and use the time constant $\\tau = RC$', to: 'cap/rc' },
    ],
  },
  {
    title: '03 · Inductors in DC: flux & Faraday',
    color: '#f0a66a',
    items: [
      { ratingId: '2.0', text: 'Define magnetic flux density and magnetic flux, and use $\\Phi = BA$', to: 'ind/flux' },
      { ratingId: '2.1', text: 'Explain why an emf is induced only while the flux through a coil is changing', to: 'ind/magnet' },
      { ratingId: '2.2', text: 'Explain the emf in a conductor moving through a field $(\\varepsilon = BvL)$', to: 'ind/graphs' },
      { ratingId: '2.3', text: 'Calculate an induced emf using $\\varepsilon = -N\\Delta \\Phi /\\Delta t$ and sketch $\\varepsilon$–$t$ from $\\Phi$–$t$', to: 'ind/graphs' },
      { ratingId: '2.4', text: 'Use Lenz\'s law to find the direction of an induced current, and link it to conservation of energy', to: 'ind/magnet' },
    ],
  },
  {
    title: '03 · Inductors in DC: inductors',
    color: '#78d9f7',
    items: [
      { ratingId: '3.0', text: 'Explain back emf in an inductor when a circuit is switched on and off', to: 'ind/intro' },
      { ratingId: '3.1', text: 'Explain how the turns, area, length and an iron core affect the inductance of a coil', to: 'ind/coil' },
      { ratingId: '3.2', text: 'Calculate $\\tau = L/R$, including the inductor\'s internal resistance', to: 'ind/lr' },
      { ratingId: '3.3', text: 'Sketch and interpret current–time and voltage–time graphs for an LR circuit', to: 'ind/lr' },
      { ratingId: '3.4', text: 'Calculate the energy stored in an inductor, $E = \\tfrac{1}{2}L\\mathrm{I}^{2}$', to: 'ind/lr' },
      { ratingId: '3.5', text: 'Compare the behaviour of inductors and capacitors in DC circuits', to: 'ind/intro' },
    ],
  },
  {
    title: '03 · Inductors in DC: transformers',
    color: '#c5a2ff',
    items: [
      { ratingId: '4.0', text: 'Explain how a transformer works, and why it needs AC', to: 'ind/tx' },
      { ratingId: '4.1', text: 'Use Vs/Vp = Ns/Np and power in = power out', to: 'ind/txlab' },
      { ratingId: '4.2', text: 'Describe transformer energy losses and why power is transmitted at high voltage', to: 'ind/grid' },
    ],
  },
  {
    title: '04 · AC circuits',
    color: '#ff8a7a',
    items: [
      { ratingId: '5.0', text: 'Compare energy dissipation in a resistor for DC and AC; use peak and rms values', to: 'ac/rms' },
      { ratingId: '5.1', text: 'Describe the phase relationship of $V$ and $\\mathrm{I}$ for $R$, $C$ and $L$', to: 'ac/phase' },
      { ratingId: '5.2', text: 'Calculate reactance and explain how it depends on frequency', to: 'ac/phase' },
      { ratingId: '5.3', text: 'Draw phasor diagrams and calculate impedance for series LR, CR and LCR circuits', to: 'ac/lcr' },
      { ratingId: '5.4', text: 'Explain resonance in an LCR circuit and calculate the resonant frequency', to: 'ac/lcr' },
    ],
  },
];
