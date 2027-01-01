import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import GlobalStyles from '@mui/material/GlobalStyles';
import Typography from '@mui/material/Typography';
import { useState } from 'react';
import { Level } from '../ExamQuestion';
import { MathText } from '../MathText';
import crestUrl from '../../layout/rosmini-crest.svg';
import nameUrl from '../../layout/rosmini-name.svg';
import { makeWorksheet, type WorksheetArea, type WorksheetQuestion } from './worksheet';

const SHEET_ID = 'worksheet';
const NUMBER_WORDS = ['ONE', 'TWO', 'THREE', 'FOUR', 'FIVE'];
const PART_LETTERS = 'abcdef';
const LINE_HEIGHT_PX = 30;
const PAPER = '#fff';
const INK = '#000';
const RULE = '#9a9a9a';
const LOGO_HEIGHT_PX = 56;

/** While this page is open, printing shows only the worksheet. */
const PRINT_ONLY_SHEET = (
  <GlobalStyles
    styles={{
      '@media print': {
        'body *': { visibility: 'hidden' },
        [`#${SHEET_ID}, #${SHEET_ID} *`]: { visibility: 'visible' },
        [`#${SHEET_ID}`]: { position: 'absolute', left: 0, top: 0, width: '100%' },
      },
    }}
  />
);

const questionTitle = (index: number, subject: string) => `QUESTION ${NUMBER_WORDS[index] ?? index + 1}: ${subject.toUpperCase()}`;

const QuestionTitle = ({ index, subject }: { readonly index: number; readonly subject: string }) => (
  <Typography component="h3" sx={{ m: 0, mt: 3, pb: 0.5, fontSize: 15, fontWeight: 800, letterSpacing: '.04em', borderBottom: `2px solid ${INK}` }}>
    {questionTitle(index, subject)}
  </Typography>
);

const AnswerLines = ({ count }: { readonly count: number }) => (
  <Box aria-hidden sx={{ mt: 0.5 }}>
    {Array.from({ length: count }, (_, line) => (
      <Box key={line} sx={{ height: LINE_HEIGHT_PX, borderBottom: `1px solid ${RULE}` }} />
    ))}
  </Box>
);

const Question = ({ question, index }: { readonly question: WorksheetQuestion; readonly index: number }) => (
  <Box component="section" aria-label={questionTitle(index, question.subject)}>
    <QuestionTitle index={index} subject={question.subject} />
    <Typography sx={{ mt: 1.25 }}>
      <MathText>{question.context}</MathText>
    </Typography>
    <Box sx={{ my: 1.5, breakInside: 'avoid', '& svg': { display: 'block', width: '100%', height: 'auto', maxHeight: 230 } }}>{question.figure}</Box>
    {question.parts.map((part, partIndex) => (
      <Box key={part.question} sx={{ mt: 2, breakInside: 'avoid' }}>
        <Typography>
          <strong>({PART_LETTERS[partIndex]})</strong> <MathText>{part.question}</MathText>
        </Typography>
        <AnswerLines count={part.lines} />
      </Box>
    ))}
  </Box>
);

const Schedule = ({ question, index }: { readonly question: WorksheetQuestion; readonly index: number }) => (
  <Box component="section" aria-label={`Answers to question ${index + 1}`} sx={{ breakInside: 'avoid' }}>
    <QuestionTitle index={index} subject={question.subject} />
    {question.parts.map((part, partIndex) => (
      <Typography key={part.question} sx={{ mt: 1 }}>
        <strong>({PART_LETTERS[partIndex]})</strong> <MathText>{part.model}</MathText>
      </Typography>
    ))}
    <Typography sx={{ mt: 1.25, fontWeight: 700 }}>Marking points</Typography>
    <Box component="ul" sx={{ m: 0, pl: 2.5 }}>
      {question.points.map((point) => (
        <li key={point.text}>
          <Level>{point.level}</Level> <MathText>{point.text}</MathText>
        </li>
      ))}
    </Box>
  </Box>
);

export type WorksheetBuilderProps = {
  /** For example 'Level 3 Physics · AS91523 · Demonstrate understanding of wave systems'. */
  readonly heading: string;
  /** Each topic gives one question, made by one of its templates. */
  readonly topics: readonly WorksheetArea[];
};

/** A printable exam-style worksheet with fresh numbers and diagrams each time, and its answers on request. */
export const WorksheetBuilder = ({ heading, topics }: WorksheetBuilderProps) => {
  const [questions, setQuestions] = useState(() => makeWorksheet(topics, Math.random));
  const [isShowingAnswers, setIsShowingAnswers] = useState(false);

  const newWorksheet = () => {
    setQuestions(makeWorksheet(topics, Math.random));
    setIsShowingAnswers(false);
  };

  return (
    <>
      {PRINT_ONLY_SHEET}
      <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 1, my: 1.5, displayPrint: 'none' }}>
        <Button variant="contained" onClick={newWorksheet}>
          New worksheet
        </Button>
        <Button variant="outlined" aria-pressed={isShowingAnswers} onClick={() => setIsShowingAnswers(!isShowingAnswers)}>
          {isShowingAnswers ? 'Hide answers' : 'Show answers'}
        </Button>
        <Button variant="outlined" onClick={() => window.print()}>
          Print
        </Button>
      </Box>
      <Box id={SHEET_ID} sx={{ p: { xs: 2, sm: 4 }, bgcolor: PAPER, color: INK, border: 1, borderColor: 'divider', borderRadius: 1, '@media print': { p: 0, border: 'none' } }}>
        <Box sx={{ display: 'flex', gap: 2, alignItems: 'flex-start', justifyContent: 'space-between' }}>
          <Box>
            <Typography component="h2" sx={{ m: 0, fontSize: 18, fontWeight: 800 }}>
              {heading}
            </Typography>
            <Typography sx={{ mt: 0.5 }}>Practice worksheet · Physics@Rosmini</Typography>
          </Box>
          <Box sx={{ display: 'flex', flexShrink: 0, gap: 1, height: LOGO_HEIGHT_PX, '& img': { display: 'block', height: '100%', width: 'auto' } }}>
            <img src={crestUrl} alt="Rosmini College" />
            <img src={nameUrl} alt="" />
          </Box>
        </Box>
        <Box sx={{ display: 'flex', gap: 2, mt: 2, alignItems: 'flex-end' }}>
          <span>Name:</span>
          <Box sx={{ flex: 1, borderBottom: `1px solid ${INK}` }} />
        </Box>
        <Typography sx={{ mt: 1.5, fontSize: 14 }}>
          Answer ALL parts of every question. Show your working, and give answers with units and sensible significant figures.
        </Typography>
        {questions.map((question, index) => (
          <Question key={question.context} question={question} index={index} />
        ))}
        {isShowingAnswers && (
          <Box sx={{ mt: 4, breakBefore: 'page' }}>
            <Typography component="h2" sx={{ m: 0, fontSize: 18, fontWeight: 800 }}>
              ANSWERS AND MARKING POINTS
            </Typography>
            {questions.map((question, index) => (
              <Schedule key={question.context} question={question} index={index} />
            ))}
          </Box>
        )}
      </Box>
    </>
  );
};
