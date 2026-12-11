import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import { useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { LabFigure } from '../../../components/content/LabFigure';
import { Readout } from '../../../simulation/controls';
import { checkBand, SERIES_NAMES, VISIBLE_BAND, type BandPlacements, type BandResult, type SeriesName } from './seriesBands';

const VIEW_WIDTH = 420;
const VIEW_HEIGHT = 180;
const BAR_LEFT = 36;
const BAR_RIGHT = 384;
const BAR_TOP = 50;
const BAR_BOTTOM = 80;
const LABEL_Y = 30;
const CHIP_WIDTH = 66;
const CHIP_HEIGHT = 22;
const TRAY_Y = 156;
const TRAY_FIRST_X = 140;
const TRAY_SPACING = 90;
const KEY_STEP = 0.02;
const KEY_BIG_STEP = 0.1;
const KEY_START = 0.5;

/** Visible light runs from red at its low-frequency end to violet at its high-frequency end. */
const VISIBLE_STOPS = [
  ['0', '#e53935'],
  ['0.2', '#fb8c00'],
  ['0.4', '#fdd835'],
  ['0.6', '#43a047'],
  ['0.8', '#1e88e5'],
  ['1', '#8e24aa'],
] as const;

const RESULT_TEXT: Record<BandResult, string> = {
  correct: 'in the right place',
  'too low': 'too far left (too low a frequency)',
  'too high': 'too far right (too high a frequency)',
  'not placed': 'not placed yet',
};

const barX = (fraction: number) => BAR_LEFT + fraction * (BAR_RIGHT - BAR_LEFT);

const clampFraction = (fraction: number) => Math.min(1, Math.max(0, fraction));

const visibleLeft = barX(VISIBLE_BAND.first);
const visibleRight = barX(VISIBLE_BAND.last);

const SeriesChip = ({ x, y, name, isWrong }: { x: number; y: number; name: SeriesName; isWrong: boolean }) => (
  <>
    <rect x={x - CHIP_WIDTH / 2} y={y - CHIP_HEIGHT / 2 - 4} width={CHIP_WIDTH} height={CHIP_HEIGHT} rx={5} className={isWrong ? 'c2 thin' : 'c1 thin'} fill="transparent" />
    <text x={x} y={y + 3} textAnchor="middle" className={isWrong ? 't2' : 't1'}>
      {name}
    </text>
  </>
);

/** Exam-style sketch: mark where the Lyman, Balmer and Paschen series are on an electromagnetic spectrum that shows only the visible band. */
export const SeriesBandsActivity = () => {
  const [placements, setPlacements] = useState<BandPlacements>({});
  const [isChecked, setIsChecked] = useState(false);
  const svg = useRef<SVGSVGElement>(null);

  const checks = SERIES_NAMES.map((name) => ({ name, result: checkBand(name, placements[name]) }));
  const correctCount = checks.filter(({ result }) => result === 'correct').length;

  const place = (name: SeriesName, fraction: number) => {
    setPlacements((existing) => ({ ...existing, [name]: clampFraction(fraction) }));
    setIsChecked(false);
  };

  const fractionAt = (clientX: number) => {
    const bounds = svg.current?.getBoundingClientRect();
    if (!bounds) return KEY_START;

    const x = ((clientX - bounds.left) / bounds.width) * VIEW_WIDTH;
    return (x - BAR_LEFT) / (BAR_RIGHT - BAR_LEFT);
  };

  const startDrag = (name: SeriesName) => (event: PointerEvent<SVGGElement>) => {
    event.currentTarget.setPointerCapture(event.pointerId);
    place(name, fractionAt(event.clientX));
  };

  const drag = (name: SeriesName) => (event: PointerEvent<SVGGElement>) => {
    if (event.currentTarget.hasPointerCapture(event.pointerId)) place(name, fractionAt(event.clientX));
  };

  const nudge = (name: SeriesName) => (event: KeyboardEvent<SVGGElement>) => {
    const step = event.shiftKey ? KEY_BIG_STEP : KEY_STEP;
    const current = placements[name] ?? KEY_START;
    const moves: Partial<Record<string, number>> = { ArrowRight: current + step, ArrowUp: current + step, ArrowLeft: current - step, ArrowDown: current - step, Home: 0, End: 1 };
    const next = moves[event.key];
    if (next === undefined) return;

    event.preventDefault();
    place(name, next);
  };

  const startAgain = () => {
    setPlacements({});
    setIsChecked(false);
  };

  return (
    <div>
      <LabFigure caption="Drag each series name onto the spectrum where its lines are, or focus one and use the arrow keys.">
        <svg
          ref={svg}
          viewBox={`0 0 ${VIEW_WIDTH} ${VIEW_HEIGHT}`}
          role="group"
          aria-label="A sketch of the electromagnetic spectrum from low to high frequency, with only the visible light band marked, and three series names to place on it"
          style={{ touchAction: 'none' }}
        >
          <defs>
            <linearGradient id="seriesBandsVisible">
              {VISIBLE_STOPS.map(([offset, color]) => (
                <stop key={offset} offset={offset} stopColor={color} />
              ))}
            </linearGradient>
          </defs>

          <rect x={BAR_LEFT} y={BAR_TOP} width={BAR_RIGHT - BAR_LEFT} height={BAR_BOTTOM - BAR_TOP} className="ax" />
          <rect x={visibleLeft} y={BAR_TOP} width={visibleRight - visibleLeft} height={BAR_BOTTOM - BAR_TOP} fill="url(#seriesBandsVisible)" />
          {isChecked ? (
            <>
              <text x={(BAR_LEFT + visibleLeft) / 2} y={BAR_TOP + 20} textAnchor="middle" className="mu">
                infrared
              </text>
              <text x={(visibleRight + BAR_RIGHT) / 2} y={BAR_TOP + 20} textAnchor="middle" className="mu">
                ultraviolet
              </text>
            </>
          ) : null}

          <text x={BAR_LEFT} y={BAR_BOTTOM + 18} className="mu" fontSize="11">
            low frequencies
          </text>
          <text x={(visibleLeft + visibleRight) / 2} y={BAR_BOTTOM + 18} textAnchor="middle" className="mu" fontSize="11">
            visible light
          </text>
          <text x={BAR_RIGHT} y={BAR_BOTTOM + 18} textAnchor="end" className="mu" fontSize="11">
            high frequencies
          </text>
          <text x={VIEW_WIDTH / 2} y={BAR_BOTTOM + 38} textAnchor="middle" className="mu" fontSize="11">
            electromagnetic spectrum
          </text>
          <text x={BAR_LEFT} y={TRAY_Y + 3} className="mu" fontSize="11">
            to place:
          </text>

          {checks.map(({ name, result }, index) => {
            const placed = placements[name];
            const isWrong = isChecked && result !== 'correct';

            return (
              <g
                key={name}
                role="slider"
                tabIndex={0}
                aria-label={`${name} series`}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={Math.round((placed ?? 0) * 100)}
                aria-valuetext={placed === undefined ? 'not placed' : `${Math.round(placed * 100)}% along the spectrum from low frequency`}
                style={{ cursor: 'ew-resize' }}
                onPointerDown={startDrag(name)}
                onPointerMove={drag(name)}
                onKeyDown={nudge(name)}
              >
                {placed === undefined ? (
                  <SeriesChip x={TRAY_FIRST_X + index * TRAY_SPACING} y={TRAY_Y} name={name} isWrong={false} />
                ) : (
                  <>
                    <line x1={barX(placed)} y1={LABEL_Y + 8} x2={barX(placed)} y2={BAR_BOTTOM} className={isWrong ? 'c2 thin' : 'c1 thin'} />
                    <SeriesChip x={barX(placed)} y={LABEL_Y} name={name} isWrong={isWrong} />
                  </>
                )}
              </g>
            );
          })}
        </svg>
      </LabFigure>
      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, my: 1.5 }}>
        <Button variant="contained" size="small" onClick={() => setIsChecked(true)}>
          Check
        </Button>
        <Button variant="outlined" size="small" onClick={startAgain}>
          Start again
        </Button>
      </Box>
      <Readout aria-live="polite">
        {isChecked ? (
          <>
            <strong>{`${correctCount} of ${checks.length} series in the right place.`}</strong>
            {checks.map(({ name, result }) => (
              <span key={name}>
                <br />
                {`${name}: ${RESULT_TEXT[result]}.`}
              </span>
            ))}
            <br />
            Paschen is infrared: every drop to n = 3 gives out at most 1.51 eV, less than any visible photon. Balmer has the visible lines, the drops to n = 2 (its highest lines run just into the ultraviolet). Lyman is
            ultraviolet: even the smallest drop to n = 1 gives out 10.2 eV, far more than any visible photon.
          </>
        ) : (
          <>
            Bigger drops give higher-frequency photons. Think about how big the drops to n = 1, n = 2 and n = 3 are, then press <strong>Check</strong>.
          </>
        )}
      </Readout>
    </div>
  );
};
