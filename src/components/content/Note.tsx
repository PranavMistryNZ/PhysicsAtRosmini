import Typography from '@mui/material/Typography';
import type { ComponentProps } from 'react';

/** A smaller aside under a figure or formula. */
export const Note = (props: ComponentProps<typeof Typography>) => <Typography component="div" variant="body2" sx={{ color: 'text.secondary', my: 1 }} {...props} />;
