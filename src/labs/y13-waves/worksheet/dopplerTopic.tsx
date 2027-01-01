import { Arrow, Diagram, Label, Measure } from '../../../components/content/worksheet/Diagram';
import { oneQuestionEach, pick, type WorksheetTemplate } from '../../../components/content/worksheet/worksheet';
import { texNumber } from '../../../simulation/texNumber';
import { circlePoint, circleVelocity, dopplerAhead, dopplerBehind, pairSolution, shiftOf, speedTowards, wavelengthAhead, wavelengthBehind, wavelengthOf, type Vector } from '../sims/dopplerMaths';
import { SOUND_SPEED } from '../sims/soundMaths';
import { dopplerTemplates } from './dopplerTemplates';

const HORN_FREQUENCIES_HZ = [300, 400, 500, 600] as const;
const TRAIN_SPEEDS = [20, 25, 30, 35] as const;
const WHISTLE_FREQUENCIES_HZ = [800, 1000, 1200, 1500] as const;
const WHISTLE_RADII_M = [0.5, 0.8, 1, 1.2] as const;
const WHISTLE_TURNS_PER_SECOND = [2, 3, 4] as const;
const SIREN_FREQUENCIES_HZ = [400, 500, 600, 680] as const;
const SIREN_SPEEDS = [10, 20, 30] as const;

const AXES_ORIGIN_X = 60;
const AXES_BASE_Y = 190;
const HIGH_LEVEL_Y = 70;
const LOW_LEVEL_Y = 140;
const PASSING_X = 300;
const AXES_END_X = 550;

const TrainFigure = () => (
  <Diagram width={600} height={230} label="A graph of the frequency of a train horn heard by a stationary observer against time. The frequency is steady at f1 while the train approaches, drops at the moment it passes the observer, then is steady at a lower value f2 as it moves away.">
    <Arrow from={[AXES_ORIGIN_X, AXES_BASE_Y]} to={[AXES_END_X, AXES_BASE_Y]} />
    <Arrow from={[AXES_ORIGIN_X, AXES_BASE_Y]} to={[AXES_ORIGIN_X, 30]} />
    <Label x={AXES_ORIGIN_X} y={20}>
      frequency
    </Label>
    <Label x={AXES_END_X} y={AXES_BASE_Y + 20} anchor="end">
      time
    </Label>
    <line x1={AXES_ORIGIN_X} y1={HIGH_LEVEL_Y} x2={PASSING_X} y2={HIGH_LEVEL_Y} stroke="currentColor" strokeWidth={2} />
    <line x1={PASSING_X} y1={HIGH_LEVEL_Y} x2={PASSING_X} y2={LOW_LEVEL_Y} stroke="currentColor" strokeWidth={2} strokeDasharray="4 4" />
    <line x1={PASSING_X} y1={LOW_LEVEL_Y} x2={AXES_END_X - 20} y2={LOW_LEVEL_Y} stroke="currentColor" strokeWidth={2} />
    <Label x={AXES_ORIGIN_X - 8} y={HIGH_LEVEL_Y + 4} anchor="end">
      f1
    </Label>
    <Label x={AXES_ORIGIN_X - 8} y={LOW_LEVEL_Y + 4} anchor="end">
      f2
    </Label>
    <line x1={PASSING_X} y1={AXES_BASE_Y - 5} x2={PASSING_X} y2={AXES_BASE_Y + 5} stroke="currentColor" strokeWidth={1.2} />
    <Label x={PASSING_X} y={AXES_BASE_Y + 22}>
      train passes
    </Label>
  </Diagram>
);

