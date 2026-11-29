import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import { variableName } from './formulas';
import { variableTex } from './expressionTex';
import { Tex } from './Tex';

type KeypadProps = {
  /** The variables the answer may use: every variable of the formula except the one being solved for. */
  readonly variables: readonly string[];
  readonly onInsert: (text: string) => void;
  readonly onBackspace: () => void;
  readonly onClear: () => void;
};

/** What each key shows, and the text it types. */
const OPERATOR_KEYS: readonly { readonly label: string; readonly insert: string }[] = [
  { label: '+', insert: ' + ' },
  { label: '−', insert: ' - ' },
  { label: '×', insert: '*' },
  { label: '÷', insert: '/' },
  { label: '(', insert: '(' },
  { label: ')', insert: ')' },
  { label: 'x²', insert: '^2' },
  { label: '√', insert: 'sqrt(' },
  { label: 'sin⁻¹', insert: 'asin(' },
  { label: 'sin', insert: 'sin(' },
  { label: '2', insert: '2' },
  { label: '1', insert: '1' },
];

const KEY_SX = { minWidth: 0, minHeight: 42, fontSize: 16, textTransform: 'none' } as const;

export const Keypad = ({ variables, onInsert, onBackspace, onClear }: KeypadProps) => (
  <Box role="group" aria-label="Keypad" sx={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(54px, 1fr))', gap: 0.75 }}>
    {variables.map((variable) => (
      <Button key={variable} variant="contained" color="primary" aria-label={variableName(variable)} onClick={() => onInsert(variable)} sx={KEY_SX}>
        <Tex>{variableTex(variable)}</Tex>
      </Button>
    ))}
    {OPERATOR_KEYS.map(({ label, insert }) => (
      <Button key={label} variant="outlined" color="inherit" onClick={() => onInsert(insert)} sx={KEY_SX}>
        {label}
      </Button>
    ))}
    <Button variant="outlined" color="inherit" aria-label="Backspace" onClick={onBackspace} sx={{ ...KEY_SX, fontSize: 13 }}>
      ⌫
    </Button>
    <Button variant="outlined" color="inherit" onClick={onClear} sx={{ ...KEY_SX, fontSize: 13 }}>
      Clear
    </Button>
  </Box>
);
