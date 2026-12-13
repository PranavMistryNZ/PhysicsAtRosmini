import type { CeoQuestion } from '../../components/content/examPractice';

export const ceoQuestions: readonly CeoQuestion[] = [
  {
    title: 'Rifle recoil',
    question: 'A rifle fires a bullet forwards and the rifle recoils backwards. Explain why the rifle moves much more slowly than the bullet.',
    sentences: [
      { part: 'C', text: 'This is conservation of momentum. Before firing, the rifle and bullet are both at rest, so the total momentum of the system is zero.' },
      { part: 'C', text: 'The forces between the rifle and the bullet are internal to the system, so they cannot change the total momentum.' },
      { part: 'E', text: 'After firing, the bullet has forward momentum, so the rifle must have backward momentum of the same size for the total to stay zero.' },
      { part: 'E', text: 'Momentum is p = mv, so the mass of the bullet times its speed equals the mass of the rifle times its speed.' },
      { part: 'E', text: 'The rifle has a much larger mass than the bullet, so for the same momentum it needs a much smaller speed.' },
      { part: 'O', text: 'So the rifle recoils slowly, while the light bullet leaves at high speed.' },
      { part: 'X', text: 'The rifle moves more slowly because the explosion pushes harder on the bullet than on the rifle.', why: "By Newton's third law the forces are equal and opposite and act for the same time, so the impulses are the same size." },
      { part: 'X', text: 'The kinetic energies of the rifle and bullet are equal, so the heavier rifle moves more slowly.', why: 'It is the momenta that are equal in size. The light bullet ends up with far more kinetic energy.' },
    ],
  },
  {
    title: 'Water in a swung bucket',
    question: 'A bucket of water is swung in a vertical circle. Explain why the water stays in the bucket at the top of the circle if the bucket is swung fast enough.',
    sentences: [
      { part: 'C', text: 'The water moves in a circle, so at the top it needs a net force towards the centre, which is downwards.' },
      { part: 'C', text: 'The net force needed is the centripetal force, F = mv² / r.' },
      { part: 'E', text: 'At the top the forces on the water are its weight, mg, and the push of the bucket base, N. Both act downwards, towards the centre.' },
      { part: 'E', text: 'So mg + N = mv² / r, and N = mv² / r − mg. A faster swing needs a larger centripetal force, so the base must push harder.' },
      { part: 'E', text: 'The base can only push, so N cannot be negative. At v = √(gr), the weight alone is enough and N = 0, so the water stays in at any speed above this.' },
      { part: 'O', text: 'So at or above this speed the base keeps pushing on the water and it stays in the bucket. Slower than this, the water falls away from the base.' },
      { part: 'X', text: 'The water stays in the bucket because a centrifugal force pushes it outwards against the base.', why: 'No outward force acts on the water. The base pushes it inwards, and that push with the weight is the centripetal force.' },
      { part: 'X', text: 'At the top the weight of the water is balanced by the force from the bucket, so the water does not fall.', why: 'The forces are not balanced. Weight plus the push of the base is a net force downwards that gives the centripetal acceleration.' },
    ],
  },
  {
    title: 'Diver tucking',
    question: 'A diver leaves the board spinning slowly with the body stretched, then tucks into a tight ball and spins faster. Explain why the spin rate increases.',
    sentences: [
      { part: 'C', text: 'In the air the only external force is gravity, which acts at the centre of mass and gives no torque about it, so there is no external torque on the diver.' },
      { part: 'C', text: 'With no external torque, angular momentum L = Iω is conserved.' },
      { part: 'E', text: "Tucking brings the diver's mass closer to the axis of rotation, so the rotational inertia I = Σmr² decreases." },
      { part: 'E', text: 'L = Iω stays the same, so when I decreases, ω must increase by the same factor.' },
      { part: 'E', text: "The rotational kinetic energy ½Iω² also increases, because the diver's muscles do work pulling the body in." },
      { part: 'O', text: 'So the diver spins faster in the tuck, and spins more slowly again when stretching out for the entry.' },
      { part: 'X', text: 'The diver speeds up because gravity applies a torque as the diver falls.', why: 'Weight acts at the centre of mass, so it gives no torque about it. The angular momentum is unchanged and only the distribution of mass has changed.' },
      { part: 'X', text: 'Angular momentum increases when the diver tucks in, because the radius is smaller.', why: 'Angular momentum stays the same. I falls and ω rises by the same factor, so Iω is unchanged.' },
    ],
  },
  {
    title: 'Pushing a swing',
    question: 'A parent pushes a child on a swing once each swing, in time with the motion, and the swing goes higher and higher. Explain why, and why pushing at a different rate has little effect.',
    sentences: [
      { part: 'C', text: 'The swing is an oscillator with a natural frequency that depends on its length, and the pushes are a driving force.' },
      { part: 'C', text: 'Resonance occurs when the driving frequency equals the natural frequency of the oscillator.' },
      { part: 'E', text: 'Pushing once each swing, in time with the motion, makes the driving frequency equal to the natural frequency.' },
      { part: 'E', text: 'Each push is then in the direction of the velocity, so it does positive work on the swing and transfers energy to it every cycle.' },
      { part: 'E', text: 'The energy of an oscillation increases with its amplitude, so the extra energy each cycle makes the amplitude grow.' },
      { part: 'O', text: 'So in time the swing goes higher. Pushes at another rate are sometimes with and sometimes against the motion, so they take out as much energy as they put in and the amplitude stays small.' },
      { part: 'X', text: 'The swing goes higher because the pushes increase its natural frequency.', why: 'The natural frequency depends on the length of the swing and g. The pushes do not change it. They only match it.' },
      { part: 'X', text: 'A harder push makes the swing faster, so its period gets shorter.', why: 'For small swings the period does not depend on amplitude, so a larger swing has the same period.' },
    ],
  },
];
