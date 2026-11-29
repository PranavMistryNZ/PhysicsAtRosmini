import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import type { LabMeta } from '../../labs/catalog';
import { labPath } from '../../labs/catalog';
import { LabCardFrame } from '../LabCardFrame';

const TYPE_NAMES = { ext: 'External', int: 'Internal' };

/** One lab on the home page. A lab that is not on the app yet is shown but not linked. */
export const LabCard = ({ lab }: { readonly lab: LabMeta }) => {
  const isOpen = lab.load !== undefined;

  return (
    <LabCardFrame lab={lab} to={isOpen ? labPath(lab) : undefined} isFaded={!isOpen}>
      <Box component="span" sx={{ fontSize: 12, letterSpacing: '.12em', textTransform: 'uppercase', color: 'var(--c)', fontWeight: 700 }}>
        {lab.standard}
      </Box>
      <Box component="h3" sx={{ m: 0, fontSize: 19, lineHeight: 1.2, fontWeight: 400 }}>
        {lab.title}
      </Box>
      <Box component="p" sx={{ m: 0, fontSize: 13.5, color: 'text.secondary' }}>
        {lab.blurb}
      </Box>
      <Box sx={{ mt: 'auto', display: 'flex', gap: 0.75, flexWrap: 'wrap', alignItems: 'center' }}>
        <Chip size="small" variant="outlined" label={TYPE_NAMES[lab.type]} sx={lab.type === 'ext' ? { borderColor: 'var(--c)', color: 'var(--c)' } : undefined} />
        <Chip size="small" variant="outlined" label={`${lab.credits} credits`} />
        <Box component="span" sx={{ ml: 'auto', fontSize: 13, fontWeight: isOpen ? 700 : 400, color: isOpen ? 'var(--c)' : 'text.secondary' }}>
          {isOpen ? 'Open lab →' : 'Coming soon'}
        </Box>
      </Box>
    </LabCardFrame>
  );
};
