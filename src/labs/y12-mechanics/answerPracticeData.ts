export type SentencePart = 'C' | 'E' | 'O' | 'X';
export type CeoSentence = { readonly part: SentencePart; readonly text: string; /** Why a leave-out sentence is wrong. */ readonly note?: string };
export type CeoQuestion = { readonly title: string; readonly question: string; readonly sentences: readonly CeoSentence[] };

export type SpotQuestion = { readonly question: string; readonly answer: readonly string[]; /** Position in answer of the sentence with the mistake. */ readonly mistake: number; readonly fix: string };

export type ExamTopic = 'mot' | 'for' | 'mom';
export type MarkLevel = 'A' | 'M' | 'E';
export type TimedQuestion = {
  readonly topic: ExamTopic;
  readonly name: string;
  readonly context: string;
  readonly parts: readonly { readonly prompt: string; readonly model: string }[];
  readonly points: readonly { readonly level: MarkLevel; readonly text: string }[];
};

/** Text may hold $...$ maths and **bold**. */
export const CEO_QUESTIONS: readonly CeoQuestion[] = [
  {
    title: 'Catching a cricket ball',
    question: 'A fielder catches a fast cricket ball. Explain why moving the hands back with the ball as it is caught makes the catch hurt less.',
    sentences: [
      { part: 'C', text: 'This is about impulse: the force on the ball, acting for the time it takes to stop, changes the ball\'s momentum.' },
      { part: 'C', text: 'The ball\'s momentum changes from $mv$ to zero however it is caught, so the change in momentum is the same.' },
      { part: 'E', text: 'Moving the hands back with the ball increases the time the ball takes to stop.' },
      { part: 'E', text: '$\\Delta p = F\\Delta t$, so for the same change in momentum a longer time means a smaller average force on the ball.' },
      { part: 'E', text: 'By Newton\'s third law, the force of the ball on the hands is the same size as the force of the hands on the ball, so it is smaller too.' },
      { part: 'O', text: 'So moving the hands back reduces the force on the hands, and the catch hurts less.' },
      { part: 'X', text: 'Moving the hands back reduces the change in momentum of the ball.', note: 'The ball still goes from $mv$ to zero, so $\\Delta p$ is the same. It is the stopping time that changes.' },
      { part: 'X', text: 'The ball has less energy when it is caught slowly, so it pushes less hard.', note: 'The ball loses all of its kinetic energy either way. The force is smaller because the stopping time is longer.' },
    ],
  },
  {
    title: 'Hammer throw',
    question: 'An athlete swings a heavy ball on a wire in a horizontal circle at constant speed, then lets go. Explain the motion of the ball before and after it is released.',
    sentences: [
      { part: 'C', text: 'The ball moves in a circle at constant speed. Its direction changes all the time, so its velocity is changing and it is accelerating.' },
      { part: 'C', text: 'An acceleration needs a net force. For circular motion the net force points towards the centre of the circle.' },
      { part: 'E', text: 'The tension in the wire pulls the ball towards the centre and provides the centripetal force.' },
      { part: 'E', text: 'This force is at right angles to the velocity, so it changes the direction of the ball but not its speed.' },
      { part: 'E', text: 'When the athlete lets go, the tension becomes zero, so there is no longer a force towards the centre.' },
      { part: 'O', text: 'So the ball stops following the circle and moves off in a straight line along the tangent, in the direction it was moving at the instant of release.' },
      { part: 'X', text: 'When it is released, the ball flies straight outwards from the centre because of the centrifugal force.', note: 'There is no outward force. With no force towards the centre, the ball carries on along the tangent (Newton\'s first law).' },
      { part: 'X', text: 'The ball moves at constant speed, so the forces on it are balanced.', note: 'Constant speed is not constant velocity. The direction is changing, so there is a net force towards the centre.' },
    ],
  },
  {
    title: 'Balancing a seesaw',
    question: 'A heavy adult and a light child sit on opposite sides of a seesaw and it balances. Explain why the adult must sit closer to the pivot than the child.',
    sentences: [
      { part: 'C', text: 'The seesaw is in equilibrium, so the clockwise torque about the pivot equals the anticlockwise torque.' },
      { part: 'C', text: 'Torque is the force multiplied by its perpendicular distance from the pivot: $\\tau = Fd$.' },
      { part: 'E', text: 'The adult\'s weight is a larger force than the child\'s weight.' },
      { part: 'E', text: 'For the two torques to be equal, the larger force must act at a smaller distance from the pivot.' },
      { part: 'E', text: 'For example, an adult with twice the child\'s weight must sit at half the child\'s distance.' },
      { part: 'O', text: 'So the adult sits closer to the pivot, and the seesaw balances because the torques are equal even though the forces are not.' },
      { part: 'X', text: 'The seesaw balances when the forces on each side of the pivot are equal.', note: 'The two weights are different. It is the torques (force × distance) that are equal.' },
      { part: 'X', text: 'The support force at the pivot provides a torque that helps to balance the adult.', note: 'The support force acts at the pivot, so its distance from the pivot is zero and it has no torque about the pivot.' },
    ],
  },
  {
    title: 'Skateboarder on a ramp',
    question: 'A skateboarder starts from rest at the top of a ramp and rolls to the bottom. Her speed at the bottom is less than $\\sqrt{2g\\Delta h}$. Explain why.',
    sentences: [
      { part: 'C', text: 'This is conservation of energy. At the top she has gravitational potential energy and no kinetic energy.' },
      { part: 'C', text: 'Energy cannot be created or destroyed. It is transformed from one type into another.' },
      { part: 'E', text: 'As she rolls down, gravitational potential energy is transformed into kinetic energy.' },
      { part: 'E', text: 'Friction and air resistance act against the motion, so some of the energy is transformed into heat.' },
      { part: 'E', text: 'The kinetic energy at the bottom is therefore less than the gravitational potential energy lost: $\\tfrac{1}{2}mv^{2} < mg\\Delta h$.' },
      { part: 'O', text: 'So her speed at the bottom is less than $\\sqrt{2g\\Delta h}$, which is the speed she would reach with no friction.' },
      { part: 'X', text: 'Some of the energy is lost and disappears because of friction.', note: 'Energy is never destroyed. Friction transforms some of it into heat.' },
      { part: 'X', text: 'A heavier skateboarder would reach the bottom faster, because she has more potential energy.', note: 'With no friction the mass cancels: $mg\\Delta h = \\tfrac{1}{2}mv^{2}$ gives $v = \\sqrt{2g\\Delta h}$ for any mass.' },
    ],
  },
];

