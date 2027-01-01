import type { ExamSetQuestion } from '../../components/content/examPractice';

export type ExamTopic = 'trans' | 'circ' | 'rot' | 'osc';

export const EXAM_TOPICS: readonly ExamTopic[] = ['trans', 'circ', 'rot', 'osc'];
export const TOPIC_NAMES: Readonly<Record<ExamTopic, string>> = { trans: 'Translational motion', circ: 'Circular motion and gravity', rot: 'Rotating systems', osc: 'Oscillating systems' };

export const examQuestions: readonly ExamSetQuestion<ExamTopic>[] = [
  {
    topic: 'trans',
    name: 'Linked trolleys',
    context: 'A 2.0 kg trolley moving at 3.0 m s⁻¹ along a level track collides with a stationary 1.0 kg trolley. The two trolleys lock together. The collision lasts 0.050 s.',
    parts: [
      {
        question: 'Calculate the speed of the trolleys immediately after the collision.',
        model: 'Momentum is conserved: 2.0 × 3.0 = (2.0 + 1.0) × v, so v = 6.0 / 3.0 = **2.0 m s⁻¹**.',
      },
      {
        question: 'Calculate the average force on the 1.0 kg trolley during the collision.',
        model: 'The 1.0 kg trolley changes momentum from 0 to 1.0 × 2.0 = 2.0 N s. F = Δp / Δt = 2.0 / 0.050 = **40 N**.',
      },
      {
        question: 'Show that the collision is inelastic, and explain where the missing energy has gone.',
        model:
          'Before: ½ × 2.0 × 3.0² = 9.0 J. After: ½ × 3.0 × 2.0² = 6.0 J. **3.0 J** of kinetic energy has been lost, so the collision is inelastic. The lost energy became heat, sound and deformation as the trolleys locked. Momentum is still conserved because no external horizontal force acts on the pair: the forces between the trolleys are internal, so they change the kinetic energy but not the total momentum.',
      },
    ],
    points: [
      { level: 'A', text: '(a) Speed after the collision 2.0 m s⁻¹' },
      { level: 'A', text: '(b) Change in momentum of the 1.0 kg trolley 2.0 N s' },
      { level: 'A', text: '(c) Kinetic energy before (9.0 J) or after (6.0 J)' },
      { level: 'M', text: '(b) Average force 40 N from F = Δp / Δt' },
      { level: 'M', text: '(c) 3.0 J lost, so the collision is inelastic' },
      { level: 'M', text: '(c) Lost energy became heat, sound or deformation' },
      { level: 'E', text: '(c) Explains that momentum is conserved because the forces are internal, while kinetic energy is not conserved because it is transformed to other forms' },
    ],
  },
  {
    topic: 'trans',
    name: 'Seat belt',
    context: 'A 70 kg driver travelling at 14 m s⁻¹ is brought to rest in a crash. Compare a seat belt that stretches, so the stop takes 0.20 s, with a rigid seat that stops the driver in 0.020 s.',
    parts: [
      {
        question: 'Calculate the change in momentum of the driver and the average force on the driver when the seat belt is used.',
        model: 'Δp = mΔv = 70 × 14 = **980 N s**. F = Δp / Δt = 980 / 0.20 = **4900 N**.',
      },
      {
        question: 'Calculate the average force on the driver with the rigid seat.',
        model: 'F = 980 / 0.020 = **4.9 × 10⁴ N**.',
      },
      {
        question: 'Explain, using impulse, why the seat belt reduces the chance of injury.',
        model:
          'The driver goes from 14 m s⁻¹ to rest either way, so the change in momentum, and the impulse, is the same in both cases. Impulse = FΔt, so for the same impulse a longer stopping time needs a smaller average force. The belt stretches and makes the stop ten times longer, so the average force on the driver is one tenth as large. A smaller force on the driver is less likely to cause injury.',
      },
    ],
    points: [
      { level: 'A', text: '(a) Change in momentum 980 N s' },
      { level: 'A', text: '(b) Uses F = Δp / Δt' },
      { level: 'A', text: '(c) States that the belt makes the stopping time longer' },
      { level: 'M', text: '(a) and (b) Forces 4900 N and 4.9 × 10⁴ N' },
      { level: 'M', text: '(c) The change in momentum (impulse) is the same with or without the belt' },
      { level: 'M', text: '(c) A longer time for the same impulse means a smaller force' },
      { level: 'E', text: '(c) Full explanation linking the same impulse, the ten-times longer stopping time and the force that is one tenth as large, so less injury' },
    ],
  },
  {
    topic: 'circ',
    name: 'Humpback bridge',
    context: 'A 900 kg car drives at 10 m s⁻¹ over the top of a humpback bridge. The top of the bridge is an arc of a circle of radius 40 m.',
    parts: [
      {
        question: 'Calculate the net force on the car towards the centre of the circle at the top of the bridge, and the support force from the road.',
        model: 'F = mv² / r = 900 × 10² / 40 = **2250 N** downwards. The weight is 900 × 9.8 = 8820 N, and the net force is weight − N, so N = 8820 − 2250 = **6570 N**.',
      },
      {
        question: 'Calculate the maximum speed at which the car stays in contact with the road at the top.',
        model: 'The car just loses contact when N = 0, so mg = mv² / r. v = √(gr) = √(9.8 × 40) = √392 = **19.8 m s⁻¹**.',
      },
      {
        question: 'Explain why the car leaves the road if it goes over the top faster than this.',
        model:
          'The net force towards the centre must equal mv² / r, and it is provided by mg − N. As the speed rises, mv² / r rises, but the weight stays the same, so the support force N = mg − mv² / r falls. At 19.8 m s⁻¹ it reaches zero. At a higher speed the weight alone is too small to provide the force needed, and a road can only push, never pull, so N cannot go negative. The car cannot follow the curve of the bridge and leaves the road.',
      },
    ],
    points: [
      { level: 'A', text: '(a) Centripetal force 2250 N' },
      { level: 'A', text: '(a) Weight 8820 N' },
      { level: 'A', text: '(b) Support force N = 0 at the limit' },
      { level: 'M', text: '(a) Support force 6570 N from mg − N = mv² / r' },
      { level: 'M', text: '(b) Speed 19.8 m s⁻¹ from v = √(gr)' },
      { level: 'M', text: '(c) As speed increases the support force decreases' },
      { level: 'E', text: '(c) Full explanation: the required net force grows with speed while the weight is fixed, N falls to zero, and the road cannot pull, so the car leaves the surface' },
    ],
  },
  {
    topic: 'circ',
    name: 'Satellite orbit',
    context: 'A 500 kg satellite orbits a planet of mass 6.0 × 10²⁴ kg in a circular orbit of radius 7.0 × 10⁶ m, measured from the centre of the planet. G = 6.67 × 10⁻¹¹ N m² kg⁻².',
    parts: [
      {
        question: 'Calculate the orbital speed of the satellite.',
        model: 'Gravity provides the centripetal force: GMm / r² = mv² / r, so v = √(GM / r) = √(6.67 × 10⁻¹¹ × 6.0 × 10²⁴ / 7.0 × 10⁶) = **7.56 × 10³ m s⁻¹**. The mass of the satellite cancels.',
      },
      {
        question: 'Calculate the period of the orbit.',
        model: 'T = 2πr / v = 2π × 7.0 × 10⁶ / 7.56 × 10³ = **5.82 × 10³ s**.',
      },
      {
        question: 'The satellite is moved to a circular orbit of radius 1.4 × 10⁷ m. Explain, with calculations, what happens to its speed and period.',
        model:
          'Gravity is weaker at the larger radius (F ∝ 1 / r²), and the satellite does not need to turn as sharply. From v = √(GM / r), doubling r divides the speed by √2, so the speed falls to **5.35 × 10³ m s⁻¹**. The satellite is slower and has a longer path (2πr is twice as large), so the period rises. From T² ∝ r³, T is multiplied by 2^1.5 = 2.83, giving **1.65 × 10⁴ s**.',
      },
    ],
    points: [
      { level: 'A', text: '(a) Gravitational force provides the centripetal force' },
      { level: 'A', text: '(a) Uses v = √(GM / r) or equates GMm / r² and mv² / r' },
      { level: 'A', text: '(b) Uses T = 2πr / v' },
      { level: 'M', text: '(a) Speed 7.56 × 10³ m s⁻¹' },
      { level: 'M', text: '(b) Period 5.82 × 10³ s' },
      { level: 'M', text: '(c) Speed decreases and period increases at the larger radius' },
      { level: 'E', text: '(c) Complete answer: speed 5.35 × 10³ m s⁻¹ and period 1.65 × 10⁴ s, with the reason (weaker gravity, longer path, T² ∝ r³)' },
    ],
  },
  {
    topic: 'rot',
    name: 'Flywheel',
    context: 'A flywheel of rotational inertia 0.50 kg m² is at rest. A cord wound round its rim of radius 0.25 m is pulled with a constant tangential force of 20 N. Ignore friction.',
    parts: [
      {
        question: 'Calculate the torque on the flywheel and its angular acceleration.',
        model: 'τ = Fr = 20 × 0.25 = **5.0 N m**. τ = Iα, so α = 5.0 / 0.50 = **10 rad s⁻²**.',
      },
      {
        question: 'Calculate the angular velocity and the angle turned after 3.0 s.',
        model: 'ω = ω₀ + αt = 0 + 10 × 3.0 = **30 rad s⁻¹**. θ = ½αt² = ½ × 10 × 3.0² = **45 rad**.',
      },
      {
        question: 'Show that the work done by the torque equals the rotational kinetic energy gained, and explain why this must be so.',
        model:
          'Work = τθ = 5.0 × 45 = **225 J**. Rotational kinetic energy = ½Iω² = ½ × 0.50 × 30² = **225 J**. They are equal because there is no friction, so all the work done on the flywheel by the torque is transferred to its rotational kinetic energy (conservation of energy). The torque does work τθ the same way a force does work Fd.',
      },
    ],
    points: [
      { level: 'A', text: '(a) Torque 5.0 N m' },
      { level: 'A', text: '(b) Uses ω = ω₀ + αt or θ = ½αt²' },
      { level: 'A', text: '(c) Work = τθ or rotational kinetic energy = ½Iω²' },
      { level: 'M', text: '(a) Angular acceleration 10 rad s⁻²' },
      { level: 'M', text: '(b) 30 rad s⁻¹ and 45 rad' },
      { level: 'M', text: '(c) Both quantities are 225 J' },
      { level: 'E', text: '(c) Explains that with no friction the work done by the torque is all transferred to rotational kinetic energy, linking τθ with ½Iω²' },
    ],
  },
  {
    topic: 'rot',
    name: 'Skater pulling in arms',
    context: 'A skater spins on the spot with her arms stretched out. Her rotational inertia is 3.6 kg m² and she turns at 2.0 rad s⁻¹. She pulls her arms in, and her rotational inertia becomes 1.2 kg m². Ignore friction with the ice.',
    parts: [
      {
        question: 'Calculate her angular velocity after she pulls her arms in.',
        model: 'Angular momentum is conserved: I₁ω₁ = I₂ω₂, so ω₂ = 3.6 × 2.0 / 1.2 = **6.0 rad s⁻¹**.',
      },
      {
        question: 'Calculate the change in her rotational kinetic energy.',
        model: 'Before: ½ × 3.6 × 2.0² = 7.2 J. After: ½ × 1.2 × 6.0² = 21.6 J. The kinetic energy increases by **14.4 J**.',
      },
      {
        question: 'Explain why her angular velocity increases, and where the extra energy comes from.',
        model:
          'The ice and gravity exert no torque about her axis, so there is no external torque and her angular momentum L = Iω stays constant. Pulling her arms in brings mass closer to the axis, so I falls to one third of its value. L is constant, so ω must increase by a factor of three. Her muscles do work pulling her arms inward against the tendency of the arms to move outwards, and this work is the extra 14.4 J of kinetic energy. Kinetic energy is not conserved here because she does work on herself.',
      },
    ],
    points: [
      { level: 'A', text: '(a) Uses conservation of angular momentum I₁ω₁ = I₂ω₂' },
      { level: 'A', text: '(b) Uses ½Iω² for one of the two states' },
      { level: 'A', text: '(c) States that angular momentum is conserved or that I decreases' },
      { level: 'M', text: '(a) Final angular velocity 6.0 rad s⁻¹' },
      { level: 'M', text: '(b) Kinetic energy 7.2 J to 21.6 J, an increase of 14.4 J' },
      { level: 'M', text: '(c) No external torque, so L is constant; smaller I means larger ω' },
      { level: 'E', text: '(c) Links the muscle work done in pulling the arms in with the increase in kinetic energy, so energy is not conserved in the skater alone while angular momentum is' },
    ],
  },
  {
    topic: 'osc',
    name: 'Mass on a spring',
    context: 'A 0.40 kg mass hangs from a spring of spring constant 64 N m⁻¹ and oscillates vertically with simple harmonic motion. The amplitude is 0.050 m.',
    parts: [
      {
        question: 'Calculate the period of the oscillation and the angular frequency.',
        model: 'T = 2π√(m / k) = 2π√(0.40 / 64) = **0.497 s**. ω = 2π / T = **12.6 rad s⁻¹**.',
      },
      {
        question: 'Calculate the maximum speed and the maximum acceleration.',
        model: 'v_max = Aω = 0.050 × 12.6 = **0.632 m s⁻¹**. a_max = Aω² = 0.050 × 12.6² = **8.0 m s⁻²**.',
      },
      {
        question: 'When the displacement from equilibrium is 0.030 m, calculate the elastic potential energy and the speed of the mass. Explain how the energy changes during one cycle.',
        model:
          'E_p = ½kx² = ½ × 64 × 0.030² = **0.0288 J**. The total energy is ½kA² = ½ × 64 × 0.050² = 0.080 J, so E_k = 0.080 − 0.0288 = 0.0512 J, and v = √(2E_k / m) = **0.506 m s⁻¹**. The total energy stays constant. At the extremes all of it is potential energy and the mass is momentarily at rest. At the equilibrium position all of it is kinetic energy, and the speed is a maximum. Energy swaps between kinetic and potential twice in each cycle.',
      },
    ],
    points: [
      { level: 'A', text: '(a) Uses T = 2π√(m / k)' },
      { level: 'A', text: '(b) Uses v_max = Aω or a_max = Aω²' },
      { level: 'A', text: '(c) Uses E_p = ½kx²' },
      { level: 'M', text: '(a) T = 0.497 s and ω = 12.6 rad s⁻¹' },
      { level: 'M', text: '(b) v_max = 0.632 m s⁻¹ and a_max = 8.0 m s⁻²' },
      { level: 'M', text: '(c) E_p = 0.0288 J and speed 0.506 m s⁻¹ from E_k = total − E_p' },
      { level: 'E', text: '(c) Explains that total energy is constant and swaps between kinetic and potential, with all kinetic at equilibrium and all potential at the extremes' },
    ],
  },
  {
    topic: 'osc',
    name: 'Pendulum and resonance',
    context: 'A simple pendulum has a period of 2.0 s on Earth. A child gives it a small push in the direction of motion once every 2.0 s.',
    parts: [
      {
        question: 'Calculate the length of the pendulum.',
        model: 'T = 2π√(l / g), so l = gT² / 4π² = 9.8 × 2.0² / (4π²) = **0.993 m**.',
      },
      {
        question: 'The same pendulum is taken to a planet where the gravitational field strength is 1.6 N kg⁻¹. Calculate its period there.',
        model: 'T = 2π√(l / g) = 2π√(0.993 / 1.6) = **4.95 s**. The period is longer because T ∝ 1 / √g and gravity is weaker.',
      },
      {
        question: 'Explain why the amplitude of the pendulum grows on Earth, and why it does not grow without limit.',
        model:
          'The pushes come once every 2.0 s, which is the natural period of the pendulum, so the driving frequency equals the natural frequency and the pendulum is at resonance. Each push is in the direction of the velocity, so it does positive work and transfers energy to the pendulum every cycle. The energy of the pendulum grows, so the amplitude grows. The growth stops when the energy lost to damping (air resistance and friction at the pivot) in one cycle equals the energy supplied by the push. The damping loss grows with speed, which is larger at larger amplitude, so the amplitude levels off.',
      },
    ],
    points: [
      { level: 'A', text: '(a) Uses T = 2π√(l / g)' },
      { level: 'A', text: '(b) Uses T = 2π√(l / g) with the new g' },
      { level: 'A', text: '(c) States that the driving frequency equals the natural frequency (resonance)' },
      { level: 'M', text: '(a) l = 0.993 m' },
      { level: 'M', text: '(b) T = 4.95 s' },
      { level: 'M', text: '(c) The pushes do positive work each cycle, so energy is added and the amplitude grows' },
      { level: 'E', text: '(c) Explains that the amplitude levels off when the energy lost to damping per cycle equals the energy supplied per cycle' },
    ],
  },
];
