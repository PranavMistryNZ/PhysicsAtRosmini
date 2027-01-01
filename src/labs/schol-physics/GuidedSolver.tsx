import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Link from '@mui/material/Link';
import Typography from '@mui/material/Typography';
import { lazy, Suspense, useState, type ComponentType } from 'react';
import { usePersistentState } from '../../progress/usePersistentState';
import { PAPER_LINK } from './papers';
import { questionDiagrams } from './papers/diagrams';
import type { Area, PaperQuestion, Tool } from './papers/types';
import { PartSolver } from './PartSolver';
import { RichText } from './RichText';
import { NO_PROGRESS, parseSolverProgress } from './storage';

const AREAS: readonly Area[] = ['mechanics', 'waves', 'electricity', 'modern'];

const TOOLS: Readonly<Record<Tool, ComponentType>> = {
  rails: lazy(() => import('./sims/RailsSim').then((module) => ({ default: module.RailsSim }))),
  units: lazy(() => import('./sims/UnitsChecker').then((module) => ({ default: module.UnitsChecker }))),
  limits: lazy(() => import('./sims/LimitsExplorer').then((module) => ({ default: module.LimitsExplorer }))),
};

const questionName = ({ year, number }: PaperQuestion) => `${year} Q${number}`;

type GuidedSolverProps = {
  readonly questions: readonly PaperQuestion[];
  readonly storageKey: string;
};

/** Past-paper questions with hints, answers and self-marking. Marking ticks are saved per part. */
export const GuidedSolver = ({ questions, storageKey }: GuidedSolverProps) => {
  const [progress, setProgress] = usePersistentState(storageKey, parseSolverProgress, NO_PROGRESS);
  const [chosenAreas, setChosenAreas] = useState<ReadonlySet<Area>>(new Set());
  const [selectedId, setSelectedId] = useState<string>();

  const toggleArea = (area: Area) =>
    setChosenAreas((current) => {
      const next = new Set(current);
      if (!next.delete(area)) next.add(area);
      return next;
    });

  const visible = chosenAreas.size === 0 ? questions : questions.filter(({ areas }) => areas.some((area) => chosenAreas.has(area)));
  const selected = questions.find(({ id }) => id === selectedId);
  const selectedDiagrams = (selected && questionDiagrams[selected.id]) ?? [];
  /** Figures for one part, or for the whole question when `part` is undefined. */
  const diagramsFor = (part?: string) => selectedDiagrams.filter((diagram) => diagram.part === part).map(({ Diagram }) => Diagram);

  const setTickMask = (questionId: string, partId: string, mask: number) =>
    setProgress((current) => ({ ...current, [questionId]: { ...current[questionId], [partId]: mask } }));

  return (
    <Box>
      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, my: 1 }} role="group" aria-label="Filter by area">
        {AREAS.map((area) => (
          <Chip key={area} label={area} color="primary" variant={chosenAreas.has(area) ? 'filled' : 'outlined'} onClick={() => toggleArea(area)} sx={{ textTransform: 'capitalize' }} />
        ))}
      </Box>

      <Box sx={{ display: 'grid', gap: 0.75, my: 1 }}>
        {visible.map((question) => (
          <Button
            key={question.id}
            variant={question.id === selectedId ? 'contained' : 'outlined'}
            onClick={() => setSelectedId(question.id)}
            sx={{ justifyContent: 'flex-start', textAlign: 'left', textTransform: 'none', gap: 1, flexWrap: 'wrap' }}
          >
            <strong>{questionName(question)}</strong>
            <span>
              <RichText>{question.title}</RichText>
            </span>
            {question.areas.map((area) => (
              <Chip key={area} size="small" label={area} sx={{ textTransform: 'capitalize' }} />
            ))}
          </Button>
        ))}
      </Box>

      {selected && (
        <Box key={selected.id} sx={{ my: 3 }}>
          <Typography variant="h5" component="h3">
            {questionName(selected)}: <RichText>{selected.title}</RichText>
          </Typography>
          <Typography sx={{ my: 1 }}>
            <RichText>{selected.summary}</RichText>
          </Typography>
          <Link href={PAPER_LINK} target="_blank" rel="noopener noreferrer">
            Open the paper on NZQA
          </Link>
          <Typography sx={{ my: 1 }}>How to use: read the question in the paper, attempt each part, open hints only if you are stuck, then mark yourself.</Typography>

          {selected.traps.length > 0 && (
            <Box sx={{ my: 1 }}>
              <Typography sx={{ fontWeight: 600 }}>Watch for</Typography>
              <ul>
                {selected.traps.map((trap) => (
                  <li key={trap}>
                    <RichText>{trap}</RichText>
                  </li>
                ))}
              </ul>
            </Box>
          )}

          {diagramsFor().map((Diagram, index) => (
            <Diagram key={index} />
          ))}

          {selected.parts.map((part) => (
            <PartSolver key={part.id} part={part} diagrams={diagramsFor(part.id)} tickMask={progress[selected.id]?.[part.id] ?? 0} onTickMask={(mask) => setTickMask(selected.id, part.id, mask)} />
          ))}

          {selected.tools.map((tool) => {
            const ToolView = TOOLS[tool];

            return (
              <Suspense key={tool} fallback={<Typography>Loading the tool...</Typography>}>
                <ToolView />
              </Suspense>
            );
          })}
        </Box>
      )}
    </Box>
  );
};
