import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import NativeSelect from '@mui/material/NativeSelect';
import OutlinedInput from '@mui/material/OutlinedInput';
import Typography from '@mui/material/Typography';
import { useState } from 'react';
import { AnswerPreview } from './AnswerPreview';
import { checkAnswer, type AnswerResult } from './checkAnswer';
import { equationTex, expressionTex, variableTex } from './expressionTex';
import { standardLabels, variableName, variablesOf, type RearrangeFormula } from './formulas';
import { Keypad } from './Keypad';
import { StepText } from './StepText';
import { Tex } from './Tex';
import { useAnswerField } from './useAnswerField';

type TaskCardProps = {
  readonly formula: RearrangeFormula;
  /** The variable to solve for: the formula's own target, or another for the extra challenge. */
  readonly target: string;
  /** Changes each time a formula or target is opened, which clears the answer, verdict and help. */
  readonly serial: number;
  /** For example "3 of 10". */
  readonly position: string;
  readonly onTarget: (target: string) => void;
  readonly onNext: () => void;
  /** Called when the formula's own target is answered correctly. */
  readonly onSolved: () => void;
};

type AnswerWorkspaceProps = Pick<TaskCardProps, 'formula' | 'target' | 'onSolved'>;

/** What the help area shows: one hint so far, every step, or the advice for an extra challenge. */
type Help = { readonly kind: 'hint'; readonly count: number } | { readonly kind: 'steps' } | { readonly kind: 'backwards' };

const BACKWARDS_ADVICE = 'Work backwards: undo + and − first, then × and ÷, then squares (with √) or reciprocals (flip both sides).';

/** The answer field, keypad, buttons, verdict and help. Remounted for each task so all of it starts empty. */
const AnswerWorkspace = ({ formula, target, onSolved }: AnswerWorkspaceProps) => {
  const variables = variablesOf(formula);
  const isExtraChallenge = target !== formula.target;
  const answer = useAnswerField();
  const [verdict, setVerdict] = useState<AnswerResult>();
  const [help, setHelp] = useState<Help>();

  const check = () => {
    const result = checkAnswer(formula, target, answer.text);
    setVerdict(result);

    if (result.kind === 'correct' && !isExtraChallenge) onSolved();
  };

  const showHint = () => {
    if (isExtraChallenge) return setHelp({ kind: 'backwards' });

    const hintsShown = help?.kind === 'hint' ? help.count : 0;
    setHelp({ kind: 'hint', count: Math.min(formula.steps.length, hintsShown + 1) });
  };

  return (
    <>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25, fontSize: 20 }}>
        <Box component="span" sx={{ whiteSpace: 'nowrap' }}>
          <Tex>{variableTex(target)}</Tex>
        </Box>
        <span>=</span>
        <OutlinedInput
          fullWidth
          value={answer.text}
          inputRef={answer.inputRef}
          onChange={(event) => answer.type(event.target.value)}
          onKeyDown={(event) => event.key === 'Enter' && check()}
          placeholder="your answer"
          inputProps={{ 'aria-label': 'Your rearranged expression', autoComplete: 'off', autoCapitalize: 'off', spellCheck: false }}
          sx={{ fontFamily: 'monospace', fontSize: 17 }}
        />
      </Box>

      <AnswerPreview text={answer.text} variables={variables} />
      <Keypad variables={variables.filter((variable) => variable !== target)} onInsert={answer.insert} onBackspace={answer.backspace} onClear={answer.clear} />

      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
        <Button variant="contained" onClick={check}>
          Check
        </Button>
        <Button variant="outlined" onClick={showHint}>
          Hint
        </Button>
        <Button variant="outlined" disabled={isExtraChallenge} onClick={() => setHelp({ kind: 'steps' })}>
          Show the steps
        </Button>
      </Box>

      {/* Always rendered, so a screen reader is already watching it when the verdict arrives. */}
      <Typography role="status" sx={{ fontSize: 14, color: verdict?.kind === 'correct' ? 'tone.excellence' : 'tone.warning' }}>
        {verdict?.kind === 'correct' ? (
          <>
            Correct! <Tex>{`${variableTex(target)} = ${expressionTex(verdict.expression)}`}</Tex>
          </>
        ) : (
          verdict?.message
        )}
      </Typography>

      {help ? (
        <Box sx={{ fontSize: 14, color: 'text.secondary', borderLeft: 3, borderColor: 'info.main', pl: 1.25 }}>
          {help.kind === 'backwards' ? BACKWARDS_ADVICE : null}
          {help.kind === 'hint' ? (
            <>
              <b>
                Hint {help.count} of {formula.steps.length}:
              </b>{' '}
              <StepText step={formula.steps[help.count - 1] ?? ''} variables={variables} />
            </>
          ) : null}
          {help.kind === 'steps'
            ? formula.steps.map((step, index) => (
                <Box key={step}>
                  <b>{index + 1}.</b> <StepText step={step} variables={variables} />
                </Box>
              ))
            : null}
        </Box>
      ) : null}
    </>
  );
};

/** One formula to rearrange. The heading, Next button and extra challenge menu stay mounted so keyboard focus is kept. */
export const TaskCard = ({ formula, target, serial, position, onTarget, onNext, onSolved }: TaskCardProps) => {
  const variables = variablesOf(formula);
  const isExtraChallenge = target !== formula.target;

  return (
    <Box sx={{ p: 2, border: 1, borderColor: 'divider', borderRadius: 2, bgcolor: 'background.paper', display: 'flex', flexDirection: 'column', gap: 1.5 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 1, fontSize: 13, color: 'text.secondary' }}>
        <span>{standardLabels[formula.standard]}</span>
        <span>{position}</span>
      </Box>
      <Typography component="h3" sx={{ m: 0, fontSize: 20, fontWeight: 700 }}>
        {formula.name}
      </Typography>
      <Box sx={{ py: 1.75, px: 1, textAlign: 'center', fontSize: 'clamp(22px, 3.2vw, 30px)', bgcolor: 'surface.inset', borderRadius: 2, overflowX: 'auto' }}>
        <Tex>{equationTex(formula.equation, variables)}</Tex>
      </Box>
      <Typography>
        Rearrange to make <Tex>{variableTex(target)}</Tex> the subject.
        {isExtraChallenge ? <Box component="span" sx={{ fontSize: 13 }}> (extra challenge)</Box> : null}
      </Typography>

      <AnswerWorkspace key={serial} formula={formula} target={target} onSolved={onSolved} />

      <Box sx={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 1.5 }}>
        <Button variant="outlined" onClick={onNext}>
          Next formula →
        </Button>
        <Box component="label" sx={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 1, fontSize: 14 }}>
          <span>Extra challenge: rearrange for</span>
          <NativeSelect value={target} onChange={(event) => onTarget(event.target.value)}>
            {variables.map((variable) => (
              <option key={variable} value={variable}>
                {variableName(variable)}
                {variable === formula.target ? ' (on the sheet)' : ''}
              </option>
            ))}
          </NativeSelect>
        </Box>
      </Box>
    </Box>
  );
};
