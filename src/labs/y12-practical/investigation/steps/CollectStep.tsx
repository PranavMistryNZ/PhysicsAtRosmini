import Accordion from '@mui/material/Accordion';
import AccordionDetails from '@mui/material/AccordionDetails';
import AccordionSummary from '@mui/material/AccordionSummary';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { useState } from 'react';
import { Note } from '../../../../components/content/Note';
import { RangeTrap } from '../../RangeTrap';
import { TrolleySim } from '../../TrolleySim';
import { MAX_REPEATS, rangeIssue } from '../collect';
import { parseNumber } from '../marking';
import { SelectField } from '../SelectField';
import type { StepProps } from '../StepProps';
import type { InvestigationState } from '../types';

/** Everything worked out from the readings goes when the readings are taken again. */
const RETAKE_RESET: Partial<InvestigationState> = {
  collected: false,
  excluded: [],
  shape: undefined,
  transform: undefined,
  gradient: undefined,
  gradientUnit: undefined,
  constant: undefined,
};

const REPEAT_OPTIONS = Array.from({ length: MAX_REPEATS }, (_, index): readonly [string, string] => [String(index + 1), String(index + 1)]);

const STACK = { display: 'grid', gap: 2 } as const;

export const CollectStep = ({ state, experiment, update }: StepProps) => {
  const [draft, setDraft] = useState('');
  const { aim, equipment, method, iv, range, ivPlaces } = experiment;
  const issue = rangeIssue(experiment, state.ivValues);

  const draftValue = parseNumber(draft);
  const newValue = draftValue === undefined ? undefined : Number(draftValue.toFixed(ivPlaces));
  const canAdd = newValue !== undefined && newValue >= range.min && newValue <= range.max && !state.ivValues.includes(newValue);

  const change = (patch: Partial<InvestigationState>) => {
    if (state.collected && !window.confirm('Changing this means taking your readings again. Carry on?')) return;

    update({ ...patch, ...RETAKE_RESET });
  };

  const add = () => {
    if (newValue === undefined) return;

    change({ ivValues: [...state.ivValues, newValue].sort((first, second) => first - second) });
    setDraft('');
  };

  return (
    <Box sx={STACK}>
      <Box>
        <Typography>
          <strong>Aim:</strong> {aim}
        </Typography>
        <Typography variant="subtitle2" sx={{ mt: 1 }}>
          Equipment
        </Typography>
        <Box component="ul" sx={{ my: 0 }}>
          {equipment.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </Box>
        <Typography variant="subtitle2" sx={{ mt: 1 }}>
          Method
        </Typography>
        <Box component="ol" sx={{ my: 0 }}>
          {method.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </Box>
      </Box>

      <Box sx={STACK}>
        <Typography variant="subtitle2">
          Values of {iv.name} {iv.symbol} ({iv.unit}) to test
        </Typography>
        <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
          {state.ivValues.map((value) => (
            <Chip key={value} label={`${value.toFixed(ivPlaces)} ${iv.unit}`} onDelete={() => change({ ivValues: state.ivValues.filter((other) => other !== value) })} />
          ))}
        </Box>
        <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', alignItems: 'flex-start' }}>
          <TextField size="small" label={`New value (${iv.unit})`} value={draft} onChange={(event) => setDraft(event.target.value)} helperText={`From ${range.min} to ${range.max} ${iv.unit}`} />
          <Button variant="outlined" onClick={add} disabled={!canAdd}>
            Add value
          </Button>
        </Box>
        <Box>
          <SelectField label="Repeats of each value" value={String(state.repeats)} options={REPEAT_OPTIONS} onChange={(repeats) => change({ repeats: Number(repeats) })} />
        </Box>
        {issue && <Note role="status">{issue}</Note>}
        <Box>
          <Button variant="contained" onClick={() => update({ collected: true })} disabled={issue !== undefined || state.collected}>
            {state.collected ? 'Readings taken' : 'Take readings'}
          </Button>
        </Box>
      </Box>

      <Accordion slotProps={{ transition: { unmountOnExit: true } }}>
        <AccordionSummary>Why the range matters</AccordionSummary>
        <AccordionDetails>
          <RangeTrap />
        </AccordionDetails>
      </Accordion>
      {experiment.id === 'trolley' && (
        <Accordion slotProps={{ transition: { unmountOnExit: true } }}>
          <AccordionSummary>Time a run yourself</AccordionSummary>
          <AccordionDetails>
            <TrolleySim />
          </AccordionDetails>
        </Accordion>
      )}
    </Box>
  );
};
