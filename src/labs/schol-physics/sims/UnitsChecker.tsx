import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { useState } from 'react';
import { MathText } from '../../../components/content/MathText';
import { ControlBar, Readout } from '../../../simulation/controls';
import { SegmentedControl } from '../../../simulation/SegmentedControl';
import { DRILLS, PHYSICS_SYMBOLS, dimensionOf, formatDimension, isSameDimension, type Dimension, type DimensionResult } from './units';

type Side = 'left' | 'right';
type Prediction = 'consistent' | 'not consistent';

const PREDICTIONS = [['consistent', 'I predict consistent'], ['not consistent', 'I predict not consistent']] as const;

const UNIT_POWER = /\^(-?[\d.]+)/g;

const unitsTex = (dimension: Dimension) => formatDimension(dimension).replace(UNIT_POWER, '$^{$1}$');

// An error message holds what the student typed, so it is shown as plain text, never as maths.
const UnitsText = ({ result }: { readonly result: DimensionResult }) => (result.kind === 'dimension' ? <MathText>{unitsTex(result.dimension)}</MathText> : `error: ${result.message}`);

const isConsistent = (left: DimensionResult, right: DimensionResult) => left.kind === 'dimension' && right.kind === 'dimension' && isSameDimension(left.dimension, right.dimension);

export const UnitsChecker = () => {
  const [sides, setSides] = useState<Record<Side, string>>({ left: 'F', right: 'm a' });
  const [activeSide, setActiveSide] = useState<Side>('right');
  const [drillIndex, setDrillIndex] = useState(0);
  const [prediction, setPrediction] = useState<Prediction>('consistent');
  const [isRevealed, setIsRevealed] = useState(false);

  const left = dimensionOf(sides.left);
  const right = dimensionOf(sides.right);
  const drill = DRILLS[drillIndex];
  const drillIsRight = drill !== undefined && (prediction === 'consistent') === drill.isConsistent;

  const insert = (symbol: string) => setSides({ ...sides, [activeSide]: `${sides[activeSide]} ${symbol}`.trim() });

  const loadDrill = (index: number) => {
    setDrillIndex(index);
    setIsRevealed(false);
  };

  const check = () => {
    if (!drill) return;
    setSides({ left: drill.left, right: drill.right });
    setIsRevealed(true);
  };

  return (
    <div>
      <ControlBar>
        <TextField size="small" label="Left side" value={sides.left} onFocus={() => setActiveSide('left')} onChange={(event) => setSides({ ...sides, left: event.target.value })} />
        <TextField size="small" label="Right side" value={sides.right} onFocus={() => setActiveSide('right')} onChange={(event) => setSides({ ...sides, right: event.target.value })} />
        <Typography variant="body2" sx={{ gridColumn: '1 / -1' }}>
          Write products with spaces or *, quotients with /, powers as v^2 or v^(1/2), and sqrt(...). Click a symbol to add it to the side you last typed in.
        </Typography>
        <div style={{ gridColumn: '1 / -1' }} role="group" aria-label="Symbols">
          {Object.entries(PHYSICS_SYMBOLS).map(([symbol, dimension]) => (
            <Chip key={symbol} size="small" sx={{ m: 0.25 }} label={
                <>
                  {symbol}: <MathText>{unitsTex(dimension)}</MathText>
                </>
              }
              onClick={() => insert(symbol)} />
          ))}
        </div>
        <Readout aria-live="polite">
          Left:{' '}
          <strong>
            <UnitsText result={left} />
          </strong>
          <br />
          Right:{' '}
          <strong>
            <UnitsText result={right} />
          </strong>
          <br />
          <strong>{isConsistent(left, right) ? 'consistent' : 'not consistent'}</strong>
        </Readout>
      </ControlBar>

      {drill && (
        <ControlBar>
          <Typography sx={{ gridColumn: '1 / -1' }}>
            Drill {drillIndex + 1} of {DRILLS.length}: is <MathText>{drill.formula}</MathText> dimensionally consistent?
          </Typography>
          <SegmentedControl label="Your prediction" value={prediction} options={PREDICTIONS} onChange={setPrediction} />
          <Button variant="contained" size="small" onClick={check}>
            Check it
          </Button>
          <Button variant="outlined" size="small" onClick={() => loadDrill((drillIndex + 1) % DRILLS.length)}>
            Next formula
          </Button>
          {isRevealed && (
            <Alert severity={drillIsRight ? 'success' : 'warning'}>
              <MathText>{`${drillIsRight ? 'Your prediction was right.' : 'Your prediction was wrong.'} The formula is ${drill.isConsistent ? 'consistent' : 'not consistent'}. ${drill.explanation}`}</MathText>
            </Alert>
          )}
        </ControlBar>
      )}
    </div>
  );
};
