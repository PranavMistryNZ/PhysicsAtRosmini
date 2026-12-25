import Box from '@mui/material/Box';
import { MathText } from '../components/content/MathText';
import type { Guide } from './fxcg50Guides';

/** Labels that are instructions, not printed keys, so they are shown as plain text. */
const INSTRUCTION = /^(Type|Highlight|Draw|Arrow|Press|or)/;

const Key = ({ label }: { readonly label: string }) =>
  INSTRUCTION.test(label) ? (
    <span>{label}</span>
  ) : (
    <Box component="kbd" sx={{ display: 'inline-block', px: 0.75, py: 0.125, border: 1, borderColor: 'divider', borderBottomWidth: 3, borderRadius: 1, bgcolor: 'surface.inset', fontFamily: 'inherit', fontSize: '0.9em', whiteSpace: 'nowrap' }}>
      {label}
    </Box>
  );

/** A guide's key presses as a numbered list, each step's keys in order and what the screen shows after. */
export const KeySteps = ({ guide }: { readonly guide: Guide }) => (
  <>
    <Box component="p" sx={{ m: 0 }}>
      <MathText>{guide.why}</MathText>
    </Box>
    <Box component="ol" sx={{ m: 0, pl: 3, display: 'flex', flexDirection: 'column', gap: 0.75 }}>
      {guide.steps.map((step) => (
        <li key={step.keys.join(' ')}>
          <Box component="span" sx={{ display: 'inline-flex', flexWrap: 'wrap', alignItems: 'center', gap: 0.5 }}>
            {step.keys.map((label) => (
              <Key key={label} label={label} />
            ))}
          </Box>
          {step.then && <Box component="span" sx={{ color: 'text.secondary', ml: 1 }}>{step.then}</Box>}
        </li>
      ))}
    </Box>
    {guide.mistake && (
      <Box component="p" sx={{ m: 0 }}>
        <strong>Common mistake:</strong> {guide.mistake}
      </Box>
    )}
  </>
);
