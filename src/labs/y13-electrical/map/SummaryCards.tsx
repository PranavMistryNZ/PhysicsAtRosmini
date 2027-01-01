import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import { useState } from 'react';
import { Link as RouterLink } from 'react-router';
import { MathText } from '../../../components/content/MathText';
import { useLabPath } from '../../../components/layout/LabPath';
import { Lines } from '../../../components/content/Lines';
import { summaryCards, type SummaryCard } from '../summaryCards';

const GIVEN_COLOR = '#8fd694';

const Card = ({ card, isRecall }: { readonly card: SummaryCard; readonly isRecall: boolean }) => {
  const labPath = useLabPath();
  const [isRevealed, setIsRevealed] = useState(false);
  const isCovered = isRecall && !isRevealed;

  return (
    <Box component="article" sx={{ p: '14px 16px', border: 1, borderColor: 'divider', borderLeft: `6px solid ${card.color}`, borderRadius: 2, bgcolor: 'surface.inset' }}>
      <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'baseline', gap: 1.25 }}>
        <Typography component="span" sx={{ color: card.color, fontWeight: 800 }}>
          {card.number}
        </Typography>
        <Typography component="h3" sx={{ m: 0, fontSize: 18, fontWeight: 700 }}>
          {card.title}
        </Typography>
        <Typography component="span" sx={{ color: 'text.secondary', fontSize: 13 }}>
          {card.where}
        </Typography>
      </Box>
      {isCovered && (
        <Box sx={{ my: 1.5, p: 1.5, border: 1, borderStyle: 'dashed', borderColor: 'divider', borderRadius: 1 }}>
          <Typography>
            <strong>From memory:</strong> say or write the key ideas, the equations and one mistake to avoid. Then check.
          </Typography>
          <Button size="small" variant="outlined" sx={{ mt: 1 }} onClick={() => setIsRevealed(true)}>
            Reveal
          </Button>
        </Box>
      )}
      {!isCovered && (
        <>
          <Box component="ul" sx={{ my: 1.25, pl: 2.5 }}>
            {card.points.map((point) => (
              <li key={point}>
                <Lines lines={[point]} />
              </li>
            ))}
          </Box>
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, my: 1.25 }}>
            {card.equations.map(({ tex, given }) => (
              <Box key={tex} component="span" sx={{ px: 1.25, py: 0.5, border: 1, borderColor: given ? GIVEN_COLOR : 'divider', borderWidth: given ? 2 : 1, borderRadius: 1 }}>
                <MathText>{`$${tex}$`}</MathText>
              </Box>
            ))}
          </Box>
          <Typography sx={{ my: 1 }}>
            <strong>Say it like this:</strong> <Lines lines={[card.say]} />
          </Typography>
          <Typography sx={{ my: 1 }}>
            <strong>Watch out:</strong> <Lines lines={[card.watch]} />
          </Typography>
        </>
      )}
      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mt: 1.25 }}>
        {card.links.map(({ to, label }) => (
          <Button key={to} component={RouterLink} to={`${labPath}/${to}`} size="small" variant="outlined">
            {label} →
          </Button>
        ))}
      </Box>
    </Box>
  );
};

/** The summary of the whole standard, with a cover-and-recall mode for testing yourself. */
export const SummaryCards = () => {
  const [isRecall, setIsRecall] = useState(false);

  return (
    <Box>
      <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 1, my: 2 }}>
        <Button variant="contained" size="small" aria-pressed={isRecall} onClick={() => setIsRecall((recall) => !recall)}>
          {isRecall ? 'Show all cards' : 'Cover and recall'}
        </Button>
        <Button variant="outlined" size="small" onClick={() => window.print()}>
          Print the summary
        </Button>
        <Button component={RouterLink} to="/progress" variant="outlined" size="small">
          My progress (whole website)
        </Button>
        <Typography sx={{ fontSize: 13, color: 'text.secondary' }}>Cover the cards, recall each one from memory, then reveal it to check.</Typography>
      </Box>
      <Box sx={{ display: 'grid', gap: 1.75 }}>
        {summaryCards.map((card) => (
          <Card key={card.number} card={card} isRecall={isRecall} />
        ))}
      </Box>
    </Box>
  );
};
