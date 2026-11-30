import { LabFigure } from '../../../components/content/LabFigure';
import { palette } from '../../../simulation/palette';

const SOURCE = '#ffb27a';
const WAVEFRONT = '#79d8f6';
const CIRCLE_ARROW = 'nxArrCirc';

const CIRCLE = { x: 250, y: 175, radius: 95 };
const CIRCLE_POINTS = [
  { name: 'A', x: 250, y: 80, colour: palette.green, arrow: [312, 80], label: [236, 64] },
  { name: 'B', x: 345, y: 175, colour: palette.ink, arrow: [345, 237], label: [363, 165] },
  { name: 'C', x: 250, y: 270, colour: palette.pink, arrow: [188, 270], label: [264, 296] },
  { name: 'D', x: 155, y: 175, colour: palette.ink, arrow: [155, 113], label: [137, 193] },
] as const;
const CIRCLE_NOTES = [
  { y: 96, title: 'A · f′ highest', note: 'moving towards the observer', colour: palette.green },
  { y: 158, title: 'B, D · f′ = f', note: 'moving across the line of sight', colour: palette.ink },
  { y: 220, title: 'C · f′ lowest', note: 'moving away from the observer', colour: palette.pink },
] as const;

/** A source on a circular path with its velocity at four points and a distant observer. */
export const CircularSource = () => (
  <LabFigure caption="Source moving in a circle (clockwise), distant observer to the right.">
    <svg viewBox="0 0 820 330" role="img" aria-label="A sound source on a circular path with velocity arrows at four positions and an observer to the right. Frequency heard is highest when the source moves towards the observer and lowest when it moves away">
      <circle cx={CIRCLE.x} cy={CIRCLE.y} r={CIRCLE.radius} fill="none" stroke={palette.grid} strokeWidth="2" strokeDasharray="6 6" />
      <defs>
        <marker id={CIRCLE_ARROW} markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
          <path d="M0 0L8 4L0 8z" fill={SOURCE} />
        </marker>
      </defs>
      {CIRCLE_POINTS.map(({ name, x, y, colour, arrow, label }) => (
        <g key={name}>
          <line x1={x} y1={y} x2={arrow[0]} y2={arrow[1]} stroke={SOURCE} strokeWidth="3" markerEnd={`url(#${CIRCLE_ARROW})`} />
          <circle cx={x} cy={y} r="8" fill={colour} />
          <text x={label[0]} y={label[1]} fill={colour} fontSize="16" fontWeight="700" textAnchor="middle">
            {name}
          </text>
        </g>
      ))}
      <circle cx={CIRCLE.x} cy={CIRCLE.y} r="4" fill={palette.muted} />
      <circle cx="720" cy="159" r="9" fill={palette.green} />
      <path d="M720 168V195M706 179H734M720 195L710 217M720 195L730 217" fill="none" stroke={palette.green} strokeWidth="3" />
      <text x="720" y="239" fill={palette.green} fontSize="13" fontWeight="700" textAnchor="middle">
        observer
      </text>
      {CIRCLE_NOTES.map(({ y, title, note, colour }) => (
        <g key={title}>
          <text x="420" y={y} fill={colour} fontSize="15" fontWeight="700">
            {title}
          </text>
          <text x="420" y={y + 20} fill={palette.muted} fontSize="13">
            {note}
          </text>
        </g>
      ))}
    </svg>
  </LabFigure>
);

const MACH_PANELS = [
  { x: 20, title: 'Slower than sound (subsonic)', note: 'wavefronts bunch up ahead', source: 170, step: 13, spacing: 26 },
  { x: 286, title: 'At the speed of sound (Mach 1)', note: 'wavefronts pile up at the source', source: 476, step: 20, spacing: 20 },
  { x: 552, title: 'Faster than sound (supersonic)', note: 'wavefronts overlap along a cone', source: 767, step: 26, spacing: 16.25 },
] as const;
const MACH_FRONTS = 6;
const MACH_CENTRE_Y = 145;
const MACH_BOX = { width: 250, top: 50, height: 190 };

