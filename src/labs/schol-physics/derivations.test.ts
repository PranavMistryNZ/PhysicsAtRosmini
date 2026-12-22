import { describe, expect, it } from 'vitest';

const G = 9.81;
const C = 3.0e8;
const H = 6.626e-34;
const DEG = Math.PI / 180;

type Vec = readonly [number, number, number];

const cross = ([a1, a2, a3]: Vec, [b1, b2, b3]: Vec): Vec => [a2 * b3 - a3 * b2, a3 * b1 - a1 * b3, a1 * b2 - a2 * b1];
const dot = (a: Vec, b: Vec) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

/** Flies a projectile with Euler steps until it comes back to the ground, and returns where it lands. */
const landingDistance = (speed: number, angle: number, height: number, dragForce = 0, mass = 1) => {
  const dt = 1e-5;
  let [x, y] = [0, height];
  let vx = speed * Math.cos(angle);
  let vy = speed * Math.sin(angle);
  while (y > 0 || vy > 0) {
    x += vx * dt;
    y += vy * dt;
    vy -= G * dt;
    vx -= (dragForce / mass) * dt;
  }
  return x;
};

describe('mechanics derivations', () => {
  it('range on flat ground matches a stepped flight', () => {
    expect(landingDistance(15, 30 * DEG, 0)).toBeCloseTo((15 * 15 * Math.sin(60 * DEG)) / G, 2);
  });

  it('range from a height matches a stepped flight', () => {
    const [v, a, h] = [15, 30 * DEG, 2];
    const formula = ((v * Math.cos(a)) / G) * (v * Math.sin(a) + Math.sqrt((v * Math.sin(a)) ** 2 + 2 * G * h));

    expect(landingDistance(v, a, h)).toBeCloseTo(formula, 2);
    expect(formula).toBeCloseTo(22.87, 2);
  });

  it('range with a constant retarding force matches a stepped flight', () => {
    const [v, a, force, mass] = [20, 35 * DEG, 0.1, 0.057];
    const formula = (v * v * (Math.sin(2 * a) - 2 * (force / (mass * G)) * Math.sin(a) ** 2)) / G;

    expect(landingDistance(v, a, 0, force, mass)).toBeCloseTo(formula, 1);
    expect(formula).toBeCloseTo(33.52, 2);
  });

  it.each([
    ['hoop', 1, 2.8],
    ['disc', 0.5, 3.23],
    ['sphere', 0.4, 3.35],
    ['shell', 2 / 3, 3.07],
  ])('rolling %s from 0.8 m matches constant acceleration down the slope', (_name, k, expected) => {
    const [h, angle] = [0.8, 20 * DEG];
    const acceleration = (G * Math.sin(angle)) / (1 + k);
    const length = h / Math.sin(angle);
    const speed = Math.sqrt(2 * acceleration * length);

    expect(speed).toBeCloseTo(expected, 2);
  });

  it('a sphere on 20 degrees accelerates at 2.40 m/s^2', () => {
    expect((G * Math.sin(20 * DEG)) / 1.4).toBeCloseTo(2.4, 2);
  });

  it('elastic collision formula conserves momentum and kinetic energy', () => {
    const [m, big, u] = [1, 12, 5];
    const v1 = ((m - big) / (m + big)) * u;
    const v2 = ((2 * m) / (m + big)) * u;

    expect(m * v1 + big * v2).toBeCloseTo(m * u, 10);
    expect(0.5 * m * v1 ** 2 + 0.5 * big * v2 ** 2).toBeCloseTo(0.5 * m * u ** 2, 10);
    expect((v1 / u) ** 2).toBeCloseTo(0.716, 3);
  });

  it('slowing a neutron from 2 MeV to thermal energy in carbon takes at least 55 collisions', () => {
    const retained = ((12 - 1) / (12 + 1)) ** 2;
    let energy = 2e6;
    let collisions = 0;
    while (energy > 0.025) {
      energy *= retained;
      collisions++;
    }

    expect(collisions).toBeGreaterThanOrEqual(55);
  });

  it('orbit radius from the period balances gravity and centripetal force', () => {
    const gm = 3.986e14;
    const period = 86164;
    const radius = Math.cbrt((gm * period ** 2) / (4 * Math.PI ** 2));
    const speed = (2 * Math.PI * radius) / period;

    expect(speed ** 2 / radius).toBeCloseTo(gm / radius ** 2, 8);
    expect(radius).toBeCloseTo(4.2164e7, -3);
    expect(radius - 6.37e6).toBeCloseTo(3.579e7, -4);
  });

  it('a 400 km orbit takes 92.4 minutes and passes overhead every 98.8 minutes', () => {
    const gm = 3.986e14;
    const radius = 6.37e6 + 4e5;
    const period = 2 * Math.PI * Math.sqrt(radius ** 3 / gm);
    const relative = (2 * Math.PI) / period - 7.29e-5;

    expect(period).toBeCloseTo(5545, -1);
    expect(period / 60).toBeCloseTo(92.4, 0);
    expect(relative).toBeCloseTo(1.06e-3, 5);
    expect(2 * Math.PI / relative / 60).toBeCloseTo(98.8, 0);
  });

  it('springs in series and parallel match a force balance and a simulated period', () => {
    const [k1, k2, mass] = [40, 60, 0.5];
    const series = 1 / (1 / k1 + 1 / k2);
    const force = 3;
    const extension = 0.01;
    const parallel = (k1 * extension + k2 * extension) / extension;
    const periodOf = (k: number) => {
      const dt = 1e-5;
      let [x, v, t] = [0.01, 0, 0];
      while (x > 0) {
        v -= (k / mass) * x * dt;
        x += v * dt;
        t += dt;
      }
      return 4 * t;
    };

    expect(force / k1 + force / k2).toBeCloseTo(force / series, 10);
    expect(series).toBeCloseTo(24, 10);
    expect(parallel).toBe(100);
    expect(periodOf(series)).toBeCloseTo(0.91, 2);
    expect(periodOf(parallel)).toBeCloseTo(0.44, 2);
  });
});

