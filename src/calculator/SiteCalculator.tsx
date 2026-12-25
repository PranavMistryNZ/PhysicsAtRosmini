import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import { useState, type KeyboardEvent, type ReactNode } from 'react';
import { SegmentedControl } from '../simulation/SegmentedControl';
import { CalcError, evaluate, formatResult, type AngleUnit, type Token } from './evaluate';

type KeyTone = 'digit' | 'fn' | 'danger' | 'equals';

type KeySpec =
  | {
      readonly kind: 'token';
      readonly label: ReactNode;
      readonly ariaLabel?: string;
      readonly token: Token;
      readonly tone: KeyTone;
    }
  | {
      readonly kind: 'action';
      readonly label: string;
      readonly ariaLabel: string;
      readonly action: 'del' | 'ac' | 'eval';
      readonly tone: KeyTone;
    };

const CONTINUE_WITH_ANS = new Set<Token>(['+', '-', '×', '÷', '^(' , '²']);

const KEY_ROWS: readonly (readonly KeySpec[])[] = [
  [
    { kind: 'token', label: 'x²', ariaLabel: 'square', token: '²', tone: 'fn' },
    { kind: 'token', label: 'x^', ariaLabel: 'power', token: '^(', tone: 'fn' },
    { kind: 'token', label: '√', ariaLabel: 'square root', token: '√(', tone: 'fn' },
    { kind: 'token', label: 'log', ariaLabel: 'log base 10', token: 'log(', tone: 'fn' },
    { kind: 'token', label: 'ln', ariaLabel: 'natural logarithm', token: 'ln(', tone: 'fn' },
  ],
  [
    { kind: 'token', label: '(-)', ariaLabel: 'negative', token: '−', tone: 'fn' },
    { kind: 'token', label: 'sin', ariaLabel: 'sine', token: 'sin(', tone: 'fn' },
    { kind: 'token', label: 'cos', ariaLabel: 'cosine', token: 'cos(', tone: 'fn' },
    { kind: 'token', label: 'tan', ariaLabel: 'tangent', token: 'tan(', tone: 'fn' },
    { kind: 'token', label: '(', ariaLabel: 'open bracket', token: '(', tone: 'fn' },
    { kind: 'token', label: ')', ariaLabel: 'close bracket', token: ')', tone: 'fn' },
  ],
  [
    { kind: 'token', label: 'sin⁻¹', ariaLabel: 'inverse sine', token: 'sin⁻¹(', tone: 'fn' },
    { kind: 'token', label: 'cos⁻¹', ariaLabel: 'inverse cosine', token: 'cos⁻¹(', tone: 'fn' },
    { kind: 'token', label: 'tan⁻¹', ariaLabel: 'inverse tangent', token: 'tan⁻¹(', tone: 'fn' },
    { kind: 'token', label: 'π', ariaLabel: 'pi', token: 'π', tone: 'fn' },
    { kind: 'token', label: 'e', ariaLabel: "Euler's number", token: 'e', tone: 'fn' },
  ],
  [
    { kind: 'token', label: '7', token: '7', tone: 'digit' },
    { kind: 'token', label: '8', token: '8', tone: 'digit' },
    { kind: 'token', label: '9', token: '9', tone: 'digit' },
    { kind: 'action', label: 'DEL', ariaLabel: 'delete', action: 'del', tone: 'danger' },
    { kind: 'action', label: 'AC', ariaLabel: 'all clear', action: 'ac', tone: 'danger' },
  ],
  [
    { kind: 'token', label: '4', token: '4', tone: 'digit' },
    { kind: 'token', label: '5', token: '5', tone: 'digit' },
    { kind: 'token', label: '6', token: '6', tone: 'digit' },
    { kind: 'token', label: '×', ariaLabel: 'multiply', token: '×', tone: 'fn' },
    { kind: 'token', label: '÷', ariaLabel: 'divide', token: '÷', tone: 'fn' },
  ],
  [
    { kind: 'token', label: '1', token: '1', tone: 'digit' },
    { kind: 'token', label: '2', token: '2', tone: 'digit' },
    { kind: 'token', label: '3', token: '3', tone: 'digit' },
    { kind: 'token', label: '+', ariaLabel: 'add', token: '+', tone: 'fn' },
    { kind: 'token', label: '−', ariaLabel: 'subtract', token: '-', tone: 'fn' },
  ],
  [
    { kind: 'token', label: '0', token: '0', tone: 'digit' },
    { kind: 'token', label: '.', ariaLabel: 'decimal point', token: '.', tone: 'digit' },
    {
      kind: 'token',
      label: (
        <>
          ×10<sup>x</sup>
        </>
      ),
      ariaLabel: 'times ten to the power',
      token: 'ᴇ',
      tone: 'digit',
    },
    { kind: 'token', label: 'Ans', ariaLabel: 'answer', token: 'Ans', tone: 'digit' },
    { kind: 'action', label: '=', ariaLabel: 'equals', action: 'eval', tone: 'equals' },
  ],
];

const KEY_STYLES: Record<KeyTone, { bgcolor: string; color: string }> = {
  digit: { bgcolor: 'surface.raised', color: 'text.primary' },
  fn: { bgcolor: 'surface.tab', color: 'surface.tabText' },
  danger: { bgcolor: 'surface.raised', color: 'tone.warning' },
  equals: { bgcolor: 'primary.main', color: 'primary.contrastText' },
};

const KEYBOARD_TOKEN_MAP: Record<string, Token> = {
  '.': '.',
  '+': '+',
  '-': '-',
  '*': '×',
  '/': '÷',
  '^': '^(' ,
  '(': '(',
  ')': ')',
};

