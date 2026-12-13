import type { CeoQuestion } from '../../components/content/examPractice';

export const ceoQuestions: readonly CeoQuestion[] = [
  {
    title: 'Red and ultraviolet light on a metal',
    question: 'No electrons are emitted from a clean metal surface lit by bright red light, but electrons are emitted at once when it is lit by dim ultraviolet light. Explain why.',
    sentences: [
      { part: 'C', text: 'Light arrives as photons, and each photon carries energy $E = hf$ that depends only on the frequency of the light.' },
      { part: 'C', text: 'An electron needs at least the work function $\\phi$ of the metal to escape from the surface.' },
      { part: 'E', text: 'An electron absorbs the energy of one photon, all in one go, so one photon must carry at least $\\phi$.' },
      { part: 'E', text: 'Red light has a low frequency, so each red photon has less energy than $\\phi$. No electron can escape, and a brighter beam only gives more photons that are each too weak.' },
      { part: 'E', text: 'Ultraviolet light has a high frequency, so each photon has $hf > \\phi$ and can free an electron immediately. The extra energy becomes its kinetic energy.' },
      { part: 'O', text: 'So whether electrons are emitted depends on the frequency of the light and not on its brightness, and dim ultraviolet works because each of its photons has enough energy.' },
      { part: 'X', text: 'Bright red light delivers energy continuously, so the electrons slowly collect enough energy to escape.', why: 'Electrons do not store up energy from many photons. Each electron takes one photon at a time, so below the threshold frequency none escape.' },
      { part: 'X', text: 'Ultraviolet photons have more energy because they travel faster than red photons.', why: 'All photons travel at the same speed $c$ in a vacuum. Ultraviolet photons have more energy because their frequency is higher: $E = hf$.' },
    ],
  },
  {
    title: 'Bright lines in a hydrogen lamp',
    question: 'A hydrogen discharge lamp is viewed through a spectroscope and shows a few bright coloured lines on a dark background, not a continuous rainbow. Explain why.',
    sentences: [
      { part: 'C', text: 'An electron in an atom can only have certain allowed energies, called energy levels.' },
      { part: 'C', text: 'When an electron falls from a higher level to a lower level, the atom emits one photon of energy $hf = E_L - E_S$.' },
      { part: 'E', text: 'The energy of each photon equals the gap between the two levels involved, so it has a definite value.' },
      { part: 'E', text: 'Only certain gaps exist, so only certain photon energies, and therefore only certain frequencies and wavelengths, can be emitted.' },
      { part: 'E', text: 'Each possible photon energy gives one wavelength, $\\lambda = hc/E$, and appears as one bright line at its own position in the spectrum.' },
      { part: 'O', text: 'So the spectrum is a set of separate bright lines, and the pattern is a fingerprint of hydrogen because its energy levels are the same in every hydrogen atom.' },
      { part: 'X', text: 'An electron in hydrogen can lose any amount of energy, but the spectroscope can only detect certain wavelengths.', why: 'The energy levels are fixed. The atom cannot emit other energies, so the other wavelengths are not there to detect.' },
      { part: 'X', text: 'Each line is made when an electron slows down smoothly as it moves through the gas.', why: 'Line spectra come from electrons jumping between energy levels in the atom. A smooth slowing down would give a continuous range of energies.' },
    ],
  },
  {
    title: 'Dark lines in a spectrum',
    question: 'White light from a hot lamp passes through a cool gas and then into a spectroscope. The spectrum is a continuous rainbow crossed by thin dark lines. Explain why.',
    sentences: [
      { part: 'C', text: 'The lamp gives a continuous spectrum, so its light contains photons of every energy in the range.' },
      { part: 'C', text: 'An atom absorbs a photon only if the photon energy exactly equals the gap between the level its electron is in and a higher level.' },
      { part: 'E', text: 'Photons whose energy matches one of those gaps are absorbed, and each absorption raises an electron to a higher level.' },
      { part: 'E', text: 'Photons of other energies do not match any gap, so they pass through the gas and reach the spectroscope.' },
      { part: 'E', text: 'The excited atoms re-emit photons in all directions, so very little light of the absorbed wavelengths continues in the original beam.' },
      { part: 'O', text: 'So the spectrum has dark lines at the wavelengths the gas absorbs, and these are the same wavelengths the gas would emit.' },
      { part: 'X', text: 'A photon with more energy than the gap is also absorbed, and the extra energy is turned into heat.', why: 'Below the ionisation energy, an atom only absorbs a photon whose energy matches a gap exactly.' },
      { part: 'X', text: 'The dark lines are at different wavelengths from the emission lines of the same gas, because absorption uses different energy levels.', why: 'The same levels are used. The gap that gives an emission line is the gap that gives the dark line at the same wavelength.' },
    ],
  },
  {
    title: 'Missing mass in helium-4',
    question: 'A helium-4 nucleus has less mass than two separate protons and two separate neutrons. Explain why, and how this is linked to the energy released when helium forms in a star.',
    sentences: [
      { part: 'C', text: 'Mass and energy are equivalent, so a change in energy $\\Delta E$ goes with a change in mass $\\Delta m$, where $\\Delta E = \\Delta mc^2$.' },
      { part: 'C', text: 'The binding energy is the energy needed to separate a nucleus completely into its protons and neutrons.' },
      { part: 'E', text: 'When the nucleons join to form the nucleus, energy is released, so the nucleus has less energy than the separate nucleons.' },
      { part: 'E', text: 'The energy released corresponds to a loss of mass $\\Delta m = \\Delta E/c^2$, which is the mass defect.' },
      { part: 'E', text: 'In a star, fusion makes nuclei that are more tightly bound per nucleon, so the total mass falls and the matching energy is released.' },
      { part: 'O', text: 'So the helium-4 nucleus has less mass than its parts by the mass defect, and the energy a star radiates comes from that decrease in mass.' },
      { part: 'X', text: 'Some of the nucleons are destroyed when helium-4 forms, which is where the missing mass goes.', why: 'The number of nucleons is conserved: 4 go in and 4 are in the nucleus. The mass difference is released as energy.' },
      { part: 'X', text: 'The mass defect is energy supplied from outside to hold the nucleus together.', why: 'The binding energy is the energy needed to pull the nucleus apart. It was already released when the nucleus formed, which is why the nucleus is stable.' },
    ],
  },
];
