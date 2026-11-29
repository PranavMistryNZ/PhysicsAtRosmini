import type { ScopeGroup } from '../../components/content/ScopeChecklist';

/** Rating ids are '<group index>.<item index>', as saved by the old site. Never reorder. */
export const scopeGroups: readonly ScopeGroup[] = [
  {
    title: "01 · Translational motion",
    color: '#8fd694',
    items: [
      { ratingId: '0.0', text: "Find the centre of mass of a system and explain why it moves at constant velocity when no external force acts", to: 'trans/collide' },
      { ratingId: '0.1', text: "Use conservation of momentum in two dimensions, adding momentum vectors with a vector diagram", to: 'trans/collide' },
      { ratingId: '0.2', text: "Use impulse, $\\Delta p = F\\Delta t$, and explain how a longer collision time reduces the force", to: 'trans/intro' },
      { ratingId: '0.3', text: "Decide whether a collision is elastic or inelastic by comparing kinetic energy before and after", to: 'trans/collide' },
    ],
  },
  {
    title: "02 · Circular motion & gravity",
    color: '#f0a66a',
    items: [
      { ratingId: '1.0', text: "Explain that the net force on an object in uniform circular motion points to the centre, and use $F_{c} = mv^{2}/r$", to: 'circ/intro' },
      { ratingId: '1.1', text: "Draw force diagrams for a vertical circle and find the support force or tension at the top and bottom", to: 'circ/loop' },
      { ratingId: '1.2', text: "Find the minimum speed at the top of a vertical loop and combine it with conservation of energy", to: 'circ/loop' },
      { ratingId: '1.3', text: "Explain how a banked curve provides the centripetal force and calculate the banking angle, $\\tan\\theta = v^{2}/rg$", to: 'circ/bank' },
      { ratingId: '1.4', text: "Use Newton's law of gravitation and $F_{g} = F_{c}$ to find the speed and period of a satellite", to: 'circ/orbit' },
      { ratingId: '1.5', text: "Explain \"weightlessness\" in orbit and the feeling of being heavy or light on a ride", to: 'circ/loop' },
    ],
  },
  {
    title: "03 · Rotating systems",
    color: '#78d9f7',
    items: [
      { ratingId: '2.0', text: "Use angular displacement, velocity and acceleration, and link them to linear quantities with $v = r\\omega$", to: 'rot/intro' },
      { ratingId: '2.1', text: "Use the rotational kinematic equations", to: 'rot/torque' },
      { ratingId: '2.2', text: "Calculate torque, $\\tau = Fr$, and use $\\tau = I\\alpha$", to: 'rot/torque' },
      { ratingId: '2.3', text: "Explain how the distribution of mass affects rotational inertia", to: 'rot/torque' },
      { ratingId: '2.4', text: "Use conservation of angular momentum, $L = I\\omega$, to explain changes in spin", to: 'rot/spin' },
      { ratingId: '2.5', text: "Include rotational kinetic energy, $\\tfrac{1}{2}I\\omega^{2}$, in energy calculations for rolling objects", to: 'rot/roll' },
    ],
  },
  {
    title: "04 · Oscillating systems",
    color: '#c5a2ff',
    items: [
      { ratingId: '3.0', text: "State the conditions for simple harmonic motion: a restoring force proportional to displacement", to: 'osc/intro' },
      { ratingId: '3.1', text: "Use a reference circle to find displacement, velocity, acceleration, phase and time", to: 'osc/shm' },
      { ratingId: '3.2', text: "Use the SHM equations for $x$, $v$ and $a$, with the calculator in radians", to: 'osc/shm' },
      { ratingId: '3.3', text: "Calculate the period of a mass–spring system and a simple pendulum", to: 'osc/period' },
      { ratingId: '3.4', text: "Use the gradient of a graph to find $k$ or $g$", to: 'osc/period' },
      { ratingId: '3.5', text: "Describe energy changes in SHM and explain the effect of damping", to: 'osc/shm' },
    ],
  },
];
