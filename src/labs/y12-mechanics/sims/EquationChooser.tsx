import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';
import Typography from '@mui/material/Typography';
import { useState } from 'react';
import { MathText } from '../../../components/content/MathText';

type Missing = 'd' | 'vf' | 'a' | 't' | 'vi';

const CHOICES: readonly { readonly missing: Missing; readonly label: string; readonly equation: string; readonly advice: string }[] = [
  { missing: 'd', label: 'd', equation: 'v_f = v_i + at', advice: 'No displacement. Use it when d is neither given nor wanted.' },
  { missing: 'vf', label: '$v_{f}$', equation: 'd = v_it + \\tfrac{1}{2}at^2', advice: 'No final velocity. The usual choice for free fall from rest and for projectile flight times.' },
  { missing: 'a', label: 'a', equation: 'd = \\tfrac{1}{2}(v_i + v_f)t', advice: 'No acceleration. Displacement = average velocity × time.' },
  { missing: 't', label: 't', equation: 'v_f^2 = v_i^2 + 2ad', advice: 'No time. Use it for stopping distances and maximum heights.' },
  { missing: 'vi', label: '$v_{i}$', equation: 'd = v_ft - \\tfrac{1}{2}at^2', advice: "No initial velocity. This one isn't in the resource booklet, so it's usually easier to find $v_i$ first with another equation." },
];

export const EquationChooser = () => {
  const [missing, setMissing] = useState<Missing>('t');
  const choice = CHOICES.find((each) => each.missing === missing) ?? CHOICES[0];

  return (
    <div>
      <ToggleButtonGroup exclusive size="small" aria-label="Quantity left out" value={missing} onChange={(_event, next: Missing | null) => next && setMissing(next)} sx={{ flexWrap: 'wrap', mb: 1 }}>
        {CHOICES.map(({ missing: value, label }) => (
          <ToggleButton key={value} value={value}>
            <MathText>{label}</MathText>
          </ToggleButton>
        ))}
      </ToggleButtonGroup>
      {choice && (
        <div aria-live="polite">
          <Typography sx={{ fontSize: 12, color: 'text.secondary' }}>Use this equation</Typography>
          <Typography component="div" sx={{ fontSize: 18 }}>
            <MathText>{`$${choice.equation}$`}</MathText>
          </Typography>
          <Typography component="div" sx={{ fontSize: 13 }}>
            <MathText>{choice.advice}</MathText>
          </Typography>
        </div>
      )}
    </div>
  );
};
