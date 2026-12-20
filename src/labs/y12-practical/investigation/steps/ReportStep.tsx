import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import { useState, type ReactNode } from 'react';
import { MathText } from '../../../../components/content/MathText';
import { SectionLink } from '../../../../components/content/SectionLink';
import { fmt } from '../../../../simulation/format';
import { transformedLabel } from '../../plotter';
import { fitRun, meanSI } from '../collect';
import { fitText } from '../InvestigationGraph';
import { ResultsTable } from '../ResultsTable';
import type { RunStepProps } from '../StepProps';
import type { WritingId } from '../types';
import { DISCUSS_IDS } from './DiscussStep';

type Section = {
  readonly heading: string;
  /** The plain text that is copied. */
  readonly body: string;
  /** Shown instead of the text when the section has maths or a table. */
  readonly content?: ReactNode;
};

const DISCUSSION_HEADINGS: Readonly<Record<Exclude<WritingId, 'comparison'>, string>> = {
  rangeLimits: 'Limits of the range',
  controlInDepth: 'A control variable',
  techniques: 'Techniques to improve accuracy',
  unexpected: 'Unexpected results',
  difficulties: 'Difficulties',
  physics: 'The physics',
};

const NOT_WRITTEN = '(not written yet)';

const reportSections = ({ state, experiment, run }: Pick<RunStepProps, 'state' | 'experiment' | 'run'>): readonly Section[] => {
  const { aim, equipment, method, iv, dv, constant, theoryTex, recorded } = experiment;
  const fit = state.transform && fitRun(run, experiment, state.transform, state.excluded);
  const writing = (id: WritingId) => state.writing[id]?.trim() || NOT_WRITTEN;

  const resultRows = run.readings.map((reading) => [reading.iv.toFixed(experiment.ivPlaces), ...reading.raw.map((value) => value.toFixed(recorded.places)), fmt(meanSI(reading, experiment))].join('\t'));
  const resultHeader = [`${iv.name} (${iv.unit})`, ...Array.from({ length: state.repeats }, (_, index) => `repeat ${index + 1} (${recorded.unit})`), `mean ${dv.name} (${dv.unit})`].join('\t');

  const analysis =
    state.transform && fit
      ? [
          `Straight-line graph: ${dv.name} against ${transformedLabel(state.transform, iv.name)}.`,
          `Line of best fit: ${fitText(fit)}.`,
          `Gradient: ${state.gradient ?? '?'} ${state.gradientUnit ?? ''}`.trim(),
          `${constant.name} (${constant.symbol}): ${state.constant ?? '?'} ${constant.unit}`,
        ]
      : ['Not done yet.'];

  return [
    { heading: 'Aim', body: aim },
    { heading: 'Equipment', body: equipment.map((item) => `- ${item}`).join('\n') },
    { heading: 'Theory', body: theoryTex, content: <MathText>{`$${theoryTex}$`}</MathText> },
    { heading: 'Method', body: method.map((step, index) => `${index + 1}. ${step}`).join('\n') },
    { heading: 'Results', body: [resultHeader, ...resultRows].join('\n'), content: <ResultsTable experiment={experiment} run={run} showMean /> },
    { heading: 'Analysis', body: analysis.join('\n') },
    { heading: 'Conclusion', body: writing('comparison') },
    { heading: 'Discussion', body: DISCUSS_IDS.map((id) => `${DISCUSSION_HEADINGS[id]}: ${writing(id)}`).join('\n\n') },
  ];
};

export const ReportStep = ({ state, experiment, run }: RunStepProps) => {
  const [copyStatus, setCopyStatus] = useState<string>();
  const sections = reportSections({ state, experiment, run });
  const canCopy = 'clipboard' in navigator;

  const copy = () => {
    const text = sections.map(({ heading, body }) => `${heading}\n${body}`).join('\n\n');
    navigator.clipboard.writeText(text).then(
      () => setCopyStatus('Copied.'),
      () => setCopyStatus('Could not copy. Select the text and copy it yourself.'),
    );
  };

  return (
    <Box sx={{ display: 'grid', gap: 2 }}>
      <Typography>
        This is your write-up so far. Hand-drawn graphs and your own measurements are still needed for the real thing.{' '}
        <SectionLink to="nonlin/writeup">See the model write-up →</SectionLink>
      </Typography>
      {canCopy && (
        <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
          <Button variant="contained" onClick={copy}>
            Copy write-up
          </Button>
          {copyStatus && <Typography role="status">{copyStatus}</Typography>}
        </Box>
      )}
      {sections.map(({ heading, body, content }) => (
        <Box key={heading}>
          <Typography variant="h6" component="h3">
            {heading}
          </Typography>
          {content ?? <Typography sx={{ whiteSpace: 'pre-line' }}>{body}</Typography>}
        </Box>
      ))}
    </Box>
  );
};
