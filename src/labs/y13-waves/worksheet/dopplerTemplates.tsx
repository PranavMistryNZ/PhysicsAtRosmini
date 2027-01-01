import { Arrow, Diagram, Label } from '../../../components/content/worksheet/Diagram';
import { pick, type WorksheetTemplate } from '../../../components/content/worksheet/worksheet';
import { texNumber } from '../../../simulation/texNumber';
import { dopplerAhead, dopplerBehind } from '../sims/dopplerMaths';
import { SOUND_SPEED } from '../sims/soundMaths';

const SOURCES = ['an ambulance siren', 'a fire engine siren', 'a train horn', 'a police car siren'] as const;
const SOURCE_FREQUENCIES_HZ = [400, 480, 520, 650, 800] as const;
const SOURCE_SPEEDS = [15, 20, 25, 30] as const;

const SOURCE_X = 330;
const ROAD_Y = 130;
const WAVEFRONTS = 5;
const WAVEFRONT_GAP = 24;
/** How far the source moves between wavefronts, as a share of the gap, so the bunching reads clearly at any quoted speed. */
const DRAWN_SPEED_SHARE = 0.35;

/** Wavefronts emitted earlier are larger and centred further back along the road. */
const WAVEFRONT_CIRCLES = Array.from({ length: WAVEFRONTS }, (_, index) => {
  const radius = (index + 1) * WAVEFRONT_GAP;

  return { radius, centreX: SOURCE_X - (index + 1) * WAVEFRONT_GAP * DRAWN_SPEED_SHARE };
});

const DopplerFigure = () => (
  <Diagram width={640} height={260} label="A source moving to the right along a road, with the circular wavefronts it has sent out bunched up in front of it and spread out behind it. Observer A stands ahead of the source and observer B behind it.">
    {WAVEFRONT_CIRCLES.map(({ radius, centreX }) => (
      <circle key={radius} cx={centreX} cy={ROAD_Y} r={radius} fill="none" stroke="currentColor" strokeWidth={1.2} />
    ))}
    <circle cx={SOURCE_X} cy={ROAD_Y} r={7} fill="currentColor" />
    <Arrow from={[SOURCE_X, ROAD_Y - 18]} to={[SOURCE_X + 60, ROAD_Y - 18]} />
    <Label x={SOURCE_X + 30} y={ROAD_Y - 26}>
      v
    </Label>
    <line x1={20} y1={ROAD_Y + 26} x2={620} y2={ROAD_Y + 26} stroke="currentColor" strokeWidth={1} />
    <circle cx={580} cy={ROAD_Y} r={6} fill="none" stroke="currentColor" strokeWidth={1.6} />
    <Label x={580} y={ROAD_Y + 48}>
      A
    </Label>
    <circle cx={60} cy={ROAD_Y} r={6} fill="none" stroke="currentColor" strokeWidth={1.6} />
    <Label x={60} y={ROAD_Y + 48}>
      B
    </Label>
  </Diagram>
);

const passingSource: WorksheetTemplate = (random) => {
  const source = pick(SOURCES, random);
  const frequency = pick(SOURCE_FREQUENCIES_HZ, random);
  const speed = pick(SOURCE_SPEEDS, random);
  const ahead = dopplerAhead(frequency, SOUND_SPEED, speed);
  const behind = dopplerBehind(frequency, SOUND_SPEED, speed);

  return {
    subject: 'The Doppler effect',
    context: `A vehicle with ${source} of frequency $${frequency}\\,\\text{Hz}$ drives along a straight road at $${speed}\\,\\text{m s}^{-1}$. Observer A stands on the road ahead of it and observer B behind it. The diagram shows the wavefronts of the sound. The speed of sound is $${SOUND_SPEED}\\,\\text{m s}^{-1}$.`,
    figure: <DopplerFigure />,
    parts: [
      {
        question: 'Calculate the frequency that observer A hears.',
        model: `$f' = f\\dfrac{v_w}{v_w - v_s} = ${frequency} \\times \\dfrac{${SOUND_SPEED}}{${SOUND_SPEED} - ${speed}} = ${texNumber(ahead, 3)}\\,\\text{Hz}$`,
        lines: 3,
      },
      {
        question: 'Calculate the frequency that observer B hears.',
        model: `$f' = f\\dfrac{v_w}{v_w + v_s} = ${frequency} \\times \\dfrac{${SOUND_SPEED}}{${SOUND_SPEED} + ${speed}} = ${texNumber(behind, 3)}\\,\\text{Hz}$`,
        lines: 3,
      },
      {
        question: 'With reference to the wavefronts in the diagram, explain why A hears a higher frequency than the source makes, while B hears a lower one.',
        model: 'Between sending out one wavefront and the next, the source moves **towards A**. So each wavefront starts closer to the one before it on the side facing A: the wavefronts are bunched up and the wavelength ahead is **shorter**. Sound travels at the same speed in air whatever the source does, so with $f = \\dfrac{v}{\\lambda}$ more wavefronts reach A each second: a higher frequency. Behind the source the wavefronts are spread out, the wavelength is **longer**, and fewer reach B each second: a lower frequency.',
        lines: 7,
      },
    ],
    points: [
      { level: 'A', text: `Frequency at A $= ${texNumber(ahead, 3)}\\,\\text{Hz}$.` },
      { level: 'A', text: `Frequency at B $= ${texNumber(behind, 3)}\\,\\text{Hz}$.` },
      { level: 'M', text: 'The source moves towards A between wavefronts, so the wavefronts are closer together: shorter wavelength ahead.' },
      { level: 'M', text: 'The speed of sound does not change, so $f = v/\\lambda$ is higher.' },
      { level: 'E', text: 'Complete answer for both observers: behind, the wavefronts are spread out, a longer wavelength at the same speed gives a lower frequency.' },
    ],
  };
};

export const dopplerTemplates = [passingSource] as const;
