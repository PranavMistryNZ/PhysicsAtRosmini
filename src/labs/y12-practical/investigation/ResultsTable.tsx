import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import { fmt } from '../../../simulation/format';
import { meanSI } from './collect';
import type { Experiment, Run } from './types';

type ResultsTableProps = {
  readonly experiment: Experiment;
  readonly run: Run;
  /** The mean column is in the unit of the dependent variable, so it appears once the student has converted. */
  readonly showMean: boolean;
};

export const ResultsTable = ({ experiment, run, showMean }: ResultsTableProps) => {
  const { iv, dv, recorded, ivPlaces } = experiment;
  const repeats = run.readings[0]?.raw.length ?? 0;

  return (
    <TableContainer>
      <Table size="small" aria-label="Results">
        <TableHead>
          <TableRow>
            <TableCell>
              {iv.name} {iv.symbol} ({iv.unit})
            </TableCell>
            {Array.from({ length: repeats }, (_, index) => (
              <TableCell key={index}>
                Repeat {index + 1}: {recorded.what} ({recorded.unit})
              </TableCell>
            ))}
            {showMean && (
              <TableCell>
                Mean {dv.name} {dv.symbol} ({dv.unit})
              </TableCell>
            )}
          </TableRow>
        </TableHead>
        <TableBody>
          {run.readings.map((reading) => (
            <TableRow key={reading.iv}>
              <TableCell>{reading.iv.toFixed(ivPlaces)}</TableCell>
              {reading.raw.map((value, index) => (
                <TableCell key={index}>{value.toFixed(recorded.places)}</TableCell>
              ))}
              {showMean && <TableCell>{fmt(meanSI(reading, experiment))}</TableCell>}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
};
