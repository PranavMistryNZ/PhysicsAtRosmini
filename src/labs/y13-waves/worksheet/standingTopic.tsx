import { Arrow, Diagram, Label, Measure } from '../../../components/content/worksheet/Diagram';
import { oneQuestionEach, pick, type WorksheetTemplate } from '../../../components/content/worksheet/worksheet';
import { texNumber } from '../../../simulation/texNumber';
import { beatFrequency, envelopeAt as beatEnvelope, noteFrequency } from '../sims/beatsMaths';
import { WAVE_SPEED } from '../sims/harmonicsMaths';
import { standingTemplates } from './standingTemplates';

const STRING_FREQUENCIES_HZ = [220, 262, 330, 440, 523] as const;
const BEAT_OFFSETS_HZ = [2, 3, 4, 5, 8] as const;
const TUNING_FORK_FREQUENCIES_HZ = [256, 320, 384, 426, 512] as const;
/** The antinode of a resonance tube sits a little beyond the open end. */
const END_CORRECTION_M = 0.012;

const TRACE_LEFT = 40;
const TRACE_RIGHT = 580;
const TRACE_MIDDLE_Y = 100;
const TRACE_AMPLITUDE = 60;
const TRACE_BEAT_PERIODS = 2;
const TRACE_CYCLES_PER_BEAT_PERIOD = 10;
const TRACE_STEPS = 480;
const PEAK_TOP_Y = TRACE_MIDDLE_Y - TRACE_AMPLITUDE;

/** A path along the trace; `height` gives the fraction of the amplitude at each moment, measured in beat periods. */
const tracePath = (height: (beatPeriods: number) => number) =>
  Array.from({ length: TRACE_STEPS + 1 }, (_, step) => {
    const beatPeriods = (step / TRACE_STEPS) * TRACE_BEAT_PERIODS;
    const x = TRACE_LEFT + (step / TRACE_STEPS) * (TRACE_RIGHT - TRACE_LEFT);
    const y = TRACE_MIDDLE_Y - TRACE_AMPLITUDE * height(beatPeriods);

    return `${step === 0 ? 'M' : 'L'}${x.toFixed(1)} ${y.toFixed(1)}`;
  }).join('');

const WAVE_PATH = tracePath((beatPeriods) => Math.cos(Math.PI * beatPeriods) * Math.cos(2 * Math.PI * TRACE_CYCLES_PER_BEAT_PERIOD * beatPeriods));
const UPPER_ENVELOPE_PATH = tracePath((beatPeriods) => beatEnvelope(1, beatPeriods));
const LOWER_ENVELOPE_PATH = tracePath((beatPeriods) => -beatEnvelope(1, beatPeriods));

const BeatsFigure = () => {
  const secondPeakX = (TRACE_LEFT + TRACE_RIGHT) / 2;

  return (
    <Diagram width={620} height={200} label="A graph of the sound recorded by a microphone against time. The waves rise and fall in size, with loud moments separated by a time T, drawn between two neighbouring peaks.">
      <path d={WAVE_PATH} fill="none" stroke="currentColor" strokeWidth={1} />
      <path d={UPPER_ENVELOPE_PATH} fill="none" stroke="currentColor" strokeWidth={1.2} strokeDasharray="5 3" />
      <path d={LOWER_ENVELOPE_PATH} fill="none" stroke="currentColor" strokeWidth={1.2} strokeDasharray="5 3" />
      <line x1={TRACE_LEFT} y1={PEAK_TOP_Y - 16} x2={TRACE_LEFT} y2={PEAK_TOP_Y} stroke="currentColor" strokeWidth={0.8} />
      <line x1={secondPeakX} y1={PEAK_TOP_Y - 16} x2={secondPeakX} y2={PEAK_TOP_Y} stroke="currentColor" strokeWidth={0.8} />
      <Measure from={[TRACE_LEFT, PEAK_TOP_Y - 10]} to={[secondPeakX, PEAK_TOP_Y - 10]} label="T" side="above" />
      <Arrow from={[TRACE_LEFT, 178]} to={[TRACE_RIGHT + 20, 178]} />
      <Label x={TRACE_RIGHT + 20} y={194} anchor="end">
        time
      </Label>
    </Diagram>
  );
};

