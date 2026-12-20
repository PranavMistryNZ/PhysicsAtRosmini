import Box from '@mui/material/Box';
import Checkbox from '@mui/material/Checkbox';
import FormControlLabel from '@mui/material/FormControlLabel';
import FormGroup from '@mui/material/FormGroup';
import FormLabel from '@mui/material/FormLabel';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { Note } from '../../../../components/content/Note';
import { axisLabel, TRANSFORMS, transformById, transformedLabel } from '../../plotter';
import { fitRun, meanSI } from '../collect';
import { fitText, InvestigationGraph } from '../InvestigationGraph';
import { isGradientClose, parseNumber } from '../marking';
import { SelectField } from '../SelectField';
import type { RunStepProps } from '../StepProps';

const UNIT_COUNT = 4;

export const GradientStep = ({ state, experiment, run, update }: RunStepProps) => {
  const { iv, dv, ivPlaces } = experiment;
  const { transform: transformId, excluded } = state;
  const fit = transformId && fitRun(run, experiment, transformId, excluded);
  if (!transformId || !fit) return <Note>Choose how to straighten the data in the Straighten step first, and keep at least two points.</Note>;

  const transform = transformById(transformId);
  const points = run.readings.map((reading) => ({ x: transform.apply(reading.iv), y: meanSI(reading, experiment), id: reading.iv, isExcluded: excluded.includes(reading.iv) }));

  // The right unit first, so it survives the cut, then in order so its place gives nothing away.
  const rightUnit = transform.gradientUnit(dv.unit, iv.unit);
  const otherUnits = TRANSFORMS.map((other) => other.gradientUnit(dv.unit, iv.unit));
  const unitOptions = [...new Set([rightUnit, ...otherUnits])]
    .slice(0, UNIT_COUNT)
    .sort()
    .map((unit): readonly [string, string] => [unit, unit]);

  const toggleExcluded = (value: number) => update({ excluded: excluded.includes(value) ? excluded.filter((other) => other !== value) : [...excluded, value] });

  const entered = state.gradient === undefined ? undefined : parseNumber(state.gradient);
  const isNumberRight = entered !== undefined && isGradientClose(entered, fit);
  const isUnitRight = state.gradientUnit === rightUnit;

  return (
    <Box sx={{ display: 'grid', gap: 2 }}>
      <InvestigationGraph
        label={`Straight-line graph of mean ${dv.name} against ${transformedLabel(transformId, iv.name)}, with the line of best fit`}
        xTitle={axisLabel(transformedLabel(transformId, iv.symbol), transform.unit(iv.unit))}
        yTitle={axisLabel(dv.symbol, dv.unit)}
        points={points}
        fit={fit}
        onPointClick={toggleExcluded}
      />
      <Typography>
        Line of best fit: <strong>{fitText(fit)}</strong>
      </Typography>
      <Box component="fieldset" sx={{ border: 0, p: 0, m: 0 }}>
        <FormLabel component="legend">Points in the line (click a point on the graph, or untick it here, to leave out an outlier)</FormLabel>
        <FormGroup row>
          {run.readings.map(({ iv: value }) => (
            <FormControlLabel
              key={value}
              label={`${value.toFixed(ivPlaces)} ${iv.unit}`}
              control={<Checkbox checked={!excluded.includes(value)} onChange={() => toggleExcluded(value)} />}
            />
          ))}
        </FormGroup>
      </Box>
      <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', alignItems: 'flex-start' }}>
        <TextField size="small" label="Gradient" value={state.gradient ?? ''} onChange={(event) => update({ gradient: event.target.value })} />
        <SelectField label="Unit of the gradient" value={state.gradientUnit} options={unitOptions} onChange={(gradientUnit) => update({ gradientUnit })} />
      </Box>
      {isNumberRight && isUnitRight && <Note role="status">Right. The gradient and its unit match the line.</Note>}
      {entered !== undefined && !isNumberRight && <Note role="status">That is not close to the gradient of the line. Use the equation of the line above, and check which points are in it.</Note>}
      {isNumberRight && state.gradientUnit !== undefined && !isUnitRight && (
        <Note role="status">The number is right, but the unit is not. The unit of the gradient is the unit of y divided by the unit of x.</Note>
      )}
    </Box>
  );
};
