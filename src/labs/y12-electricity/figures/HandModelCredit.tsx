import Link from '@mui/material/Link';
import Typography from '@mui/material/Typography';

const MODEL_URL = 'https://www.printables.com/model/920658-poseable-mannequin-hand-1-58-hole-for-pvc';
const LICENSE_URL = 'https://creativecommons.org/licenses/by/4.0/';

/** The CC BY credit for the 3D hand scan (`handMesh.ts`): every page that shows the hand must show this. */
export const HandModelCredit = () => (
  <Typography sx={{ fontSize: 12, color: 'text.secondary', fontStyle: 'italic', mt: 2 }}>
    The 3D hand on this page is adapted from{' '}
    <Link href={MODEL_URL} target="_blank" rel="noopener">
      Poseable Mannequin Hand
    </Link>{' '}
    by Sneetch, licensed under{' '}
    <Link href={LICENSE_URL} target="_blank" rel="noopener">
      CC BY 4.0
    </Link>
    . We posed it, simplified the mesh and coloured the nails.
  </Typography>
);