export const SPOT_QUESTIONS: readonly SpotQuestion[] = [
  {
    question: 'A ball is thrown straight up. Describe its velocity and acceleration at the highest point.',
    answer: [
      'At the highest point the ball stops for an instant, so its velocity is zero.',
      'Because it has stopped, its acceleration is also zero.',
      'It then speeds up on the way down.',
    ],
    mistake: 1,
    fix: 'The acceleration is still **9.8 m s⁻² downwards**. Gravity acts the whole time; that is why the velocity changes from upwards to downwards.',
  },
  {
    question: 'A ball is kicked at 20 m s⁻¹ at 30° above the horizontal. Find the time it takes to reach its highest point.',
    answer: [
      'At the highest point the vertical velocity is zero.',
      'Using $v_{f} = v_{i} + at$: 0 = 20 − 9.8t.',
      'So t = 2.0 s.',
    ],
    mistake: 1,
    fix: 'Use the **vertical component**, not the launch speed: $v_{y} = 20\\sin 30^\\circ = 10\\,\\mathrm{m\\,s^{-1}}$, so t = 10 ÷ 9.8 = 1.0 s.',
  },
  {
    question: 'A 0.20 kg ball hits a wall at 6.0 m s⁻¹ and bounces straight back at 4.0 m s⁻¹. Calculate the size of its change in momentum.',
    answer: [
      'Momentum is $p = mv$.',
      '$\\Delta p = 0.20 \\times (6.0 - 4.0)$',
      '$\\Delta p = 0.40\\,\\mathrm{kg\\,m\\,s^{-1}}$',
    ],
    mistake: 1,
    fix: 'The velocity **reverses**, so one of the velocities is negative: $\\Delta p = 0.20 \\times (-4.0 - 6.0) = -2.0\\,\\mathrm{kg\\,m\\,s^{-1}}$. The size is 2.0 kg m s⁻¹.',
  },
  {
    question: 'A car travels round a roundabout at a constant speed. Explain whether it is accelerating.',
    answer: [
      'The speed of the car is constant.',
      'So the velocity is constant and the acceleration is zero.',
      'Friction between the tyres and the road keeps the car on its circular path.',
    ],
    mistake: 1,
    fix: 'The **direction** of the velocity keeps changing, so the velocity changes. The car accelerates towards the centre: $a_{c} = \\frac{v^{2}}{r}$.',
  },
  {
    question: 'A 50 kg box slides 3.0 m down a ramp, dropping a vertical height of 1.2 m. Calculate the gravitational potential energy it loses.',
    answer: [
      '$\\Delta E_{p} = mg\\Delta h$',
      '$\\Delta E_{p} = 50 \\times 9.8 \\times 3.0$',
      '$\\Delta E_{p} = 1470\\,\\mathrm{J}$',
    ],
    mistake: 1,
    fix: '$\\Delta h$ is the **vertical** height, not the distance along the ramp: 50 × 9.8 × 1.2 = 588 J.',
  },
  {
    question: 'A spring stretches 5.0 cm when a 2.0 N force is applied. Calculate the spring constant.',
    answer: [
      '$k = \\frac{F}{x}$',
      '$k = \\frac{2.0}{5.0}$',
      '$k = 0.40\\,\\mathrm{N\\,m^{-1}}$',
    ],
    mistake: 1,
    fix: 'Convert first: 5.0 cm = 0.050 m, so $k = \\frac{2.0}{0.050} = 40\\,\\mathrm{N\\,m^{-1}}$.',
  },
  {
    question: 'A book rests on a table. Identify the Newton\'s third law partner of the weight of the book.',
    answer: [
      'The weight of the book is the gravitational force of the Earth on the book.',
      'Its third-law partner is the support force of the table on the book.',
      'The two forces in a third-law pair are equal in size and opposite in direction.',
    ],
    mistake: 1,
    fix: 'A third-law pair acts on **two different objects**: the partner is the gravitational force of the book on the Earth. The weight and the support force both act on the book. They are balanced forces, not a third-law pair.',
  },
  {
    question: 'A 2.0 kg trolley moving at 3.0 m s⁻¹ hits a stationary 1.0 kg trolley and they stick together. State what is conserved.',
    answer: [
      'The total momentum before the collision equals the total momentum after it.',
      'The trolleys move off together at 2.0 m s⁻¹.',
      'Kinetic energy is conserved as well, because momentum is conserved.',
    ],
    mistake: 2,
    fix: '$E_{k}$ before is 9.0 J and after is 6.0 J. A collision where the objects stick together is **inelastic**: some kinetic energy is transformed into heat and sound. Momentum is conserved; kinetic energy is not.',
  },
  {
    question: 'A uniform plank rests on a support at each end. A person stands on it, close to the left-hand end. Explain which support provides the larger force.',
    answer: [
      'The plank is in equilibrium, so the torques about any point balance.',
      'The person is close to the left support, so their weight has a large torque about the left-hand end.',
      'So the left support provides the larger force.',
    ],
    mistake: 1,
    fix: 'Close to the left end means a **small distance**, so a small torque about the left end. The right support then needs only a small force to balance it, and the left support provides the rest. The conclusion was right, but the reason was wrong.',
  },
  {
    question: 'A river flows at 3.0 m s⁻¹. A boat that travels at 4.0 m s⁻¹ in still water heads straight across the 60 m wide river. Calculate the time it takes to cross.',
    answer: [
      'The boat\'s speed relative to the bank is $\\sqrt{4.0^{2} + 3.0^{2}} = 5.0\\,\\mathrm{m\\,s^{-1}}$.',
      'Time = 60 ÷ 5.0',
      'Time = 12 s',
    ],
    mistake: 1,
    fix: 'Only the velocity **straight across** carries the boat across: t = 60 ÷ 4.0 = 15 s. In that time it also drifts 45 m downstream, so it travels 75 m at 5.0 m s⁻¹.',
  },
  {
    question: 'A motor lifts a 200 N load through 6.0 m in 0.50 minutes. Calculate the power of the motor.',
    answer: [
      '$W = Fd = 200 \\times 6.0 = 1200\\,\\mathrm{J}$',
      '$P = \\frac{W}{t} = \\frac{1200}{0.50}$',
      '$P = 2400\\,\\mathrm{W}$',
    ],
    mistake: 1,
    fix: 'Time must be in **seconds**: 0.50 min = 30 s, so $P = \\frac{1200}{30} = 40\\,\\mathrm{W}$.',
  },
  {
    question: 'A skydiver falls at terminal velocity. Describe the forces on the skydiver.',
    answer: [
      'The weight of the skydiver acts downwards.',
      'Air resistance acts upwards and is equal in size to the weight.',
      'The skydiver is still moving downwards, so there must be a net force downwards.',
    ],
    mistake: 2,
    fix: 'At a constant velocity the net force is **zero** (Newton\'s first law). Balanced forces mean no acceleration; they do not mean no motion.',
  },
];