const beats: WorksheetTemplate = (random) => {
  const lowerHz = pick(STRING_FREQUENCIES_HZ, random);
  const higherHz = lowerHz + pick(BEAT_OFFSETS_HZ, random);
  const beat = beatFrequency(lowerHz, higherHz);
  const periodS = 1 / beat;
  const heardHz = noteFrequency(lowerHz, higherHz);

  return {
    subject: 'Beats',
    context: `Two guitar strings are plucked together. One vibrates at $${lowerHz}\\,\\text{Hz}$ and the other at $${higherHz}\\,\\text{Hz}$. A microphone records the sound. The graph shows the microphone signal against time, with the dashed lines joining the peaks of the waves. The time between two neighbouring loud moments is $T$.`,
    figure: <BeatsFigure />,
    parts: [
      {
        question: 'Calculate the beat frequency.',
        model: `$f_{\\text{beat}} = |f_2 - f_1| = ${higherHz} - ${lowerHz} = ${texNumber(beat, 3)}\\,\\text{Hz}$`,
        lines: 3,
      },
      {
        question: 'Calculate the time $T$ between two neighbouring loud moments.',
        model: `$T = \\dfrac{1}{f_{\\text{beat}}} = \\dfrac{1}{${texNumber(beat, 3)}} = ${texNumber(periodS, 3)}\\,\\text{s}$`,
        lines: 3,
      },
      {
        question: 'Explain fully why the listener hears a loudness that rises and falls, and state the pitch heard.',
        model: `The two frequencies are slightly different, so the waves keep changing how they line up. When a crest from one string meets a crest from the other they are **in phase** and add: **loud**. Half a beat period later a crest meets a trough, they are **in antiphase** and cancel: **quiet**. The faster wave gains one whole cycle on the slower one every $${texNumber(periodS, 3)}\\,\\text{s}$, which is why the loud moments repeat at $${texNumber(beat, 3)}\\,\\text{Hz}$. The pitch heard is the mean of the two frequencies, $${texNumber(heardHz, 3)}\\,\\text{Hz}$.`,
        lines: 7,
      },
    ],
    points: [
      { level: 'A', text: `Beat frequency $= ${texNumber(beat, 3)}\\,\\text{Hz}$.` },
      { level: 'A', text: `$T = ${texNumber(periodS, 3)}\\,\\text{s}$.` },
      { level: 'M', text: 'The frequencies differ slightly, so the waves move in and out of phase.' },
      { level: 'M', text: 'In phase they add (loud); in antiphase they cancel (quiet).' },
      { level: 'E', text: `The waves are back in phase once per beat period, so loudness repeats at the difference frequency; the pitch heard is the mean, $${texNumber(heardHz, 3)}\\,\\text{Hz}$.` },
    ],
  };
};

const TUBE_LEFT = 150;
const TUBE_RIGHT = 210;
const TUBE_TOP_Y = 50;
const TUBE_BOTTOM_Y = 230;
const WATER_Y = 150;

const ResonanceTubeFigure = () => (
  <Diagram width={420} height={260} label="A tall tube open at the top with water in the bottom. A vibrating tuning fork is held above the open end. The length of the air column from the open end down to the water surface is L1.">
    <line x1={TUBE_LEFT} y1={TUBE_TOP_Y} x2={TUBE_LEFT} y2={TUBE_BOTTOM_Y} stroke="currentColor" strokeWidth={3} />
    <line x1={TUBE_RIGHT} y1={TUBE_TOP_Y} x2={TUBE_RIGHT} y2={TUBE_BOTTOM_Y} stroke="currentColor" strokeWidth={3} />
    <line x1={TUBE_LEFT} y1={TUBE_BOTTOM_Y} x2={TUBE_RIGHT} y2={TUBE_BOTTOM_Y} stroke="currentColor" strokeWidth={3} />
    <line x1={TUBE_LEFT} y1={WATER_Y} x2={TUBE_RIGHT} y2={WATER_Y} stroke="currentColor" strokeWidth={1.6} strokeDasharray="5 3" />
    <Label x={TUBE_RIGHT + 12} y={(WATER_Y + TUBE_BOTTOM_Y) / 2} anchor="start">
      water
    </Label>
    <line x1={172} y1={22} x2={172} y2={42} stroke="currentColor" strokeWidth={3} />
    <line x1={188} y1={22} x2={188} y2={42} stroke="currentColor" strokeWidth={3} />
    <Label x={180} y={14}>
      tuning fork
    </Label>
    <Measure from={[250, TUBE_TOP_Y]} to={[250, WATER_Y]} label="L1" side="right" />
  </Diagram>
);

