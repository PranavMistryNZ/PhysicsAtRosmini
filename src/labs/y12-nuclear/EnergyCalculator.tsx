import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { useState } from 'react';
import { MathText } from '../../components/content/MathText';
import { SegmentedControl } from '../../simulation/SegmentedControl';
import { texNumber } from '../../simulation/texNumber';
import { CheckedSteps } from './CheckedSteps';
import {
  MISSING_MASS_CASES,
  POWER_CASES,
  REACTIONS,
  missingMassSteps,
  parseMassesE27,
  powerSteps,
  reactionSteps,
  type Particle,
  type PowerCase,
} from './massEnergy';

type Mode = 'lost' | 'power' | 'missing';
type ReactionChoice = (typeof REACTIONS)[number]['id'] | 'custom';

const MODES = [['lost', 'Mass lost'], ['power', 'Power'], ['missing', 'Missing mass']] as const;
const REACTION_OPTIONS = [...REACTIONS.map(({ id, label }) => [id, label] as const), ['custom', 'Custom']] as const;
const CUSTOM_EXAMPLE = { before: '5.01 3.34', after: '6.64 1.67' };

const massLine = ([name, mass]: Particle) => `${name}: $${texNumber(mass, 6)}\\,\\mathrm{kg}$`;

const MassList = ({ title, particles }: { readonly title: string; readonly particles: readonly Particle[] }) => (
  <Box>
    <Typography sx={{ fontWeight: 600 }}>{title}</Typography>
    {particles.map((entry, index) => (
      <Typography key={index} component="div" sx={{ fontSize: 14 }}>
        <MathText>{massLine(entry)}</MathText>
      </Typography>
    ))}
  </Box>
);

const MassLostPanel = () => {
  const [choice, setChoice] = useState<ReactionChoice>('fission-ba');
  const [customBefore, setCustomBefore] = useState(CUSTOM_EXAMPLE.before);
  const [customAfter, setCustomAfter] = useState(CUSTOM_EXAMPLE.after);
  const reaction = REACTIONS.find(({ id }) => id === choice);
  const before = reaction?.before ?? parseMassesE27(customBefore);
  const after = reaction?.after ?? parseMassesE27(customAfter);

  return (
    <Box sx={{ display: 'grid', gap: 2 }}>
      <SegmentedControl label="Reaction" value={choice} options={REACTION_OPTIONS} onChange={setChoice} />
      {reaction ? (
        <Typography component="div">
          <MathText>{`$${reaction.equation}$`}</MathText>
        </Typography>
      ) : (
        <Box sx={{ display: 'grid', gap: 1.5, gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' } }}>
          <TextField size="small" label="Masses before (x 10^-27 kg, separated by spaces)" value={customBefore} onChange={(event) => setCustomBefore(event.target.value)} />
          <TextField size="small" label="Masses after (x 10^-27 kg, separated by spaces)" value={customAfter} onChange={(event) => setCustomAfter(event.target.value)} />
        </Box>
      )}
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, gap: 2 }}>
        <MassList title="Masses before" particles={before} />
        <MassList title="Masses after" particles={after} />
      </Box>
      <Typography sx={{ fontSize: 13, color: 'text.secondary' }}>Give each answer in kg or J, for example 3.09e-28. Use c squared = 9.00 x 10^16.</Typography>
      <CheckedSteps key={`${choice}${customBefore}${customAfter}`} steps={reactionSteps(before, after)} />
    </Box>
  );
};

const POWER_FIELDS = [
  ['powerW', 'Power, P (W)'],
  ['timeS', 'Time, t (s)'],
  ['energyPerReactionJ', 'Energy per reaction (J)'],
  ['electricalPowerW', 'Electrical power out (W, optional)'],
] as const;

const PowerPanel = () => {
  const [inputs, setInputs] = useState<PowerCase>(POWER_CASES[0]);
  const steps = powerSteps(inputs);

  return (
    <Box sx={{ display: 'grid', gap: 2 }}>
      <SegmentedControl label="Example" value={inputs.id} options={POWER_CASES.map(({ id, label }) => [id, label] as const)} onChange={(id) => setInputs(POWER_CASES.find((example) => example.id === id) ?? inputs)} />
      <Box sx={{ display: 'grid', gap: 1.5, gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' } }}>
        {POWER_FIELDS.map(([field, label]) => (
          <TextField key={field} size="small" label={label} value={inputs[field]} onChange={(event) => setInputs({ ...inputs, [field]: event.target.value })} />
        ))}
      </Box>
      <Typography sx={{ fontSize: 13, color: 'text.secondary' }}>Edit any box to use your own numbers. Leave the electrical power blank to skip efficiency.</Typography>
      {steps.length === 0 ? <Typography>Enter a power, a time and an energy per reaction.</Typography> : <CheckedSteps key={inputs.id} steps={steps} />}
    </Box>
  );
};

const SIGN_OPTIONS = [['less', 'Less than'], ['more', 'More than']] as const;

const MissingMassPanel = () => {
  const [caseId, setCaseId] = useState(MISSING_MASS_CASES[0].id);
  const [sign, setSign] = useState<(typeof SIGN_OPTIONS)[number][0] | undefined>();
  const missing = MISSING_MASS_CASES.find(({ id }) => id === caseId) ?? MISSING_MASS_CASES[0];
  const knownMasses = [...missing.before, ...missing.knownAfter];
  const rightSign = missing.isReleased ? 'less' : 'more';

  return (
    <Box sx={{ display: 'grid', gap: 2 }}>
      <SegmentedControl
        label="Missing mass question"
        value={caseId}
        options={MISSING_MASS_CASES.map(({ id, label }) => [id, label] as const)}
        onChange={(id) => {
          setCaseId(id);
          setSign(undefined);
        }}
      />
      <Typography component="div">
        <MathText>{`$${missing.equation}$`}</MathText>
      </Typography>
      <Typography component="div">
        <MathText>{`Energy ${missing.isReleased ? 'released' : 'supplied'}: $${texNumber(missing.energyJ)}\\,\\mathrm{J}$. Find the mass of ${missing.unknownName}.`}</MathText>
      </Typography>
      <MassList title="Known masses" particles={knownMasses} />
      <Box>
        <Typography>The total mass after the reaction is ... the total mass before.</Typography>
        <Box sx={{ display: 'flex', gap: 1, my: 1 }}>
          {SIGN_OPTIONS.map(([option, label]) => (
            <Button key={option} size="small" variant={sign === option ? 'contained' : 'outlined'} onClick={() => setSign(option)}>
              {label}
            </Button>
          ))}
        </Box>
        {sign && (
          <Typography component="div" sx={{ fontSize: 14 }}>
            <MathText>{`${sign === rightSign ? '**Yes.**' : '**Check again.**'} ${missing.explanation}`}</MathText>
          </Typography>
        )}
      </Box>
      <CheckedSteps key={caseId} steps={missingMassSteps(missing)} />
    </Box>
  );
};

export const EnergyCalculator = () => {
  const [mode, setMode] = useState<Mode>('lost');

  return (
    <Box sx={{ display: 'grid', gap: 2 }}>
      <SegmentedControl label="Calculation" value={mode} options={MODES} onChange={setMode} />
      {mode === 'lost' && <MassLostPanel />}
      {mode === 'power' && <PowerPanel />}
      {mode === 'missing' && <MissingMassPanel />}
    </Box>
  );
};