export const EXAM_QUESTIONS: readonly TimedQuestion[] = [
  {
    topic: 'mot',
    name: 'Stone thrown from a cliff',
    context: 'A stone is thrown horizontally at 15 m s⁻¹ from the top of a 30 m high cliff. Ignore air resistance.',
    parts: [
      { prompt: 'Calculate the time the stone takes to reach the sea.', model: 'Vertically, $v_{i} = 0$: $d = \\tfrac{1}{2}at^{2}$, so $t = \\sqrt{\\frac{2 \\times 30}{9.8}}$ = **2.5 s** (2.47 s).' },
      { prompt: 'Calculate how far from the base of the cliff the stone lands.', model: 'Horizontally the velocity is constant: $d_{x} = v_{x}t = 15 \\times 2.47$ = **37 m**.' },
      { prompt: 'Calculate the size and direction of the stone\'s velocity just before it hits the sea, and explain why its horizontal velocity has not changed.', model: '$v_{y} = 9.8 \\times 2.47 = 24.2\\,\\mathrm{m\\,s^{-1}}$ downwards and $v_{x} = 15\\,\\mathrm{m\\,s^{-1}}$. Speed $= \\sqrt{15^{2} + 24.2^{2}}$ = **29 m s⁻¹**, at $\\tan^{-1}\\frac{24.2}{15}$ = **58° below the horizontal**. The only force on the stone is its weight, which acts vertically. There is no horizontal force, so there is no horizontal acceleration and $v_{x}$ stays at 15 m s⁻¹.' },
    ],
    points: [
      { level: 'A', text: '(a) Uses $d = \\tfrac{1}{2}at^{2}$ with a vertical starting velocity of zero' },
      { level: 'A', text: '(b) Uses $d_{x} = v_{x}t$' },
      { level: 'A', text: '(c) Vertical velocity of about 24 m s⁻¹' },
      { level: 'M', text: '(a) Time of 2.5 s' },
      { level: 'M', text: '(b) Distance of 37 m' },
      { level: 'M', text: '(c) Speed of 29 m s⁻¹ from Pythagoras' },
      { level: 'E', text: '(c) Complete answer: speed, the angle of 58° below the horizontal, and no horizontal force so $v_{x}$ is constant' },
    ],
  },
  {
    topic: 'mot',
    name: 'Cyclist\'s journey',
    context: 'A cyclist starts from rest and accelerates at 1.5 m s⁻² for 8.0 s. She then rides at constant velocity for 10 s, and finally brakes steadily to rest in 4.0 s.',
    parts: [
      { prompt: 'Calculate her maximum velocity.', model: '$v_{f} = v_{i} + at = 0 + 1.5 \\times 8.0$ = **12 m s⁻¹**.' },
      { prompt: 'Calculate the total distance she travels.', model: 'Distance is the area under the velocity–time graph: $\\tfrac{1}{2} \\times 8.0 \\times 12 = 48\\,\\mathrm{m}$, then $12 \\times 10 = 120\\,\\mathrm{m}$, then $\\tfrac{1}{2} \\times 4.0 \\times 12 = 24\\,\\mathrm{m}$. Total = **192 m**.' },
      { prompt: 'Calculate her acceleration while braking. Use the velocity–time graph to explain why the braking distance is half the distance she covered while speeding up.', model: '$a = \\frac{\\Delta v}{\\Delta t} = \\frac{0 - 12}{4.0}$ = **−3.0 m s⁻²**: 3.0 m s⁻² in the opposite direction to her motion. On the graph both stages are triangles with the same height (12 m s⁻¹). The braking triangle has half the base (4.0 s instead of 8.0 s), so it has half the area. Area is distance, so she covers 24 m braking and 48 m speeding up.' },
    ],
    points: [
      { level: 'A', text: '(a) 12 m s⁻¹' },
      { level: 'A', text: '(b) Finds the distance for at least one stage correctly' },
      { level: 'A', text: '(c) Acceleration of size 3.0 m s⁻²' },
      { level: 'M', text: '(b) Total distance of 192 m' },
      { level: 'M', text: '(c) Shows the acceleration is negative, or opposite to the motion' },
      { level: 'M', text: '(c) States that distance is the area under the velocity–time graph' },
      { level: 'E', text: '(c) Compares the two triangles: same height, half the base, so half the area (24 m and 48 m)' },
    ],
  },
  {
    topic: 'for',
    name: 'Painter on a plank',
    context: 'A uniform plank of length 4.0 m and weight 200 N rests on two supports, one at each end. A painter of weight 700 N stands 1.0 m from the left-hand end.',
    parts: [
      { prompt: 'State the total upward force that the two supports provide together.', model: 'The plank is in equilibrium, so the upward forces equal the downward forces: 200 + 700 = **900 N**.' },
      { prompt: 'Calculate the force provided by the right-hand support.', model: 'Take torques about the left-hand end (so the left support has no torque). Clockwise: $700 \\times 1.0 + 200 \\times 2.0 = 1100\\,\\mathrm{N\\,m}$. Anticlockwise: $F_{R} \\times 4.0$. So $F_{R} = \\frac{1100}{4.0}$ = **275 N**.' },
      { prompt: 'Calculate the force provided by the left-hand support, and explain what happens to the two support forces as the painter walks towards the right-hand end.', model: '$F_{L} = 900 - 275$ = **625 N**. As the painter walks to the right, the distance of their weight from the left-hand end increases, so its torque about that end increases. The right-hand support force must increase to balance it. The total must stay at 900 N, because the forces still balance, so the left-hand support force decreases by the same amount.' },
    ],
    points: [
      { level: 'A', text: '(a) 900 N' },
      { level: 'A', text: '(b) Works out a torque using force × distance' },
      { level: 'A', text: '(c) States that the right-hand force increases, or the left-hand force decreases' },
      { level: 'M', text: '(b) 275 N from a balanced torque equation' },
      { level: 'M', text: '(c) Left-hand force of 625 N' },
      { level: 'M', text: '(c) Links the change to the larger torque about the left-hand end' },
      { level: 'E', text: '(c) Complete answer: both forces change by the same amount and the total stays 900 N because the plank is in equilibrium' },
    ],
  },
  {
    topic: 'for',
    name: 'Car on a bend',
    context: 'A 1200 kg car travels round a flat circular bend of radius 50 m at a constant speed of 14 m s⁻¹.',
    parts: [
      { prompt: 'Calculate the centripetal acceleration of the car.', model: '$a_{c} = \\frac{v^{2}}{r} = \\frac{14^{2}}{50}$ = **3.9 m s⁻²**, towards the centre of the bend.' },
      { prompt: 'Calculate the centripetal force on the car, and state what provides this force.', model: '$F_{c} = ma_{c} = 1200 \\times 3.92$ = **4.7 × 10³ N**, towards the centre. It is provided by the friction force between the tyres and the road.' },
      { prompt: 'The largest friction force the road can provide is 9000 N. Calculate the maximum speed at which the car can take this bend, and explain what happens if the driver goes faster.', model: '$v = \\sqrt{\\frac{F_{c}r}{m}} = \\sqrt{\\frac{9000 \\times 50}{1200}}$ = **19 m s⁻¹**. The force needed increases with the square of the speed ($F_{c} \\propto v^{2}$). Above 19 m s⁻¹ the force needed is more than the friction available, so the car cannot follow the bend. It slides towards the outside of the bend on a path of larger radius. Nothing pushes it outwards: there is not enough force inwards.' },
    ],
    points: [
      { level: 'A', text: '(a) 3.9 m s⁻²' },
      { level: 'A', text: '(b) Names friction as the force' },
      { level: 'A', text: '(c) Rearranges $F_{c} = \\frac{mv^{2}}{r}$ for the speed' },
      { level: 'M', text: '(b) 4.7 × 10³ N, towards the centre' },
      { level: 'M', text: '(c) Maximum speed of 19 m s⁻¹' },
      { level: 'M', text: '(c) States that the force needed is more than the friction available' },
      { level: 'E', text: '(c) Complete answer: $F_{c} \\propto v^{2}$, the car follows a path of larger radius, and no outward force is claimed' },
    ],
  },
  {
    topic: 'mom',
    name: 'Trolley collision',
    context: 'A 1.5 kg trolley moving at 4.0 m s⁻¹ collides with a stationary 2.5 kg trolley. The two trolleys stick together.',
    parts: [
      { prompt: 'Calculate the momentum of the moving trolley before the collision.', model: '$p = mv = 1.5 \\times 4.0$ = **6.0 kg m s⁻¹**, in the direction it is moving.' },
      { prompt: 'Calculate the speed of the trolleys after the collision.', model: 'Momentum is conserved: $6.0 = (1.5 + 2.5)v$, so $v = \\frac{6.0}{4.0}$ = **1.5 m s⁻¹**.' },
      { prompt: 'Use calculations to decide whether the collision is elastic, and explain what has happened to the energy.', model: '$E_{k}$ before $= \\tfrac{1}{2} \\times 1.5 \\times 4.0^{2} = 12\\,\\mathrm{J}$. $E_{k}$ after $= \\tfrac{1}{2} \\times 4.0 \\times 1.5^{2} = 4.5\\,\\mathrm{J}$. Kinetic energy has decreased, so the collision is **inelastic**. The missing 7.5 J has been transformed into heat and sound, and into deforming the trolleys. Momentum is still conserved, because there is no external force on the two trolleys.' },
    ],
    points: [
      { level: 'A', text: '(a) 6.0 kg m s⁻¹' },
      { level: 'A', text: '(b) States that total momentum before equals total momentum after' },
      { level: 'A', text: '(c) Calculates one kinetic energy correctly' },
      { level: 'M', text: '(b) 1.5 m s⁻¹' },
      { level: 'M', text: '(c) Both kinetic energies: 12 J and 4.5 J' },
      { level: 'M', text: '(c) Inelastic, because the kinetic energy decreases' },
      { level: 'E', text: '(c) Complete answer: 7.5 J transformed into heat and sound, while momentum is conserved because there is no external force' },
    ],
  },
  {
    topic: 'mom',
    name: 'Skier on a slope',
    context: 'A 60 kg skier starts from rest at the top of a slope and descends a vertical height of 25 m. The slope is 80 m long.',
    parts: [
      { prompt: 'Calculate the gravitational potential energy the skier loses.', model: '$\\Delta E_{p} = mg\\Delta h = 60 \\times 9.8 \\times 25$ = **1.5 × 10⁴ J** (14 700 J).' },
      { prompt: 'Calculate the speed the skier would reach at the bottom if there were no friction.', model: '$mg\\Delta h = \\tfrac{1}{2}mv^{2}$, so $v = \\sqrt{2g\\Delta h} = \\sqrt{2 \\times 9.8 \\times 25}$ = **22 m s⁻¹**.' },
      { prompt: 'The skier\'s actual speed at the bottom is 18 m s⁻¹. Calculate the average friction force on the skier, and explain the energy changes.', model: '$E_{k}$ at the bottom $= \\tfrac{1}{2} \\times 60 \\times 18^{2} = 9720\\,\\mathrm{J}$. Energy transformed into heat = 14 700 − 9720 = 4980 J. This is the work done against friction along the slope: $W = Fd$, so $F = \\frac{4980}{80}$ = **62 N**. Gravitational potential energy is transformed into kinetic energy and heat. The total energy is conserved.' },
    ],
    points: [
      { level: 'A', text: '(a) 1.5 × 10⁴ J' },
      { level: 'A', text: '(b) Equates $mg\\Delta h$ and $\\tfrac{1}{2}mv^{2}$' },
      { level: 'A', text: '(c) Kinetic energy of 9720 J at the bottom' },
      { level: 'M', text: '(b) 22 m s⁻¹' },
      { level: 'M', text: '(c) 4980 J transformed into heat' },
      { level: 'M', text: '(c) Uses $W = Fd$ with the 80 m length of the slope' },
      { level: 'E', text: '(c) 62 N, with the energy changes explained: potential energy becomes kinetic energy and heat, and the total is conserved' },
    ],
  },
];

export const EXAM_TOPIC_NAMES: Readonly<Record<ExamTopic, string>> = { mot: 'Motion & projectiles', for: 'Forces & circular motion', mom: 'Momentum & energy' };
