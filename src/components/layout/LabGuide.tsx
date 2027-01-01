import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';

/** The recommended route through a lab, shown on its first view so a new student knows where to start. */
export const LabGuide = () => (
  <Box component="aside" aria-labelledby="lab-guide-title" sx={{ mb: 2.5, p: '12px 16px', bgcolor: 'surface.raised', borderLeft: '4px solid var(--topic)', borderRadius: 1 }}>
    <Typography id="lab-guide-title" component="h2" sx={{ fontSize: 17, fontWeight: 700, mb: 0.5 }}>
      How to use this lab
    </Typography>
    <Box component="ol" sx={{ m: 0, pl: 3, '& li + li': { mt: 0.5 } }}>
      <li>Work through the topics in order, starting with topic 1 in the topic menu.</li>
      <li>In each topic, take the tabs from left to right: the introduction and the labs first, then the Quick check and the Problems.</li>
      <li>After each topic, rate yourself on the course map, so you can see what to revise.</li>
      <li>Save the For the exam tabs for when the exam is close: exam skills, answer practice and exam sets.</li>
    </Box>
  </Box>
);
