import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import { yearCode, type LabMeta } from '../../labs/catalog';
import { studentKey, type StudentRecord } from '../../progress/classList';
import { isStarted } from '../../progress/summary';
import { hubColor, yearColor } from '../hubColors';
import { RatingBar } from '../RatingBar';

export type ClassTableProps = {
  readonly students: readonly StudentRecord[];
  /** The labs that get a column. */
  readonly labs: readonly LabMeta[];
  readonly showYear: boolean;
  /** The name of the student whose report is open, matched ignoring case. */
  readonly openName: string | undefined;
  readonly onToggle: (name: string) => void;
};

/** A grade as the first letter, whether the lab saved the word or the letter. */
const gradeLetters = (grades: readonly (string | number)[]) => grades.map((grade) => String(grade).charAt(0).toUpperCase()).join(' ');

const LabCell = ({ student, lab }: { readonly student: StudentRecord; readonly lab: LabMeta }) => {
  const summary = student.s[lab.id];
  if (!isStarted(summary)) return <TableCell sx={{ color: 'text.secondary', minWidth: 96 }}>–</TableCell>;

  const lastExam = summary.exams.at(-1);

  return (
    <TableCell sx={{ minWidth: 96 }}>
      {summary.conf}/{summary.total}
      <Box sx={{ mt: 0.5 }}>
        <RatingBar summary={summary} height={8} />
      </Box>
      {lastExam && (
        <Box component="span" title={lastExam.d} sx={{ display: 'block', mt: 0.25, fontSize: 11.5, color: 'text.secondary' }}>
          exam: {gradeLetters(lastExam.g)}
        </Box>
      )}
    </TableCell>
  );
};

const headerSx = { position: 'sticky', top: 0, bgcolor: 'surface.inset', fontSize: 11.5, letterSpacing: '.08em', textTransform: 'uppercase', whiteSpace: 'nowrap' } as const;

/** One row per student and one column per lab. The name is a button, so the keyboard can open a report. */
export const ClassTable = ({ students, labs, showYear, openName, onToggle }: ClassTableProps) => (
  <Box sx={{ overflow: 'auto', border: 1, borderColor: 'divider', borderRadius: 1.5, bgcolor: 'background.paper' }}>
    <Table size="small" sx={{ fontSize: 13 }}>
      <TableHead>
        <TableRow>
          <TableCell sx={{ ...headerSx, color: 'text.secondary' }}>Student</TableCell>
          {labs.map((lab) => (
            <TableCell key={lab.id} title={lab.standard} sx={(theme) => ({ ...headerSx, color: hubColor(theme, yearColor(lab.year)) })}>
              {lab.title}
              {showYear && ` (${yearCode(lab.year)})`}
            </TableCell>
          ))}
        </TableRow>
      </TableHead>
      <TableBody>
        {students.map((student) => {
          const isOpen = openName !== undefined && studentKey(student.name) === studentKey(openName);

          return (
            <TableRow key={studentKey(student.name)} selected={isOpen}>
              <TableCell sx={{ whiteSpace: 'nowrap' }}>
                <Button size="small" onClick={() => onToggle(student.name)} aria-expanded={isOpen} sx={{ p: 0, minWidth: 0, fontWeight: 700, textTransform: 'none', color: 'text.primary' }}>
                  {student.name}
                </Button>
                <Box component="span" sx={{ display: 'block', fontSize: 11.5, color: 'text.secondary' }}>
                  sent {student.d || '?'}
                </Box>
              </TableCell>
              {labs.map((lab) => (
                <LabCell key={lab.id} student={student} lab={lab} />
              ))}
            </TableRow>
          );
        })}
      </TableBody>
    </Table>
  </Box>
);
