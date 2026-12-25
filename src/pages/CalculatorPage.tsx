import Accordion from '@mui/material/Accordion';
import AccordionDetails from '@mui/material/AccordionDetails';
import AccordionSummary from '@mui/material/AccordionSummary';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { useState } from 'react';
import { CALCULATOR_MODELS, type CalculatorModel } from '../calculator/calculatorModels';
import { SKILL_GUIDES, type Guide } from '../calculator/fxcg50Guides';
import { KeySteps } from '../calculator/KeySteps';
import { SimTabs } from '../simulation/SimTabs';
import { HubLayout } from './HubLayout';
import { Panel } from './Panel';

const MODEL_OPTIONS = CALCULATOR_MODELS.map(({ id, name }) => [id, name] as const);
const GRAPHICS_ID = 'casio-graphics';

const GuideSection = ({ guide }: { readonly guide: Guide }) => (
  <Box id={guide.id} component="section" sx={{ scrollMarginTop: 16, display: 'flex', flexDirection: 'column', gap: 0.75 }}>
    <Typography component="h3" sx={{ fontSize: 16, fontWeight: 600 }}>
      {guide.title}
    </Typography>
    <KeySteps guide={guide} />
  </Box>
);

const ModelCard = ({ model }: { readonly model: CalculatorModel }) => (
  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
    <Typography sx={{ color: 'text.secondary' }}>
      {model.covers}. {model.angleCheck}
    </Typography>
    <GuideSection guide={model.setDegrees} />
    {model.resets.map((guide) => (
      <GuideSection key={guide.id} guide={guide} />
    ))}
    <Typography component="h3" sx={{ fontSize: 16, fontWeight: 600 }}>
      Common problems
    </Typography>
    {model.problems.map((guide) => (
      <GuideSection key={guide.id} guide={guide} />
    ))}
    {model.id === GRAPHICS_ID && (
      <Accordion disableGutters variant="outlined">
        <AccordionSummary>fx-CG50 key presses for physics skills</AccordionSummary>
        <AccordionDetails sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          {SKILL_GUIDES.map((guide) => (
            <GuideSection key={guide.id} guide={guide} />
          ))}
        </AccordionDetails>
      </Accordion>
    )}
    <Typography sx={{ color: 'text.secondary', fontSize: 14 }}>
      Key presses follow the{' '}
      <a href={model.manual.url} target="_blank" rel="noreferrer">
        {model.manual.label}
      </a>
      . Menus can differ slightly between software versions.
    </Typography>
  </Box>
);

export const Component = () => {
  const [modelId, setModelId] = useState(GRAPHICS_ID);
  const model = CALCULATOR_MODELS.find(({ id }) => id === modelId) ?? CALCULATOR_MODELS[0];

  return (
    <HubLayout title="Calculator check" eyebrow="Set degrees · reset · common problems" accent="calculator">
      <title>Calculator check - Physics@Rosmini</title>
      <Panel accent="secondary" title="After any reset: check the angle">
        <p>
          <strong>Look at the top of the screen before you start.</strong> Some calculators go to radians after a reset, depending on the model and its software, so never assume. Physics uses degrees. A quick test: sin 30 should give 0.5.
        </p>
      </Panel>
      <SimTabs label="Calculator model" value={modelId} options={MODEL_OPTIONS} onChange={setModelId}>
        {model && <ModelCard model={model} />}
      </SimTabs>
    </HubLayout>
  );
};
