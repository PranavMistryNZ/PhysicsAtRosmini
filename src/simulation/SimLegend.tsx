import Box from '@mui/material/Box';
import { MathText } from '../components/content/MathText';

export type SimLegendItem = { readonly color: string; readonly label: string };

/** The colour key under a canvas. Labels may hold $...$ maths. */
export const SimLegend = ({ items }: { readonly items: readonly SimLegendItem[] }) => (
  <Box component="ul" sx={{ display: 'flex', flexWrap: 'wrap', gap: '4px 14px', m: '8px 0 0', p: 0, listStyle: 'none', fontSize: 12, color: 'text.secondary' }}>
    {items.map(({ color, label }) => (
      <Box component="li" key={label} sx={{ '&::before': { content: '""', display: 'inline-block', width: 18, height: 3, mr: 0.75, verticalAlign: 'middle', bgcolor: color } }}>
        <MathText>{label}</MathText>
      </Box>
    ))}
  </Box>
);