/** Wavefronts of a source moving right at three speeds. */
export const MachPanels = () => (
  <LabFigure caption="Wavefronts from a source moving right: slower than sound, at the speed of sound, and faster than sound.">
    <svg viewBox="0 0 820 300" role="img" aria-label="Three panels of wavefronts from a source moving right: slower than sound, at the speed of sound, and faster than sound where the wavefronts form a cone-shaped shock wave">
      <defs>
        {MACH_PANELS.map(({ x }) => (
          <clipPath key={x} id={`nxClipMach${x}`}>
            <rect x={x} y={MACH_BOX.top} width={MACH_BOX.width} height={MACH_BOX.height} />
          </clipPath>
        ))}
      </defs>
      {MACH_PANELS.map(({ x, title, note, source, step, spacing }, panel) => (
        <g key={x}>
          <text x={x + 125} y="32" fill={palette.ink} fontSize="13.5" fontWeight="700" textAnchor="middle">
            {title}
          </text>
          <g clipPath={`url(#nxClipMach${x})`}>
            {Array.from({ length: MACH_FRONTS }, (_, i) => (
              <circle key={i} cx={source - (i + 1) * step} cy={MACH_CENTRE_Y} r={(i + 1) * spacing} fill="none" stroke={WAVEFRONT} strokeWidth="2" />
            ))}
            {panel === 2 && (
              <>
                <line x1={source} y1={MACH_CENTRE_Y} x2="626.5" y2="32.5" stroke={palette.pink} strokeWidth="2.5" strokeDasharray="7 5" />
                <line x1={source} y1={MACH_CENTRE_Y} x2="626.5" y2="257.5" stroke={palette.pink} strokeWidth="2.5" strokeDasharray="7 5" />
              </>
            )}
            <circle cx={source} cy={MACH_CENTRE_Y} r="6" fill={SOURCE} />
          </g>
          <rect x={x} y={MACH_BOX.top} width={MACH_BOX.width} height={MACH_BOX.height} rx="6" fill="none" stroke={palette.grid} />
          <text x={x + 125} y="262" fill={palette.muted} fontSize="12.5" textAnchor="middle">
            {note}
          </text>
        </g>
      ))}
      <text x="677" y="282" fill={palette.pink} fontSize="12.5" fontWeight="700" textAnchor="middle">
        dashed line = shock wave
      </text>
    </svg>
  </LabFigure>
);

const SPECTRUM_LEFT = 170;
const SPECTRUM_WIDTH = 610;
const SPECTRUM_ROWS = [
  { y: 58, title: 'Laboratory (at rest)', note: 'reference', colour: palette.ink, lines: [237.1, 342.9, 552.3] },
  { y: 116, title: 'Nearby galaxy', note: 'small red shift', colour: '#ffb0a0', lines: [263.6, 372.5, 588.2] },
  { y: 174, title: 'Distant galaxy', note: 'large red shift', colour: '#ff8a7a', lines: [325.4, 441.7, 672.1] },
  { y: 232, title: 'Andromeda', note: 'blue shift', colour: '#9fc4ff', lines: [215.1, 318.2, 522.4] },
] as const;
const SPECTRUM_STOPS = [
  [0, '#7a00c8'],
  [0.13, '#3b2bff'],
  [0.3, '#00a8ff'],
  [0.42, '#00d060'],
  [0.6, '#f2e600'],
  [0.72, '#ff9a00'],
  [1, '#e00000'],
] as const;
const REFERENCE_LINES = [239.1, 344.9, 554.3];
const SCALE = [
  { x: 170, text: '400 nm' },
  { x: 373, text: '500 nm' },
  { x: 577, text: '600 nm' },
  { x: 780, text: '700 nm' },
];

