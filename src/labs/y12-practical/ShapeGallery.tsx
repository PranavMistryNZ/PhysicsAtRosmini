import Box from '@mui/material/Box';
import { GALLERY, galleryValue } from './shapes';

type MiniPoint = readonly [number, number];

const SAMPLES = 21;
const FIRST_X = 0.25;
const X_SPAN = 2.75;
const DOT_EVERY = 4;
const GRAPH = { left: 12, bottom: 70, width: 100, height: 60 };

const curveFor = (xs: readonly number[], toValues: (x: number) => number, yOf: (x: number) => number): MiniPoint[] => {
  const points = xs.map((x): MiniPoint => [toValues(x), yOf(x)]);
  const maxX = Math.max(...points.map(([x]) => x));
  const maxY = Math.max(...points.map(([, y]) => y));

  return points.map(([x, y]): MiniPoint => [GRAPH.left + (x / maxX) * GRAPH.width, GRAPH.bottom - (y / maxY) * GRAPH.height]);
};

const MiniGraph = ({ points }: { readonly points: readonly MiniPoint[] }) => (
  <svg viewBox="0 0 120 78" style={{ display: 'block', width: '100%', height: 'auto' }} aria-hidden="true">
    <path d="M12 6V70H116" fill="none" stroke="currentColor" strokeOpacity={0.5} strokeWidth={1.2} />
    <polyline fill="none" stroke="var(--topic)" strokeWidth={2} points={points.map((point) => point.join(',')).join(' ')} />
    {points
      .filter((_, index) => index % DOT_EVERY === 0)
      .map(([x, y]) => (
        <circle key={`${x},${y}`} cx={x} cy={y} r={2.2} fill="var(--topic)" />
      ))}
  </svg>
);

export const ShapeGallery = () => {
  const xs = Array.from({ length: SAMPLES }, (_, index) => FIRST_X + (index * X_SPAN) / (SAMPLES - 1));

  return (
    <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(auto-fit, minmax(220px, 1fr))' }, gap: 1.5 }}>
      {GALLERY.map(({ title, how, kind }) => {
        const yOf = (x: number) => galleryValue(kind, x);

        return (
          <Box key={title} sx={{ p: 1.5, border: 1, borderColor: 'divider', borderRadius: 1 }}>
            <strong>{title}</strong>
            <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 1 }}>
              <MiniGraph points={curveFor(xs, (x) => x, yOf)} />
              <MiniGraph points={curveFor(xs, yOf, yOf)} />
            </Box>
            <Box sx={{ fontSize: 13 }}>raw curve → {how}</Box>
          </Box>
        );
      })}
    </Box>
  );
};
