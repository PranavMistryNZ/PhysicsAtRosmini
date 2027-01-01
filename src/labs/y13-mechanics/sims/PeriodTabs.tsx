import { useState, type ReactNode } from 'react';
import { SimTabs } from '../../../simulation/SimTabs';
import { PendulumSim } from './PendulumSim';

const OPTIONS = [
  ['investigation', 'Period investigation'],
  ['pendulum', 'Swing a pendulum'],
] as const;

type Tab = (typeof OPTIONS)[number][0];

/** The T^2 graph investigation and the drag-and-release pendulum in one place. */
export const PeriodTabs = ({ investigation }: { readonly investigation: ReactNode }) => {
  const [tab, setTab] = useState<Tab>('investigation');

  return (
    <SimTabs label="Period simulations" value={tab} options={OPTIONS} onChange={setTab}>
      {tab === 'investigation' ? investigation : <PendulumSim />}
    </SimTabs>
  );
};
