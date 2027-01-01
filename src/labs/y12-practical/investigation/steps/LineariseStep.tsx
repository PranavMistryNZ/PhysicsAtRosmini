import Box from '@mui/material/Box';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Typography from '@mui/material/Typography';
import { MathText } from '../../../../components/content/MathText';
import { Note } from '../../../../components/content/Note';
import { fmt } from '../../../../simulation/format';
import { axisLabel, TRANSFORMS, transformById, transformedLabel, verdictFor, type TransformId } from '../../plotter';
import { fitRun, meanSI } from '../collect';
import { SelectField } from '../SelectField';
import type { RunStepProps } from '../StepProps';

const TRANSFORM_OPTIONS = TRANSFORMS.map(({ id, label }): readonly [TransformId, string] => [id, id === 'x' ? 'Leave x as it is' : `Use ${label}`]);

export const LineariseStep = ({ state, experiment, run, update }: RunStepProps) => {
  const { iv, dv, theoryTex, gradientTex } = experiment;
  const chosen = state.transform;
  const transform = chosen && transformById(chosen);
  const verdict = chosen && verdictFor(fitRun(run, experiment, chosen, state.excluded), chosen);

  return (
    <Box sx={{ display: 'grid', gap: 2 }}>
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, gap: 2 }}>
        <Box>
          <Typography variant="subtitle2">The theory</Typography>
          <MathText>{`$${theoryTex}$`}</MathText>
        </Box>
        <Box>
          <Typography variant="subtitle2">A straight line</Typography>
          <MathText>{'$y = mx + c$'}</MathText>
        </Box>
      </Box>
      <Box>
        <SelectField label="What should the x-axis show?" value={state.transform} options={TRANSFORM_OPTIONS} onChange={(next) => update({ transform: next })} />
      </Box>
      {chosen && transform && verdict && (
        <>
          <Note role="status">{verdict.text}</Note>
          <TableContainer>
            <Table size="small" aria-label="Processed data">
              <TableHead>
                <TableRow>
                  <TableCell>{axisLabel(transformedLabel(chosen, iv.symbol), transform.unit(iv.unit))}</TableCell>
                  <TableCell>{axisLabel(dv.symbol, dv.unit)}</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {run.readings.map((reading) => (
                  <TableRow key={reading.iv}>
                    <TableCell>{fmt(transform.apply(reading.iv), 4)}</TableCell>
                    <TableCell>{fmt(meanSI(reading, experiment), 4)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
          {chosen === experiment.transform && (
            <Note>
              <MathText>{`Here $y$ is $${dv.symbol}$ and $x$ is $${transform.tex(iv.symbol)}$. The gradient $m$ equals $${gradientTex}$.`}</MathText>
            </Note>
          )}
        </>
      )}
    </Box>
  );
};
