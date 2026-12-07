import Button from '@mui/material/Button';
import { memo, useEffect, useRef, useState, type PointerEvent } from 'react';
import { ControlBar, Readout, SliderControl } from '../../../simulation/controls';
import { SIMULATION_RADIUS_PX } from '../../../simulation/SimulationCanvas';
import { clamp } from './canvasKit';
import { addArrows, phaseOf, probabilityOf, sampleHit } from './feynmanMaths';
import { plainWavelengthRgb } from './gratingMaths';
import { CENTRE_Y, MAX_OFFSET, SCREEN_X, SLIT_GAP, SLIT_X, WAVELENGTH_PX, construct, offsetForFringe, patternPath, slitOne, slitTwo, type Point } from './pathDifferenceMaths';
import { useWavelength } from './WavelengthContext';

const VIEW_WIDTH = 800;
const VIEW_HEIGHT = 440;
const GOLD = '#ffd27a';
const PALE = '#c9d3e6';
const BACKGROUND = '#080e20';
/** Seconds for a stopwatch to travel from its slit to P. */
const TRIP_SECONDS = 3;
const HITS_PER_SECOND = 60;
const MAX_HITS = 3000;
const CLOCK_RADIUS = 10;
const BOX = { width: 230, height: 130 };
/** Drawing units per unit arrow in the arrow-sum box. */
const ARROW_PX = 26;
const STRIP = { x: SCREEN_X + 30, width: 46 };
const PROBABILITY_PATH = patternPath();
const VIA_ONE = '#7fd4ff';
const VIA_TWO = '#ff9ad5';
const ARROW_COLOURS = [VIA_ONE, VIA_TWO, GOLD] as const;
const headId = (colour: string) => `feynmanHead${colour.slice(1)}`;

type Hit = { readonly offset: number; readonly across: number };

const rgb = ([red, green, blue]: readonly [number, number, number], alpha = 1) => `rgba(${Math.round(40 + 215 * red)},${Math.round(40 + 215 * green)},${Math.round(40 + 215 * blue)},${alpha})`;

const along = (from: Point, to: Point, fraction: number) => ({ x: from.x + (to.x - from.x) * fraction, y: from.y + (to.y - from.y) * fraction });

/** Clock face with its hand at this phase. SVG y points down, so the hand's y is negated. */
const Stopwatch = ({ at, phase, colour }: { readonly at: Point; readonly phase: number; readonly colour: string }) => (
  <g>
    <circle cx={at.x} cy={at.y} r={CLOCK_RADIUS} fill={BACKGROUND} stroke={colour} strokeWidth="2" />
    <line x1={at.x} y1={at.y} x2={at.x + CLOCK_RADIUS * 0.85 * Math.cos(phase)} y2={at.y - CLOCK_RADIUS * 0.85 * Math.sin(phase)} stroke="#ffffff" strokeWidth="2.2" strokeLinecap="round" />
  </g>
);

/** Kept apart and memoised so thousands of dots are not redrawn on every animation frame. */
const Hits = memo(({ hits, colour }: { readonly hits: readonly Hit[]; readonly colour: string }) => (
  <g fill={colour}>
    {hits.map(({ offset, across }, index) => (
      // Hits are only ever appended, so the index is a stable key.
      <circle key={index} cx={STRIP.x + 3 + across * (STRIP.width - 6)} cy={CENTRE_Y - offset} r="1.3" />
    ))}
  </g>
));

const ArrowLine = ({ from, to, colour, width }: { readonly from: Point; readonly to: Point; readonly colour: string; readonly width: number }) => (
  <line x1={from.x} y1={from.y} x2={to.x} y2={to.y} stroke={colour} strokeWidth={width} strokeLinecap="round" markerEnd={`url(#${headId(colour)})`} />
);

