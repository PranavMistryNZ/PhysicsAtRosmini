import { describe, expect, it } from 'vitest';
import { labMeta as lab } from '../test/fakeLab';
import { labPath, labs, type LabId } from './catalog';

describe('lab address', () => {
  it('is the year and slug of the lab', () => {
    expect(labPath(lab('y13modern'))).toBe('/y13/modern');
    expect(labPath(lab('y12mech'))).toBe('/y12/mechanics');
  });

  it('uses the word scholarship for the Scholarship group', () => {
    expect(labPath(lab('schol'))).toBe('/scholarship/physics');
  });
});

/** Every row: the lab, a key it must keep owning, and why. These are the rules of the old progress.js. */
const owned: readonly (readonly [LabId, string])[] = [
  ['y13waves', 'nx-scope'],
  ['y13waves', 'nx-exam-last'],
  ['y13waves', 'nx-exam-hist'],
  ['y13waves', 'nx-ceo'],
  ['y13waves', 'nx-spot'],
  ['y13waves', 'nx-draw'],
  ['y13waves', 'nx-best-mixed'],
  ['y13waves', 'nx-best-standing'],
  ['y13waves', 'nx-best-em'],
  ['y13waves', 'nx-best-doppler'],
  ['y13mech', 'mech-scope'],
  ['y13mech', 'mech-exam-last'],
  ['y13mech', 'mech-exam-hist'],
  ['y13mech', 'mech-ceo'],
  ['y13mech', 'mech-spot'],
  ['y13modern', 'modern-scope'],
  ['y13modern', 'modern-exam-last'],
  ['y13modern', 'modern-exam-hist'],
  ['y13modern', 'modern-ceo'],
  ['y13modern', 'modern-spot'],
  ['schol', 'schol-scope'],
  ['schol', 'schol-exam-last'],
  ['schol', 'schol-exam-hist'],
  ['schol', 'schol-ceo'],
  ['schol', 'schol-spot'],
  ['schol', 'schol-solver'],
  ['y13elec', 'emag-scope'],
  ['y13elec', 'emag-exam-last'],
  ['y13elec', 'emag-exam-hist'],
  ['y13elec', 'emag-ceo'],
  ['y13elec', 'emag-spot'],
  ['y12waves', 'y12waves-ratings'],
  ['y12waves', 'y12waves-rr-done'],
  ['y12waves', 'y12waves-best-mixed'],
  ['y12waves', 'y12waves-ex-reflection'],
  ['y12waves', 'y12waves-exm-reflection-2'],
  ['y12waves', 'y12waves-ceo'],
  ['y12waves', 'y12waves-spot'],
  ['y12waves', 'y12waves-exam-last'],
  ['y12waves', 'y12waves-exam-hist'],
  ['y12mech', 'y12mech-ratings'],
  ['y12mech', 'y12mech-order-2026'],
  ['y12mech', 'y12mech-rr-done'],
  ['y12mech', 'y12mech-ceo'],
  ['y12mech', 'y12mech-spot'],
  ['y12mech', 'y12mech-exam-last'],
  ['y12mech', 'y12mech-exam-hist'],
  ['y12mech', 'y12mech-best-launch'],
  ['y12nuc', 'y12nuc-ratings'],
  ['y12nuc', 'y12nuc-rr-done'],
  ['y12nuc', 'y12nuc-best-atom'],
  ['y12nuc', 'y12nuc-best-mixed'],
  ['y12nuc', 'y12nuc-best-radio'],
  ['y12nuc', 'y12nuc-best-energy'],
  ['y12nuc', 'y12nuc-best-powers'],
  ['y12nuc', 'y12nuc-spot-powers'],
  ['y12nuc', 'y12nuc-ex-decay'],
  ['y12nuc', 'y12nuc-exm-decay'],
  ['y12elec', 'y12elec-ratings'],
  ['y12elec', 'y12elec-rr-done'],
  ['y12elec', 'y12elec-ceo'],
  ['y12elec', 'y12elec-spot'],
  ['y12elec', 'y12elec-exam-last'],
  ['y12elec', 'y12elec-exam-hist'],
  ['y12elec', 'y12elec-best-field'],
  ['y12elec', 'y12elec-best-mixed'],
  ['y12elec', 'y12elec-best-dc'],
  ['y12elec', 'y12elec-best-mag'],
  ['y12elec', 'y12elec-best-induct'],
  ['y12elec', 'y12elec-best-scaling'],
  ['y12prac', 'y12prac-ratings'],
  ['y12prac', 'y12prac-rr-done'],
  ['y12prac', 'y12prac-best-err'],
  ['y12prac', 'y12prac-ex-fit'],
  ['y12prac', 'y12prac-exm-fit'],
  ['y12prac', 'y12prac-investigation'],
];

/** Keys a lab does not own. The first two are saved by the old pages but missed by the old rules, so they are not in progress codes. */
const notOwned: readonly (readonly [LabId, string])[] = [
  ['y13waves', 'nx-streak'],
  ['y13waves', 'nx-theme'],
  ['y13mech', 'mech-other'],
  ['y13elec', 'emag-theme'],
  ['schol', 'schol-other'],
  ['y12mech', 'y12mech-ex-launch'],
  ['y12elec', 'y12elec-ex-field'],
  ['y12waves', 'y12waves-theme'],
  ['y12waves', 'ratings'],
  ['y12waves', 'y12waves-best-Mixed'],
];

describe('which saved keys belong to which lab', () => {
  it.each(owned)('%s owns %s', (id, key) => {
    expect(lab(id).ownsKey(key)).toBe(true);
  });

  it.each(notOwned)('%s does not own %s', (id, key) => {
    expect(lab(id).ownsKey(key)).toBe(false);
  });

  it('gives each owned key to exactly one lab', () => {
    for (const [, key] of owned) {
      expect(labs.filter((candidate) => candidate.ownsKey(key))).toHaveLength(1);
    }
  });
});
