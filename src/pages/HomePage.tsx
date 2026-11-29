import Box from '@mui/material/Box';
import { useState } from 'react';
import { labs, type LabMeta } from '../labs/catalog';
import { HubLayout } from './HubLayout';
import { LabCardGrid } from './LabCardFrame';
import { levelOf, YEAR_ORDER, yearColor } from './hubColors';
import { useHubYear } from './hubYear';
import { LabCard } from './home/LabCard';
import { LabFilters, type LabFilter } from './home/LabFilters';
import { YearBand } from './YearBand';

const isShown = (lab: LabMeta, filter: LabFilter, query: string) => {
  const isFiltered = filter === 'all' || (filter === 'live' ? lab.load !== undefined : lab.type === filter);
  const searchable = [lab.title, lab.blurb, lab.standard, `y${lab.year}`, `year ${lab.year}`].join(' ').toLowerCase();

  return isFiltered && searchable.includes(query);
};

export const Component = () => {
  const year = useHubYear();
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<LabFilter>('all');

  const shown = labs.filter((lab) => isShown(lab, filter, query.trim().toLowerCase()));
  const groups = YEAR_ORDER.filter((groupYear) => year === 'all' || String(groupYear) === year)
    .map((groupYear) => ({ year: groupYear, labs: shown.filter((lab) => lab.year === groupYear) }))
    .filter((group) => group.labs.length > 0);

  const title = year === 'all' ? 'Physics@Rosmini' : `Year ${year} Physics`;
  const eyebrow = year === 'all' ? 'Science learning systems · choose a year level' : `Physics · ${levelOf(Number(year))}`;

  return (
    <HubLayout title={title} eyebrow={eyebrow} accent={year === 'all' ? 'all' : yearColor(Number(year))}>
      <title>Physics@Rosmini</title>
      <LabFilters query={query} onQueryChange={setQuery} filter={filter} onFilterChange={setFilter} />
      {groups.length === 0 && (
        <Box sx={{ p: 3.25, textAlign: 'center', color: 'text.secondary', border: '1px dashed', borderColor: 'divider', borderRadius: 1.5 }}>No topics match “{query}”.</Box>
      )}
      {groups.map((group) => (
        <section key={group.year}>
          <YearBand color={yearColor(group.year)} title={`Year ${group.year} · ${levelOf(group.year)}`}>
            {group.labs.filter((lab) => lab.load).length} of {group.labs.length} ready
          </YearBand>
          <LabCardGrid>
            {group.labs.map((lab) => (
              <LabCard key={lab.id} lab={lab} />
            ))}
          </LabCardGrid>
        </section>
      ))}
    </HubLayout>
  );
};
