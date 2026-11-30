import { useRef, type PointerEvent } from 'react';
import { SimulationCanvas, type CanvasFrame } from '../../../simulation/SimulationCanvas';
import { SUPPLY_VOLTS, lcrAt } from './acMaths';
import type { LcrLab } from './LcrLab';
import { SCENE_COLORS, Scene3d, type Vec3 } from './Scene3d';

export type SpiralOptions = {
  readonly isPlaying: boolean;
  /** The exam diagram: stopped, with the current horizontal, and no spirals. */
  readonly isExam: boolean;
  /** Nose to tail, rather than every phasor from the origin. */
  readonly isNoseToTail: boolean;
  readonly showVoltageSpirals: boolean;
  readonly showCurrent: boolean;
};

type Key = 'vs' | 'i' | 'vr' | 'vl' | 'vc';
type Vec2 = readonly [number, number];

const TAU = Math.PI * 2;
const TURNS_PER_SECOND = 0.3;
const PERIOD = 1 / TURNS_PER_SECOND;
const TURNS = 3;
const LENGTH_PER_TURN = 1.8;
const CURRENT_LENGTH = 0.55;
const SCALE_EASE = 0.15;
const FULL_SCALE = 1.15;
const SPIRAL_POINTS_PER_TURN = 90;
const COLORS: Record<Key, string> = { vs: SCENE_COLORS.supply, i: SCENE_COLORS.current, vr: SCENE_COLORS.resistor, vl: SCENE_COLORS.inductor, vc: SCENE_COLORS.capacitor };
const vec = (magnitude: number, angle: number): Vec2 => [magnitude * Math.cos(angle), magnitude * Math.sin(angle)];
const everyHalfTurn = (turns: number) => Array.from({ length: turns * 2 + 1 }, (_, index) => index / 2);