/** The same dark spectral lines shifted by a source's motion. */
export const SpectrumShift = () => (
  <LabFigure caption="The same dark spectral lines, shifted by the source's motion (shifts exaggerated).">
    <svg viewBox="0 0 820 346" role="img" aria-label="Four spectra with dark absorption lines. Compared with the laboratory reference, the lines from receding galaxies are shifted towards red and the lines from Andromeda are shifted towards blue">
      <defs>
        <linearGradient id="nxSpecGrad" x1="0" y1="0" x2="1" y2="0">
          {SPECTRUM_STOPS.map(([offset, colour]) => (
            <stop key={offset} offset={offset} stopColor={colour} />
          ))}
        </linearGradient>
      </defs>
      {SPECTRUM_ROWS.map(({ y, title, note, colour, lines }) => (
        <g key={title}>
          <text x="30" y={y + 17} fill={colour} fontSize="13" fontWeight="700">
            {title}
          </text>
          <text x="30" y={y + 33} fill={palette.muted} fontSize="12">
            {note}
          </text>
          <rect x={SPECTRUM_LEFT} y={y} width={SPECTRUM_WIDTH} height="36" rx="3" fill="url(#nxSpecGrad)" />
          {lines.map((x) => (
            <rect key={x} x={x} y={y} width="4" height="36" fill="#05060b" />
          ))}
        </g>
      ))}
      {REFERENCE_LINES.map((x) => (
        <line key={x} x1={x} y1="52" x2={x} y2="272" stroke={palette.ink} strokeOpacity=".55" strokeDasharray="3 4" />
      ))}
      {SCALE.map(({ x, text }) => (
        <text key={text} x={x} y="308" fill={palette.muted} fontSize="12" textAnchor="middle">
          {text}
        </text>
      ))}
      <text x="170" y="328" fill="#9fc4ff" fontSize="12" fontWeight="700">
        ← shorter wavelength (blue)
      </text>
      <text x="780" y="328" fill="#ff8a7a" fontSize="12" fontWeight="700" textAnchor="end">
        longer wavelength (red) →
      </text>
    </svg>
  </LabFigure>
);

/** The same source position seen by a near and a far observer. */
export const NearFarObservers = () => (
  <LabFigure caption="Plan view, not to scale. Source is 100 m before the closest point.">
    <svg viewBox="0 0 760 300" role="img" aria-label="The same source position seen by a near and a far observer. The line of sight to the near observer is almost along the road; the line to the far observer is at 45 degrees.">
      <rect x="20" y="46" width="720" height="28" fill="#1a2036" />
      <line x1="20" y1="60" x2="740" y2="60" stroke="#e6d27a" strokeDasharray="12 10" />
      <line x1="470" y1="60" x2="470" y2="262" stroke={palette.grid} strokeDasharray="4 5" />
      <text x="478" y="170" fill={palette.muted} fontSize="12">
        D (far) = 100 m
      </text>
      <text x="478" y="96" fill={palette.muted} fontSize="12">
        D (near) = 5 m
      </text>
      <line x1="270" y1="60" x2="470" y2="70" stroke="#5fd39a" strokeWidth="2" strokeDasharray="6 4" />
      <line x1="270" y1="60" x2="470" y2="260" stroke="#78d9f7" strokeWidth="2" strokeDasharray="6 4" />
      <path d="M330 60 A60 60 0 0 1 312.4 102.4" fill="none" stroke="#78d9f7" strokeWidth="2" />
      <text x="338" y="94" fill="#78d9f7" fontSize="13">
        45°
      </text>
      <path d="M420 60 A150 150 0 0 1 419.8 67.5" fill="none" stroke="#5fd39a" strokeWidth="2.5" />
      <text x="404" y="40" fill="#5fd39a" fontSize="13">
        ≈ 3°
      </text>
      <line x1="270" y1="60" x2="350" y2="60" stroke={SOURCE} strokeWidth="3" />
      <polyline points="340,53 350,60 340,67" fill="none" stroke={SOURCE} strokeWidth="3" />
      <circle cx="270" cy="60" r="9" fill={SOURCE} />
      <text x="232" y="36" fill={SOURCE} fontSize="13">
        source, v<tspan dy="4" fontSize="10">s</tspan>
      </text>
      <circle cx="470" cy="70" r="7" fill="#5fd39a" />
      <circle cx="470" cy="260" r="8" fill="#78d9f7" />
      <text x="20" y="128" fill="#5fd39a" fontSize="13">
        Near observer: cos 3° ≈ 1.00
      </text>
      <text x="20" y="146" fill={palette.ink} fontSize="12">
        almost all of v<tspan dy="3" fontSize="9">s</tspan>
        <tspan dy="-3"> is towards them → still on the high plateau</tspan>
      </text>
      <text x="20" y="226" fill="#78d9f7" fontSize="13">
        Far observer: cos 45° ≈ 0.71
      </text>
      <text x="20" y="244" fill={palette.ink} fontSize="12">
        only 71% of v<tspan dy="3" fontSize="9">s</tspan>
        <tspan dy="-3"> is towards them → pitch already falling</tspan>
      </text>
    </svg>
  </LabFigure>
);