describe('wave derivations', () => {
  it('the echo frequency matches crest arrival times at the bat', () => {
    const [c, u, f, wall] = [343, 5, 40000, 100];
    const arrival = (n: number) => {
      const emitted = n / f;
      const atWall = emitted + (wall - u * emitted) / c;
      return (wall + c * atWall) / (u + c);
    };
    const echo = 1 / (arrival(1001) - arrival(1000));

    expect(echo).toBeCloseTo(41183, -1);
    expect(echo).toBeCloseTo(f * ((c + u) / (c - u)), 0);
  });

  it('wave speed on a string has the units of root T over mu', () => {
    // exponents of [kg, m, s] for T, mu and v
    const tension = [1, 1, -2];
    const density = [1, -1, 0];
    const speed = [0, 1, -1];
    const [a, b] = [0.5, -0.5];

    for (let base = 0; base < 3; base++) {
      expect(a * tension[base]! + b * density[base]!).toBeCloseTo(speed[base]!, 10);
    }
  });

  it('removing 2 Hz of beats at 440 Hz needs a 0.909 percent tension change', () => {
    const exact = (442 / 440) ** 2 - 1;

    expect(exact * 100).toBeCloseTo(0.909, 2);
  });

  it('a straight line fit of 1/f against L recovers the end correction factor', () => {
    const [v, radius, k] = [343, 0.02, 0.6];
    const lengths = [0.2, 0.3, 0.4, 0.5, 0.6];
    const inverse = lengths.map((length) => (2 * (length + 2 * k * radius)) / v);
    const n = lengths.length;
    const meanX = lengths.reduce((s, x) => s + x, 0) / n;
    const meanY = inverse.reduce((s, y) => s + y, 0) / n;
    const gradient = lengths.reduce((s, x, i) => s + (x - meanX) * (inverse[i]! - meanY), 0) / lengths.reduce((s, x) => s + (x - meanX) ** 2, 0);
    const intercept = meanY - gradient * meanX;

    expect(1 / gradient).toBeCloseTo(v / 2, 6);
    expect(intercept / gradient / (2 * radius)).toBeCloseTo(k, 6);
  });

  it('closed and open pipes of 0.300 m give 274.8 Hz and 529.3 Hz', () => {
    const [v, length, radius, k] = [343, 0.3, 0.02, 0.6];

    expect(v / (4 * (length + k * radius))).toBeCloseTo(274.8, 1);
    expect(v / (2 * (length + 2 * k * radius))).toBeCloseTo(529.3, 1);
  });

  it('a 6 micrometre slab of index 1.5 shifts 600 nm fringes by 5.0', () => {
    const [n, t, wavelength] = [1.5, 6e-6, 600e-9];
    const extraPath = n * t - t;

    expect(extraPath / wavelength).toBeCloseTo(5.0, 6);
  });

  it('the thinnest bright soap film is a quarter of the wavelength in the film', () => {
    const [n, wavelength] = [1.33, 550e-9];
    const t = wavelength / (4 * n);

    expect(2 * n * t).toBeCloseTo(wavelength / 2, 12);
    expect(t * 1e9).toBeCloseTo(103.4, 1);
  });
});

