import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import { useState } from 'react';
import { MathText } from '../../../components/content/MathText';
import { ControlBar, Readout, SliderControl } from '../../../simulation/controls';
import { fmt } from '../../../simulation/format';
import { gratingCalculation } from './soundMaths';

const BAD_ERROR_PERCENT = 5;

export const GratingCalculator = () => {
  const [density, setDensity] = useState(450);
  const [nm, setNm] = useState(532);
  const [screen, setScreen] = useState(1.5);
  const { spacing, ratio, maxOrder, rows, missingSine } = gratingCalculation(density, nm, screen);

  return (
    <div>
      <ControlBar>
        <SliderControl label="Grating" value={density} text={`${density} lines/mm`} min={50} max={1200} step={10} onChange={setDensity} />
        <SliderControl label="Wavelength" value={nm} text={`${nm} nm`} min={380} max={750} step={1} onChange={setNm} />
        <SliderControl label="Grating-to-screen distance" value={screen} text={`${screen.toFixed(2)} m`} min={0.3} max={4} step={0.05} onChange={setScreen} />
        <Readout>
          <MathText>{`$N = ${density} \\times 10^{3} = ${fmt(density * 1000)}\\,\\mathrm{lines\\,m^{-1}}$`}</MathText>
          <br />
          <MathText>{`$d = \\frac{1}{N} =$`}</MathText> <strong>{fmt(spacing)} m</strong>
          <br />
          <MathText>{`$d/\\lambda = ${ratio.toFixed(2)} \\to n_{\\text{max}} =$`}</MathText> <strong>{maxOrder}</strong> (round down)
          <br />
          Total bright maxima = 2({maxOrder}) + 1 = <strong>{2 * maxOrder + 1}</strong>
        </Readout>
      </ControlBar>
      <TableContainer>
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>n</TableCell>
              <TableCell>sin θ = nλ/d</TableCell>
              <TableCell>θ</TableCell>
              <TableCell>x = L tan θ</TableCell>
              <TableCell>small-angle estimate nλL/d</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {rows.map((row) => (
              <TableRow key={row.order}>
                <TableCell>{row.order}</TableCell>
                <TableCell>{row.sine.toFixed(3)}</TableCell>
                <TableCell>{row.degrees.toFixed(1)}°</TableCell>
                <TableCell>{row.x.toFixed(3)} m</TableCell>
                <TableCell sx={{ color: Math.abs(row.errorPercent) > BAD_ERROR_PERCENT ? 'error.main' : undefined }}>
                  {row.smallAngleX.toFixed(3)} m ({row.errorPercent.toFixed(0)}%)
                </TableCell>
              </TableRow>
            ))}
            <TableRow>
              <TableCell sx={{ color: 'error.main' }}>{maxOrder + 1}</TableCell>
              <TableCell sx={{ color: 'error.main' }}>{missingSine.toFixed(3)}</TableCell>
              <TableCell colSpan={3} sx={{ color: 'error.main' }}>
                sin θ &gt; 1, so this order does not exist
              </TableCell>
            </TableRow>
          </TableBody>
        </Table>
      </TableContainer>
    </div>
  );
};
