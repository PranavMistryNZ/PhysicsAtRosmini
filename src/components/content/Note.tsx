import Typography, { type TypographyProps } from '@mui/material/Typography';

/** A smaller aside under a figure or formula. A div, because lesson paragraphs and lists can sit inside it. */
export const Note = (props: TypographyProps<'div'>) => <Typography component="div" variant="body2" sx={{ color: 'text.secondary', my: 1 }} {...props} />;