const renderResult = (result: string): ReactNode => {
  const match = /^(.*)×10\^(.+)$/.exec(result);
  if (!match) return result;
  return (
    <>
      {match[1]}×10<sup>{match[2]}</sup>
    </>
  );
};

/** Scientific calculator with Casio-style key order and React-only state. */
export const SiteCalculator = () => {
  const [tokens, setTokens] = useState<readonly Token[]>([]);
  const [ans, setAns] = useState(0);
  const [result, setResult] = useState('');
  const [isError, setIsError] = useState(false);
  const [justEvaluated, setJustEvaluated] = useState(false);
  const [angle, setAngle] = useState<AngleUnit>('deg');

  const runEvaluate = (expression: readonly Token[], unit: AngleUnit) => {
    try {
      const value = evaluate(expression, unit, ans);
      setAns(value);
      setResult(formatResult(value));
      setIsError(false);
    } catch (error) {
      if (!(error instanceof CalcError)) throw error;
      setResult(error.message);
      setIsError(true);
    }
    setJustEvaluated(true);
  };

  const insertToken = (token: Token) => {
    if (justEvaluated && !isError && CONTINUE_WITH_ANS.has(token)) {
      setTokens(['Ans', token]);
    } else if (justEvaluated) {
      setTokens([token]);
    } else {
      setTokens((prev) => [...prev, token]);
    }
    setResult('');
    setIsError(false);
    setJustEvaluated(false);
  };

  const handleDelete = () => {
    setTokens((prev) => prev.slice(0, -1));
    setResult('');
    setIsError(false);
    setJustEvaluated(false);
  };

  const handleClear = () => {
    setTokens([]);
    setResult('');
    setIsError(false);
    setJustEvaluated(false);
  };

  const handleEval = () => {
    if (tokens.length === 0) return;
    runEvaluate(tokens, angle);
  };

  const handleAngleChange = (nextAngle: AngleUnit) => {
    setAngle(nextAngle);
    if (justEvaluated && tokens.length > 0 && !tokens.includes('Ans')) {
      runEvaluate(tokens, nextAngle);
    }
  };

  const handleAction = (action: 'del' | 'ac' | 'eval') => {
    if (action === 'del') handleDelete();
    else if (action === 'ac') handleClear();
    else handleEval();
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.ctrlKey || event.metaKey || event.altKey) return;

    const { key } = event;
    if (key >= '0' && key <= '9') {
      insertToken(key);
      return;
    }

    const mappedToken = KEYBOARD_TOKEN_MAP[key];
    if (mappedToken !== undefined) {
      if (key === '/') event.preventDefault();
      insertToken(mappedToken);
      return;
    }

    if (key === 'Enter' || key === '=') {
      event.preventDefault();
      handleEval();
    } else if (key === 'Backspace') {
      event.preventDefault();
      handleDelete();
    } else if (key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      handleClear();
    }
  };

  return (
    <Box tabIndex={-1} onKeyDown={handleKeyDown} sx={{ outline: 'none' }}>
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1 }}>
        <SegmentedControl
          label="Angle"
          value={angle}
          options={[
            ['deg', 'Deg'],
            ['rad', 'Rad'],
          ]}
          onChange={handleAngleChange}
        />
        <Typography
          variant="caption"
          sx={{
            px: 0.75,
            py: 0.25,
            border: 1,
            borderColor: 'divider',
            borderRadius: 1,
            bgcolor: 'surface.inset',
            color: 'text.secondary',
            fontWeight: 700,
          }}
        >
          {angle === 'deg' ? 'D' : 'R'}
        </Typography>
      </Box>

      <Box
        sx={{
          bgcolor: 'surface.inset',
          border: 1,
          borderColor: 'divider',
          borderRadius: 1,
          px: 1.25,
          py: 1,
          mb: 1.25,
          fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace',
        }}
      >
        <Box
          sx={{
            minHeight: '1.5rem',
            fontSize: '0.95rem',
            color: 'text.secondary',
            overflowX: 'auto',
            whiteSpace: 'nowrap',
          }}
        >
          {tokens.join('') || '\u00a0'}
        </Box>
        <Box
          role="status"
          aria-label="Result"
          aria-live="polite"
          sx={{
            minHeight: '1.85rem',
            textAlign: 'right',
            fontSize: '1.25rem',
            fontWeight: 700,
            color: isError ? 'tone.warning' : 'text.primary',
            overflowX: 'auto',
            whiteSpace: 'nowrap',
          }}
        >
          {renderResult(result) || '\u00a0'}
        </Box>
      </Box>

      <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(30, minmax(0, 1fr))', gap: 0.6 }}>
        {KEY_ROWS.map((row) => {
          const span = 30 / row.length;
          return row.map((keySpec) => (
            <Button
              key={keySpec.ariaLabel ?? String(keySpec.label)}
              size="small"
              variant="outlined"
              aria-label={keySpec.ariaLabel}
              onClick={() => (keySpec.kind === 'token' ? insertToken(keySpec.token) : handleAction(keySpec.action))}
              sx={{
                gridColumn: `span ${span}`,
                minWidth: 0,
                px: 0.4,
                py: 0.6,
                fontSize: '0.82rem',
                fontWeight: 600,
                lineHeight: 1.2,
                textTransform: 'none',
                borderColor: 'divider',
                ...KEY_STYLES[keySpec.tone],
                '&:hover': {
                  borderColor: 'text.secondary',
                  ...KEY_STYLES[keySpec.tone],
                },
              }}
            >
              {keySpec.label}
            </Button>
          ));
        })}
      </Box>
    </Box>
  );
};
