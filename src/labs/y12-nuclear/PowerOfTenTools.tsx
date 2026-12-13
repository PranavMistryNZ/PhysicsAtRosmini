import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import { useState } from 'react';
import { MathText } from '../../components/content/MathText';
import { SegmentedControl } from '../../simulation/SegmentedControl';
import { ESTIMATES, KEY_PRESSES, UNTIDY_EXAMPLES, isTidy, movePoint, plainNumber, powerLabel, texForm, tidy, type Estimate, type StandardForm } from './powersOfTen';

const EstimateQuestion = ({ estimate }: { readonly estimate: Estimate }) => {
  const [chosen, setChosen] = useState<number | undefined>();

  return (
    <Box>
      <Typography>{estimate.question}</Typography>
      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, my: 1 }}>
        {estimate.options.map(([power, label]) => (
          <Button key={power} size="small" sx={{ textTransform: 'none' }} variant={chosen === power ? 'contained' : 'outlined'} onClick={() => setChosen(power)}>
            <MathText>{label}</MathText>
          </Button>
        ))}
      </Box>
      {chosen !== undefined && (
        <Typography component="div" sx={{ fontSize: 14 }}>
          <MathText>{`${chosen === estimate.answerPower ? '**Yes.**' : '**Check again.**'} ${estimate.reason}`}</MathText>
        </Typography>
      )}
    </Box>
  );
};

/** Pick the power of ten before calculating, so a slip of a few powers stands out. */
export const EstimateFirst = () => (
  <Box sx={{ display: 'grid', gap: 2 }}>
    {ESTIMATES.map((estimate) => (
      <EstimateQuestion key={estimate.id} estimate={estimate} />
    ))}
  </Box>
);

const LADDER_REACH = 4;
const UNTIDY_HELP = 'Move the point until there is one digit before it. Each place left adds 1 to the power; each place right takes 1 off.';
const TIDY_HELP = 'Standard form: one digit before the point.';

const exampleLabel = ({ front, power }: StandardForm) => `${plainNumber(front)} × ${powerLabel(power)}`;

const EXAMPLE_OPTIONS = UNTIDY_EXAMPLES.map((example, index) => [String(index), exampleLabel(example)] as const);

/** Move the point and watch the power change, while the value stays the same. */
export const PowerLadder = () => {
  const [exampleIndex, setExampleIndex] = useState(0);
  const start = UNTIDY_EXAMPLES[exampleIndex] ?? UNTIDY_EXAMPLES[0];
  const [form, setForm] = useState<StandardForm>(start);
  const powers = Array.from({ length: 2 * LADDER_REACH + 1 }, (_, step) => start.power - LADDER_REACH + step);

  const chooseExample = (choice: string) => {
    const index = Number(choice);
    setExampleIndex(index);
    setForm(UNTIDY_EXAMPLES[index] ?? form);
  };

  return (
    <Box sx={{ display: 'grid', gap: 1.5 }}>
      <SegmentedControl label="Example number" value={String(exampleIndex)} options={EXAMPLE_OPTIONS} onChange={chooseExample} />
      <Typography component="div" aria-live="polite" sx={{ fontSize: 28 }}>
        <MathText>{`$${texForm(form)}$`}</MathText>
      </Typography>
      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
        <Button variant="outlined" size="small" onClick={() => setForm(movePoint(form, 1))}>
          Move the point left
        </Button>
        <Button variant="outlined" size="small" onClick={() => setForm(movePoint(form, -1))}>
          Move the point right
        </Button>
      </Box>
      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
        {powers.map((power) => (
          <Box
            key={power}
            aria-current={power === form.power ? 'true' : undefined}
            sx={{
              px: 1,
              py: 0.5,
              border: 1,
              borderColor: power === form.power ? 'primary.main' : 'divider',
              borderRadius: 1,
              bgcolor: power === form.power ? 'primary.main' : 'transparent',
              color: power === form.power ? 'primary.contrastText' : 'text.primary',
              fontSize: 14,
            }}
          >
            {powerLabel(power)}
          </Box>
        ))}
      </Box>
      <Typography>{isTidy(form) ? TIDY_HELP : UNTIDY_HELP}</Typography>
      <Typography component="div" sx={{ fontSize: 14 }}>
        <MathText>{`Same value: $${texForm(tidy(form))}$`}</MathText>
      </Typography>
    </Box>
  );
};

/** The key presses for the fusion energy, with the display after each one. */
export const CalculatorKeys = () => {
  const answer = KEY_PRESSES[KEY_PRESSES.length - 1]?.display;

  return (
    <Box sx={{ display: 'grid', gap: 1.5 }}>
      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
        {KEY_PRESSES.map(({ key, display }) => (
          <Box key={`${key}-${display}`} sx={{ maxWidth: 170 }}>
            <Box sx={{ border: 1, borderColor: 'divider', borderRadius: 1, px: 1.5, py: 0.5, fontFamily: 'monospace', textAlign: 'center' }}>{key}</Box>
            <Typography sx={{ fontFamily: 'monospace', fontSize: 12, color: 'text.secondary', overflowWrap: 'anywhere' }}>{display}</Typography>
          </Box>
        ))}
      </Box>
      <Typography>
        Answer: <strong>{answer} J</strong>
      </Typography>
    </Box>
  );
};