const trainHorn: WorksheetTemplate = (random) => {
  const hornHz = pick(HORN_FREQUENCIES_HZ, random);
  const speed = pick(TRAIN_SPEEDS, random);
  const approachingHz = Math.round(dopplerAhead(hornHz, SOUND_SPEED, speed));
  const recedingHz = Math.round(dopplerBehind(hornHz, SOUND_SPEED, speed));
  const solved = pairSolution(approachingHz, recedingHz, SOUND_SPEED);
  const doubledAheadHz = dopplerAhead(solved.frequency, SOUND_SPEED, 2 * solved.sourceSpeed);
  const doubledBehindHz = dopplerBehind(solved.frequency, SOUND_SPEED, 2 * solved.sourceSpeed);

  return {
    subject: 'The Doppler effect',
    context: `A train sounds its horn continuously as it drives past a stationary observer at a steady speed. The observer records a frequency $f_1 = ${approachingHz}\\,\\text{Hz}$ while the train approaches and $f_2 = ${recedingHz}\\,\\text{Hz}$ once it has passed, as shown in the graph. The speed of sound is $${SOUND_SPEED}\\,\\text{m s}^{-1}$.`,
    figure: <TrainFigure />,
    parts: [
      {
        question: 'Calculate the speed of the train.',
        model: `$f_1 = f\\dfrac{v_w}{v_w - v_s}$ and $f_2 = f\\dfrac{v_w}{v_w + v_s}$. Dividing, $\\dfrac{f_1}{f_2} = \\dfrac{v_w + v_s}{v_w - v_s}$, so $v_s = v_w\\dfrac{f_1 - f_2}{f_1 + f_2} = ${SOUND_SPEED} \\times \\dfrac{${approachingHz} - ${recedingHz}}{${approachingHz} + ${recedingHz}} = ${texNumber(solved.sourceSpeed, 3)}\\,\\text{m s}^{-1}$.`,
        lines: 5,
      },
      {
        question: 'Calculate the frequency of the horn.',
        model: `$f = f_1\\dfrac{v_w - v_s}{v_w} = ${approachingHz} \\times \\dfrac{${SOUND_SPEED} - ${texNumber(solved.sourceSpeed, 3)}}{${SOUND_SPEED}} = ${texNumber(solved.frequency, 3)}\\,\\text{Hz}$`,
        lines: 4,
      },
      {
        question: 'The train now passes at twice the speed. Calculate the two new frequencies heard, and explain fully why each one changes in the direction it does.',
        model: `With $2v_s = ${texNumber(2 * solved.sourceSpeed, 3)}\\,\\text{m s}^{-1}$: approaching, $f' = ${texNumber(doubledAheadHz, 3)}\\,\\text{Hz}$; receding, $f' = ${texNumber(doubledBehindHz, 3)}\\,\\text{Hz}$. In one period the horn moves twice as far, so the wavefronts ahead are squashed closer together and those behind are spread further apart. The speed of sound in air does not change, so with $f = \\dfrac{v}{\\lambda}$ the shorter wavelength ahead gives a **higher** frequency (more than before) and the longer wavelength behind gives a **lower** one (less than before).`,
        lines: 7,
      },
    ],
    points: [
      { level: 'A', text: `Train speed $= ${texNumber(solved.sourceSpeed, 3)}\\,\\text{m s}^{-1}$.` },
      { level: 'A', text: `Horn frequency $= ${texNumber(solved.frequency, 3)}\\,\\text{Hz}$.` },
      { level: 'M', text: `Approaching frequency at double speed $= ${texNumber(doubledAheadHz, 3)}\\,\\text{Hz}$.` },
      { level: 'M', text: `Receding frequency at double speed $= ${texNumber(doubledBehindHz, 3)}\\,\\text{Hz}$.` },
      { level: 'E', text: 'Twice the speed means the wavelength ahead is squashed further and the one behind stretched further; $v$ is unchanged, so $f = v/\\lambda$ rises further ahead and falls further behind.' },
    ],
  };
};

const CIRCLE_CENTRE_X = 200;
const CIRCLE_CENTRE_Y = 130;
const CIRCLE_RADIUS_PX = 80;
const OBSERVER_X = 470;
const TANGENT_ARROW_PX = 36;

