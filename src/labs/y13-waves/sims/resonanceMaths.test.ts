import { describe, expect, it } from 'vitest';
import { TUBE_SOUND_SPEED, tubeWorking } from './resonanceMaths';

describe('resonance tube working', () => {
  const steps = tubeWorking(512);
  const allText = steps.map((step) => step.text).join(' ');

  it('walks from the two resonance lengths to speed and end correction', () => {
    expect(steps.map((step) => step.title)).toEqual(['First resonance', 'Second resonance', 'Half wavelength', 'Wavelength', 'Speed of sound', 'End correction', 'Sense check']);
  });

  it('shows the lengths, wavelength, speed and end correction for a 512 Hz fork', () => {
    expect(allText).toContain('15.5');
    expect(allText).toContain('49');
    expect(allText).toContain('0.67');
    expect(allText).toContain(String(TUBE_SOUND_SPEED));
    expect(allText).toContain('1.2');
  });

  it('gives a longer first resonance for a lower fork', () => {
    expect(tubeWorking(256)[0]?.text).toContain('32.3');
  });
});
