export type RearrangeStandard = '91170' | '91171' | '91173';

/** A wrong answer students often type, with the message that explains what went wrong. */
export type RearrangeTrap = {
  readonly expression: string;
  readonly message: string;
};

export type RearrangeFormula = {
  /** Never changes: it is the key saved when a student gets the formula right. */
  readonly id: string;
  readonly standard: RearrangeStandard;
  readonly name: string;
  /** "left = right" as written on the formula sheet. */
  readonly equation: string;
  /** The variable the sheet asks students to make the subject. */
  readonly target: string;
  /** One correct answer for the target. */
  readonly answer: string;
  /** A consistent set of values for every variable, which also lists the variables in order. */
  readonly generateValues: () => Readonly<Record<string, number>>;
  readonly traps?: readonly RearrangeTrap[];
  /** Worked steps. Text in {braces} is maths. */
  readonly steps: readonly string[];
};

export const standardLabels: Readonly<Record<RearrangeStandard, string>> = {
  '91171': '91171 · Mechanics',
  '91170': '91170 · Waves',
  '91173': '91173 · Electricity & electromagnetism',
};

/** In the order the standard switch shows them. */
export const standardNames: Readonly<Record<RearrangeStandard, string>> = { '91170': 'Waves', '91171': 'Mechanics', '91173': 'Electricity' };

/** Every variable of the formula, in the order of its values. */
export const variablesOf = (formula: RearrangeFormula) => Object.keys(formula.generateValues());

/** How a variable is read out and shown on a button: v_f is vf. */
export const variableName = (variable: string) => variable.replace('_', '');

const uniform = (min: number, max: number) => min + Math.random() * (max - min);
const RADIANS_PER_DEGREE = Math.PI / 180;
const SPEED_OF_LIGHT = 3e8;
const GRAVITY = 9.8;
const MAX_SIN = 0.98;