const WhistleFigure = () => (
  <Diagram width={540} height={260} label="A whistle whirled round in a horizontal circle of radius r, seen from above. The whistle is marked at four positions. At A it moves towards a distant observer on the right, at B directly away from the observer, and at C and D across the line to the observer.">
    <circle cx={CIRCLE_CENTRE_X} cy={CIRCLE_CENTRE_Y} r={CIRCLE_RADIUS_PX} fill="none" stroke="currentColor" strokeWidth={1.2} />
    <Measure from={[CIRCLE_CENTRE_X, CIRCLE_CENTRE_Y]} to={[CIRCLE_CENTRE_X + CIRCLE_RADIUS_PX, CIRCLE_CENTRE_Y]} label="r" side="above" />
    <circle cx={CIRCLE_CENTRE_X} cy={CIRCLE_CENTRE_Y - CIRCLE_RADIUS_PX} r={5} fill="currentColor" />
    <Arrow from={[CIRCLE_CENTRE_X, CIRCLE_CENTRE_Y - CIRCLE_RADIUS_PX]} to={[CIRCLE_CENTRE_X + TANGENT_ARROW_PX, CIRCLE_CENTRE_Y - CIRCLE_RADIUS_PX]} />
    <Label x={CIRCLE_CENTRE_X} y={CIRCLE_CENTRE_Y - CIRCLE_RADIUS_PX - 14}>
      A
    </Label>
    <circle cx={CIRCLE_CENTRE_X} cy={CIRCLE_CENTRE_Y + CIRCLE_RADIUS_PX} r={5} fill="currentColor" />
    <Arrow from={[CIRCLE_CENTRE_X, CIRCLE_CENTRE_Y + CIRCLE_RADIUS_PX]} to={[CIRCLE_CENTRE_X - TANGENT_ARROW_PX, CIRCLE_CENTRE_Y + CIRCLE_RADIUS_PX]} />
    <Label x={CIRCLE_CENTRE_X} y={CIRCLE_CENTRE_Y + CIRCLE_RADIUS_PX + 24}>
      B
    </Label>
    <circle cx={CIRCLE_CENTRE_X + CIRCLE_RADIUS_PX} cy={CIRCLE_CENTRE_Y} r={5} fill="currentColor" />
    <Arrow from={[CIRCLE_CENTRE_X + CIRCLE_RADIUS_PX, CIRCLE_CENTRE_Y]} to={[CIRCLE_CENTRE_X + CIRCLE_RADIUS_PX, CIRCLE_CENTRE_Y + TANGENT_ARROW_PX]} />
    <Label x={CIRCLE_CENTRE_X + CIRCLE_RADIUS_PX + 14} y={CIRCLE_CENTRE_Y - 6} anchor="start">
      C
    </Label>
    <circle cx={CIRCLE_CENTRE_X - CIRCLE_RADIUS_PX} cy={CIRCLE_CENTRE_Y} r={5} fill="currentColor" />
    <Arrow from={[CIRCLE_CENTRE_X - CIRCLE_RADIUS_PX, CIRCLE_CENTRE_Y]} to={[CIRCLE_CENTRE_X - CIRCLE_RADIUS_PX, CIRCLE_CENTRE_Y - TANGENT_ARROW_PX]} />
    <Label x={CIRCLE_CENTRE_X - CIRCLE_RADIUS_PX - 14} y={CIRCLE_CENTRE_Y + 20} anchor="end">
      D
    </Label>
    <circle cx={OBSERVER_X} cy={CIRCLE_CENTRE_Y} r={6} fill="none" stroke="currentColor" strokeWidth={1.6} />
    <Label x={OBSERVER_X} y={CIRCLE_CENTRE_Y + 26}>
      observer
    </Label>
  </Diagram>
);

/** A listener far away along the line through the circle centre, so the whistle speed is along or across that line. */
const FAR_OBSERVER: Vector = { x: 1000, y: 0 };
const CIRCLE_CENTRE: Vector = { x: 0, y: 0 };
const ACROSS_ANGLE = 0;

