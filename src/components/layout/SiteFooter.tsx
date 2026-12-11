import Box from '@mui/material/Box';
import Link from '@mui/material/Link';
import type { SxProps, Theme } from '@mui/material/styles';

const FEEDBACK_FORM = 'https://docs.google.com/forms/d/e/1FAIpQLSchizHUA4RxM-53Heo9GMfAC-XPuQLlhhcqRJeMv4dWc9PETw/viewform?usp=publish-editor';

export type SiteFooterProps = {
  /** CSS colour of the bar above the footer, usually the page's accent variable. */
  readonly color: string;
  readonly sx?: SxProps<Theme>;
};

/** Credits, contact and the feedback link, at the foot of every page. */
export const SiteFooter = ({ color, sx = [] }: SiteFooterProps) => (
  <Box
    component="footer"
    sx={[
      { borderTop: '9px solid', borderColor: color, mt: 2, p: 1.5, textAlign: 'right', color: 'text.secondary', fontSize: 11, letterSpacing: '.12em', displayPrint: 'none' },
      ...(Array.isArray(sx) ? sx : [sx]),
    ]}
  >
    PHYSICS · ROSMINI COLLEGE | LCARS-INSPIRED CLASSROOM PROTOTYPE
    <br />
    <span>Contact: Pranav Mistry · Rosmini College · pmistry [at] rosmini.school.nz</span>
    <br />
    <span>A work in progress</span>
    <br />
    <Link href={FEEDBACK_FORM} target="_blank" rel="noopener" color="inherit">
      Send feedback
    </Link>
  </Box>
);