export const FeynmanView = () => {
  const [nm] = useWavelength();
  const [offset, setOffset] = useState(() => offsetForFringe(1));
  const [trip, setTrip] = useState(1);
  const [hits, setHits] = useState<readonly Hit[]>([]);
  const [isFiring, setIsFiring] = useState(false);
  const isDragging = useRef(false);
  const svgRef = useRef<SVGSVGElement>(null);
  const colour = rgb(plainWavelengthRgb(nm));

  useEffect(() => {
    const isStill = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let last: number | undefined;
    let owed = 0;
    let frame = requestAnimationFrame(function tick(now) {
      const delta = Math.min((now - (last ?? now)) / 1000, 0.05);
      last = now;
      if (!isStill) setTrip((value) => (value + delta / TRIP_SECONDS) % 1);

      if (isFiring) {
        owed += delta * HITS_PER_SECOND;
        const count = Math.floor(owed);
        owed -= count;
        if (count) setHits((before) => [...before, ...Array.from({ length: count }, () => ({ offset: sampleHit(), across: Math.random() }))].slice(0, MAX_HITS));
      }
      frame = requestAnimationFrame(tick);
    });

    return () => cancelAnimationFrame(frame);
  }, [isFiring]);

  const isFull = hits.length >= MAX_HITS;
  useEffect(() => {
    if (isFull) setIsFiring(false);
  }, [isFull]);

  const { point, firstLength, secondLength, difference } = construct(offset);
  const phaseOne = phaseOf(firstLength);
  const phaseTwo = phaseOf(secondLength);
  const sum = addArrows(phaseOne, phaseTwo);
  const probability = probabilityOf(sum);
  const relative = probability / 4;
  const phaseDegrees = ((((phaseOf(difference) * 180) / Math.PI) % 360) + 360) % 360;

  const offsetFromPointer = (event: PointerEvent) => {
    const box = svgRef.current?.getBoundingClientRect();
    if (!box) return offset;

    return clamp(CENTRE_Y - ((event.clientY - box.top) / box.height) * VIEW_HEIGHT, -MAX_OFFSET, MAX_OFFSET);
  };
  const startDrag = (event: PointerEvent<SVGElement>) => {
    isDragging.current = true;
    event.currentTarget.setPointerCapture(event.pointerId);
    setOffset(offsetFromPointer(event));
  };
  const moveDrag = (event: PointerEvent) => {
    if (isDragging.current) setOffset(offsetFromPointer(event));
  };
  const endDrag = () => {
    isDragging.current = false;
  };

  // The arrow-sum box sits on the side of the centre line away from P, so the rays never cross it.
  const isAbove = offset >= 0;
  const boxX = SLIT_X + 40;
  const boxY = isAbove ? CENTRE_Y + SLIT_GAP / 2 + 20 : CENTRE_Y - SLIT_GAP / 2 - 20 - BOX.height;
  // S1's arrow is drawn pointing right: only the angle between the two arrows matters.
  const origin = { x: boxX + 30 + ARROW_PX, y: boxY + 30 + (BOX.height - 56) / 2 };
  const firstTip = { x: origin.x + ARROW_PX, y: origin.y };
  const turn = phaseTwo - phaseOne;
  const secondTip = { x: firstTip.x + ARROW_PX * Math.cos(turn), y: firstTip.y - ARROW_PX * Math.sin(turn) };
  const isResultantVisible = probability > 0.01;

  const firstClock = along(slitOne, point, trip);
  const secondClock = along(slitTwo, point, trip);

  return (
    <div>
      <div style={{ overflowX: 'auto' }}>
        <svg
          ref={svgRef}
          viewBox={`0 0 ${VIEW_WIDTH} ${VIEW_HEIGHT}`}
          style={{ display: 'block', minWidth: 640, width: '100%', touchAction: 'pan-x', borderRadius: SIMULATION_RADIUS_PX }}
          role="img"
          aria-label="Feynman view: a particle can reach P on the screen through slit S1 or slit S2. A stopwatch hand turns along each path, and the two final arrows are added tip to tail to give the amplitude at P."
          onPointerMove={moveDrag}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
        >
          <defs>
            {ARROW_COLOURS.map((arrowColour) => (
              <marker key={arrowColour} id={headId(arrowColour)} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto">
                <path d="M0,1 L9,5 L0,9 z" fill={arrowColour} />
              </marker>
            ))}
          </defs>
          <rect width={VIEW_WIDTH} height={VIEW_HEIGHT} fill={BACKGROUND} />
          {[
            [30, slitOne.y - 5],
            [slitOne.y + 5, slitTwo.y - 5],
            [slitTwo.y + 5, 410],
          ].map(([from = 0, to = 0]) => (
            <rect key={from} x={SLIT_X - 6} y={from} width="12" height={to - from} fill="#e4e9f2" stroke="#5b6885" strokeWidth="1.5" />
          ))}
          {([[slitOne, 'S₁'], [slitTwo, 'S₂']] as const).map(([slit, name]) => (
            <g key={name}>
              <rect x={SLIT_X - 44} y={slit.y - 11} width="26" height="20" rx="3" fill="rgba(5,8,18,.85)" />
              <text x={SLIT_X - 31} y={slit.y + 4} textAnchor="middle" fill={GOLD} fontSize="14" fontWeight="bold">
                {name}
              </text>
            </g>
          ))}
          <rect x={SCREEN_X} y="20" width="6" height="400" fill="#e4e9f2" />
          <text x={SCREEN_X + 3} y="437" textAnchor="middle" fill={PALE} fontSize="12">
            screen
          </text>
          <path d={PROBABILITY_PATH} fill="none" stroke={colour} strokeWidth="2" opacity="0.9" />
          <text x={SCREEN_X - 40} y="437" textAnchor="middle" fill={PALE} fontSize="12">
            |A|²
          </text>
          <rect x={STRIP.x - 1} y="20" width={STRIP.width + 2} height="400" fill="#03050c" stroke="#5b6885" strokeWidth="1.5" />
          <Hits hits={hits} colour={colour} />
          <text x={STRIP.x + STRIP.width / 2} y="437" textAnchor="middle" fill={PALE} fontSize="12">
            hits
          </text>

          <line x1={slitOne.x} y1={slitOne.y} x2={point.x} y2={point.y} stroke={colour} strokeWidth="1.6" opacity="0.7" />
          <line x1={slitTwo.x} y1={slitTwo.y} x2={point.x} y2={point.y} stroke={colour} strokeWidth="1.6" opacity="0.7" />
          <Stopwatch at={firstClock} phase={phaseOf(trip * firstLength)} colour={colour} />
          <Stopwatch at={secondClock} phase={phaseOf(trip * secondLength)} colour={colour} />

          <rect x={boxX} y={boxY} width={BOX.width} height={BOX.height} rx="8" fill="#0d1428" stroke={GOLD} strokeWidth="1.5" />
          <text x={boxX + 10} y={boxY + 18} fill={PALE} fontSize="11">
            arrows at P, added tip to tail
          </text>
          <ArrowLine from={origin} to={firstTip} colour={VIA_ONE} width={3} />
          <ArrowLine from={firstTip} to={secondTip} colour={VIA_TWO} width={3} />
          {isResultantVisible && <ArrowLine from={origin} to={secondTip} colour={GOLD} width={3.5} />}
          <circle cx={origin.x} cy={origin.y} r="2.5" fill="#ffffff" />
          <text x={boxX + 150} y={boxY + 44} fill={VIA_ONE} fontSize="11">
            via S₁
          </text>
          <text x={boxX + 150} y={boxY + 60} fill={VIA_TWO} fontSize="11">
            via S₂
          </text>
          <text x={boxX + 150} y={boxY + 76} fill={GOLD} fontSize="11">
            sum A
          </text>
          <text x={boxX + 10} y={boxY + BOX.height - 10} fill={GOLD} fontSize="14" fontWeight="bold">
            {`|A|² = ${probability.toFixed(2)} (${Math.round(relative * 100)}% of max)`}
          </text>

          <circle cx={point.x} cy={point.y} r={8 + 16 * relative} fill={colour} opacity={0.15 + 0.7 * relative} />
          <circle cx={point.x} cy={point.y} r="7" fill="#ffffff" stroke={BACKGROUND} strokeWidth="2" style={{ cursor: 'grab' }} onPointerDown={startDrag} />
          <rect x={point.x - 34} y={point.y - 24} width="20" height="20" rx="4" fill="rgba(5,8,18,.88)" />
          <text x={point.x - 29} y={point.y - 9} fill="#ffffff" fontSize="14" fontWeight="bold">
            P
          </text>
          <rect x={SCREEN_X - 40} y="20" width="80" height="400" fill="transparent" style={{ cursor: 'ns-resize' }} onPointerDown={startDrag} />
        </svg>
      </div>
      <p>
        <b style={{ color: '#b98a1f' }}>Feynman&apos;s stopwatches.</b> Treat light as particles (photons). A photon can reach P through S₁ or through S₂, and we cannot tell which. Along each path a stopwatch hand turns once for every wavelength travelled. At P, the two final hands are arrows: put them tip to tail and the arrow from start to finish is the amplitude <i>A</i>. The chance of a photon landing at P is proportional to |<i>A</i>|². Arrows in step add to twice the length (|<i>A</i>|² = 4, a bright fringe). Arrows pointing opposite ways cancel (|<i>A</i>|² = 0, a dark fringe).
      </p>
      <p>
        Press <b>Fire photons</b> to send photons one at a time. Each lands at a single random point, yet the hits build up the same fringe pattern as the |<i>A</i>|² curve.
      </p>
      <ControlBar>
        <SliderControl label="Position of P (x, measured from the central maximum)" value={offset} text={`${(difference / WAVELENGTH_PX).toFixed(2)}λ path difference`} min={-MAX_OFFSET} max={MAX_OFFSET} step={0.5} onChange={setOffset} />
        <div role="group" aria-label="Photons">
          <Button size="small" variant={isFiring ? 'contained' : 'outlined'} aria-pressed={isFiring} disabled={isFull} onClick={() => setIsFiring((value) => !value)}>
            {isFiring ? 'Pause photons' : 'Fire photons'}
          </Button>{' '}
          <Button size="small" variant="outlined" disabled={!hits.length} onClick={() => setHits([])}>
            Clear hits
          </Button>
        </div>
        <Readout>
          S₁P = {(firstLength / WAVELENGTH_PX).toFixed(2)}λ &nbsp;·&nbsp; S₂P = {(secondLength / WAVELENGTH_PX).toFixed(2)}λ
          <br />
          Angle between the arrows = <strong>{Math.round(phaseDegrees)}°</strong>
          <br />
          |A|² = <strong>{probability.toFixed(2)}</strong> of a possible 4 &nbsp;·&nbsp; Photons on the screen: <strong>{hits.length}</strong>
        </Readout>
      </ControlBar>
    </div>
  );
};
