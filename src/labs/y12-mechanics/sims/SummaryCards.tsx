import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import GlobalStyles from '@mui/material/GlobalStyles';
import Typography from '@mui/material/Typography';
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';

const SHEET_ID = 'summary-sheet';
const HEADER_PARTS = 3;
const RecallContext = createContext(false);

/** Shows only the summary sheet when the page is printed. */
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

/** The summary cards with the Cover and recall and Print buttons. Each card is a SummaryCard. */
export const SummaryCards = ({ children }: { readonly children: ReactNode }) => {
  const [isRecalling, setIsRecalling] = useState(false);
  const [isPrinting, setIsPrinting] = useState(false);

  useEffect(() => {
    if (!isPrinting) return;
    const done = () => setIsPrinting(false);
    window.addEventListener('afterprint', done);

    return () => window.removeEventListener('afterprint', done);
  }, [isPrinting]);

  const print = () => {
    setIsPrinting(true);
    setTimeout(() => window.print());
  };

  return (
    <RecallContext value={isRecalling}>
      {isPrinting && PRINT_ONLY_SHEET}
      <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 1, my: 1.5 }}>
        <Button size="small" variant="outlined" aria-pressed={isRecalling} onClick={() => setIsRecalling(!isRecalling)}>{isRecalling ? 'Show all cards' : 'Cover and recall'}</Button>
        <Button size="small" variant="outlined" onClick={print}>Print one-page summary</Button>
        <Typography sx={{ fontSize: 13 }}>Cover the cards, recall each one from memory, then reveal it to check.</Typography>
      </Box>
      <Box id={SHEET_ID}>
        <Typography variant="h2" sx={{ display: 'none', '@media print': { display: 'block' } }}>AS91171 Mechanics · revision summary</Typography>
        <Box sx={{ display: 'grid', gap: 2 }}>{children}</Box>
        <Typography sx={{ display: 'none', '@media print': { display: 'block' }, fontSize: 12 }}>Green border: given on the formula sheet in the exam. Physics@Rosmini · Year 12 Mechanics lab</Typography>
      </Box>
    </RecallContext>
  );
};

/** One card: number, heading and textbook line, then the body. Under Cover and recall the body waits behind Reveal. */
const Card = ({ children }: { readonly children: ReactNode }) => {
  const [isRevealed, setIsRevealed] = useState(false);
  const isCovered = useContext(RecallContext) && !isRevealed;

  return (
    <Box
      component="article"
      sx={{ p: 2, border: 1, borderColor: 'divider', borderRadius: 2, ...(isCovered && { [`& > .card-body > :nth-child(n+${HEADER_PARTS + 1})`]: { display: 'none', '@media print': { display: 'revert' } } }) }}
    >
      <Box className="card-body">{children}</Box>
      {isCovered && (
        <Box sx={{ mt: 1, p: 1.5, border: 1, borderStyle: 'dashed', borderColor: 'divider', borderRadius: 2, '@media print': { display: 'none' } }}>
          <Typography sx={{ fontSize: 13 }}>
            <strong>From memory:</strong> say or write the key ideas, the equations and one mistake to avoid. Then check.
          </Typography>
          <Button size="small" variant="outlined" onClick={() => setIsRevealed(true)}>Reveal</Button>
        </Box>
      )}
    </Box>
  );
};

/** Remounts each card when Cover and recall is switched, so every card is covered again. */
export const SummaryCard = ({ children }: { readonly children: ReactNode }) => {
  const isRecalling = useContext(RecallContext);

  return <Card key={String(isRecalling)}>{children}</Card>;
};
