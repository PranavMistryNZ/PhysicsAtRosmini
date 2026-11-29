import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import LinearProgress from '@mui/material/LinearProgress';
import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';
import Typography from '@mui/material/Typography';
import { visuallyHidden } from '@mui/utils';
import type { Completed } from './completed';
import { rearrangeFormulas, standardLabels, standardNames, type RearrangeFormula, type RearrangeStandard } from './formulas';
import type { StandardChoice } from './selection';

type FormulaSidebarProps = {
  readonly standard: StandardChoice;
  readonly formulas: readonly RearrangeFormula[];
  readonly currentId: string;
  readonly completed: Completed;
  readonly onStandard: (standard: StandardChoice) => void;
  readonly onOpen: (formula: RearrangeFormula) => void;
  readonly onReset: () => void;
};

const SWITCH_ORDER: readonly RearrangeStandard[] = ['91170', '91171', '91173'];

export const FormulaSidebar = ({ standard, formulas, currentId, completed, onStandard, onOpen, onReset }: FormulaSidebarProps) => {
  const doneCount = rearrangeFormulas.filter(({ id }) => completed[id]).length;
  const groups = [...new Set(formulas.map((formula) => formula.standard))].map((groupStandard) => ({
    standard: groupStandard,
    formulas: formulas.filter((formula) => formula.standard === groupStandard),
  }));

  return (
    <Box component="aside" aria-label="Formula list" sx={{ display: 'flex', flexDirection: 'column', gap: 1, position: { md: 'sticky' }, top: 12 }}>
      <ToggleButtonGroup
        exclusive
        size="small"
        aria-label="Standard"
        value={standard}
        onChange={(_event, chosen: StandardChoice | null) => chosen && onStandard(chosen)}
        sx={{ flexWrap: 'wrap', gap: 0.75, '& .MuiToggleButtonGroup-grouped': { border: 1, borderColor: 'divider', borderRadius: 1, m: 0 } }}
      >
        {SWITCH_ORDER.map((id) => (
          <ToggleButton key={id} value={id}>
            {standardNames[id]}
          </ToggleButton>
        ))}
        <ToggleButton value="all">All</ToggleButton>
      </ToggleButtonGroup>

      <LinearProgress variant="determinate" value={(100 * doneCount) / rearrangeFormulas.length} aria-label="Formulas done" sx={{ height: 8, borderRadius: 4 }} />
      <Typography sx={{ fontSize: 13, color: 'text.secondary' }}>
        {doneCount} of {rearrangeFormulas.length} done
      </Typography>

      <Box sx={{ maxHeight: { md: '60vh' }, overflow: 'auto', pr: 0.5 }}>
        {groups.map((group) => (
          <Box key={group.standard} component="section" aria-label={standardLabels[group.standard]}>
            {standard === 'all' ? (
              <Typography component="h3" sx={{ mt: 0.75, fontSize: 12, fontWeight: 700, color: 'text.secondary' }}>
                {standardLabels[group.standard]}
              </Typography>
            ) : null}
            <Box component="ul" sx={{ m: 0, p: 0, listStyle: 'none', display: 'flex', flexDirection: { xs: 'row', md: 'column' }, flexWrap: 'wrap', gap: 0.5 }}>
              {group.formulas.map((formula) => (
                <li key={formula.id}>
                  <Button
                    fullWidth
                    variant={formula.id === currentId ? 'contained' : 'outlined'}
                    color={formula.id === currentId ? 'primary' : 'inherit'}
                    aria-current={formula.id === currentId ? 'true' : undefined}
                    onClick={() => onOpen(formula)}
                    sx={{ justifyContent: 'flex-start', gap: 1, textAlign: 'left', textTransform: 'none', fontSize: { xs: 12, md: 14 } }}
                  >
                    <Box component="span" aria-hidden sx={{ width: '1.1em', flex: 'none', fontWeight: 700, color: formula.id === currentId ? 'inherit' : 'tone.excellence' }}>
                      {completed[formula.id] ? '✓' : ''}
                    </Box>
                    {formula.name}
                    {completed[formula.id] ? <span style={visuallyHidden}>, done</span> : null}
                  </Button>
                </li>
              ))}
            </Box>
          </Box>
        ))}
      </Box>

      <Button variant="outlined" size="small" onClick={onReset}>
        Reset my progress
      </Button>
    </Box>
  );
};
