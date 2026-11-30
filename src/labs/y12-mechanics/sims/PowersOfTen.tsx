import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { useState } from 'react';
import { Readout, SliderControl } from '../../../simulation/controls';
import { MAX_POWER, MIN_POWER, powerOfTenFigures, superscript } from './numbersMaths';

const POWERS = Array.from({ length: MAX_POWER - MIN_POWER + 1 }, (_, index) => MIN_POWER + index);
const LABEL_EVERY = 3;

export const PowersOfTen = () => {
  const [power, setPower] = useState(0);
  const figures = powerOfTenFigures(power);

  return (
    <Box sx={{ display: 'grid', gap: 1 }}>
      <SliderControl label="Size" value={power} text={figures.size} min={MIN_POWER} max={MAX_POWER} step={1} onChange={setPower} />
      <Box aria-hidden sx={{ display: 'grid', gridTemplateColumns: `repeat(${POWERS.length}, 1fr)`, textAlign: 'center', fontSize: 11 }}>
        {POWERS.map((p) => (
          <Box key={p} component="span" sx={{ py: 0.5, borderBottom: 3, borderColor: p === power ? 'var(--topic)' : 'divider', fontWeight: p === power ? 700 : 400 }}>
            {p % LABEL_EVERY === 0 ? `10${superscript(p)}` : ' '}
          </Box>
        ))}
      </Box>
      <Readout>
        Standard form <strong>{figures.standard}</strong> · Written out <strong>{figures.written}</strong> · In words <strong>{figures.words}</strong> · With a prefix <strong>{figures.prefixed}</strong>
      </Readout>
      <Typography role="status" sx={{ fontSize: 13 }}>{figures.example}</Typography>
    </Box>
  );
};
