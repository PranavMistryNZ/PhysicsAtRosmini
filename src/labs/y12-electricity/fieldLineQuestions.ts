import type { QuizQuestion } from '../../components/content/Quiz';

/** "Which drawing is wrong?" questions at the end of the electric field lines view. */
export const ELECTRIC_LINE_QUESTIONS: readonly QuizQuestion[] = [
  {
    id: 'lines-cross',
    prompt: 'A student draws two electric field lines that cross at a point between two charges. What is wrong?',
    options: [
      'Nothing: lines cross where the field is strongest',
      'The field at a point has only one direction, so field lines never cross',
      'The lines must be curved, not straight',
      'The lines must cross at right angles',
    ],
    answerIndex: 1,
    explanation: 'A positive charge placed at the crossing point would have to be pushed two ways at once. The field at any point has one direction, so lines never cross.',
  },
  {
    id: 'lines-slant',
    prompt: 'A student draws field lines leaving the surface of a charged metal sphere at an angle, not straight out. What is wrong?',
    options: [
      'Field lines must start on the negative charges',
      'Field lines leave a charged sphere at the same angle everywhere',
      'Field lines meet the surface of a conductor at right angles',
      'Nothing: the lines may leave at any angle',
    ],
    answerIndex: 2,
    explanation: 'Charges on a conductor settle until there is no sideways push along its surface, so the field at the surface points straight out (or in) at 90°. This rule is for the surface of a conductor, not for any surface.',
  },
  {
    id: 'lines-spacing',
    prompt: 'A student draws the field between two parallel plates with the lines closer together near the top plate. What does this wrongly suggest?',
    options: [
      'The field is stronger near the top plate, but it is uniform between plates',
      'The field is weaker near the top plate',
      'The top plate is negative',
      'The plates are too far apart',
    ],
    answerIndex: 0,
    explanation: 'Closer lines mean a stronger field. Between parallel plates the field is uniform, so the lines must be parallel and evenly spaced.',
  },
];

/** "Which drawing is wrong?" questions at the end of the magnetic field lines view. */
export const MAGNETIC_LINE_QUESTIONS: readonly QuizQuestion[] = [
  {
    id: 'lines-bar-magnet',
    prompt: 'A student draws the field lines of a bar magnet starting at the N pole and ending at the S pole, with nothing inside the magnet. What is wrong?',
    options: [
      'The lines should start at the S pole',
      'The lines should not touch the poles',
      'Nothing: magnetic lines start at N and end at S, like electric lines',
      'The lines must continue inside the magnet from S to N, making closed loops',
    ],
    answerIndex: 3,
    explanation: 'Magnetic field lines have no start or end. Outside the magnet they run from N to S, and inside they continue from S to N.',
  },
  {
    id: 'lines-compass',
    prompt: 'A compass is placed on a magnetic field line. The arrow on the line points right. Which way does the N end of the needle point?',
    options: ['To the right, along the arrow', 'To the left, against the arrow', 'Up the page, at right angles to the line', 'It depends on which pole is closer'],
    answerIndex: 0,
    explanation: 'The arrow on a magnetic field line shows the way the N end of a compass needle points.',
  },
  {
    id: 'lines-strength',
    prompt: 'On a diagram of the field around a solenoid, the lines are closer together at the ends than far away from it. What does this show?',
    options: ['The field is weaker at the ends', 'The field is stronger at the ends', 'The current is reversing', 'The solenoid has lost its N and S poles'],
    answerIndex: 1,
    explanation: 'The closer the lines, the stronger the field. The field of a solenoid is strongest where the lines are packed together, and it gets weaker as they spread out.',
  },
];
