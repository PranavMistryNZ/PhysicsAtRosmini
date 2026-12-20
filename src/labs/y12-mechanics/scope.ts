import type { ScopeGroup } from '../../components/content/ScopeChecklist';

export type ScopeTopic = "launch" | "vec" | "thrust" | "dock" | "proj" | "orbit" | "fuel";

export type ScopeStatement = {
  /** Starts with a capital, as saved reports and the weak-spot list show it. May hold $...$ maths. */
  readonly statement: string;
  /** 'topic/view' of the section that teaches it. */
  readonly to: string;
};

/** The order is the order of the ratings and of the old snapshot. A rating id is the topic and the position, such as 'launch.0'. */
export const SCOPE: Readonly<Record<ScopeTopic, readonly ScopeStatement[]>> = {
  launch: [
    { statement: "Read gradients and areas on d–t and v–t graphs", to: "launch/graphs" },
    { statement: "Use the four constant-acceleration equations, including free fall", to: "launch/practice" },
    { statement: "Read acceleration–time graphs and move between d–t, v–t and a–t graphs", to: "launch/graphs" },
    { statement: "Calculate the motion of falling and thrown objects, and explain terminal velocity", to: "launch/vertical" },
    { statement: "Use prefixes and powers of ten, and multiply, divide, add and subtract numbers in standard form", to: "map/skills" },
  ],
  vec: [
    { statement: "Tell scalars from vectors and add vectors tip to tail, choosing a positive direction", to: "launch/vectors" },
    { statement: "Use vector addition for relative velocity: river crossings and crosswinds", to: "launch/vectors" },
    { statement: "Resolve a vector into perpendicular components and find a change in velocity", to: "launch/vectors" },
  ],
  thrust: [
    { statement: "Draw free-body diagrams and use $F = ma$ with the net force", to: "thrust/intro" },
    { statement: "Add force vectors and resolve a force into components", to: "thrust/forces" },
    { statement: "Use both equilibrium conditions and torques to find support forces", to: "thrust/torque" },
    { statement: "Use $F = kx$ and the area under a force–extension graph", to: "thrust/springs" },
    { statement: "Explain apparent weight in a lift using $F = m(g + a)$", to: "thrust/forces" },
    { statement: "Find the support forces on a bridge or plank with two supports, and balance a seesaw", to: "thrust/torque" },
    { statement: "Take readings, draw a graph, transform data and find a quantity from a gradient", to: "thrust/practicals" },
  ],
  dock: [
    { statement: "Calculate momentum and change in momentum, with direction", to: "dock/intro" },
    { statement: "Use impulse $F\\Delta t = \\Delta p$ to explain safety features", to: "dock/collide" },
    { statement: "Apply conservation of momentum to collisions and explosions", to: "dock/collide" },
    { statement: "Decide whether kinetic energy was conserved in a collision", to: "dock/collide" },
  ],
  proj: [
    { statement: "Split a launch velocity into horizontal and vertical parts and explain why $v_{x}$ stays constant", to: "launch/projectiles" },
    { statement: "Calculate time of flight, range and maximum height", to: "launch/projectiles" },
  ],
  orbit: [
    { statement: "Explain why constant speed in a circle means acceleration towards the centre", to: "orbit/intro" },
    { statement: "Name the real force that provides the centripetal force", to: "orbit/lab" },
    { statement: "Calculate v from the period, then $a_{c}$ and $F_{c}$", to: "orbit/practice" },
    { statement: "Explain the path when the centripetal force is removed", to: "orbit/lab" },
    { statement: "Test $F_{c} = \\frac{mv^{2}}{r}$ with the whirling-bung experiment and evaluate the errors", to: "orbit/practical" },
  ],
  fuel: [
    { statement: "Calculate work done and power", to: "dock/energy" },
    { statement: "Use conservation of energy between Ek and Ep", to: "dock/energy" },
    { statement: "Account for energy transformed by friction and calculate efficiency", to: "dock/energy" },
    { statement: "Calculate elastic potential energy, $\\tfrac{1}{2}kx^{2}$", to: "thrust/springs" },
  ],
};

export const SCOPE_TOPICS: readonly ScopeTopic[] = ["launch", "vec", "thrust", "dock", "proj", "orbit", "fuel"];

export const TOPIC_NAMES: Readonly<Record<ScopeTopic, string>> = { launch: "Motion", vec: "Vectors & relative motion", thrust: "Forces, torque & springs", dock: "Momentum & impulse", proj: "Projectile motion", orbit: "Circular motion", fuel: "Work, energy & power" };

export const ratingId = (topic: ScopeTopic, position: number) => `${topic}.${position}`;

const lowerFirst = (text: string) => text.charAt(0).toLowerCase() + text.slice(1);

/** The checklist finishes "I can...", so each statement starts with a small letter there. */
export const scopeGroups = (): readonly ScopeGroup[] =>
  SCOPE_TOPICS.map((topic) => ({
    title: TOPIC_NAMES[topic],
    items: SCOPE[topic].map(({ statement, to }, position) => ({ ratingId: ratingId(topic, position), text: lowerFirst(statement), to })),
  }));

const CHECK_TIP = "Got one wrong? Read the explanation, then reopen the matching lab before trying a new set.";

