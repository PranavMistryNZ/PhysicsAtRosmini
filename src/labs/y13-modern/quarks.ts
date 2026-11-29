export type QuarkFlavour = 'u' | 'd' | 's';

export type Quark = { readonly flavour: QuarkFlavour; readonly anti: boolean };

export type Particle = {
  readonly id: string;
  /** Text on the choice button. */
  readonly button: string;
  readonly name: string;
  readonly quarks: readonly Quark[];
};

/** Quark charge in units of e/3. */
const THIRDS: Record<QuarkFlavour, number> = { u: 2, d: -1, s: -1 };

const quark = (flavour: QuarkFlavour): Quark => ({ flavour, anti: false });
const antiquark = (flavour: QuarkFlavour): Quark => ({ flavour, anti: true });

export const particles: readonly [Particle, ...Particle[]] = [
  { id: 'proton', button: 'proton', name: 'proton (p)', quarks: [quark('u'), quark('u'), quark('d')] },
  { id: 'neutron', button: 'neutron', name: 'neutron (n)', quarks: [quark('u'), quark('d'), quark('d')] },
  { id: 'pi+', button: 'π⁺', name: 'pion π⁺', quarks: [quark('u'), antiquark('d')] },
  { id: 'pi-', button: 'π⁻', name: 'pion π⁻', quarks: [quark('d'), antiquark('u')] },
  { id: 'K+', button: 'K⁺', name: 'kaon K⁺', quarks: [quark('u'), antiquark('s')] },
  { id: 'lambda', button: 'Λ⁰', name: 'lambda Λ⁰', quarks: [quark('u'), quark('d'), quark('s')] },
  { id: 'omega', button: 'Ω⁻', name: 'omega Ω⁻', quarks: [quark('s'), quark('s'), quark('s')] },
];

/** Total charge in units of e, as the signed text the lesson shows: "+1", "0", "-1". */
export const chargeText = (quarks: readonly Quark[]) => {
  const thirds = quarks.reduce((sum, { flavour, anti }) => sum + (anti ? -THIRDS[flavour] : THIRDS[flavour]), 0);
  const charge = thirds / 3;
  return charge > 0 ? `+${charge}` : String(charge);
};