export const LcrSpiral = ({ lab, options, scene }: { readonly lab: LcrLab; readonly options: SpiralOptions; readonly scene: Scene3d }) => {
  const time = useRef(0);
  const scale = useRef(0);

  const advance = (dt: number) => {
    if (options.isPlaying) time.current += dt;
    if (time.current >= TURNS * PERIOD) time.current = 0;
  };

  const draw = (frame: CanvasFrame) => {
    const { VR, VL, VC, phi } = lcrAt(lab.parts, lab.hertz);
    const { isExam, isNoseToTail, showVoltageSpirals, showCurrent } = options;
    const biggest = Math.max(SUPPLY_VOLTS, VR, VL, VC);
    scale.current = scale.current ? scale.current + (FULL_SCALE / biggest - scale.current) * SCALE_EASE : FULL_SCALE / biggest;
    const k = scale.current;

    const z0 = (-TURNS * LENGTH_PER_TURN) / 2;
    const z1 = (TURNS * LENGTH_PER_TURN) / 2;
    const reach = Math.max(1.3, (isNoseToTail ? Math.max(VR * k, Math.hypot(VR * k, VL * k)) : Math.max(VL, VC) * k) + 0.15);
    const wall = Math.max(1.45, reach);
    scene.begin(frame, { x0: -wall, x1: wall, y0: -wall, y1: wall, z0: z0 - 0.35, z1: z1 + 0.55 });

    const t = isExam ? 0 : time.current;
    const zNow = isExam ? z0 : z0 + (t / PERIOD) * LENGTH_PER_TURN;
    const planes = scene.planes(z0, z1 + 0.3, wall, !isExam, { grid: true, zs: everyHalfTurn(TURNS).map((turn) => z0 + turn * LENGTH_PER_TURN), ys: [-1, -0.5, 0.5, 1].map((v) => v * SUPPLY_VOLTS * k) });

    const phasorsAt = (u: number): Record<Key, Vec2> => {
      const angle = TAU * TURNS_PER_SECOND * u;

      return { i: vec(CURRENT_LENGTH, angle), vr: vec(VR * k, angle), vl: vec(VL * k, angle + Math.PI / 2), vc: vec(VC * k, angle - Math.PI / 2), vs: vec(SUPPLY_VOLTS * k, angle + phi) };
    };
    const items: ReadonlyArray<readonly [Key, boolean]> = [['vs', true], ['i', showCurrent], ['vr', showVoltageSpirals], ['vl', showVoltageSpirals], ['vc', showVoltageSpirals]];

    if (!isExam) {
      const count = Math.max(2, Math.ceil((t / PERIOD) * SPIRAL_POINTS_PER_TURN));
      const spirals: Record<Key, Vec3[]> = { vs: [], i: [], vr: [], vl: [], vc: [] };
      for (let j = 0; j <= count; j++) {
        const u = (j / count) * t;
        const at = phasorsAt(u);
        const z = z0 + (u / PERIOD) * LENGTH_PER_TURN;
        for (const [key] of items) spirals[key].push([at[key][0], at[key][1], z]);
      }
      if (planes.wallAlpha) for (const [key, isOn] of items) if (isOn) scene.path(spirals[key].map(([, y, z]): Vec3 => [planes.wallX, y, z]), COLORS[key], key === 'vs' ? 2.2 : 1.4, { alpha: planes.wallAlpha * (key === 'vs' ? 1 : 0.7) });

      scene.axes(z0, z1 + 0.55, 'time, t (slowed down)', 1.3);
      for (let j = 1; j <= TURNS; j++) {
        const z = z0 + j * LENGTH_PER_TURN;
        scene.path([[0, -0.07, z], [0, 0.07, z]], SCENE_COLORS.axis, 1.4);
        scene.text([0, 0, z], j === 1 ? 'T' : `${j}T`, SCENE_COLORS.muted, { alpha: scene.axisVisibility, dy: 15, align: 'center', size: 12 });
      }
      for (const [key, isOn] of items) if (isOn) scene.path(spirals[key], COLORS[key], key === 'vs' ? 2.6 : 1.5, { alpha: key === 'vs' ? 1 : 0.7 });
    } else {
      scene.path([[-wall * 0.95, 0, zNow], [wall * 0.95, 0, zNow]], SCENE_COLORS.axis, 1, { alpha: 0.6 });
      scene.path([[0, -wall * 0.95, zNow], [0, wall * 0.95, zNow]], SCENE_COLORS.axis, 1, { alpha: 0.6 });
    }

    const now = phasorsAt(t);
    const onPlane = ([x, y]: Vec2): Vec3 => [x, y, zNow];
    scene.circle(zNow, SUPPLY_VOLTS * k, SCENE_COLORS.circle, 1.2, { dash: [4, 4] });
    if (showCurrent) {
      scene.arrow([0, 0, zNow], onPlane(now.i), COLORS.i, 2.2);
      scene.text(onPlane(now.i), 'I', COLORS.i, { dx: 6, dy: 12, size: 14 });
    }

    let tail: Vec2 = [0, 0];
    for (const [key, label] of [['vr', 'V_R'], ['vl', 'V_L'], ['vc', 'V_C']] as const) {
      const from = isNoseToTail ? tail : ([0, 0] as const);
      const to: Vec2 = [from[0] + now[key][0], from[1] + now[key][1]];
      if (Math.hypot(...now[key]) > 0.01) {
        scene.arrow(onPlane(from), onPlane(to), COLORS[key], 3);
        scene.text(onPlane(to), label, COLORS[key], { dx: 7, dy: -9, size: 14 });
      }
      if (isNoseToTail) tail = to;
    }
    scene.arrow([0, 0, zNow], onPlane(now.vs), COLORS.vs, 3.6);
    scene.text(onPlane(now.vs), 'V_s', COLORS.vs, { dx: 8, dy: 12, size: 15 });

    if (Math.abs(phi) > 0.02) {
      const arc: Vec3[] = [];
      for (let j = 0; j <= 24; j++) {
        const angle = TAU * TURNS_PER_SECOND * t + (phi * j) / 24;
        arc.push([0.32 * Math.cos(angle), 0.32 * Math.sin(angle), zNow]);
      }
      scene.path(arc, SCENE_COLORS.ink, 1.5, { alpha: 0.85 });
      const middle = TAU * TURNS_PER_SECOND * t + phi / 2;
      scene.text([0.45 * Math.cos(middle), 0.45 * Math.sin(middle), zNow], 'φ', SCENE_COLORS.ink, { align: 'center', size: 14 });
    }
  };

  const grab = (event: PointerEvent<HTMLCanvasElement>) => {
    event.currentTarget.setPointerCapture(event.pointerId);
    scene.grab(event.clientX, event.clientY);
  };

  return (
    <SimulationCanvas
      label="Phasors for the current and the voltages across a resistor, inductor and capacitor, with their spirals along a time axis"
      height={{ wide: 460, narrow: 440 }}
      onDraw={draw}
      onAdvance={advance}
      onPointerDown={grab}
      onPointerMove={(event) => scene.drag(event.clientX, event.clientY)}
      onPointerUp={scene.release}
      onPointerCancel={scene.release}
    />
  );
};
