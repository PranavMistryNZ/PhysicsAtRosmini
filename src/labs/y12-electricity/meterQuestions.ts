import type { QuizQuestion } from '../../components/content/Quiz';

/** Meter placement questions at the end of the measuring view. */
export const METER_QUESTIONS: readonly QuizQuestion[] = [
  {
    id: 'meters-ammeter-place',
    prompt: 'Where must an ammeter be connected to measure the current through a lamp?',
    options: ['In parallel with the lamp', 'In series with the lamp', 'Across the supply only', 'Anywhere, as long as it touches the lamp'],
    answerIndex: 1,
    explanation: 'Current is the charge passing a point each second, so the charge has to pass through the ammeter. That means the ammeter sits in the line, in series.',
  },
  {
    id: 'meters-voltmeter-place',
    prompt: 'Where must a voltmeter be connected to measure the voltage across a lamp?',
    options: ['In series with the lamp', 'Across the lamp, in parallel with it', 'Between the lamp and the switch only', 'Next to the supply only'],
    answerIndex: 1,
    explanation: 'Voltage compares the energy per coulomb at two points. The voltmeter is connected to the two ends of the lamp and compares them.',
  },
  {
    id: 'meters-ammeter-resistance',
    prompt: 'Why does an ideal ammeter have almost zero resistance?',
    options: [
      'So that it uses a lot of power',
      'So that it does not change the current it is measuring',
      'So that no current goes through it',
      'So that it reads the supply voltage',
    ],
    answerIndex: 1,
    explanation: 'Adding resistance to a series circuit lowers the current. An ammeter with almost no resistance leaves the current as it was.',
  },
  {
    id: 'meters-voltmeter-resistance',
    prompt: 'Why does an ideal voltmeter have a very high resistance?',
    options: [
      'So that almost no current is taken through it, and the circuit is not changed',
      'So that it can carry the whole circuit current',
      'So that it lowers the voltage across the lamp',
      'So that it can be used in series',
    ],
    answerIndex: 0,
    explanation: 'A voltmeter is a second path across the component. A very high resistance means almost no current takes that path, so the circuit works as before.',
  },
  {
    id: 'meters-ammeter-across',
    prompt: 'A student connects an ammeter across a lamp, in parallel with it. What happens?',
    options: [
      'The ammeter reads the voltage across the lamp',
      'Nothing changes',
      'The ammeter has almost no resistance, so the current goes through it and not the lamp: the lamp goes out and the current is large',
      'The lamp gets brighter',
    ],
    answerIndex: 2,
    explanation: 'Charge takes the easy path. The ammeter has almost no resistance, so it shorts the lamp. The lamp goes out and the large current may blow the fuse or the ammeter.',
  },
  {
    id: 'meters-voltmeter-series',
    prompt: 'A voltmeter is connected in series with a lamp and a 6 V supply. What does it read, and does the lamp light?',
    options: [
      'It reads 0 V and the lamp is bright',
      'It reads about 6 V and the lamp stays off, because almost no current can pass',
      'It reads about 3 V and the lamp is dim',
      'It reads the current in amperes',
    ],
    answerIndex: 1,
    explanation: 'The voltmeter has a very high resistance, so it takes almost all of the supply voltage and the current is almost zero. The lamp stays off.',
  },
];
