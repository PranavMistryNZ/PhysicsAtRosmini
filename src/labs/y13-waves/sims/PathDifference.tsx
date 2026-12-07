import Button from '@mui/material/Button';
import { useEffect, useRef, useState, type PointerEvent } from 'react';
import { ControlBar, Readout, SliderControl } from '../../../simulation/controls';
import { SIMULATION_RADIUS_PX } from '../../../simulation/SimulationCanvas';
import { clamp } from './canvasKit';
import { plainWavelengthRgb } from './gratingMaths';
import {
  CENTRE_Y,
  FRINGE_TOLERANCE,
  MAX_OFFSET,
  SCREEN_X,
  SLIT_GAP,
  SLIT_X,
  WAVELENGTH_PX,
  brightness,
  classify,
  construct,
  offsetForFringe,
  patternPath,
  slitOne,
  slitTwo,
  wavyRay,
} from './pathDifferenceMaths';
import { useWavelength } from './WavelengthContext';

const VIEW_WIDTH = 800;
const VIEW_HEIGHT = 440;
/** The double-slit wave view shares this space in a tab, so it matches the diagram's shape. */
export const PATH_DIFFERENCE_ASPECT_RATIO = VIEW_WIDTH / VIEW_HEIGHT;
const PHASE_SPEED = 6;
const ARC_RADIUS = 150;
const SMALL_ARC_RADIUS = 40;
const ZOOM = 2.6;
const BOX = { width: 260, height: 104 };
const GOLD = '#ffd27a';
const PALE = '#c9d3e6';
const SNAPS: readonly (readonly [number, string])[] = [
  [0, 'Bright · n = 0'],
  [1, 'Bright · n = 1'],
  [2, 'Bright · n = 2'],
  [0.5, 'Dark · ½λ'],
  [1.5, 'Dark · 1½λ'],
];
const ORDERS = [-2, -1, 0, 1, 2];
const SERIF = 'Georgia,serif';
const PATTERN_PATH = patternPath();
const STRIP_ROWS = Array.from({ length: 200 }, (_, i) => -200 + i * 2);

const rgb = ([red, green, blue]: readonly [number, number, number], alpha = 1) => `rgba(${Math.round(40 + 215 * red)},${Math.round(40 + 215 * green)},${Math.round(40 + 215 * blue)},${alpha})`;

const tickMarks = (from: { x: number; y: number }, unitX: number, unitY: number, count: number, half: number) =>
  Array.from({ length: count }, (_, k) => {
    const x = from.x + unitX * k * WAVELENGTH_PX;
    const y = from.y + unitY * k * WAVELENGTH_PX;

    return { k, x1: x - unitY * half, y1: y + unitX * half, x2: x + unitY * half, y2: y - unitX * half };
  });

