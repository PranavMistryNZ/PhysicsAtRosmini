import { styled } from '@mui/material/styles';
import type { ReactNode } from 'react';
import { MathText } from './MathText';

const Frame = styled('figure')(({ theme }) => ({
  margin: '12px 0 4px',
  padding: 10,
  background: theme.vars.palette.surface.inset,
  border: `1px solid ${theme.vars.palette.divider}`,
  borderRadius: 10,
  '& svg:not(.katex svg), & img': { display: 'block', width: '100%', height: 'auto', maxHeight: 260 },
  '& figcaption': { marginTop: 6, fontSize: '0.86em', color: theme.vars.palette.text.secondary },
}));

export type FigureProps = {
  /** Plain text with $...$ maths. */
  readonly caption: string;
  /** Inline SVG or an image. */
  readonly children: ReactNode;
};

export const Figure = ({ caption, children }: FigureProps) => (
  <Frame>
    {children}
    <figcaption>
      <MathText>{caption}</MathText>
    </figcaption>
  </Frame>
);