const roundToMm = (metres: number) => Math.round(metres * 1000) / 1000;

const resonanceTube: WorksheetTemplate = (random) => {
  const frequency = pick(TUNING_FORK_FREQUENCIES_HZ, random);
  const trueWavelength = WAVE_SPEED / frequency;
  const firstM = roundToMm(trueWavelength / 4 - END_CORRECTION_M);
  const secondM = roundToMm((3 * trueWavelength) / 4 - END_CORRECTION_M);
  const wavelength = 2 * (secondM - firstM);
  const speed = frequency * wavelength;

  return {
    subject: 'Resonance in a tube',
    context: `A student holds a tuning fork of frequency $${frequency}\\,\\text{Hz}$ over a tube that is open at the top. She lowers the water level and hears the sound get loud when the air column has length $L_1 = ${texNumber(firstM, 3)}\\,\\text{m}$, and again at $L_2 = ${texNumber(secondM, 3)}\\,\\text{m}$.`,
    figure: <ResonanceTubeFigure />,
    parts: [
      {
        question: 'Use the two resonant lengths to calculate the wavelength of the sound.',
        model: `Neighbouring resonances are half a wavelength apart: $\\lambda = 2(L_2 - L_1) = 2 \\times (${texNumber(secondM, 3)} - ${texNumber(firstM, 3)}) = ${texNumber(wavelength, 3)}\\,\\text{m}$.`,
        lines: 4,
      },
      {
        question: 'Calculate the speed of sound in the air.',
        model: `$v = f\\lambda = ${frequency} \\times ${texNumber(wavelength, 3)} = ${texNumber(speed, 3)}\\,\\text{m s}^{-1}$`,
        lines: 3,
      },
      {
        question: `The student first tries $\\lambda = 4L_1 = ${texNumber(4 * firstM, 3)}\\,\\text{m}$. Explain fully why this is smaller than the wavelength from part (a), and why using $L_2 - L_1$ is better.`,
        model: `The water surface is a displacement node and the open end is close to a displacement antinode, a quarter of a wavelength apart. The antinode forms slightly **beyond** the open end, so the air column is a little shorter than $\\tfrac{1}{4}\\lambda$, and $4L_1$ comes out too small. Both $L_1$ and $L_2$ are short by the same amount, so that amount cancels in $L_2 - L_1$, which is exactly half a wavelength.`,
        lines: 6,
      },
    ],
    points: [
      { level: 'A', text: `Wavelength $\\lambda = ${texNumber(wavelength, 3)}\\,\\text{m}$.` },
      { level: 'A', text: `Speed of sound $v = ${texNumber(speed, 3)}\\,\\text{m s}^{-1}$.` },
      { level: 'M', text: 'Successive resonances are half a wavelength apart: $L_2 - L_1 = \\lambda/2$.' },
      { level: 'M', text: 'The antinode forms slightly beyond the open end, so $L_1$ is less than $\\lambda/4$.' },
      { level: 'E', text: 'Both lengths are short by the same amount, which cancels in $L_2 - L_1$; $4L_1$ keeps the error, so it is too small.' },
    ],
  };
};

export const standingTopicTemplates = [...standingTemplates, beats, resonanceTube] as const;

export const standingTopicQuestions = oneQuestionEach(standingTopicTemplates);