describe('electricity derivations', () => {
  it('load power peaks where R equals r', () => {
    const [emf, r] = [3, 2];
    const power = (load: number, internal: number, volts = emf) => (volts / (load + internal)) ** 2 * load;
    let best = 0;
    let bestLoad = 0;
    for (let load = 0.01; load < 20; load += 0.01) {
      if (power(load, r) > best) {
        best = power(load, r);
        bestLoad = load;
      }
    }

    expect(bestLoad).toBeCloseTo(r, 1);
    expect(best).toBeCloseTo(1.125, 3);
    expect(power(1, 1)).toBeCloseTo(2.25, 10);
  });

  it('the parallel cell formula matches Kirchhoff loop equations', () => {
    const [e1, r1, e2, r2, load] = [1.5, 1, 1.2, 0.5, 3];
    const formula = (e1 / r1 + e2 / r2) / (1 / load + 1 / r1 + 1 / r2);
    // loop equations: e1 = i1 r1 + (i1 + i2) R and e2 = i2 r2 + (i1 + i2) R
    const a = r1 + load;
    const d = r2 + load;
    const det = a * d - load * load;
    const i1 = (e1 * d - load * e2) / det;
    const i2 = (a * e2 - load * e1) / det;

    expect((i1 + i2) * load).toBeCloseTo(formula, 10);
  });

  it('cells with no load circulate 0.20 A', () => {
    expect((1.5 - 1.2) / (1 + 0.5)).toBeCloseTo(0.2, 10);
    expect((1.5 - (1.5 / 1 + 1.2 / 0.5) / (1 / 1 + 1 / 0.5)) / 1).toBeCloseTo(0.2, 10);
  });

  it('slab work follows the force integral at constant V and constant Q', () => {
    const [c0, volts, kappa] = [4e-9, 12, 3];
    const capacitance = (x: number) => c0 * (1 + (kappa - 1) * x);
    const slope = c0 * (kappa - 1);
    const steps = 100000;
    let connected = 0;
    let disconnected = 0;
    for (let i = 0; i < steps; i++) {
      const x = (i + 0.5) / steps;
      connected += (0.5 * volts ** 2 * slope) / steps;
      const q = c0 * volts;
      disconnected += ((q * q) / (2 * capacitance(x) ** 2)) * slope / steps;
    }

    expect(connected * 1e9).toBeCloseTo(576, 3);
    expect(disconnected * 1e9).toBeCloseTo(192, 3);
    expect(kappa * c0 * volts * 1e9).toBeCloseTo(144, 6);
    expect(volts / kappa).toBe(4);
  });

  it.each([
    ['normal to the slope', (theta: number): Vec => [Math.sin(theta), 0, Math.cos(theta)], 2.879],
    ['vertical', (): Vec => [0, 0, 1], 3.505],
  ])('rail rod with the field %s reaches its terminal speed', (_name, direction, expected) => {
    const [m, length, resistance, field, theta] = [0.05, 0.4, 0.2, 0.3, 25 * DEG];
    const b = direction(theta).map((component) => component * field) as unknown as Vec;
    const along: Vec = [Math.cos(theta), 0, -Math.sin(theta)];
    const rod: Vec = [0, 1, 0];
    const dt = 1e-4;
    let speed = 0;
    for (let i = 0; i < 100000; i++) {
      const velocity: Vec = [along[0] * speed, 0, along[2] * speed];
      const current = (dot(cross(velocity, b), rod) * length) / resistance;
      const lorentz = cross(rod, b).map((component) => current * length * component) as unknown as Vec;
      speed += ((m * G * Math.sin(theta) + dot(lorentz, along)) / m) * dt;
    }

    expect(speed).toBeCloseTo(expected, 2);
  });

  it('two equal-current frequencies recover L and C of a series LCR circuit', () => {
    const [l, c, r] = [0.1, 2.5e-6, 20];
    const impedance = (w: number) => Math.hypot(r, w * l - 1 / (w * c));
    const w0 = 1 / Math.sqrt(l * c);
    const w1 = 1500;
    let [low, high] = [w0, 10 * w0];
    for (let i = 0; i < 100; i++) {
      const mid = (low + high) / 2;
      if (impedance(mid) < impedance(w1)) low = mid;
      else high = mid;
    }
    const w2 = low;
    const z = impedance(w1);
    const foundL = Math.sqrt(z ** 2 - r ** 2) / (w2 - w1);

    expect(w0).toBeCloseTo(2000, 6);
    expect(w2).toBeCloseTo(2666.7, 1);
    expect(foundL).toBeCloseTo(l, 6);
    expect(1 / (foundL * w1 * w2)).toBeCloseTo(c, 12);
    expect(w1 * w2).toBeCloseTo(w0 ** 2, 3);
  });
});

