import Typography from '@mui/material/Typography';
import { useRef, useState } from 'react';
import { labs } from '../labs/catalog';
import { collect, encode, NAME_KEY } from '../progress/codes';
import { isRecord } from '../progress/guards';
import { usePersistentState } from '../progress/usePersistentState';
import { HubLayout } from './HubLayout';
import { levelOf, YEAR_ORDER, yearColor } from './hubColors';
import { LabCardGrid } from './LabCardFrame';
import { Panel } from './Panel';
import { RatingKey, Swatch } from './RatingBar';
import { YearBand } from './YearBand';
import { useConfirm } from './useConfirm';
import { CodePanel } from './progress/CodePanel';
import { LabProgressCard } from './progress/LabProgressCard';
import { ProgressFacts } from './progress/ProgressFacts';
import { SavedTextField } from './progress/SavedTextField';
import { SendPanel } from './progress/SendPanel';
import { useProgress } from './progress/useProgress';

type Me = Readonly<Record<string, unknown>>;

const NO_DETAILS: Me = {};
const parseMe = (saved: unknown) => (isRecord(saved) ? saved : undefined);
const textOf = (value: unknown) => (typeof value === 'string' ? value : '');

export const Component = () => {
  const [me, setMe] = usePersistentState<Me>(NAME_KEY, parseMe, NO_DETAILS);
  const { summaries, labsWithData } = useProgress();
  const { confirm, dialog } = useConfirm();
  const [lastCode, setLastCode] = useState('');
  const nameInput = useRef<HTMLInputElement>(null);

  const name = textOf(me.name);

  // Other fields in the saved details belong to the old site and must survive.
  const saveDetail = (field: 'name' | 'teacher') => (text: string) => setMe((current) => ({ ...current, [field]: text }));

  const makeCode = async () => {
    const code = await encode(collect(name));
    setLastCode(code);

    return code;
  };

  return (
    <HubLayout title="My progress" eyebrow="Whole website · save it or send it to your teacher" accent="progress">
      <title>My progress - Physics@Rosmini</title>
      <Typography sx={{ color: 'text.secondary', maxWidth: '78ch' }}>
        Everything you do in the labs (self-ratings on each course map, quiz best scores, CEO answers and self-marked exam sets) is kept on this device. This page brings it together for every topic. Use it
        to see what to revise next, to move your progress to another device, or to send it to your teacher.
      </Typography>

      <Panel accent="primary">
        <SavedTextField
          label="Your name (so your teacher knows whose results these are)"
          autoComplete="name"
          placeholder="First and last name"
          saved={name}
          onSave={saveDetail('name')}
          inputRef={nameInput}
        />
        <ProgressFacts summaries={summaries} />
        <RatingKey>
          <Swatch color="surface.inset">Not rated</Swatch>
        </RatingKey>
      </Panel>

      {YEAR_ORDER.map((year) => (
        <section key={year}>
          <YearBand color={yearColor(year)} title={`Year ${year} · ${levelOf(year)}`} />
          <LabCardGrid>
            {labs
              .filter((lab) => lab.year === year)
              .map((lab) => (
                <LabProgressCard key={lab.id} lab={lab} summary={summaries[lab.id]} hasSavedData={labsWithData.has(lab.id)} />
              ))}
          </LabCardGrid>
        </section>
      ))}

      <SendPanel
        name={name}
        teacher={textOf(me.teacher)}
        onTeacherChange={saveDetail('teacher')}
        summaries={summaries}
        nameInput={nameInput}
        makeCode={makeCode}
        lastCode={lastCode}
      />
      <CodePanel makeCode={makeCode} confirm={confirm} />
      {dialog}
    </HubLayout>
  );
};
