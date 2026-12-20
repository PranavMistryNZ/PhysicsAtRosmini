import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Step from '@mui/material/Step';
import StepButton from '@mui/material/StepButton';
import Stepper from '@mui/material/Stepper';
import Typography from '@mui/material/Typography';
import type { ComponentType } from 'react';
import { Note } from '../../../components/content/Note';
import { usePersistentState } from '../../../progress/usePersistentState';
import { INVESTIGATION_KEY, newInvestigation, parseInvestigation } from '../storage';
import { makeRun, rangeIssue } from './collect';
import { EXPERIMENTS, experimentById } from './experiments';
import { marksEarned } from './marking';
import { MarkSheet } from './MarkSheet';
import { SelectField } from './SelectField';
import type { RunStepProps, StepProps } from './StepProps';
import { AccuracyStep } from './steps/AccuracyStep';
import { CollectStep } from './steps/CollectStep';
import { ConcludeStep } from './steps/ConcludeStep';
import { DISCUSS_IDS, DiscussStep } from './steps/DiscussStep';
import { GradientStep } from './steps/GradientStep';
import { LineariseStep } from './steps/LineariseStep';
import { PlanStep } from './steps/PlanStep';
import { RawGraphStep } from './steps/RawGraphStep';
import { ReportStep } from './steps/ReportStep';
import { ResultsStep } from './steps/ResultsStep';
import type { Experiment, ExperimentId, InvestigationState, StepId } from './types';

const START = newInvestigation('trolley', 1);

const STEPS: readonly { readonly id: StepId; readonly label: string }[] = [
  { id: 'plan', label: 'Plan' },
  { id: 'accuracy', label: 'Accuracy' },
  { id: 'collect', label: 'Collect' },
  { id: 'results', label: 'Results' },
  { id: 'raw', label: 'Raw graph' },
  { id: 'linearise', label: 'Straighten' },
  { id: 'gradient', label: 'Gradient' },
  { id: 'conclude', label: 'Conclude' },
  { id: 'discuss', label: 'Discuss' },
  { id: 'report', label: 'Write-up' },
];

const EXPERIMENT_OPTIONS = EXPERIMENTS.map(({ id, title }): readonly [ExperimentId, string] => [id, title]);

/** Planning and taking readings need no readings. */
const SETUP_PANELS: Partial<Record<StepId, ComponentType<StepProps>>> = { plan: PlanStep, accuracy: AccuracyStep, collect: CollectStep };
const DATA_PANELS: Partial<Record<StepId, ComponentType<RunStepProps>>> = {
  results: ResultsStep,
  raw: RawGraphStep,
  linearise: LineariseStep,
  gradient: GradientStep,
  conclude: ConcludeStep,
  discuss: DiscussStep,
  report: ReportStep,
};

const RESULTS_INDEX = STEPS.findIndex(({ id }) => id === 'results');
const CONFIRM_ERASE = 'Starting again erases the work saved here. Carry on?';

/** Steps whose check passes. The results step has no check of its own, so it counts once the student has moved past it. */
const completedSteps = (state: InvestigationState, experiment: Experiment, earned: ReadonlySet<string>): ReadonlySet<StepId> => {
  const isPastResults = STEPS.findIndex(({ id }) => id === state.step) > RESULTS_INDEX;
  const done: Readonly<Record<StepId, boolean>> = {
    plan: state.iv === experiment.iv.name && earned.has('dv') && earned.has('controls'),
    accuracy: earned.has('techniques'),
    collect: state.collected && rangeIssue(experiment, state.ivValues) === undefined,
    results: isPastResults,
    raw: earned.has('relationship'),
    linearise: earned.has('transformation'),
    gradient: earned.has('gradient'),
    conclude: earned.has('equation'),
    discuss: DISCUSS_IDS.every((id) => state.selfMarked.includes(id)),
    report: false,
  };

  return new Set(STEPS.filter(({ id }) => done[id]).map(({ id }) => id));
};

export const Investigation = () => {
  const [state, setState] = usePersistentState(INVESTIGATION_KEY, parseInvestigation, START);
  const experiment = experimentById(state.experiment);

  const madeRun = makeRun(experiment, state.seed, state.ivValues, state.repeats);
  const run = state.collected ? madeRun : undefined;
  const earned = marksEarned(state, experiment, madeRun);
  const done = completedSteps(state, experiment, earned);

  const update = (patch: Partial<InvestigationState>) => setState((current) => ({ ...current, ...patch }));
  const stepProps = { state, experiment, update };

  const stepIndex = STEPS.findIndex(({ id }) => id === state.step);
  const goTo = (index: number) => update({ step: STEPS[index]?.id ?? state.step });

  // Adjacent seeds give similar runs, so a new investigation draws from the whole range.
  const start = (id: ExperimentId) => {
    const fresh = { ...newInvestigation(state.experiment, state.seed), step: state.step };
    const hasWork = JSON.stringify(state) !== JSON.stringify(fresh);
    if (hasWork && !window.confirm(CONFIRM_ERASE)) return;

    setState(newInvestigation(id, Math.floor(Math.random() * 2 ** 31)));
  };

  const SetupPanel = SETUP_PANELS[state.step];
  const DataPanel = DATA_PANELS[state.step];

  return (
    <Box sx={{ display: 'grid', gap: 2 }}>
      <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', alignItems: 'flex-start' }}>
        <SelectField label="Experiment" value={state.experiment} options={EXPERIMENT_OPTIONS} onChange={start} />
        <Button variant="outlined" onClick={() => start(state.experiment)}>
          Start a new investigation
        </Button>
      </Box>

      <Box sx={{ overflowX: 'auto' }}>
        <Stepper nonLinear activeStep={stepIndex} sx={{ minWidth: 760 }}>
          {STEPS.map(({ id, label }) => (
            <Step key={id} completed={done.has(id)}>
              <StepButton onClick={() => update({ step: id })}>{label}</StepButton>
            </Step>
          ))}
        </Stepper>
      </Box>

      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'minmax(0, 1fr)', lg: 'minmax(0, 1fr) 320px' }, gap: 3, alignItems: 'start' }}>
        <Box sx={{ display: 'grid', gap: 2 }}>
          <Typography variant="h5" component="h3">
            {STEPS[stepIndex]?.label}
          </Typography>
          {SetupPanel && <SetupPanel {...stepProps} />}
          {DataPanel && (run ? <DataPanel {...stepProps} run={run} /> : <Note>Take your readings in the Collect step first.</Note>)}
          <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
            <Button disabled={stepIndex === 0} onClick={() => goTo(stepIndex - 1)}>
              Back
            </Button>
            <Button variant="contained" disabled={stepIndex === STEPS.length - 1} onClick={() => goTo(stepIndex + 1)}>
              Next
            </Button>
          </Box>
        </Box>
        <MarkSheet earned={earned} />
      </Box>
    </Box>
  );
};
