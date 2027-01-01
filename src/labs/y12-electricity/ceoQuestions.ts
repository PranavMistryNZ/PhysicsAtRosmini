import type { CeoQuestion } from '../../components/content/examPractice';

export const ceoQuestions: readonly CeoQuestion[] = [
  {
    title: 'Force between parallel plates',
    question: 'A positive charge is held near the top plate, then in the middle, then near the bottom plate of a pair of parallel plates. Explain why the electric force on it is the same each time.',
    sentences: [
      { part: 'C', text: 'The plates make a uniform electric field: the field strength E is the same at every point between them, away from the edges.' },
      { part: 'C', text: 'The force on a charge in an electric field is F = Eq.' },
      { part: 'E', text: 'The field strength is E = V/d, and neither the voltage V nor the gap d changes when the charge is moved.' },
      { part: 'E', text: 'The charge q is the same each time, so the product Eq is the same each time.' },
      { part: 'E', text: 'The field lines between the plates are parallel and evenly spaced, which shows that E has the same value everywhere between them.' },
      { part: 'O', text: 'So the electric force has the same size and the same direction wherever the charge is between the plates.' },
      {
        part: 'X',
        text: 'The force is larger near the positive plate because the charge is closer to it.',
        why: 'That is true near a single point charge, but not between parallel plates. The field there is uniform, so the force does not depend on position.',
      },
      {
        part: 'X',
        text: 'The force is smaller in the middle because the pushes from the two plates partly cancel.',
        why: 'The plates do not cancel: both push a positive charge the same way, and together make one uniform field.',
      },
    ],
  },
  {
    title: 'Speed when the plate gap doubles',
    question: 'An electron is accelerated from rest across a pair of parallel plates by a fixed voltage. The plates are moved apart so the gap doubles, with the same voltage. Explain what happens to the final speed of the electron.',
    sentences: [
      { part: 'C', text: 'The electric force does work on the electron and that work becomes kinetic energy, so I need to find out whether the work done changes.' },
      { part: 'C', text: 'The energy gained by a charge crossing a voltage V is qV, so qV = ½mv².' },
      { part: 'E', text: 'When the gap doubles, the field strength E = V/d halves, so the force F = Eq on the electron halves.' },
      { part: 'E', text: 'The electron is accelerated over twice the distance, so the work done, force × distance, is half × twice, which is unchanged.' },
      { part: 'E', text: 'The kinetic energy gained is still qV, with q and V unchanged, so v = √(2qV/m) has the same value.' },
      { part: 'O', text: 'So the electron reaches the positive plate at the same speed as before, although it takes longer to get there.' },
      {
        part: 'X',
        text: 'The gap is longer, so the electron has more time to accelerate and arrives faster.',
        why: 'The force is also smaller. The two effects cancel exactly, so the speed does not change.',
      },
      {
        part: 'X',
        text: 'Doubling the gap doubles the field strength, so the force doubles.',
        why: 'E = V/d: with the same voltage, a larger gap gives a smaller field.',
      },
    ],
  },
  {
    title: 'A lamp added in parallel',
    question: 'Two identical lamps are connected in parallel across a battery. A third identical lamp is added in parallel with them. Explain what happens to the brightness of the first two lamps and to the current from the battery.',
    sentences: [
      { part: 'C', text: 'Brightness depends on the power in a lamp, P = VI, so I need the voltage across each lamp and the current in it.' },
      { part: 'C', text: 'Every branch of a parallel circuit is connected directly across the battery.' },
      { part: 'E', text: 'The voltage across each of the first two lamps is still the battery voltage, and their resistance has not changed, so the current in each, I = V/R, is unchanged.' },
      { part: 'E', text: 'Their power, P = VI, is therefore unchanged.' },
      { part: 'E', text: 'The new lamp is an extra path for the current, so the total resistance falls and the battery supplies an extra lamp current.' },
      { part: 'O', text: 'So the first two lamps stay equally bright, and the current from the battery increases.' },
      {
        part: 'X',
        text: 'The new lamp shares the current, so the first two lamps get dimmer.',
        why: 'The battery does not supply a fixed current. Each branch has the full battery voltage, so each lamp keeps its own current.',
      },
      {
        part: 'X',
        text: 'The total resistance rises because there are more lamps in the circuit.',
        why: 'Extra parallel paths lower the total resistance. Only lamps added in series raise it.',
      },
    ],
  },
  {
    title: 'A lamp removed from a parallel pair',
    question: 'Lamp A is in series with a parallel pair of lamps, B and C. All three are identical and connected to a battery. Lamp C is removed. Explain what happens to the brightness of lamp A and of lamp B.',
    sentences: [
      { part: 'C', text: 'Brightness depends on the power in a lamp, P = V²/R, so I need to find how the voltage across each lamp changes.' },
      { part: 'C', text: 'The battery voltage is shared between lamp A and the parallel pair in proportion to their resistances.' },
      { part: 'E', text: 'Removing lamp C takes away a parallel path, so the resistance of the pair doubles and the total resistance rises.' },
      { part: 'E', text: 'The current from the battery falls, so the voltage across lamp A, V = IR, falls and lamp A is dimmer.' },
      { part: 'E', text: 'The battery voltage is fixed, so the voltage across the pair rises by as much as the voltage across A falls, and lamp B has a larger voltage.' },
      { part: 'O', text: 'So lamp A is dimmer and lamp B is brighter.' },
      {
        part: 'X',
        text: 'Removing a lamp cuts the current, so every remaining lamp gets dimmer.',
        why: 'Only lamp A has a smaller current and voltage. Lamp B has a larger voltage across it, so it is brighter.',
      },
      {
        part: 'X',
        text: 'The battery voltage is shared equally, so lamp B stays the same.',
        why: 'The voltage is shared in proportion to resistance. When the resistance of the pair rises, its share of the voltage rises.',
      },
    ],
  },
  {
    title: 'Which end of a moving rod is positive',
    question: 'A metal rod moves to the right through a magnetic field that points out of the page. Explain why a voltage is induced between the ends of the rod, and which end is positive.',
    sentences: [
      { part: 'C', text: 'As the rod moves, the free charges in it move through the field, so each feels a magnetic force. This is electromagnetic induction.' },
      { part: 'C', text: 'The direction of the force on a positive charge comes from the right-hand slap rule, with the thumb along the movement of positive charge (the + charge\'s velocity).' },
      { part: 'E', text: 'Fingers out of the page (the field) and thumb along the movement of positive charge (the + charge\'s velocity, to the right): the palm faces down, so positive charge is pushed to the bottom end of the rod.' },
      { part: 'E', text: 'Electrons are pushed the opposite way, to the top end, so the top end has an excess of electrons and the bottom end a shortage.' },
      { part: 'E', text: 'This separation of charge between the ends is the induced voltage, V = BvL.' },
      { part: 'O', text: 'So the bottom end of the rod is positive and the top end is negative.' },
      {
        part: 'X',
        text: 'The electrons move to the right with the rod, so the right-hand end is negative.',
        why: 'The magnetic force is at right angles to the velocity and the field, so charge is pushed along the rod, not to its front end.',
      },
      {
        part: 'X',
        text: 'The rod picks up charge from the magnet, so one end is positive.',
        why: 'No charge is added. The rod keeps its own charge, and it is pushed to opposite ends so that the rod is still neutral overall.',
      },
    ],
  },
  {
    title: 'Pushing a rod along rails',
    question: 'A rod slides at a constant speed along rails that are joined by a resistor, in a magnetic field. Explain why a steady push is needed to keep it moving.',
    sentences: [
      { part: 'C', text: 'Energy is conserved: the energy that the resistor turns into heat must come from the work done by the person pushing.' },
      { part: 'C', text: 'A current in a wire in a magnetic field feels a force, F = BIL.' },
      { part: 'E', text: 'The moving rod has an induced voltage V = BvL, and the rod, rails and resistor are a closed circuit, so a current I = V/R flows.' },
      { part: 'E', text: 'By the slap rule, the magnetic force on the current in the rod points opposite to the velocity of the rod.' },
      { part: 'E', text: 'This force would slow the rod down, so an equal push in the direction of motion is needed to keep the net force zero.' },
      { part: 'O', text: 'So the work done by the push each second, Fv, equals the electrical power VI that the resistor turns into heat.' },
      {
        part: 'X',
        text: 'At constant speed the net force is zero, so no push is needed.',
        why: 'The net force is zero because the push balances the magnetic force. Without the push, the magnetic force slows the rod.',
      },
      {
        part: 'X',
        text: 'If the rod goes faster the push gets smaller, because there is more voltage.',
        why: 'More speed gives more voltage, more current and more magnetic force, so the push must be bigger.',
      },
    ],
  },
];