export const PathDifference = () => {
  const [nm] = useWavelength();
  const [offset, setOffset] = useState(() => offsetForFringe(1));
  const [phase, setPhase] = useState(0);
  const isDragging = useRef(false);
  const svgRef = useRef<SVGSVGElement>(null);
  const colour = plainWavelengthRgb(nm);

  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;

    let last = 0;
    let frame = requestAnimationFrame(function tick(now) {
      const delta = Math.min((now - last) / 1000 || 0, 0.05);
      last = now;
      setPhase((value) => value - delta * PHASE_SPEED);
      frame = requestAnimationFrame(tick);
    });

    return () => cancelAnimationFrame(frame);
  }, []);

  const { point, firstLength, secondLength, difference, wavelengths, near, far, nearName, foot, isVisible } = construct(offset);
  const size = Math.abs(wavelengths);
  const { verdict, whole } = classify(wavelengths);
  const light = brightness(wavelengths);
  const isAbove = offset >= 0;
  const flip = isAbove ? 1 : -1;
  const lineColour = rgb(colour);
  const unitX = (foot.x - near.x) / (Math.abs(difference) || 1);
  const unitY = (foot.y - near.y) / (Math.abs(difference) || 1);
  const tickCount = Math.floor((Math.abs(difference) + 0.6) / WAVELENGTH_PX) + 1;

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

  const angle = Math.atan2(offset, SCREEN_X - SLIT_X);
  const arcEnd = { x: SLIT_X + ARC_RADIUS * Math.cos(angle), y: CENTRE_Y - ARC_RADIUS * Math.sin(angle) };
  const nearAngle = Math.atan2(near.y - far.y, near.x - far.x);
  const footAngle = Math.atan2(foot.y - far.y, foot.x - far.x);
  const arcSweep = ((footAngle - nearAngle + 3 * Math.PI) % (2 * Math.PI)) - Math.PI > 0 ? 1 : 0;
  const arcStart = { x: far.x + SMALL_ARC_RADIUS * Math.cos(nearAngle), y: far.y + SMALL_ARC_RADIUS * Math.sin(nearAngle) };
  const arcStop = { x: far.x + SMALL_ARC_RADIUS * Math.cos(footAngle), y: far.y + SMALL_ARC_RADIUS * Math.sin(footAngle) };
  const smallArc = `M${arcStart.x.toFixed(2)},${arcStart.y.toFixed(2)} A${SMALL_ARC_RADIUS},${SMALL_ARC_RADIUS} 0 0 ${arcSweep} ${arcStop.x.toFixed(2)},${arcStop.y.toFixed(2)}`;
  const smallLabel = { x: arcStop.x + 10, y: arcStop.y + (isAbove ? 4 : 12) };
  const toNear = { x: near.x - foot.x, y: near.y - foot.y };
  const toFar = { x: far.x - foot.x, y: far.y - foot.y };
  const nearLength = Math.hypot(toNear.x, toNear.y) || 1;
  const farLength = Math.hypot(toFar.x, toFar.y) || 1;
  const SQUARE = 6;
  const cornerA = { x: foot.x + (toNear.x / nearLength) * SQUARE, y: foot.y + (toNear.y / nearLength) * SQUARE };
  const cornerB = { x: foot.x + (toFar.x / farLength) * SQUARE, y: foot.y + (toFar.y / farLength) * SQUARE };
  const rightAngle = `M${cornerA.x.toFixed(2)},${cornerA.y.toFixed(2)} L${(cornerA.x + (toFar.x / farLength) * SQUARE).toFixed(2)},${(cornerA.y + (toFar.y / farLength) * SQUARE).toFixed(2)} L${cornerB.x.toFixed(2)},${cornerB.y.toFixed(2)}`;
  const labelText = `path difference = ${size.toFixed(2)}λ`;

  const insetX = SLIT_X + 30;
  const insetY = isAbove ? CENTRE_Y + SLIT_GAP / 2 + 30 : CENTRE_Y - SLIT_GAP / 2 - 30 - BOX.height;
  const focus = { x: (near.x + foot.x) / 2 + 6, y: (near.y + foot.y) / 2 };

  const snapActive = (target: number) => Math.abs(size - target) < FRINGE_TOLERANCE;
  const positionText = Math.abs(offset) < 0.6 ? 'at the centre' : offset > 0 ? 'above centre' : 'below centre';

  return (
    <div>
      <p>
        <small>Swipe the diagram sideways to see the screen and drag P.</small>
      </p>
      <div style={{ overflowX: 'auto' }}>
        <svg
          ref={svgRef}
          viewBox={`0 0 ${VIEW_WIDTH} ${VIEW_HEIGHT}`}
          style={{ display: 'block', minWidth: 640, width: '100%', touchAction: 'pan-x', borderRadius: SIMULATION_RADIUS_PX }}
          role="img"
          aria-label="Two slits S1 and S2 a distance d apart, a screen a distance L away, and a point P on the screen. Waves travel from each slit to P; the extra distance is highlighted as the path difference."
          onPointerMove={moveDrag}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
        >
          <defs>
            <marker id="y13Arrow" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
              <path d="M0,1 L9,5 L0,9 z" fill={PALE} />
            </marker>
            <clipPath id="y13InsetClip">
              <rect x={insetX + 1} y={insetY + 1} width={BOX.width - 2} height={BOX.height - 2} />
            </clipPath>
          </defs>
          <rect width={VIEW_WIDTH} height={VIEW_HEIGHT} fill="#080e20" />
          <g>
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
            <line x1={SLIT_X - 58} y1={slitOne.y} x2={SLIT_X - 58} y2={slitTwo.y} stroke={PALE} strokeWidth="1.5" markerStart="url(#y13Arrow)" markerEnd="url(#y13Arrow)" />
            <text x={SLIT_X - 72} y={CENTRE_Y + 5} textAnchor="middle" fill="#e6ecf7" fontSize="16" fontStyle="italic" fontFamily={SERIF}>
              d
            </text>
            <line x1={SLIT_X} y1={CENTRE_Y} x2={SCREEN_X} y2={CENTRE_Y} stroke="#56627e" strokeWidth="1.2" strokeDasharray="6 5" />
            <rect x={SCREEN_X} y="20" width="6" height="400" fill="#e4e9f2" />
            <text x={SCREEN_X + 3} y="437" textAnchor="middle" fill={PALE} fontSize="12">
              screen
            </text>
            <line x1={SLIT_X} y1="424" x2={SCREEN_X - 14} y2="424" stroke={PALE} strokeWidth="1.5" markerStart="url(#y13Arrow)" markerEnd="url(#y13Arrow)" />
            <rect x={(SLIT_X + SCREEN_X) / 2 - 12} y="414" width="24" height="18" fill="#080e20" />
            <text x={(SLIT_X + SCREEN_X) / 2} y="429" textAnchor="middle" fill="#e6ecf7" fontSize="16" fontStyle="italic" fontFamily={SERIF}>
              L
            </text>
            <path d={PATTERN_PATH} fill="none" stroke={rgb(colour, 0.95)} strokeWidth="2" />
            {STRIP_ROWS.map((y) => (
              <rect key={y} x={SCREEN_X + 30} y={CENTRE_Y - y - 2} width="46" height="2.2" fill={rgb(colour, 0.06 + 0.94 * brightnessAt(y + 1))} />
            ))}
            <rect x={SCREEN_X + 29} y="20" width="48" height="400" fill="none" stroke="#5b6885" strokeWidth="1.5" />
            <text x={SCREEN_X + 53} y="437" textAnchor="middle" fill={PALE} fontSize="12">
              pattern
            </text>
            {ORDERS.map((order) => (
              <text key={order} x={SCREEN_X + 86} y={CENTRE_Y - (order < 0 ? -1 : 1) * offsetForFringe(Math.abs(order)) + 4} fill={PALE} fontSize="12">
                {`n = ${order}`}
              </text>
            ))}
          </g>
          <g>
            <path d={wavyRay(slitOne, point, phase + (2 * Math.PI * firstLength) / WAVELENGTH_PX)} fill="none" stroke={lineColour} strokeWidth="2.4" />
            <path d={wavyRay(slitTwo, point, phase + (2 * Math.PI * secondLength) / WAVELENGTH_PX)} fill="none" stroke={lineColour} strokeWidth="2.4" />
            {isVisible && (
              <>
                <line x1={far.x} y1={far.y} x2={foot.x} y2={foot.y} stroke={GOLD} strokeWidth="1.3" strokeDasharray="4 4" />
                <line x1={near.x} y1={near.y} x2={foot.x} y2={foot.y} stroke={GOLD} strokeWidth="6" strokeLinecap="round" />
                <path d={`M${far.x},${far.y} L${near.x},${near.y} L${foot.x.toFixed(2)},${foot.y.toFixed(2)} Z`} fill="rgba(255,210,122,.28)" stroke={GOLD} strokeWidth="1.2" />
                <path d={smallArc} fill="none" stroke="#080e20" strokeWidth="5" />
                <path d={smallArc} fill="none" stroke={GOLD} strokeWidth="2.2" />
                <rect x={smallLabel.x - 3} y={smallLabel.y - 15} width="18" height="20" rx="4" fill="rgba(5,8,18,.9)" />
                <text x={smallLabel.x} y={smallLabel.y} fill={GOLD} fontSize="16" fontStyle="italic" fontWeight="bold" fontFamily={SERIF}>
                  θ
                </text>
                <path d={rightAngle} fill="none" stroke={GOLD} strokeWidth="1.3" />
                <g stroke="#ffffff" strokeWidth="2">
                  {tickMarks(near, unitX, unitY, tickCount, 8).map(({ k, ...tick }) => (
                    <line key={k} {...tick} />
                  ))}
                </g>
              </>
            )}
            {isVisible && (
              <>
                <circle cx={focus.x} cy={focus.y} r="26" fill="none" stroke={GOLD} strokeWidth="1.3" strokeDasharray="3 3" />
                <line x1={focus.x} y1={focus.y + flip * 26} x2={insetX + 40} y2={isAbove ? insetY : insetY + BOX.height} stroke={GOLD} strokeWidth="1.1" strokeDasharray="3 3" />
                <rect x={insetX} y={insetY} width={BOX.width} height={BOX.height} rx="8" fill="#0d1428" stroke={GOLD} strokeWidth="1.5" />
                <g clipPath="url(#y13InsetClip)">
                  <g transform={`translate(${insetX + BOX.width / 2 + 10},${insetY + 21 + (BOX.height - 46) / 2}) scale(${ZOOM}) translate(${-focus.x},${-focus.y})`}>
                    <line x1={near.x} y1={near.y} x2={point.x} y2={point.y} stroke={lineColour} strokeWidth="2" vectorEffect="non-scaling-stroke" />
                    <line x1={far.x} y1={far.y} x2={point.x} y2={point.y} stroke={lineColour} strokeWidth="2" vectorEffect="non-scaling-stroke" />
                    <line x1={far.x} y1={far.y} x2={foot.x} y2={foot.y} stroke={GOLD} strokeWidth="1.5" strokeDasharray="5 4" vectorEffect="non-scaling-stroke" />
                    <line x1={near.x} y1={near.y} x2={foot.x} y2={foot.y} stroke={GOLD} strokeWidth="7" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
                    <circle cx={near.x} cy={near.y} r="2.2" fill={GOLD} />
                    <text x={near.x - 9} y={near.y - flip * 3 + 1.5} fill={GOLD} fontSize="5" fontWeight="bold" textAnchor="end">
                      {nearName}
                    </text>
                    {tickMarks(near, unitX, unitY, Math.floor((Math.abs(difference) + 0.6) / WAVELENGTH_PX) + 1, 4).map(({ k, ...tick }) => (
                      <g key={k}>
                        <line {...tick} stroke="#ffffff" strokeWidth="2.5" vectorEffect="non-scaling-stroke" />
                        {k > 0 && (
                          <text x={near.x + unitX * k * WAVELENGTH_PX - flip * unitY * 7.5 - 2.4} y={near.y + unitY * k * WAVELENGTH_PX + flip * unitX * 7.5 + 1.8} fill="#ffffff" fontSize="4.6" fontWeight="bold">
                            {`${k}λ`}
                          </text>
                        )}
                      </g>
                    ))}
                  </g>
                </g>
                <rect x={insetX + 1} y={insetY + 1} width={BOX.width - 2} height="20" fill="#0d1428" />
                <rect x={insetX + 1} y={insetY + BOX.height - 25} width={BOX.width - 2} height="24" fill="#0d1428" />
                <text x={insetX + 10} y={insetY + 15} fill={PALE} fontSize="11">
                  {`zoomed in near ${nearName} · ticks are 1λ apart`}
                </text>
                <text x={insetX + 10} y={insetY + BOX.height - 8} fill={GOLD} fontSize="15" fontWeight="bold">
                  {labelText}
                </text>
              </>
            )}
            <line x1={SLIT_X} y1={CENTRE_Y} x2={point.x} y2={point.y} stroke="#8d97b3" strokeWidth="1.2" strokeDasharray="3 4" />
            {Math.abs(offset) > 6 && (
              <>
                <path d={`M${SLIT_X + ARC_RADIUS},${CENTRE_Y} A${ARC_RADIUS},${ARC_RADIUS} 0 0 ${offset > 0 ? 0 : 1} ${arcEnd.x.toFixed(1)},${arcEnd.y.toFixed(1)}`} fill="none" stroke={GOLD} strokeWidth="1.8" />
                <text
                  x={SLIT_X + ARC_RADIUS + 6}
                  y={CENTRE_Y - (offset > 0 ? 1 : -1) * Math.min(26, (Math.abs(offset) * ARC_RADIUS) / (SCREEN_X - SLIT_X) / 1.2) + (offset > 0 ? 0 : 12)}
                  fill={GOLD}
                  fontSize="16"
                  fontStyle="italic"
                  fontWeight="bold"
                  fontFamily={SERIF}
                >
                  θ
                </text>
              </>
            )}
            {Math.abs(offset) > 14 && (
              <>
                <line x1={SCREEN_X + 16} y1={CENTRE_Y} x2={SCREEN_X + 16} y2={point.y} stroke={PALE} strokeWidth="1.5" markerStart="url(#y13Arrow)" markerEnd="url(#y13Arrow)" />
                <text x={SCREEN_X + 19} y={(CENTRE_Y + point.y) / 2 + 5} fill="#e6ecf7" fontSize="16" fontStyle="italic" fontFamily={SERIF}>
                  x
                </text>
              </>
            )}
            <circle cx={point.x} cy={point.y} r={8 + 16 * light} fill={rgb(colour, 0.15 + 0.8 * light)} />
            <circle cx={point.x} cy={point.y} r="7" fill="#ffffff" stroke="#080e20" strokeWidth="2" style={{ cursor: 'grab' }} onPointerDown={startDrag} />
            <rect x={point.x - 34} y={point.y - 24} width="20" height="20" rx="4" fill="rgba(5,8,18,.88)" />
            <text x={point.x - 29} y={point.y - 9} fill="#ffffff" fontSize="14" fontWeight="bold">
              P
            </text>
            <rect x={SCREEN_X - 40} y="20" width="80" height="400" fill="transparent" style={{ cursor: 'ns-resize' }} onPointerDown={startDrag} />
          </g>
        </svg>
      </div>
      <p>
        <b style={{ color: '#b98a1f' }}>Same θ, twice.</b> The angle θ at the centre (between the centre line and the direction to P) is the same as the angle θ in the small shaded triangle at the slits. The dashed line is at right angles to the rays, and the line through the slits is at right angles to the centre line, so turning both lines through 90° gives the same angle. In that triangle, the hypotenuse is <i>d</i> and the side opposite θ is the path difference, so <b>path difference = <i>d</i> sin θ</b>.
      </p>
      <ControlBar>
        <SliderControl label="Position of P (x, measured from the central maximum)" value={offset} text={positionText} min={-MAX_OFFSET} max={MAX_OFFSET} step={0.5} onChange={setOffset} />
        <div role="group" aria-label="Jump to a fringe">
          {SNAPS.map(([target, name]) => (
            <Button key={name} size="small" variant={snapActive(target) ? 'contained' : 'outlined'} aria-pressed={snapActive(target)} onClick={() => setOffset(offsetForFringe(target) * (offset < 0 ? -1 : 1))}>
              {name}
            </Button>
          ))}
        </div>
        <Readout>
          <small>x is measured from the central maximum (n = 0) to P.</small>
          <br />
          S₁P = {(firstLength / WAVELENGTH_PX).toFixed(2)}λ &nbsp;·&nbsp; S₂P = {(secondLength / WAVELENGTH_PX).toFixed(2)}λ
          <br />
          Path difference = <strong>{size.toFixed(2)}λ</strong>
          <br />
          {verdict === 'bright' && (
            <>
              <b>Whole number of wavelengths (n = {whole})</b>: the waves arrive <b>in phase</b> → constructive interference → <strong>bright fringe</strong>.
            </>
          )}
          {verdict === 'dark' && (
            <>
              <b>Half-number of wavelengths</b>: the waves arrive <b>180° out of phase</b> → destructive interference → <strong>dark fringe</strong>.
            </>
          )}
          {verdict === 'partial' && `Not a whole or half number of wavelengths: the waves are partly out of phase → brightness ${Math.round(light * 100)}% of maximum.`}
        </Readout>
      </ControlBar>
    </div>
  );
};

const brightnessAt = (offsetUp: number) => brightness(construct(offsetUp).difference / WAVELENGTH_PX);