describe('modern physics derivations', () => {
  it('closest approach from energy and momentum conservation grows by 1.0203 with recoil', () => {
    const [k, e, mev] = [8.99e9, 1.602e-19, 1.602e-13];
    const energy = 5 * mev;
    const fixed = (k * 2 * 79 * e * e) / energy;
    const [m, big] = [4, 197];
    // common velocity at closest approach, from momentum conservation
    const u = Math.sqrt((2 * energy) / m);
    const common = (m * u) / (m + big);
    const remaining = 0.5 * (m + big) * common ** 2;
    const recoiling = (k * 2 * 79 * e * e) / (energy - remaining);

    expect(fixed).toBeCloseTo(4.55e-14, 16);
    expect(recoiling / fixed).toBeCloseTo(1.0203, 4);
    expect(recoiling).toBeCloseTo(4.64e-14, 16);
  });

  it('alpha decay shares Q by equal momenta', () => {
    const share = (q: number, daughter: number) => {
      const p = Math.sqrt(2 * q * ((4 * daughter) / (4 + daughter)));
      return [p ** 2 / (2 * 4), p ** 2 / (2 * daughter)] as const;
    };
    const [uranium, recoil] = share(4.27, 234);

    expect(uranium).toBeCloseTo(4.198, 3);
    expect(recoil).toBeCloseTo(0.0718, 4);
    expect(share(4.87, 222)[0]).toBeCloseTo(4.784, 3);
  });

  it('light force follows counting photons, and a photon has h over wavelength', () => {
    const wavelength = 500e-9;
    const photonEnergy = (H * C) / wavelength;
    const photonMomentum = H / wavelength;
    const perWatt = (1 / photonEnergy) * photonMomentum;
    const sail = ((2 * 1360 * 100) / photonEnergy) * photonMomentum;

    expect(perWatt).toBeCloseTo(3.33e-9, 11);
    expect(sail).toBeCloseTo(9.07e-4, 6);
    expect(photonMomentum).toBeCloseTo(1.325e-27, 30);
  });

  it('hydrogen absorbs only exact gaps and an ionising photon leaves the excess as kinetic energy', () => {
    const level = (n: number) => -13.6 / n ** 2;
    const gaps = [2, 3, 4].map((n) => level(n) - level(1));

    expect(gaps[0]).toBeCloseTo(10.2, 6);
    expect(gaps.some((gap) => Math.abs(gap - 11) < 1e-6)).toBe(false);
    expect(20 - -level(1)).toBeCloseTo(6.4, 6);
  });
});