const whirledWhistle: WorksheetTemplate = (random) => {
  const whistleHz = pick(WHISTLE_FREQUENCIES_HZ, random);
  const radiusM = pick(WHISTLE_RADII_M, random);
  const turnsPerSecond = pick(WHISTLE_TURNS_PER_SECOND, random);
  const speed = 2 * Math.PI * radiusM * turnsPerSecond;
  const highestHz = dopplerAhead(whistleHz, SOUND_SPEED, speed);
  const lowestHz = dopplerBehind(whistleHz, SOUND_SPEED, speed);
  const acrossPoint = circlePoint(CIRCLE_CENTRE, radiusM, ACROSS_ANGLE);
  const acrossShift = shiftOf(speedTowards(circleVelocity(speed, ACROSS_ANGLE), acrossPoint, FAR_OBSERVER), speed);

  return {
    subject: 'The Doppler effect',
    context: `A whistle that sounds at $${whistleHz}\\,\\text{Hz}$ is whirled in a horizontal circle of radius $r = ${radiusM}\\,\\text{m}$, making $${turnsPerSecond}$ turns each second. A student standing a long way off listens along the line shown. The speed of sound is $${SOUND_SPEED}\\,\\text{m s}^{-1}$.`,
    figure: <WhistleFigure />,
    parts: [
      {
        question: 'Calculate the speed of the whistle.',
        model: `$v_s = \\dfrac{2\\pi r}{T} = 2\\pi r n = 2\\pi \\times ${radiusM} \\times ${turnsPerSecond} = ${texNumber(speed, 3)}\\,\\text{m s}^{-1}$`,
        lines: 3,
      },
      {
        question: 'Calculate the highest and the lowest frequency the student hears.',
        model: `Highest, moving directly towards the student: $f' = f\\dfrac{v_w}{v_w - v_s} = ${whistleHz} \\times \\dfrac{${SOUND_SPEED}}{${SOUND_SPEED} - ${texNumber(speed, 3)}} = ${texNumber(highestHz, 3)}\\,\\text{Hz}$. Lowest, moving directly away: $f' = f\\dfrac{v_w}{v_w + v_s} = ${whistleHz} \\times \\dfrac{${SOUND_SPEED}}{${SOUND_SPEED} + ${texNumber(speed, 3)}} = ${texNumber(lowestHz, 3)}\\,\\text{Hz}$.`,
        lines: 5,
      },
      {
        question: `Explain fully why the student hears the highest frequency when the whistle is at A, and a frequency equal to $${whistleHz}\\,\\text{Hz}$ when it is at C or D.`,
        model: `At A the whistle moves directly **towards** the student, so each wavefront starts closer to the last: the wavelength is shorter and, at the unchanged speed of sound, the frequency is higher. At C and D the whistle moves at right angles to the line to the student, so it has no speed towards or away from them. The wavelength is neither squashed nor stretched, and the frequency heard is ${acrossShift}: $${whistleHz}\\,\\text{Hz}$. Between these positions the frequency rises and falls smoothly, once every turn.`,
        lines: 7,
      },
    ],
    points: [
      { level: 'A', text: `Whistle speed $= ${texNumber(speed, 3)}\\,\\text{m s}^{-1}$.` },
      { level: 'A', text: `Highest frequency $= ${texNumber(highestHz, 3)}\\,\\text{Hz}$.` },
      { level: 'M', text: `Lowest frequency $= ${texNumber(lowestHz, 3)}\\,\\text{Hz}$, when the whistle moves directly away (B).` },
      { level: 'M', text: 'Highest at A: the whistle moves towards the student, so the wavelength ahead is shorter.' },
      { level: 'E', text: `At C and D only the speed along the line to the student counts, and it is zero, so the frequency is ${acrossShift}.` },
    ],
  };
};

const SOURCE_X = 300;
const ROAD_Y = 110;
const TICK_HALF_HEIGHT = 20;
const MEASURE_Y = 76;
const AHEAD_GAP = 35;
const BEHIND_GAP = 60;
const TICKS_EACH_SIDE = 4;

const ticksFrom = (direction: 1 | -1, gap: number) => Array.from({ length: TICKS_EACH_SIDE }, (_, index) => SOURCE_X + direction * gap * (index + 1) + direction * 15);

const WavefrontGapsFigure = () => {
  const ahead = ticksFrom(1, AHEAD_GAP);
  const behind = ticksFrom(-1, BEHIND_GAP);

  return (
    <Diagram width={600} height={200} label="A siren moving to the right, with vertical lines for the wavefronts it has sent out. Ahead of the source the wavefronts are close together with spacing lambda A. Behind it they are further apart with spacing lambda B. The drawing is not to scale.">
      {[...ahead, ...behind].map((x) => (
        <line key={x} x1={x} y1={ROAD_Y - TICK_HALF_HEIGHT} x2={x} y2={ROAD_Y + TICK_HALF_HEIGHT} stroke="currentColor" strokeWidth={1.4} />
      ))}
      <circle cx={SOURCE_X} cy={ROAD_Y} r={7} fill="currentColor" />
      <Arrow from={[SOURCE_X, 150]} to={[SOURCE_X + 50, 150]} />
      <Label x={SOURCE_X + 25} y={170}>
        v
      </Label>
      <Measure from={[ahead[0] ?? SOURCE_X, MEASURE_Y]} to={[ahead[1] ?? SOURCE_X, MEASURE_Y]} label="λA" side="above" />
      <Measure from={[behind[1] ?? SOURCE_X, MEASURE_Y]} to={[behind[0] ?? SOURCE_X, MEASURE_Y]} label="λB" side="above" />
    </Diagram>
  );
};

