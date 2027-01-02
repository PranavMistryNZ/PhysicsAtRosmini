import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { useState } from 'react';
import { labs, levelOf, yearCode, yearName, type LabMeta } from '../labs/catalog';
import { reviseNext } from '../progress/reviseNext';
import { HubLayout } from './HubLayout';
import { LabCardGrid } from './LabCardFrame';
import { YEAR_ORDER, yearColor } from './hubColors';
import { useHubYear, yearIdOf } from './hubYear';
import { LabCard } from './home/LabCard';
import { LabFilters, type LabFilter } from './home/LabFilters';
import { ReviseNextPanel } from './home/ReviseNextPanel';
import { useProgress } from './progress/useProgress';
import { YearBand } from './YearBand';

const isShown = (lab: LabMeta, filter: LabFilter, query: string) => {
  const isFiltered = filter === 'all' || (filter === 'live' ? lab.load !== undefined : lab.type === filter);
  const searchable = [lab.title, lab.blurb, lab.standard, yearCode(lab.year), yearName(lab.year)].join(' ').toLowerCase();

  return isFiltered && searchable.includes(query);
};

export const Component = () => {
  const year = useHubYear();
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<LabFilter>('all');
  const { summaries } = useProgress();

  const shown = labs.filter((lab) => isShown(lab, filter, query.trim().toLowerCase()));
  const groups = YEAR_ORDER.filter((groupYear) => year === 'all' || String(groupYear) === year)
    .map((groupYear) => ({ year: groupYear, labs: shown.filter((lab) => lab.year === groupYear) }))
    .filter((group) => group.labs.length > 0);

  const shownYear = year === 'all' ? undefined : yearIdOf(year);
  const yearLabs = labs.filter((lab) => shownYear === undefined || lab.year === shownYear);
  const picks = reviseNext(yearLabs, summaries, Date.now());
  const title = shownYear === undefined ? 'Physics@Rosmini' : `${yearName(shownYear)} Physics`;
  const eyebrow = shownYear === undefined ? 'Science learning systems · choose a year level' : `Physics · ${levelOf(shownYear)}`;

  return (
    <HubLayout title={title} eyebrow={eyebrow} accent={shownYear === undefined ? 'all' : yearColor(shownYear)}>
      <title>Physics@Rosmini - Free NCEA Level 2 and 3 Physics revision</title>
      <Typography data-summary sx={{ px: 0.5, color: 'text.secondary' }}>
        Free NCEA Level 2 and Level 3 Physics revision for New Zealand students and teachers: simulations, worked problems, quizzes and printable NCEA-style worksheets.
      </Typography>
      {picks.length > 0 && <ReviseNextPanel picks={picks} />}
      <LabFilters query={query} onQueryChange={setQuery} filter={filter} onFilterChange={setFilter} />
      {groups.length === 0 && (
        <Box sx={{ p: 3.25, textAlign: 'center', color: 'text.secondary', border: '1px dashed', borderColor: 'divider', borderRadius: 1.5 }}>No topics match “{query}”.</Box>
      )}
      {groups.map((group) => (
        <section key={group.year}>
          <YearBand color={yearColor(group.year)} title={`${yearName(group.year)} · ${levelOf(group.year)}`}>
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
