import Box from '@mui/material/Box';
import { Note } from '../../../../components/content/Note';
import { fmt } from '../../../../simulation/format';
import { ResultsTable } from '../ResultsTable';
import { SelectField } from '../SelectField';
import type { RunStepProps } from '../StepProps';

const OTHER_FACTORS = [1, 10, 0.1, 1000, 0.001, 0.01, 100];
const FACTOR_COUNT = 4;

export const ResultsStep = ({ state, experiment, run, update }: RunStepProps) => {
  const { recorded, dv } = experiment;

  if (recorded.toSI === 1) {
    return (
      <Box sx={{ display: 'grid', gap: 2 }}>
        <Note>
          These are the readings as you wrote them down. They are already in {dv.unit}, the SI unit, so the last column is the mean of your repeats.
        </Note>
        <ResultsTable experiment={experiment} run={run} showMean />
      </Box>
    );
  }

  // The right factor first, so it survives the cut, then in order of size so its place gives nothing away.
  const factors = [...new Set([recorded.toSI, ...OTHER_FACTORS])].slice(0, FACTOR_COUNT).sort((first, second) => first - second);
  const options = factors.map((factor): readonly [string, string] => [String(factor), `multiply by ${fmt(factor)}`]);
  const { unitFactor } = state;
  const isConverted = unitFactor === String(recorded.toSI);

  return (
    <Box sx={{ display: 'grid', gap: 2 }}>
      <Note>
        These are the readings as you wrote them down, in {recorded.unit}. Graphs and equations use SI units, so convert them to {dv.unit} first.
      </Note>
      <ResultsTable experiment={experiment} run={run} showMean={isConverted} />
      <Box>
        <SelectField label={`Convert ${recorded.unit} to ${dv.unit}`} value={unitFactor} options={options} onChange={(picked) => update({ unitFactor: picked })} />
      </Box>
      {unitFactor !== undefined && !isConverted && <Note role="status">Not quite. Work out what one {recorded.unit} is in {dv.unit}, then multiply by it.</Note>}
      {isConverted && <Note role="status">Right. The last column is the mean of your repeats in {dv.unit}.</Note>}
    </Box>
  );
};
