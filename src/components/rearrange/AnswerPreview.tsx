import Box from '@mui/material/Box';
import { ExpressionError } from './ExpressionError';
import { equationTex } from './expressionTex';
import { Tex } from './Tex';

type AnswerPreviewProps = {
  readonly text: string;
  readonly variables: readonly string[];
};

/** The typed text as it will be read, or why it cannot be. Text that does not parse never reaches KaTeX. */
const previewOf = (text: string, variables: readonly string[]) => {
  const answer = text.split('=').at(-1) ?? '';

  try {
    return <Tex>{equationTex(answer, variables)}</Tex>;
  } catch (error) {
    if (error instanceof ExpressionError) return <Box component="span" sx={{ color: 'tone.warning', fontSize: 14 }}>{error.message}</Box>;
    throw error;
  }
};

export const AnswerPreview = ({ text, variables }: AnswerPreviewProps) => (
  <Box sx={{ minHeight: 48, px: 1.5, py: 0.75, border: '1px dashed', borderColor: 'divider', borderRadius: 1, fontSize: 20, overflowX: 'auto' }}>
    <Box component="span" sx={{ fontSize: 14, color: 'text.secondary' }}>
      Preview:
    </Box>{' '}
    {text.trim() ? previewOf(text, variables) : '–'}
  </Box>
);
