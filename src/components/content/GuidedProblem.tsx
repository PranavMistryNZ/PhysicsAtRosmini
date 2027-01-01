import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { useState } from 'react';
import { parseQuantity } from '../../simulation/texNumber';
import { MathText } from './MathText';

/** One step of a guided problem. Strings may hold $...$ maths. */
export type GuidedStep = {
  /** What to work out in this step. */
  readonly prompt: string;
  /** Which idea or equation to use, shown on request. */
  readonly hint: string;
  /** The number the step should give, in `unit`. */
  readonly answer: number;
  /** Shown after the answer box, such as "J" or "eV". */
  readonly unit: string;
  /** The finished working, shown once the step is right or revealed. */
  readonly working: string;
};

export type GuidedProblemData = {
  readonly question: string;
  /** The known quantities, already in SI units where that matters. */
  readonly given: readonly string[];
  readonly find: string;
  readonly steps: readonly GuidedStep[];
};

export type GuidedProblemProps = {
  /** Builds a problem with fresh numbers. */
  readonly createProblem: () => GuidedProblemData;
};

/** An answer within this share of the expected value counts as right, so rounding in earlier steps is forgiven. */
export const TOLERANCE = 0.02;

/** Factors that turn a right answer into a typical slip, and what each slip means. */
const SLIPS: readonly (readonly [number, string])[] = [
  [1.6e-19, 'Your answer is $1.60 \\times 10^{-19}$ times too small. Check whether this step wants joules or electronvolts.'],
  [1 / 1.6e-19, 'Your answer is $1.60 \\times 10^{-19}$ times too big. Check whether this step wants joules or electronvolts.'],
  [1e-9, 'Your answer is out by a factor of $10^{9}$. Did you change nanometres into metres?'],
  [1e9, 'Your answer is out by a factor of $10^{9}$. Did you change nanometres into metres?'],
];

export type StepVerdict = { readonly isRight: boolean; readonly message: string };

const isClose = (value: number, target: number) => Math.abs(value - target) <= Math.abs(target) * TOLERANCE;

/** Marks one typed answer: right, a recognised slip, or wrong. */
export const markStep = (typed: string, answer: number): StepVerdict => {
  const value = parseQuantity(typed);

  if (Number.isNaN(value)) return { isRight: false, message: 'Type a number, such as 3.98e-19 or 2.49.' };
  if (isClose(value, answer)) return { isRight: true, message: 'Correct.' };
  if (isClose(-value, answer)) return { isRight: false, message: 'Right size, wrong sign.' };

  const slip = SLIPS.find(([factor]) => isClose(value, answer * factor));

  return { isRight: false, message: slip ? slip[1] : 'Not quite. Open the hint, or check your substitution and units.' };
};

type StepState = { readonly typed: string; readonly verdict?: StepVerdict; readonly showHint: boolean; readonly revealed: boolean };

const EMPTY_STEP: StepState = { typed: '', showHint: false, revealed: false };

const isDone = (state: StepState) => state.revealed || state.verdict?.isRight === true;

/** A problem broken into steps. Each step is checked as it is answered, and the next one opens when it is done. Nothing is saved. */
export const GuidedProblem = ({ createProblem }: GuidedProblemProps) => {
  const [problem, setProblem] = useState(createProblem);
  const [states, setStates] = useState<readonly StepState[]>(() => problem.steps.map(() => EMPTY_STEP));

  const newProblem = () => {
    const next = createProblem();
    setProblem(next);
    setStates(next.steps.map(() => EMPTY_STEP));
  };

  const update = (index: number, change: Partial<StepState>) => setStates((current) => current.map((state, i) => (i === index ? { ...state, ...change } : state)));

  const openCount = states.findIndex((state) => !isDone(state));
  const visibleSteps = openCount === -1 ? problem.steps.length : openCount + 1;
  const isFinished = openCount === -1;

  return (
    <Box sx={{ my: 1.5, p: 2, bgcolor: 'surface.raised', borderLeft: '5px solid var(--topic)', borderRadius: 1.5 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 1 }}>
        <Typography sx={{ fontWeight: 700 }}>
          <MathText>{problem.question}</MathText>
        </Typography>
        <Button variant="contained" size="small" onClick={newProblem} sx={{ flexShrink: 0 }}>
          New numbers
        </Button>
      </Box>

      <Typography component="div" sx={{ mt: 1 }}>
        <strong>1. What do you know?</strong>
        <Box component="ul" sx={{ pl: 2.5, my: 0.5 }}>
          {problem.given.map((item) => (
            <li key={item}>
              <MathText>{item}</MathText>
            </li>
          ))}
        </Box>
        <strong>2. What do you need?</strong> <MathText>{problem.find}</MathText>
      </Typography>

      <Typography sx={{ mt: 1.5, fontWeight: 700 }}>3. Work it out, one step at a time</Typography>
      {problem.steps.slice(0, visibleSteps).map((step, index) => {
        const state = states[index] ?? EMPTY_STEP;
        const done = isDone(state);
        const check = () => update(index, { verdict: markStep(state.typed, step.answer) });
        const workingLead = state.revealed && state.verdict?.isRight !== true ? 'Worked step: ' : 'Correct. ';
        const doneStatus = (
          <>
            {workingLead}
            <MathText>{step.working}</MathText>
          </>
        );
        const verdictStatus = state.verdict ? <MathText>{state.verdict.message}</MathText> : null;

        return (
          <Box key={`${problem.question}-${index}`} component="section" aria-label={`Step ${index + 1}`} sx={{ mt: 1.25, pl: 1.5, borderLeft: 2, borderColor: 'divider' }}>
            <Typography>
              <strong>Step {index + 1}.</strong> <MathText>{step.prompt}</MathText>
            </Typography>
            {done ? null : (
              <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 1, mt: 0.75 }}>
                <TextField
                  size="small"
                  label="Your answer"
                  value={state.typed}
                  onChange={(event) => update(index, { typed: event.target.value, verdict: undefined })}
                  onKeyDown={(event) => event.key === 'Enter' && check()}
                  sx={{ width: 170 }}
                />
                <Typography component="span">{step.unit}</Typography>
                <Button variant="outlined" size="small" onClick={check}>
                  Check
                </Button>
                <Button size="small" onClick={() => update(index, { showHint: !state.showHint })}>
                  {state.showHint ? 'Hide hint' : 'Hint'}
                </Button>
                <Button size="small" onClick={() => update(index, { revealed: true })}>
                  Show me
                </Button>
              </Box>
            )}
            {state.showHint && !done ? (
              <Typography sx={{ mt: 0.75, fontSize: 14, color: 'text.secondary' }}>
                <MathText>{step.hint}</MathText>
              </Typography>
            ) : null}
            {/* Always rendered, so a screen reader is already watching it when the verdict arrives. */}
            <Typography role="status" sx={{ mt: 0.75, fontSize: 14 }}>
              {done ? doneStatus : verdictStatus}
            </Typography>
          </Box>
        );
      })}

      {isFinished ? (
        <Typography sx={{ mt: 1.5 }}>
          <strong>4. Check it.</strong> Is the unit right, and is the size sensible? Then press <strong>New numbers</strong> and try again without hints.
        </Typography>
      ) : null}
    </Box>
  );
};
