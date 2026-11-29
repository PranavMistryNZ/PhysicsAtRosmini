import Button from '@mui/material/Button';
import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';
import Typography from '@mui/material/Typography';
import { useState } from 'react';
import { SORT_ITEMS } from './vectorMaths';

const KINDS = [
  [false, 'Scalar'],
  [true, 'Vector'],
] as const;

export const ScalarVectorSorter = () => {
  const [answers, setAnswers] = useState<Readonly<Record<string, boolean>>>({});
  const done = Object.keys(answers).length;
  const right = SORT_ITEMS.filter(({ name, isVector }) => answers[name] === isVector).length;

  return (
    <div>
      {SORT_ITEMS.map(({ name, isVector, why }) => {
        const chosen = answers[name];
        const isAnswered = chosen !== undefined;
        const isRight = chosen === isVector;

        return (
          <div key={name} style={{ display: 'grid', gap: 4, padding: '6px 0' }}>
            <div style={{ display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
              <strong style={{ minWidth: 120 }}>{name}</strong>
              <ToggleButtonGroup exclusive size="small" aria-label={`Is ${name} a scalar or a vector`} value={chosen ?? null} onChange={(_event, next: boolean | null) => next !== null && setAnswers((before) => ({ ...before, [name]: next }))}>
                {KINDS.map(([kind, label]) => (
                  <ToggleButton key={label} value={kind} disabled={isAnswered} sx={isAnswered && kind === isVector ? { '&.Mui-disabled': { color: 'success.main', borderColor: 'success.main' } } : undefined}>
                    {label}
                  </ToggleButton>
                ))}
              </ToggleButtonGroup>
            </div>
            {isAnswered && (
              <Typography role="status" sx={{ fontSize: 13 }}>
                <strong style={{ color: isRight ? 'var(--mui-palette-success-main)' : 'var(--mui-palette-error-main)' }}>{isRight ? 'Yes.' : `No, it's a ${isVector ? 'vector' : 'scalar'}.`}</strong> {why}
              </Typography>
            )}
          </div>
        );
      })}
      <div style={{ display: 'flex', gap: 12, alignItems: 'center', marginTop: 8 }}>
        <span aria-live="polite">{`${done} of ${SORT_ITEMS.length} sorted · ${right} correct`}</span>
        <Button size="small" variant="outlined" onClick={() => setAnswers({})}>Start again</Button>
      </div>
    </div>
  );
};
