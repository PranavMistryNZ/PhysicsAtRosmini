import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import { useState } from 'react';
import { chargeText, particles, type Quark, type QuarkFlavour } from './quarks';

const FLAVOUR_COLOURS: Record<QuarkFlavour, string> = { u: '#f0a66a', d: '#87bbec', s: '#5fd39a' };
const INK = '#070b17';
const COMBINING_BAR = '̄';

const QuarkChip = ({ flavour, anti }: Quark) => (
  <Box
    component="span"
    sx={{
      display: 'inline-block',
      m: '2px',
      px: 1.25,
      py: 0.5,
      borderRadius: 999,
      fontWeight: 600,
      border: `2px solid ${FLAVOUR_COLOURS[flavour]}`,
      bgcolor: anti ? 'transparent' : FLAVOUR_COLOURS[flavour],
      color: anti ? FLAVOUR_COLOURS[flavour] : INK,
    }}
  >
    {anti ? `${flavour}${COMBINING_BAR}` : flavour}
  </Box>
);

export const QuarkBuilder = () => {
  const [selectedId, setSelectedId] = useState(particles[0].id);
  const particle = particles.find(({ id }) => id === selectedId) ?? particles[0];

  return (
    <>
      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.75, my: 0.75 }}>
        {particles.map(({ id, button }) => (
          <Button key={id} variant={id === selectedId ? 'contained' : 'outlined'} size="small" aria-pressed={id === selectedId} onClick={() => setSelectedId(id)}>
            {button}
          </Button>
        ))}
      </Box>
      <Box aria-live="polite" sx={{ minHeight: 70, p: 1.25, borderRadius: 2, bgcolor: 'surface.inset', border: 1, borderColor: 'divider' }}>
        <Typography component="b" sx={{ fontWeight: 700 }}>
          {particle.name}
        </Typography>
        <br />
        Quarks:{' '}
        {particle.quarks.map((quark, index) => (
          <QuarkChip key={index} {...quark} />
        ))}
        <br />
        Total charge: <b>{chargeText(particle.quarks)}</b> (sum of the quark charges)
      </Box>
    </>
  );
};
