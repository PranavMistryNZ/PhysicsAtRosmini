import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import ButtonGroup from '@mui/material/ButtonGroup';
import Typography from '@mui/material/Typography';
import { useState } from 'react';
import { MathText } from '../../../components/content/MathText';
import { ControlBar,SliderControl } from '../../../simulation/controls';
import { clear, line, path, plotFrame, type Point } from '../../../simulation/drawing';
import { fmt } from '../../../simulation/format';
import { palette } from '../../../simulation/palette';
import { drawRichText } from '../../../simulation/richText';
import { SegmentedControl } from '../../../simulation/SegmentedControl';
import { SimulationCanvas, type CanvasFrame } from '../../../simulation/SimulationCanvas';
import { LIMIT_PRESETS, type LimitsPreset } from './limits';

type Scale = 'linear' | 'log';

const SCALES = [['linear', 'Linear x axis'], ['log', 'Log x axis']] as const;
const PRESET_OPTIONS = LIMIT_PRESETS.map((preset) => [preset.id, preset.name] as const);
const POINT_COUNT = 240;
const CANVAS_HEIGHT = { wide: 340, narrow: 300 };
const PLOT_MARGIN = { left: 48, top: 20, right: 24, bottom: 36 };

const drawPreset = ({ context, width, height }: CanvasFrame, preset: LimitsPreset, scale: Scale, xMax: number, isRevealed: boolean) => {
  clear(context, width, height);

  const isLog = scale === 'log';
  const toPlotX = (x: number) => (isLog ? Math.log10(x) : x);
  const fromPlotX = (plotX: number) => (isLog ? 10 ** plotX : plotX);
  const { xMin, yMin, yMax } = preset;
  const plotArea = { x: PLOT_MARGIN.left, y: PLOT_MARGIN.top, width: width - PLOT_MARGIN.left - PLOT_MARGIN.right, height: height - PLOT_MARGIN.top - PLOT_MARGIN.bottom };
  const { toX, toY } = plotFrame(
    context,
    plotArea,
    { xMin: toPlotX(xMin), xMax: toPlotX(xMax), yMin, yMax },
    { y: preset.yLabel, x: preset.xLabel, formatX: (plotX) => fmt(fromPlotX(plotX), 2), formatY: (value) => fmt(value, 2) },
  );

  if (!isRevealed) {
    drawRichText(context, 'Pick the sketch you expect to see the curve', plotArea.x + plotArea.width / 2, plotArea.y + plotArea.height / 2, palette.muted, 14, 'center', 'middle');
    return;
  }

  preset.markers.forEach(({ axis, value, label }) => {
    if (axis === 'y') {
      line(context, toX(toPlotX(xMin)), toY(value), toX(toPlotX(xMax)), toY(value), palette.yellow, 1.3, [6, 5]);
      drawRichText(context, label, plotArea.x + plotArea.width - 4, toY(value) - 5, palette.yellow, 11, 'right');
      return;
    }
    if (value > xMax) return;

    line(context, toX(toPlotX(value)), plotArea.y, toX(toPlotX(value)), plotArea.y + plotArea.height, palette.yellow, 1.3, [6, 5]);
    drawRichText(context, label, toX(toPlotX(value)) - 5, plotArea.y + 28, palette.yellow, 11, 'right');
  });

  preset.curves.forEach((curve, index) => {
    const points: Point[] = Array.from({ length: POINT_COUNT }, (_, step) => {
      const plotX = toPlotX(xMin) + ((toPlotX(xMax) - toPlotX(xMin)) * step) / (POINT_COUNT - 1);

      return [plotX, Math.min(yMax, Math.max(yMin, curve.at(fromPlotX(plotX))))];
    });
    path(context, points, toX, toY, palette[curve.color]);
    drawRichText(context, curve.label, plotArea.x + 10, plotArea.y + 40 + index * 16, palette[curve.color], 12);
  });
};

export const LimitsExplorer = () => {
  const [presetId, setPresetId] = useState(LIMIT_PRESETS[0]?.id ?? '');
  const [scale, setScale] = useState<Scale>('linear');
  const [percent, setPercent] = useState(100);
  const [guess, setGuess] = useState<number | undefined>(undefined);

  const preset = LIMIT_PRESETS.find(({ id }) => id === presetId);
  if (!preset) throw new Error(`draw limits explorer: no preset "${presetId}"`);

  const xMax = preset.xMin + ((preset.xMax - preset.xMin) * percent) / 100;
  const isRevealed = guess !== undefined;
  const verdict = guess === preset.answerIndex ? 'Your sketch matches.' : `The curve ${preset.guesses[preset.answerIndex]}.`;

  const choosePreset = (id: string) => {
    setPresetId(id);
    setGuess(undefined);
  };

  return (
    <div>
      <SegmentedControl label="Formula" value={presetId} options={PRESET_OPTIONS} onChange={choosePreset} />
      <Typography sx={{ mb: 1 }}>
        <MathText>{preset.formula}</MathText>
      </Typography>
      <ButtonGroup orientation="vertical" size="small" aria-label="Your prediction of the graph shape" sx={{ mb: 1 }}>
        {preset.guesses.map((text, index) => (
          <Button key={text} variant={guess === index ? 'contained' : 'outlined'} onClick={() => setGuess(index)} sx={{ textTransform: 'none' }}>
            <MathText>{text}</MathText>
          </Button>
        ))}
      </ButtonGroup>
      <SimulationCanvas
        label={`Graph of ${preset.yLabel} against ${preset.xLabel}.${isRevealed ? '' : ' The curve is hidden until you pick a prediction.'}`}
        height={CANVAS_HEIGHT}
        onDraw={(frame) => drawPreset(frame, preset, scale, xMax, isRevealed)}
      />
      <ControlBar>
        <SegmentedControl label="x axis scale" value={scale} options={SCALES} onChange={setScale} />
        <SliderControl label="Range of x shown" value={percent} text={`${percent}% of the range`} min={10} max={100} step={5} onChange={setPercent} />
        {isRevealed && (
          <Alert severity={guess === preset.answerIndex ? 'success' : 'info'}>
            <MathText>{`${verdict} ${preset.explanation}`}</MathText>
          </Alert>
        )}
      </ControlBar>
    </div>
  );
};
