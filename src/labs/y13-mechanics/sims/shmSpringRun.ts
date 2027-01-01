import { momentAt, type Moment, type Motion, type SpringSetup } from './shmSpring';

export const FLIGHT_SECONDS = 0.6;
export const WINDOW_PERIODS = 2;

export type Stage = 'held' | 'flight' | 'running' | 'frozen';
export type SpringRun = {
  stage: Stage;
  /** Seconds since the block was let go, or since the bullet hit. */
  t: number;
  flight: number;
  /** When set, the run stops and freezes at this time. */
  freezeAt: number | undefined;
  hist: [t: number, y: number][];
  page: number;
};

export const newSpringRun = (): SpringRun => ({ stage: 'held', t: 0, flight: 0, freezeAt: undefined, hist: [], page: 0 });

/** Let the block go, or fire the bullet. */
export const startRun = (run: SpringRun, setup: SpringSetup, freezeAt?: number) => {
  Object.assign(run, newSpringRun(), { stage: setup.start === 'bullet' ? 'flight' : 'running', freezeAt });
};

export const advanceSpringRun = (run: SpringRun, motion: Motion, seconds: number) => {
  if (run.stage === 'flight') {
    run.flight += seconds;
    if (run.flight >= FLIGHT_SECONDS) run.stage = 'running';

    return;
  }
  if (run.stage !== 'running') return;

  run.t += seconds;
  if (run.freezeAt !== undefined && run.t >= run.freezeAt) {
    run.t = run.freezeAt;
    run.stage = 'frozen';
  }

  const page = Math.floor(run.t / (WINDOW_PERIODS * motion.T));
  if (page !== run.page) Object.assign(run, { page, hist: [] });
  run.hist.push([run.t, momentAt(motion, run.t).y]);
};

/** Where the block is and how it moves right now. Held in a drag start it sits at the release point; before the bullet hits it sits at equilibrium. */
export const shownMoment = (run: SpringRun, setup: SpringSetup, motion: Motion): Moment => {
  if (run.stage === 'running' || run.stage === 'frozen') return momentAt(motion, run.t);
  if (setup.start === 'bullet') return { y: 0, v: 0, a: 0 };

  return { y: setup.release, v: 0, a: -motion.w * motion.w * setup.release };
};
