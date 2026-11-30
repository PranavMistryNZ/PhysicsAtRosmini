export type PipeMaterial = 'cu' | 'al' | 'slit';
export type PipeSetup = { readonly material: PipeMaterial; readonly strength: number; readonly thicknessMm: number; readonly isSlow: boolean };
export type Faller = { y: number; v: number; landedAt: number | undefined; history: [number, number][] };

export const GRAVITY = 9.8;
export const PIPE_LENGTH = 1;
export const TIME_AXIS = 12;
const STEPS_PER_FRAME = 8;

export const MATERIALS = {
  cu: { share: 1, dark: '#7a3f1d', light: '#e08a4f', name: 'Copper' },
  al: { share: 0.61, dark: '#6c7680', light: '#c3ccd6', name: 'Aluminium' },
  slit: { share: 0.06, dark: '#7a3f1d', light: '#e08a4f', name: 'Slit copper' },
} as const;

export const PIPE_OPTIONS = [
  { value: 'cu', label: 'Copper' },
  { value: 'al', label: 'Aluminium' },
  { value: 'slit', label: 'Copper with a slit along it' },
];

/** Drag per unit mass in s^-1 (copper, 1.5 mm, x1 magnet: terminal speed about 0.12 m/s). */
export const dragPerMass = ({ material, thicknessMm, strength }: PipeSetup) => 81.7 * MATERIALS[material].share * (thicknessMm / 1.5) * strength * strength;

const newFaller = (): Faller => ({ y: 0, v: 0, landedAt: undefined, history: [[0, 0]] });

/** Two identical magnets dropped together, one down a plastic pipe and one down a metal pipe. */
export class PipeRun {
  isRunning = false;
  isPaused = false;
  t = 0;
  plastic = newFaller();
  metal = newFaller();

  reset() {
    this.isRunning = false;
    this.isPaused = false;
    this.t = 0;
    this.plastic = newFaller();
    this.metal = newFaller();
  }

  drop() {
    this.reset();
    this.isRunning = true;
  }

  step(deltaSeconds: number, setup: PipeSetup) {
    if (!this.isRunning || this.isPaused) return;

    const drag = dragPerMass(setup);
    const h = (deltaSeconds * (setup.isSlow ? 0.25 : 1)) / STEPS_PER_FRAME;
    for (let k = 0; k < STEPS_PER_FRAME; k++) {
      this.t += h;
      this.fall(this.plastic, h, 0);
      this.fall(this.metal, h, drag);
    }
    if (this.t <= TIME_AXIS + 0.5) {
      this.plastic.history.push([this.t, this.plastic.y]);
      this.metal.history.push([this.t, this.metal.y]);
    }
    if (this.plastic.landedAt !== undefined && this.metal.landedAt !== undefined) this.isRunning = false;
  }

  private fall(faller: Faller, h: number, drag: number) {
    if (faller.landedAt !== undefined) return;

    faller.v += (GRAVITY - drag * faller.v) * h;
    faller.y += faller.v * h;
    if (faller.y >= PIPE_LENGTH) {
      faller.y = PIPE_LENGTH;
      faller.landedAt = this.t;
      faller.v = 0;
    }
  }
}
