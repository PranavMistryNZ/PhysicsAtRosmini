import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Typography from '@mui/material/Typography';
import { useState } from 'react';
import { labs } from '../labs/catalog';
import { classCsv, parseClass, studentKey, type StudentRecord } from '../progress/classList';
import { report } from '../progress/report';
import { usePersistentState } from '../progress/usePersistentState';
import { downloadText } from './browserActions';
import { HubLayout } from './HubLayout';
import { Panel } from './Panel';
import { RatingKey } from './RatingBar';
import { useConfirm } from './useConfirm';
import { AddStudentsPanel } from './teacher/AddStudentsPanel';
import { ClassTable } from './teacher/ClassTable';

const CLASS_KEY = 'teacher-class';
const CSV_FILENAME = 'class-progress.csv';
const NO_STUDENTS: StudentRecord[] = [];

type YearChoice = '13' | '12' | 'schol' | 'all';

const YEAR_CHOICES: readonly { readonly id: YearChoice; readonly label: string }[] = [
  { id: '13', label: 'Year 13' },
  { id: '12', label: 'Year 12' },
  { id: 'schol', label: 'Scholarship' },
  { id: 'all', label: 'All' },
];

export const Component = () => {
  const [students, setStudents] = usePersistentState(CLASS_KEY, parseClass, NO_STUDENTS);
  const [year, setYear] = useState<YearChoice>('13');
  const [openName, setOpenName] = useState<string>();
  const { confirm, dialog } = useConfirm();

  const shownLabs = labs.filter((lab) => year === 'all' || String(lab.year) === year);
  const openStudent = students.find((student) => openName !== undefined && studentKey(student.name) === studentKey(openName));

  const toggle = (name: string) => setOpenName((current) => (current !== undefined && studentKey(current) === studentKey(name) ? undefined : name));

  const remove = async (student: StudentRecord) => {
    if (!(await confirm(`Remove ${student.name} from the table?`, 'Remove'))) return;

    setStudents((current) => current.filter((other) => studentKey(other.name) !== studentKey(student.name)));
    setOpenName(undefined);
  };

  const clear = async () => {
    if (!students.length) return;
    if (!(await confirm('Remove every student from this table? (Students keep their own progress.)', 'Clear the table'))) return;

    setStudents([]);
    setOpenName(undefined);
  };

  return (
    <HubLayout title="Class progress" eyebrow="For teachers · paste your students' emails" accent="teacher">
      <title>Class progress - Physics@Rosmini</title>
      <Typography sx={{ color: 'text.secondary', maxWidth: '78ch' }}>
        Paste the emails (or just the progress codes) your students send from their <b>My progress</b> page. Each student becomes a row in the class table. Everything stays in this browser on this
        computer: nothing is uploaded.
      </Typography>

      <AddStudentsPanel onStudentsChange={setStudents} />

      <Panel accent="primary">
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
          <Box component="h2" sx={{ m: 0, fontSize: 15, letterSpacing: '.14em', textTransform: 'uppercase', color: 'primary.main', fontWeight: 400 }}>
            Class table · {students.length} student{students.length === 1 ? '' : 's'}
          </Box>
          <Box sx={{ display: 'flex', gap: 1, alignItems: 'center', flexWrap: 'wrap', displayPrint: 'none' }}>
            <Box role="group" aria-label="Year level" sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.75 }}>
              {YEAR_CHOICES.map(({ id, label }) => (
                <Chip
                  key={id}
                  label={label}
                  clickable
                  onClick={() => setYear(id)}
                  aria-pressed={year === id}
                  color={year === id ? 'primary' : 'default'}
                  variant={year === id ? 'filled' : 'outlined'}
                />
              ))}
            </Box>
            <Button variant="outlined" onClick={() => downloadText(classCsv(students), CSV_FILENAME, 'text/csv')}>
              Download CSV
            </Button>
            <Button variant="outlined" color="error" onClick={clear}>
              Clear the table
            </Button>
          </Box>
        </Box>
        <RatingKey>
          <span>Each cell: statements rated confident, then the last self-marked exam set. Select a student&apos;s name for their full report.</span>
        </RatingKey>
        {students.length ? (
          <ClassTable students={students} labs={shownLabs} showYear={year === 'all'} openName={openName} onToggle={toggle} />
        ) : (
          <Box sx={{ p: 2, color: 'text.secondary', border: 1, borderColor: 'divider', borderRadius: 1.5 }}>No students yet. Paste their emails above.</Box>
        )}
        {openStudent && (
          <Box>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 1, mt: 0.75 }}>
              <Box component="h3" sx={{ m: 0, fontSize: 15, letterSpacing: '.14em', textTransform: 'uppercase', color: 'primary.main', fontWeight: 400 }}>
                {openStudent.name}
              </Box>
              <Button variant="outlined" color="error" onClick={() => remove(openStudent)} sx={{ displayPrint: 'none' }}>
                Remove this student
              </Button>
            </Box>
            <Box component="pre" sx={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word', m: 0, mt: 1, bgcolor: 'surface.inset', border: 1, borderColor: 'divider', borderRadius: 1.25, p: 1.5, fontSize: 12.5, maxHeight: 340, overflow: 'auto' }}>
              {report(openStudent.name, openStudent.s)}
            </Box>
          </Box>
        )}
      </Panel>
      {dialog}
    </HubLayout>
  );
};