export const rearrangeFormulas: readonly RearrangeFormula[] = [
  // 91170 Waves
  {
    id: 'lens',
    standard: '91170',
    name: 'Lens / mirror formula',
    equation: '1/f = 1/d_i + 1/d_o',
    target: 'd_o',
    answer: '1/(1/f - 1/d_i)',
    generateValues: () => {
      const d_i = uniform(0.2, 2);
      const d_o = uniform(0.2, 2);
      return { d_i, d_o, f: 1 / (1 / d_i + 1 / d_o) };
    },
    traps: [{ expression: 'f - d_i', message: "You can't flip each term separately. Subtract first, then take the reciprocal of the whole side." }],
    steps: [
      'Subtract {1/d_i} from both sides: {1/d_o = 1/f - 1/d_i}',
      'Take the reciprocal (flip) of both sides: {d_o = 1/(1/f - 1/d_i)}',
      'This can also be written {d_o = f d_i/(d_i - f)}. Flip the whole side, never each term separately.',
    ],
  },
  {
    id: 'mag',
    standard: '91170',
    name: 'Magnification',
    equation: 'h_i/h_o = d_i/d_o',
    target: 'd_o',
    answer: 'd_i h_o/h_i',
    generateValues: () => {
      const h_o = uniform(0.02, 0.3);
      const d_i = uniform(0.2, 2);
      const d_o = uniform(0.2, 2);
      return { h_o, d_i, d_o, h_i: (h_o * d_i) / d_o };
    },
    steps: ['Multiply both sides by {d_o}: {h_i d_o/h_o = d_i}', 'Multiply both sides by {h_o}: {h_i d_o = d_i h_o}', 'Divide both sides by {h_i}: {d_o = d_i h_o/h_i}'],
  },
  {
    id: 'newton',
    standard: '91170',
    name: 'Lens / mirror formula (from the focal points)',
    equation: 's_i s_o = f^2',
    target: 's_o',
    answer: 'f^2/s_i',
    generateValues: () => {
      const s_i = uniform(0.05, 2);
      const s_o = uniform(0.05, 2);
      return { s_i, s_o, f: Math.sqrt(s_i * s_o) };
    },
    traps: [{ expression: 'f/s_i', message: 'f is squared on the sheet: s_o = f²/s_i.' }],
    steps: ['{s_o} is multiplied by {s_i}, so divide both sides by {s_i}: {s_o = f^2/s_i}', '{s_o} and {s_i} are measured from the focal points, not from the lens or mirror.'],
  },
  {
    id: 'nratio',
    standard: '91170',
    name: 'Refraction ratio (speeds)',
    equation: 'n_1/n_2 = v_2/v_1',
    target: 'v_2',
    answer: 'n_1 v_1/n_2',
    generateValues: () => {
      const n_1 = uniform(1, 1.6);
      const n_2 = uniform(1, 2.4);
      const v_1 = SPEED_OF_LIGHT / n_1;
      return { n_1, n_2, v_1, v_2: (n_1 * v_1) / n_2 };
    },
    traps: [{ expression: 'n_2 v_1/n_1', message: 'Upside down: light is slower in the medium with the bigger n, so v₂ = n₁v₁/n₂.' }],
    steps: ['Multiply both sides by {v_1}: {n_1 v_1/n_2 = v_2}', 'Swap sides: {v_2 = n_1 v_1/n_2}'],
  },
  {
    id: 'lratio',
    standard: '91170',
    name: 'Refraction ratio (wavelengths)',
    equation: 'n_1/n_2 = λ_2/λ_1',
    target: 'n_2',
    answer: 'n_1 λ_1/λ_2',
    generateValues: () => {
      const n_1 = uniform(1, 1.6);
      const n_2 = uniform(1, 2.4);
      const λ_1 = uniform(4e-7, 7e-7);
      return { n_1, n_2, λ_1, λ_2: (n_1 * λ_1) / n_2 };
    },
    steps: ['Multiply both sides by {n_2}: {n_1 = n_2 λ_2/λ_1}', 'Multiply both sides by {λ_1}: {n_1 λ_1 = n_2 λ_2}', 'Divide both sides by {λ_2}: {n_2 = n_1 λ_1/λ_2}'],
  },
  {
    id: 'wave',
    standard: '91170',
    name: 'Wave speed',
    equation: 'v = f λ',
    target: 'f',
    answer: 'v/λ',
    generateValues: () => {
      const f = uniform(1, 500);
      const λ = uniform(0.05, 5);
      return { f, λ, v: f * λ };
    },
    steps: ['{f} is multiplied by {λ}, so divide both sides by {λ}: {v/λ = f}', 'Swap sides: {f = v/λ}'],
  },
  {
    id: 'freq',
    standard: '91170',
    name: 'Frequency',
    equation: 'f = 1/T',
    target: 'T',
    answer: '1/f',
    generateValues: () => {
      const T = uniform(0.001, 2);
      return { T, f: 1 / T };
    },
    steps: ['Multiply both sides by {T}: {f T = 1}', 'Divide both sides by {f}: {T = 1/f}'],
  },
  {
    id: 'vel1',
    standard: '91170',
    name: 'Velocity',
    equation: 'v = d/t',
    target: 'd',
    answer: 'v t',
    generateValues: () => {
      const d = uniform(1, 500);
      const t = uniform(0.5, 60);
      return { d, t, v: d / t };
    },
    steps: ['{d} is divided by {t}, so multiply both sides by {t}: {v t = d}', 'Swap sides: {d = v t}'],
  },
  {
    id: 'snell',
    standard: '91170',
    name: "Snell's law",
    equation: 'n_1 sin(θ_1) = n_2 sin(θ_2)',
    target: 'θ_2',
    answer: 'asin(n_1 sin(θ_1)/n_2)',
    generateValues: () => {
      for (;;) {
        const n_1 = uniform(1, 1.6);
        const n_2 = uniform(1, 2.4);
        const θ_1 = uniform(5, 70);
        const sinTheta2 = (n_1 * Math.sin(θ_1 * RADIANS_PER_DEGREE)) / n_2;
        if (sinTheta2 < MAX_SIN) return { n_1, n_2, θ_1, θ_2: Math.asin(sinTheta2) / RADIANS_PER_DEGREE };
      }
    },
    traps: [{ expression: 'n_1 sin(θ_1)/n_2', message: "That's sin θ₂, not the angle. Take sin⁻¹ (asin) of the whole expression." }],
    steps: [
      'Divide both sides by {n_2}: {sin(θ_2) = n_1 sin(θ_1)/n_2}',
      'Take the inverse sine (sin⁻¹) of both sides: {θ_2 = asin(n_1 sin(θ_1)/n_2)}',
      "sin⁻¹ undoes sin. Don't divide by 'sin': it isn't a number on its own.",
    ],
  },
  // 91173 Electricity and electromagnetism
  {
    id: 'efield',
    standard: '91173',
    name: 'Electric field',
    equation: 'E = V/d',
    target: 'V',
    answer: 'E d',
    generateValues: () => {
      const V = uniform(1, 5000);
      const d = uniform(0.001, 0.2);
      return { V, d, E: V / d };
    },
    steps: ['Multiply both sides by {d}: {E d = V}', 'Swap sides: {V = E d}'],
  },
  {
    id: 'eforce',
    standard: '91173',
    name: 'Force on a charge',
    equation: 'F = E q',
    target: 'E',
    answer: 'F/q',
    generateValues: () => {
      const E = uniform(10, 1e4);
      const q = uniform(1e-6, 1e-3);
      return { E, q, F: E * q };
    },
    steps: ['Divide both sides by {q}: {F/q = E}', 'Swap sides: {E = F/q}'],
  },
  {
    id: 'epe',
    standard: '91173',
    name: 'Electric potential energy',
    equation: 'ΔE = E q d',
    target: 'q',
    answer: 'ΔE/(E d)',
    generateValues: () => {
      const E = uniform(10, 1e4);
      const q = uniform(1e-6, 1e-3);
      const d = uniform(0.01, 0.5);
      return { E, q, d, ΔE: E * q * d };
    },
    steps: ['{q} is multiplied by {E} and {d}, so divide both sides by {E d}: {ΔE/(E d) = q}', 'Swap sides: {q = ΔE/(E d)}', 'Put {E d} in brackets: dividing by {E d} means dividing by both.'],
  },
  {
    id: 'current',
    standard: '91173',
    name: 'Current',
    equation: 'I = q/t',
    target: 'q',
    answer: 'I t',
    generateValues: () => {
      const q = uniform(0.1, 50);
      const t = uniform(0.5, 60);
      return { q, t, I: q / t };
    },
    steps: ['Multiply both sides by {t}: {I t = q}', 'Swap sides: {q = I t}'],
  },
  {
    id: 'voltage',
    standard: '91173',
    name: 'Voltage',
    equation: 'V = ΔE/q',
    target: 'q',
    answer: 'ΔE/V',
    generateValues: () => {
      const ΔE = uniform(1, 500);
      const q = uniform(0.1, 20);
      return { ΔE, q, V: ΔE / q };
    },
    steps: ['Multiply both sides by {q}: {V q = ΔE}', 'Divide both sides by {V}: {q = ΔE/V}'],
  },
  {
    id: 'ohm',
    standard: '91173',
    name: "Ohm's law",
    equation: 'V = I R',
    target: 'R',
    answer: 'V/I',
    generateValues: () => {
      const I = uniform(0.01, 5);
      const R = uniform(1, 1000);
      return { I, R, V: I * R };
    },
    steps: ['Divide both sides by {I}: {V/I = R}', 'Swap sides: {R = V/I}'],
  },
  {
    id: 'pow1',
    standard: '91173',
    name: 'Power',
    equation: 'P = I V',
    target: 'I',
    answer: 'P/V',
    generateValues: () => {
      const I = uniform(0.01, 10);
      const V = uniform(1, 240);
      return { I, V, P: I * V };
    },
    steps: ['Divide both sides by {V}: {P/V = I}', 'Swap sides: {I = P/V}'],
  },
  {
    id: 'pow2',
    standard: '91173',
    name: 'Power (alternative)',
    equation: 'P = ΔE/t',
    target: 'ΔE',
    answer: 'P t',
    generateValues: () => {
      const ΔE = uniform(10, 1e5);
      const t = uniform(1, 600);
      return { ΔE, t, P: ΔE / t };
    },
    steps: ['Multiply both sides by {t}: {P t = ΔE}', 'Swap sides: {ΔE = P t}'],
  },
  {
    id: 'bil',
    standard: '91173',
    name: 'Magnetic force on a wire',
    equation: 'F = B I L',
    target: 'I',
    answer: 'F/(B L)',
    generateValues: () => {
      const B = uniform(0.01, 2);
      const I = uniform(0.1, 10);
      const L = uniform(0.05, 1);
      return { B, I, L, F: B * I * L };
    },
    steps: ['Divide both sides by {B L}: {F/(B L) = I}', 'Swap sides: {I = F/(B L)}'],
  },
  {
    id: 'bqv',
    standard: '91173',
    name: 'Magnetic force on a moving charge',
    equation: 'F = B q v',
    target: 'B',
    answer: 'F/(q v)',
    generateValues: () => {
      const B = uniform(0.01, 2);
      const q = uniform(1e-6, 1e-3);
      const v = uniform(10, 1e4);
      return { B, q, v, F: B * q * v };
    },
    steps: ['Divide both sides by {q v}: {F/(q v) = B}', 'Swap sides: {B = F/(q v)}'],
  },
  {
    id: 'bvl',
    standard: '91173',
    name: 'Induced voltage',
    equation: 'V = B v L',
    target: 'v',
    answer: 'V/(B L)',
    generateValues: () => {
      const B = uniform(0.01, 2);
      const v = uniform(0.1, 20);
      const L = uniform(0.05, 1);
      return { B, v, L, V: B * v * L };
    },
    steps: ['Divide both sides by {B L}: {V/(B L) = v}', 'Swap sides: {v = V/(B L)}'],
  },
  {
    id: 'rser',
    standard: '91173',
    name: 'Series resistance (two resistors)',
    equation: 'R_T = R_1 + R_2',
    target: 'R_1',
    answer: 'R_T - R_2',
    generateValues: () => {
      const R_1 = uniform(1, 500);
      const R_2 = uniform(1, 500);
      return { R_1, R_2, R_T: R_1 + R_2 };
    },
    steps: ['Subtract {R_2} from both sides: {R_T - R_2 = R_1}', 'Swap sides: {R_1 = R_T - R_2}'],
  },
  {
    id: 'rpar',
    standard: '91173',
    name: 'Parallel resistance (two resistors)',
    equation: '1/R_T = 1/R_1 + 1/R_2',
    target: 'R_1',
    answer: '1/(1/R_T - 1/R_2)',
    generateValues: () => {
      const R_1 = uniform(1, 500);
      const R_2 = uniform(1, 500);
      return { R_1, R_2, R_T: 1 / (1 / R_1 + 1 / R_2) };
    },
    traps: [{ expression: 'R_T - R_2', message: "You can't flip each term separately. Subtract first, then take the reciprocal of the whole side." }],
    steps: [
      'Subtract {1/R_2} from both sides: {1/R_1 = 1/R_T - 1/R_2}',
      'Take the reciprocal of both sides: {R_1 = 1/(1/R_T - 1/R_2)}',
      'Common mistake: {R_1 = R_T - R_2} is wrong. Flip the whole side, not each term.',
    ],
  },
  // 91171 Mechanics
  {
    id: 'vel',
    standard: '91171',
    name: 'Velocity',
    equation: 'v = Δd/Δt',
    target: 'Δd',
    answer: 'v Δt',
    generateValues: () => {
      const Δd = uniform(1, 500);
      const Δt = uniform(0.5, 60);
      return { Δd, Δt, v: Δd / Δt };
    },
    steps: ['Multiply both sides by {Δt}: {v Δt = Δd}', 'Swap sides: {Δd = v Δt}'],
  },
  {
    id: 'acc',
    standard: '91171',
    name: 'Acceleration',
    equation: 'a = Δv/Δt',
    target: 'Δt',
    answer: 'Δv/a',
    generateValues: () => {
      const Δv = uniform(1, 40);
      const Δt = uniform(0.5, 20);
      return { Δv, Δt, a: Δv / Δt };
    },
    steps: ['Multiply both sides by {Δt}: {a Δt = Δv}', 'Divide both sides by {a}: {Δt = Δv/a}'],
  },
  {
    id: 'vfin',
    standard: '91171',
    name: 'Final velocity',
    equation: 'v_f = v_i + a t',
    target: 't',
    answer: '(v_f - v_i)/a',
    generateValues: () => {
      const v_i = uniform(0, 20);
      const a = uniform(0.5, 10);
      const t = uniform(0.5, 10);
      return { v_i, a, t, v_f: v_i + a * t };
    },
    traps: [{ expression: 'v_f - v_i/a', message: 'Brackets: the whole of (v_f − v_i) is divided by a. Type it as (v_f - v_i)/a.' }],
    steps: [
      'Subtract {v_i} from both sides: {v_f - v_i = a t}',
      'Divide both sides by {a}: {(v_f - v_i)/a = t}',
      'Swap sides: {t = (v_f - v_i)/a}. The brackets matter: the whole of {v_f - v_i} is divided by {a}.',
    ],
  },
  {
    id: 'dist',
    standard: '91171',
    name: 'Distance',
    equation: 'd = v t + (1/2) a t^2',
    target: 'a',
    answer: '2(d - v t)/t^2',
    generateValues: () => {
      const v = uniform(0, 20);
      const a = uniform(0.5, 10);
      const t = uniform(0.5, 10);
      return { v, a, t, d: v * t + 0.5 * a * t * t };
    },
    traps: [{ expression: '2d/t^2 - v t', message: 'Check the v t term: when you divide d − v t by t², every term is divided.' }],
    steps: ['Subtract {v t} from both sides: {d - v t = (1/2) a t^2}', 'Multiply both sides by 2: {2(d - v t) = a t^2}', 'Divide both sides by {t^2}: {a = 2(d - v t)/t^2}'],
  },
  {
    id: 'davg',
    standard: '91171',
    name: 'Distance (average velocity)',
    equation: 'd = (v_i + v_f) t/2',
    target: 'v_f',
    answer: '2d/t - v_i',
    generateValues: () => {
      const v_i = uniform(0, 20);
      const v_f = uniform(0, 30);
      const t = uniform(0.5, 10);
      return { v_i, v_f, t, d: ((v_i + v_f) * t) / 2 };
    },
    traps: [{ expression: '2d/t + v_i', message: 'To move v_i to the other side, subtract it.' }],
    steps: ['Multiply both sides by 2: {2d = (v_i + v_f) t}', 'Divide both sides by {t}: {2d/t = v_i + v_f}', 'Subtract {v_i} from both sides: {v_f = 2d/t - v_i}'],
  },
  {
    id: 'vsq',
    standard: '91171',
    name: 'Velocity squared',
    equation: 'v_f^2 = v_i^2 + 2a d',
    target: 'v_i',
    answer: 'sqrt(v_f^2 - 2a d)',
    generateValues: () => {
      const v_i = uniform(1, 20);
      const a = uniform(0.5, 10);
      const d = uniform(1, 50);
      return { v_i, a, d, v_f: Math.sqrt(v_i * v_i + 2 * a * d) };
    },
    traps: [{ expression: 'v_f - sqrt(2a d)', message: "You can't square root each term separately. Square root the whole side: sqrt(v_f^2 - 2a d)." }],
    steps: [
      'Subtract {2a d} from both sides: {v_f^2 - 2a d = v_i^2}',
      'Square root both sides: {v_i = sqrt(v_f^2 - 2a d)}',
      'Take the square root of the whole side. {sqrt(v_f^2) - sqrt(2a d)} is not the same thing.',
    ],
  },
  {
    id: 'acirc',
    standard: '91171',
    name: 'Centripetal acceleration',
    equation: 'a_c = v^2/r',
    target: 'v',
    answer: 'sqrt(a_c r)',
    generateValues: () => {
      const v = uniform(1, 30);
      const r = uniform(0.2, 50);
      return { v, r, a_c: (v * v) / r };
    },
    steps: ['Multiply both sides by {r}: {a_c r = v^2}', 'Square root both sides: {v = sqrt(a_c r)}'],
  },
  {
    id: 'fma',
    standard: '91171',
    name: 'Force',
    equation: 'F = m a',
    target: 'a',
    answer: 'F/m',
    generateValues: () => {
      const m = uniform(0.1, 2000);
      const a = uniform(0.1, 20);
      return { m, a, F: m * a };
    },
    steps: ['Divide both sides by {m}: {F/m = a}', 'Swap sides: {a = F/m}'],
  },
  {
    id: 'fcirc',
    standard: '91171',
    name: 'Force (circular motion)',
    equation: 'F = m v^2/r',
    target: 'v',
    answer: 'sqrt(F r/m)',
    generateValues: () => {
      const m = uniform(0.1, 2000);
      const v = uniform(1, 30);
      const r = uniform(0.2, 50);
      return { m, v, r, F: (m * v * v) / r };
    },
    steps: ['Multiply both sides by {r}: {F r = m v^2}', 'Divide both sides by {m}: {F r/m = v^2}', 'Square root both sides: {v = sqrt(F r/m)}'],
  },
  {
    id: 'spring',
    standard: '91171',
    name: 'Force (spring)',
    equation: 'F = -k x',
    target: 'k',
    answer: '-F/x',
    generateValues: () => {
      const k = uniform(5, 500);
      const x = (Math.random() < 0.5 ? -1 : 1) * uniform(0.02, 0.3);
      return { k, x, F: -k * x };
    },
    steps: ['Divide both sides by {x}: {F/x = -k}', 'Multiply both sides by −1: {k = -F/x}', 'Keep the minus sign. It shows the spring force acts opposite to the extension.'],
  },
  {
    id: 'mom',
    standard: '91171',
    name: 'Momentum',
    equation: 'p = m v',
    target: 'm',
    answer: 'p/v',
    generateValues: () => {
      const m = uniform(0.1, 2000);
      const v = uniform(0.5, 40);
      return { m, v, p: m * v };
    },
    steps: ['Divide both sides by {v}: {p/v = m}', 'Swap sides: {m = p/v}'],
  },
  {
    id: 'imp',
    standard: '91171',
    name: 'Impulse',
    equation: 'Δp = F Δt',
    target: 'F',
    answer: 'Δp/Δt',
    generateValues: () => {
      const F = uniform(1, 5000);
      const Δt = uniform(0.001, 2);
      return { F, Δt, Δp: F * Δt };
    },
    steps: ['Divide both sides by {Δt}: {Δp/Δt = F}', 'Swap sides: {F = Δp/Δt}'],
  },
  {
    id: 'espring',
    standard: '91171',
    name: 'Spring energy',
    equation: 'E = (1/2) k x^2',
    target: 'x',
    answer: 'sqrt(2E/k)',
    generateValues: () => {
      const k = uniform(5, 500);
      const x = uniform(0.01, 0.4);
      return { k, x, E: 0.5 * k * x * x };
    },
    steps: ['Multiply both sides by 2: {2E = k x^2}', 'Divide both sides by {k}: {2E/k = x^2}', 'Square root both sides: {x = sqrt(2E/k)}'],
  },
  {
    id: 'ek',
    standard: '91171',
    name: 'Kinetic energy',
    equation: 'E = (1/2) m v^2',
    target: 'v',
    answer: 'sqrt(2E/m)',
    generateValues: () => {
      const m = uniform(0.1, 2000);
      const v = uniform(0.5, 40);
      return { m, v, E: 0.5 * m * v * v };
    },
    steps: ['Multiply both sides by 2: {2E = m v^2}', 'Divide both sides by {m}: {2E/m = v^2}', 'Square root both sides: {v = sqrt(2E/m)}'],
  },
  {
    id: 'ep',
    standard: '91171',
    name: 'Gravitational potential energy',
    equation: 'ΔE_p = m g Δh',
    target: 'Δh',
    answer: 'ΔE_p/(m g)',
    generateValues: () => {
      const m = uniform(0.1, 2000);
      const Δh = uniform(0.1, 100);
      return { m, Δh, g: GRAVITY, ΔE_p: m * GRAVITY * Δh };
    },
    steps: ['Divide both sides by {m g}: {ΔE_p/(m g) = Δh}', 'Swap sides: {Δh = ΔE_p/(m g)}'],
  },
  {
    id: 'work',
    standard: '91171',
    name: 'Work done',
    equation: 'W = F d',
    target: 'd',
    answer: 'W/F',
    generateValues: () => {
      const F = uniform(1, 5000);
      const d = uniform(0.1, 100);
      return { F, d, W: F * d };
    },
    steps: ['Divide both sides by {F}: {W/F = d}', 'Swap sides: {d = W/F}'],
  },
  {
    id: 'power',
    standard: '91171',
    name: 'Power',
    equation: 'P = W/t',
    target: 'W',
    answer: 'P t',
    generateValues: () => {
      const W = uniform(10, 1e5);
      const t = uniform(1, 600);
      return { W, t, P: W / t };
    },
    steps: ['Multiply both sides by {t}: {P t = W}', 'Swap sides: {W = P t}'],
  },
];
