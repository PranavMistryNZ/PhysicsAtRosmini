import Box from '@mui/material/Box';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { useState } from 'react';
import { MathText } from '../../components/content/MathText';
import { texNumber } from '../../simulation/texNumber';
import { solveCombination } from './circuits';

const FIELDS = ['Supply voltage (V)', 'R₁ (Ω)', 'R₂ (Ω)', 'R₃ (Ω)'];
const DEFAULT_TEXTS = ['12', '4', '6', '12'];

export const CombinationSolver = () => {
  const [texts, setTexts] = useState(DEFAULT_TEXTS);
  const [volts = NaN, r1 = NaN, r2 = NaN, r3 = NaN] = texts.map(Number.parseFloat);
  const solved = solveCombination(volts, r1, r2, r3);
  const f = texNumber;

  const steps = solved && [
    ['1 · Parallel part.', `\\frac{1}{R_{\\parallel}} = \\frac{1}{${r2}} + \\frac{1}{${r3}} = ${f(1 / solved.parallel)}, \\text{ so } R_{\\parallel} = ${f(solved.parallel)}\\,\\Omega`],
    ['2 · Total.', `R_{T} = ${r1} + ${f(solved.parallel)} = ${f(solved.total)}\\,\\Omega`],
    ['3 · Supply current.', `\\mathrm{I} = \\frac{${volts}}{${f(solved.total)}} = ${f(solved.current)}\\,\\mathrm{A}, \\text{ which all flows through } R_{1}`],
    ['4 · Share the voltage.', `V_{1} = ${f(solved.current)} \\times ${r1} = ${f(solved.seriesVolts)}\\,\\mathrm{V}; \\text{ the parallel pair gets } ${volts} - ${f(solved.seriesVolts)} = ${f(solved.pairVolts)}\\,\\mathrm{V}`],
    [
      '5 · Split the current.',
      `\\mathrm{I}_{2} = \\frac{${f(solved.pairVolts)}}{${r2}} = ${f(solved.current2)}\\,\\mathrm{A}, \\mathrm{I}_{3} = \\frac{${f(solved.pairVolts)}}{${r3}} = ${f(solved.current3)}\\,\\mathrm{A}. \\text{ Check: } ${f(solved.current2)} + ${f(solved.current3)} = ${f(solved.current2 + solved.current3)}\\,\\mathrm{A} \\checkmark`,
    ],
    [
      'Powers.',
      `P_{1} = ${f(solved.current * solved.seriesVolts)}\\,\\mathrm{W}, P_{2} = ${f(solved.current2 * solved.pairVolts)}\\,\\mathrm{W}, P_{3} = ${f(solved.current3 * solved.pairVolts)}\\,\\mathrm{W}; \\text{ total } ${f(volts * solved.current)}\\,\\mathrm{W}`,
    ],
  ];

  return (
    <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 2 }}>
      <Box sx={{ display: 'grid', gap: 1.5, alignContent: 'start' }}>
        {FIELDS.map((label, index) => (
          <TextField
            key={label}
            size="small"
            type="number"
            label={label}
            value={texts[index]}
            slotProps={{ htmlInput: { step: 'any', inputMode: 'decimal' } }}
            onChange={(event) => setTexts((all) => all.map((text, position) => (position === index ? event.target.value : text)))}
          />
        ))}
      </Box>
      <Box>
        <Typography sx={{ fontWeight: 700, mb: 1 }}>Worked solution</Typography>
        {steps ? (
          steps.map(([title, tex]) => (
            <Typography key={title} component="p" sx={{ m: 0, mb: 1 }}>
              <strong>{title}</strong> <MathText>{`$${tex}$`}</MathText>
            </Typography>
          ))
        ) : (
          <Typography>Enter positive values for the voltage and all three resistors.</Typography>
        )}
      </Box>
    </Box>
  );
};
