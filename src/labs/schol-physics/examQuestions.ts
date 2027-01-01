import type { ExamSetQuestion } from '../../components/content/examPractice';

/** The four areas of the Scholarship paper, two questions of each. */
export type ExamTopic = 'mech' | 'waves' | 'elec' | 'modern';

export const EXAM_TOPICS: readonly ExamTopic[] = ['mech', 'waves', 'elec', 'modern'];

export const EXAM_TOPIC_NAMES: Readonly<Record<ExamTopic, string>> = { mech: 'Mechanics', waves: 'Waves', elec: 'Electricity', modern: 'Modern physics' };

export const examQuestions: readonly ExamSetQuestion<ExamTopic>[] = [
  {
    topic: 'mech',
    name: 'Solid sphere on a ramp',
    context: 'A solid sphere of mass $m$ and radius $r$ is released from rest and rolls without slipping down a ramp, dropping a vertical height of $0.60$ m. For a solid sphere the moment of inertia is $\\frac{2}{5}mr^2$. Take $g = 9.81$ m s$^{-2}$.',
    parts: [
      {
        question: 'Show that the speed at the bottom is $2.9$ m s$^{-1}$.',
        model: 'Lost potential energy becomes translational and rotational kinetic energy: $mgh = \\frac{1}{2}mv^2 + \\frac{1}{2}I\\omega^2$ with $\\omega = v/r$ and $I = \\frac{2}{5}mr^2$. So $gh = \\frac{7}{10}v^2$ and $v = \\sqrt{\\frac{10gh}{7}} = \\sqrt{\\frac{10 \\times 9.81 \\times 0.60}{7}} = \\mathbf{2.9}$ m s$^{-1}$.',
      },
      {
        question: 'A hoop of the same mass and radius is released from the same height. Explain whether it arrives before or after the sphere.',
        model: 'For the hoop $I = mr^2$, so $gh = v^2$ and $v = 2.4$ m s$^{-1}$. More of the energy goes into rotation, leaving less for translation. The hoop is slower, so it arrives **after** the sphere. The mass and radius cancel, so only the shape matters.',
      },
    ],
    points: [
      { level: 'A', text: '(a) States that potential energy becomes translational plus rotational kinetic energy' },
      { level: 'M', text: '(a) Uses $\\omega = v/r$ and $I = \\frac{2}{5}mr^2$ to reach $2.9$ m s$^{-1}$' },
      { level: 'M', text: '(b) Hoop has a larger share of its energy in rotation' },
      { level: 'E', text: '(b) Concludes that the hoop is slower ($2.4$ m s$^{-1}$) and that mass and radius cancel' },
    ],
  },
  {
    topic: 'mech',
    name: 'Satellite period',
    context: 'A satellite circles the Earth at a distance of $4.22\\times10^{7}$ m from its centre. Take $GM$ for the Earth as $3.986\\times10^{14}$ m$^3$ s$^{-2}$.',
    parts: [
      {
        question: 'Show that the period is about $8.6\\times10^{4}$ s.',
        model: 'Gravity provides the centripetal force: $\\frac{GMm}{r^2} = \\frac{mv^2}{r}$ with $v = \\frac{2\\pi r}{T}$. So $T = 2\\pi\\sqrt{\\frac{r^3}{GM}} = 2\\pi\\sqrt{\\frac{(4.22\\times10^{7})^3}{3.986\\times10^{14}}} = \\mathbf{8.6\\times10^{4}}$ s.',
      },
      {
        question: 'The satellite is moved to an orbit of twice the radius. Calculate the new period, and explain why the mass of the satellite does not matter.',
        model: '$T^2 \\propto r^3$, so $T$ is multiplied by $2^{3/2} = 2.8$, giving $\\mathbf{2.4\\times10^{5}}$ s. The mass $m$ of the satellite appears on both sides of $\\frac{GMm}{r^2} = \\frac{mv^2}{r}$ and cancels.',
      },
    ],
    points: [
      { level: 'A', text: '(a) Equates gravitational force to the centripetal force' },
      { level: 'M', text: '(a) Reaches $8.6\\times10^{4}$ s using $v = 2\\pi r/T$' },
      { level: 'M', text: '(b) Factor $2^{1.5}$ and a period of $2.4\\times10^{5}$ s' },
      { level: 'E', text: '(b) The satellite mass cancels, so the orbit does not depend on it' },
    ],
  },
  {
    topic: 'waves',
    name: 'Closed pipe with end correction',
    context: 'A pipe $0.300$ m long and $0.020$ m in radius is closed at one end. The antinode at the open end is a distance $0.6r$ beyond the end. The speed of sound is $343$ m s$^{-1}$.',
    parts: [
      {
        question: 'Calculate the lowest resonant frequency.',
        model: 'Node at the closed end and antinode at the open end: $L\' = \\frac{\\lambda}{4}$ with $L\' = 0.300 + 0.6 \\times 0.020 = 0.312$ m. $f = \\frac{v}{4L\'} = \\frac{343}{4 \\times 0.312} = \\mathbf{275}$ Hz.',
      },
      {
        question: 'Find the next resonant frequency, and explain what the frequency would be if the end correction were ignored.',
        model: 'Only odd harmonics occur, so the next is $3f_1 = \\mathbf{824}$ Hz. Ignoring the correction uses $L = 0.300$ m, so $f = \\frac{343}{1.2} = 286$ Hz: about 4% too high, since the pipe seems shorter than it acts.',
      },
    ],
    points: [
      { level: 'A', text: '(a) Node at the closed end and antinode at the open end, so $L\' = \\lambda/4$' },
      { level: 'M', text: '(a) Includes the end correction: $275$ Hz' },
      { level: 'M', text: '(b) Third harmonic, $824$ Hz' },
      { level: 'E', text: '(b) Without the correction the effective length is too short, so the frequency is too high ($286$ Hz)' },
    ],
  },
  {
    topic: 'waves',
    name: 'Slab over one slit',
    context: 'In a double slit experiment, light of wavelength $600$ nm falls on two slits. A thin plastic slab of refractive index $1.50$ and thickness $6.0\\ \\mu$m is placed over one slit.',
    parts: [
      {
        question: 'Show that the pattern shifts by $5.0$ fringes.',
        model: 'The slab adds an extra optical path $(n-1)t = 0.50 \\times 6.0\\times10^{-6} = 3.0\\times10^{-6}$ m. $N = \\frac{(n-1)t}{\\lambda} = \\frac{3.0\\times10^{-6}}{600\\times10^{-9}} = \\mathbf{5.0}$ fringes.',
      },
      {
        question: 'A soap film of index $1.33$ appears bright in reflected green light of $550$ nm. Calculate its thinnest possible thickness, and explain why the phase change at the front surface matters.',
        model: 'The front reflection (air to film) changes phase by half a wavelength and the back reflection does not. So the bright condition is $2nt = \\left(m + \\frac{1}{2}\\right)\\lambda$ and for $m = 0$, $t = \\frac{\\lambda}{4n} = \\frac{550}{4 \\times 1.33} = \\mathbf{103}$ nm. Without the phase change the condition would be $2nt = m\\lambda$ and the same film would look dark.',
      },
    ],
    points: [
      { level: 'A', text: '(a) The slab adds optical path $(n - 1)t$' },
      { level: 'M', text: '(a) Divides by the wavelength to get $5.0$ fringes' },
      { level: 'M', text: '(b) Bright condition $2nt = (m + \\frac{1}{2})\\lambda$ with $m = 0$' },
      { level: 'E', text: '(b) $103$ nm, with the half-wavelength phase change at the front surface only' },
    ],
  },
  {
    topic: 'elec',
    name: 'Battery with internal resistance',
    context: 'A battery has an emf of $3.0$ V and an internal resistance of $2.0\\ \\Omega$. It is connected to a variable load resistor $R$.',
    parts: [
      {
        question: 'Calculate the power in the load when $R = 8.0\\ \\Omega$.',
        model: '$I = \\frac{\\varepsilon}{R + r} = \\frac{3.0}{10.0} = 0.30$ A, so $P = I^2R = 0.30^2 \\times 8.0 = \\mathbf{0.72}$ W.',
      },
      {
        question: 'Show that the largest power the load can receive is $1.1$ W, and state the efficiency then.',
        model: '$P = \\frac{\\varepsilon^2R}{(R + r)^2}$ is zero at $R = 0$ and $R \\to \\infty$, and its gradient is zero at $R = r = 2.0\\ \\Omega$. $P_{\\max} = \\frac{\\varepsilon^2}{4r} = \\frac{9.0}{8.0} = \\mathbf{1.1}$ W. The same current is in $R$ and $r$ with $R = r$, so half the power is lost inside the battery: the efficiency is **50%**.',
      },
    ],
    points: [
      { level: 'A', text: '(a) Total resistance $R + r$ is used for the current' },
      { level: 'M', text: '(a) $0.72$ W' },
      { level: 'M', text: '(b) Maximum when $R = r$, giving $\\varepsilon^2/4r = 1.1$ W' },
      { level: 'E', text: '(b) Efficiency $50\\%$ because the same power is lost in the internal resistance' },
    ],
  },
  {
    topic: 'elec',
    name: 'Slab in a capacitor',
    context: 'A parallel plate capacitor of capacitance $4.0$ nF is charged to $12$ V. A slab with dielectric constant $3.0$ is then slid fully between the plates.',
    parts: [
      {
        question: 'The battery stays connected. Calculate the charge on the capacitor after the slab is in.',
        model: 'The capacitance is $\\kappa C_0 = 12$ nF and the voltage is held at 12 V, so $Q = CV = \\mathbf{144}$ nC.',
      },
      {
        question: 'The battery is disconnected before the slab goes in. Calculate the new voltage, and explain whether the slab is pulled in or has to be pushed in.',
        model: 'Charge is constant at $Q = 48$ nC, and $C$ rises to 12 nF, so $V = \\frac{Q}{C} = \\mathbf{4.0}$ V. The stored energy $\\frac{Q^2}{2C}$ falls from 288 nJ to 96 nJ. Energy is released, so the field does positive work on the slab: it is **pulled in**.',
      },
    ],
    points: [
      { level: 'A', text: '(a) $C = \\kappa C_0$ and $Q = CV$' },
      { level: 'M', text: '(a) $144$ nC' },
      { level: 'M', text: '(b) Constant charge gives $4.0$ V' },
      { level: 'E', text: '(b) Stored energy falls from $288$ nJ to $96$ nJ, so the slab is pulled in' },
    ],
  },
  {
    topic: 'modern',
    name: 'Alpha particle at a gold nucleus',
    context: 'An alpha particle with $5.0$ MeV of kinetic energy is fired straight at a gold nucleus ($79$ protons, mass number $197$). Take the charge of a proton as $1.60\\times10^{-19}$ C and $k$ as $8.99\\times10^{9}$ N m$^2$ C$^{-2}$.',
    parts: [
      {
        question: 'Show that the closest approach, if the gold nucleus is fixed, is $4.6\\times10^{-14}$ m.',
        model: 'All of the kinetic energy becomes electric potential energy: $K = \\frac{k(2e)(79e)}{d}$. $d = \\frac{8.99\\times10^{9} \\times 158 \\times (1.60\\times10^{-19})^2}{5.0 \\times 10^{6} \\times 1.60\\times10^{-19}} = \\mathbf{4.6\\times10^{-14}}$ m.',
      },
      {
        question: 'The gold nucleus is actually free to recoil. Explain whether the closest approach is larger or smaller, and find the factor.',
        model: 'At closest approach both nuclei move together, so some kinetic energy remains and less is available for potential energy. The particle stops **farther away**. The energy available is $K\\frac{M}{m + M}$, so the distance is multiplied by $\\frac{m + M}{M} = \\frac{201}{197} = \\mathbf{1.02}$.',
      },
    ],
    points: [
      { level: 'A', text: '(a) Kinetic energy equals electric potential energy at closest approach' },
      { level: 'M', text: '(a) Charges $2e$ and $79e$ used, giving $4.6\\times10^{-14}$ m' },
      { level: 'M', text: '(b) Momentum conservation: both move together at closest approach' },
      { level: 'E', text: '(b) Distance larger by the factor $(m + M)/M = 1.02$' },
    ],
  },
  {
    topic: 'modern',
    name: 'Photons on hydrogen',
    context: 'Hydrogen atoms in their ground state are exposed to photons. The energy levels are $E = -13.6/n^2$ eV.',
    parts: [
      {
        question: 'Show that a photon of energy $11$ eV cannot be absorbed, and calculate the lowest energy that can be.',
        model: 'A bound electron can only jump between allowed levels. The first gap is $13.6 - 3.4 = \\mathbf{10.2}$ eV, and the next is 12.1 eV. 11 eV matches no gap, so it is not absorbed. The lowest energy absorbed is 10.2 eV.',
      },
      {
        question: 'A photon of $20$ eV strikes a hydrogen atom. Calculate the kinetic energy of the electron, and explain why the photon is absorbed even though $20$ eV is not a gap.',
        model: 'The photon is above the ionisation energy of 13.6 eV, so the electron becomes free. Free electrons can take any energy, so there is no matching condition. The extra energy is kinetic: $20 - 13.6 = \\mathbf{6.4}$ eV.',
      },
    ],
    points: [
      { level: 'A', text: '(a) Absorption needs the photon energy to equal an energy gap' },
      { level: 'M', text: '(a) The $10.2$ eV gap and the $11$ eV mismatch' },
      { level: 'M', text: '(b) $6.4$ eV of kinetic energy' },
      { level: 'E', text: '(b) Above the ionisation energy the electron is free, so any excess energy is allowed' },
    ],
  },
];
