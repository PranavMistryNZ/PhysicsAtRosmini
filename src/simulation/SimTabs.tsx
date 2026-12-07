import Box from '@mui/material/Box';
import Tab from '@mui/material/Tab';
import Tabs from '@mui/material/Tabs';
import { useId, type ReactNode } from 'react';

export type SimTabsProps<Choice extends string> = {
  readonly label: string;
  readonly value: Choice;
  readonly options: readonly (readonly [value: Choice, label: string])[];
  readonly onChange: (value: Choice) => void;
  /** The panel of the chosen tab. */
  readonly children: ReactNode;
};

/** Tabs that swap one whole simulation for another in the same space, drawn as tabs so the switch is obvious. */
export const SimTabs = <Choice extends string>({ label, value, options, onChange, children }: SimTabsProps<Choice>) => {
  const id = useId();
  const panelId = `${id}-panel`;

  return (
    <Box sx={{ border: 1, borderColor: 'divider', borderRadius: 2, overflow: 'hidden', my: 2 }}>
      <Tabs value={value} aria-label={label} variant="scrollable" allowScrollButtonsMobile onChange={(_event, next: Choice) => onChange(next)} sx={{ borderBottom: 1, borderColor: 'divider', bgcolor: 'action.hover' }}>
        {options.map(([choice, text]) => (
          <Tab key={choice} value={choice} label={text} id={`${id}-${choice}`} aria-controls={panelId} />
        ))}
      </Tabs>
      <Box role="tabpanel" id={panelId} aria-labelledby={`${id}-${value}`} sx={{ p: { xs: 1, sm: 2 } }}>
        {children}
      </Box>
    </Box>
  );
};