const movingSourceWavelengths: WorksheetTemplate = (random) => {
  const sirenHz = pick(SIREN_FREQUENCIES_HZ, random);
  const speed = pick(SIREN_SPEEDS, random);
  const restingM = wavelengthOf(sirenHz, SOUND_SPEED);
  const aheadM = wavelengthAhead(sirenHz, SOUND_SPEED, speed);
  const behindM = wavelengthBehind(sirenHz, SOUND_SPEED, speed);
  const shiftM = speed / sirenHz;

  return {
    subject: 'The Doppler effect',
    context: `A siren sounds at $${sirenHz}\\,\\text{Hz}$. The speed of sound is $${SOUND_SPEED}\\,\\text{m s}^{-1}$. The siren is then carried at $${speed}\\,\\text{m s}^{-1}$ past two people. The diagram shows the wavefronts, with wavelength $\\lambda_A$ ahead of the siren and $\\lambda_B$ behind it.`,
    figure: <WavefrontGapsFigure />,
    parts: [
      {
        question: 'Calculate the wavelength of the sound when the siren is not moving.',
        model: `$\\lambda = \\dfrac{v_w}{f} = \\dfrac{${SOUND_SPEED}}{${sirenHz}} = ${texNumber(restingM, 3)}\\,\\text{m}$`,
        lines: 3,
      },
      {
        question: 'Calculate $\\lambda_A$ and $\\lambda_B$ for the moving siren.',
        model: `$\\lambda_A = \\dfrac{v_w - v_s}{f} = \\dfrac{${SOUND_SPEED} - ${speed}}{${sirenHz}} = ${texNumber(aheadM, 3)}\\,\\text{m}$. $\\lambda_B = \\dfrac{v_w + v_s}{f} = \\dfrac{${SOUND_SPEED} + ${speed}}{${sirenHz}} = ${texNumber(behindM, 3)}\\,\\text{m}$.`,
        lines: 5,
      },
      {
        question: 'Explain fully why $\\lambda_A$ is shorter than the wavelength of the stationary siren and $\\lambda_B$ is longer.',
        model: `The siren sends out one wavefront every period $T = \\dfrac{1}{f}$. In that time the wavefront travels away at $v_w$, but the siren also moves $v_s T = ${texNumber(shiftM, 3)}\\,\\text{m}$ in the same direction it is heading. Ahead of the siren the next wavefront starts that far **closer** to the last one, so the spacing is $\\lambda - v_s T$: shorter. Behind the siren the next wavefront starts that far **further** away, so the spacing is $\\lambda + v_s T$: longer. The speed of the waves in air is not changed by the motion of the siren.`,
        lines: 7,
      },
    ],
    points: [
      { level: 'A', text: `Stationary wavelength $= ${texNumber(restingM, 3)}\\,\\text{m}$.` },
      { level: 'A', text: `$\\lambda_A = ${texNumber(aheadM, 3)}\\,\\text{m}$.` },
      { level: 'M', text: `$\\lambda_B = ${texNumber(behindM, 3)}\\,\\text{m}$.` },
      { level: 'M', text: `In one period the siren moves $v_s T = ${texNumber(shiftM, 3)}\\,\\text{m}$ while the wavefronts move away at $v_w$.` },
      { level: 'E', text: 'Ahead, the next wavefront starts closer, so the spacing is $\\lambda - v_s T$; behind, it starts further away, so the spacing is $\\lambda + v_s T$; the wave speed is unchanged.' },
    ],
  };
};

export const dopplerTopicTemplates = [...dopplerTemplates, trainHorn, whirledWhistle, movingSourceWavelengths] as const;

export const dopplerTopicQuestions = oneQuestionEach(dopplerTopicTemplates);