const TIPS: Readonly<Record<string, string>> = {
  "vec/intro": "Every vector answer needs a direction as well as a size and a unit. Draw the vector diagram before you calculate anything.",
  "proj/intro": "Write $v_{x}$ and $v_{y}$ first, then keep the horizontal and vertical working in two separate columns. Only the time moves between them.",
  "vec/lab": "Every vector answer needs a direction as well as a size and a unit: \"5.0 m at 53° north of east\", not just \"5.0 m\".",
  "map/numbers": "Convert to SI units (m, kg, s) before substituting. Most lost marks in calculations come from g instead of kg or cm instead of m.",
  "vec/relvel": "Draw the vector triangle first. The crossing time uses only the velocity component straight across; the drift uses only the sideways component.",
  "thrust/newton": "Find the net force first, with directions, and write $F_{\\text{net}} = ma$. Never put a single force into the equation when other forces act along the same line.",
  "thrust/ramp": "On a slope, resolve the weight: $mg\\sin\\theta$ acts down the slope and $mg\\cos\\theta$ acts into it. Label both components on your diagram.",
  "launch/stopping": "Convert km/h to m s⁻¹ (divide by 3.6) before using any equation, and treat the reaction time and the braking as two separate stages.",
  "fuel/power": "Power questions are two steps: find the work or energy in joules, then divide by the time in seconds.",
  "fuel/launcher": "Write the energy conservation statement first: elastic potential energy stored = kinetic energy gained (+ heat if there is friction).",
  "thrust/lift": "Draw the free-body diagram, choose up as positive, then write $F_{\\text{net}} = ma$: $F_{N} - mg = ma$. Never write the weight as changing.",
  "thrust/bridges": "Take torques about one support to find the other support force, then use 'forces up = forces down' to find the first.",
  "thrust/practicals": "When a graph is a curve, say what you would plot to get a straight line, and what the gradient represents.",
  "orbit/practical": "In practical questions, say which mass goes in $F_{c} = \\frac{mv^{2}}{r}$ (the bung), how you measured T (time 10 revolutions and divide), and name a real source of error.",
  "launch/vertical": "State your positive direction. If up is positive, $a = -g = -9.8\\,\\mathrm{m\\,s^{-2}}$ and a landing point below the start is a negative displacement.",
  "launch/intro": "Before any calculation, write which direction is positive. Most sign errors come from switching direction halfway through a question.",
  "launch/graphs": "On a v–t graph, gradient means acceleration and area means displacement. Say which one you are using in your answer.",
  "proj/lab": "Treat the two directions separately and only link them through time. Write the equation first, then substitute, then the answer with a unit, so the marker can follow your working.",
  "launch/clinic": "List d, vi, vf, a and t before choosing an equation. Use the one without the quantity you don't know and don't need.",
  "launch/problems": "Merit and Excellence answers explain why, not just what. Name the physics, link it to the situation, then conclude.",
  "thrust/intro": "Only the net force goes into $F = ma$. List every force on the object first, then add them with directions.",
  "thrust/vectors": "Show the components on your diagram. A labelled sketch often earns credit before the calculation does.",
  "thrust/torque": "Take torques about the support whose force you don't know. Its torque is zero, so it drops out of the equation.",
  "thrust/springs": "Convert extensions to metres. A spring constant worked out in centimetres is out by a factor of 100.",
  "thrust/problems": "For tipping questions, the plank is about to tip when one support force falls to zero. Use the other support as the pivot.",
  "orbit/intro": "Never write \"centrifugal force\". Name the real force that points to the centre: tension, friction or gravity.",
  "orbit/lab": "When the force is removed, describe the path exactly: a straight line along the tangent, at constant speed.",
  "orbit/clinic": "Given the time for one revolution? Find $v = \\frac{2\\pi r}{T}$ first, and use the radius, not the diameter.",
  "orbit/problems": "Excellence answers link Newton's first and second laws: what the object tends to do, and the force needed to change that.",
  "dock/intro": "Momentum is a vector. Choose a positive direction and give every velocity a sign before you substitute.",
  "dock/collide": "State that momentum is conserved because no external force acts, then show total before = total after.",
  "dock/impulse": "For safety-feature questions: $\\Delta p$ is fixed, so a longer $\\Delta t$ makes $F$ smaller. Quote $F = \\frac{\\Delta p}{\\Delta t}$ to make the link explicit.",
  "dock/problems": "Only check kinetic energy when asked whether a collision is elastic. Momentum alone settles the velocities.",
  "fuel/intro": "Say where the energy goes. \"Lost\" earns nothing; \"transformed into heat by friction\" does.",
  "fuel/lab": "Mass cancels in $mgh = \\tfrac{1}{2}mv^{2}$, so without friction everything reaches the same speed from the same height. Use that in explanations.",
  "fuel/clinic": "Convert minutes to seconds and kilowatts to watts before calculating power.",
  "fuel/problems": "Write the energy equation in words first ($E_{p}$ at the top = $E_{k}$ at the bottom + heat), then substitute.",
};

export const examTip = (topic: ScopeTopic, view: string) => TIPS[`${topic}/${view}`] ?? CHECK_TIP;
