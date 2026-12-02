import { styled } from '@mui/material/styles';

// Fonts already on the reader's device, so nothing extra is downloaded: Windows, then macOS and iPad, then the browser's own handwriting font.
const HANDWRITING = '"Segoe Print", "Bradley Hand", "Chalkboard SE", "Comic Sans MS", cursive';

/** Working set out as if written by hand. Letters and numbers in maths switch font; fraction bars and root signs stay as KaTeX draws them. */
export const Handwritten = styled('div')({
  fontFamily: HANDWRITING,
  '& .katex, & .katex .mathnormal, & .katex .mathit, & .katex .mathrm, & .katex .textrm': { fontFamily: HANDWRITING },
  '& .katex .mathnormal': { fontStyle: 'normal' },
});
