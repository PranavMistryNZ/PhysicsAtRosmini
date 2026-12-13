import type { SpotQuestion } from '../../components/content/examPractice';

export const spotQuestions: readonly SpotQuestion[] = [
  {
    question: 'A 1.0 kg ball moving at 4.0 m s⁻¹ bounces straight back from a wall at the same speed. Find the change in momentum.',
    answer: ['Momentum is a vector, so the direction matters.', 'The speed is the same before and after, so the change in momentum is zero.', 'The wall gives the ball an impulse that reverses its momentum.'],
    bad: 1,
    fix: 'The **velocity** reverses, not just the speed. Taking the outward direction as negative, Δp = 1.0 × (−4.0) − 1.0 × 4.0 = **−8.0 N s**.',
  },
  {
    question: 'Two skaters stand together on ice and push apart. Skater A has mass 40 kg and skater B has mass 60 kg. Compare their speeds.',
    answer: ['The total momentum before is zero, so it is zero afterwards.', 'The momenta of the two skaters are equal in size and opposite in direction.', 'So the heavier skater moves faster because she has more mass.'],
    bad: 2,
    fix: 'For equal momenta, a larger mass means a **smaller** speed. B moves at 40 / 60, or two thirds, of the speed of A.',
  },
  {
    question: 'A car with a crumple zone hits a barrier. Explain why the crumple zone reduces the force on the passengers.',
    answer: ['The crumple zone makes the car take longer to stop.', 'The change in momentum is smaller because the car stops more gradually.', 'Impulse FΔt is the change in momentum, so a longer time gives a smaller average force.'],
    bad: 1,
    fix: 'The change in momentum is the **same** however the car stops. It is the stopping time that increases, which is what reduces the force.',
  },
  {
    question: 'A car goes round a flat circular bend at constant speed. Describe the net force on it.',
    answer: ['The car is moving in a circle, so it is accelerating.', 'The net force is zero because the speed is constant.', 'Friction between the tyres and the road provides the force towards the centre.'],
    bad: 1,
    fix: 'The speed is constant but the **velocity** is changing direction, so there is a net force. It is directed towards the centre of the bend and is $mv^2/r$.',
  },
  {
    question: 'Explain why astronauts in a satellite in a circular orbit feel weightless.',
    answer: ['Gravity acts on the astronauts and on the satellite.', 'They feel weightless because they are so far from Earth that gravity is zero.', 'They and the satellite fall around Earth with the same acceleration, so there is no contact force between them.'],
    bad: 1,
    fix: 'Gravity at orbit height is **nearly as strong** as on the ground, and it is what keeps them in orbit. They feel weightless because nothing pushes on them as they fall with the satellite.',
  },
  {
    question: 'Two satellites orbit the same planet, one in a higher circular orbit than the other. Compare their orbital speeds.',
    answer: ['Gravity provides the centripetal force on each satellite.', "Equating GMm / r² with mv² / r gives v = √(GM / r), which does not depend on the satellite's mass.", 'So the satellite in the higher orbit moves faster.'],
    bad: 2,
    fix: 'Speed **decreases** as the radius increases, since v ∝ 1 / √r. The satellite in the higher orbit is slower, and it also has a longer path, so its period is much longer.',
  },
  {
    question: 'A solid disc and a hoop of the same mass and radius roll down the same slope from rest. Which one reaches the bottom first?',
    answer: ['Both lose the same gravitational potential energy.', 'The hoop has the larger rotational inertia, so a larger share of its energy goes into rotation.', 'So the hoop has more translational kinetic energy and is moving faster at the bottom.'],
    bad: 2,
    fix: 'A larger share going into rotation leaves **less** for translation. The hoop is slower and the disc reaches the bottom first.',
  },
  {
    question: 'A torque of 6.0 N m acts on a wheel with rotational inertia 2.0 kg m². Find the angular acceleration.',
    answer: ['The equation is τ = Iα, so α = τ / I.', 'α = 2.0 / 6.0 = 0.33 rad s⁻².', 'The unit of angular acceleration is rad s⁻².'],
    bad: 1,
    fix: 'The numbers are the wrong way round. α = τ / I = 6.0 / 2.0 = **3.0 rad s⁻²**.',
  },
  {
    question: 'A nut is turned with a spanner using the same force each time. Explain why a longer spanner turns it more easily.',
    answer: ['Torque is the force multiplied by the perpendicular distance from the axis.', 'A longer spanner gives a larger perpendicular distance.', 'This is because a longer spanner increases the force that the hand applies.'],
    bad: 2,
    fix: 'The hand applies the **same force**. The torque is larger because the distance from the axis is larger.',
  },
  {
    question: 'A mass on a spring oscillates with simple harmonic motion. State where its speed and acceleration are largest.',
    answer: ['The speed is greatest at the equilibrium position, where all the energy is kinetic.', 'The acceleration is also greatest there, because the speed is greatest.', 'At the extremes of the motion the speed is momentarily zero.'],
    bad: 1,
    fix: 'Acceleration a = −ω²x is **zero** at equilibrium and greatest at the extremes, where the restoring force is largest.',
  },
  {
    question: 'The amplitude of a small swing of a simple pendulum is doubled. What happens to the period?',
    answer: ['The period of a simple pendulum is T = 2π√(l / g).', 'The bob has to travel twice as far, so the period doubles.', 'The period depends on the length and on g.'],
    bad: 1,
    fix: 'For small swings the period is **unchanged**. The bob travels further, but it also moves faster, and these cancel.',
  },
  {
    question: 'A mass on a spring is taken from Earth to the Moon, where gravity is weaker. What happens to its period?',
    answer: ['The period of a mass on a spring is T = 2π√(m / k).', 'The Moon has weaker gravity, so the period is longer there.', 'The mass and the spring constant are the same on the Moon.'],
    bad: 1,
    fix: 'The period depends on m and k, not on g, so it is **unchanged**. (The period of a pendulum would change.)',
  },
];
