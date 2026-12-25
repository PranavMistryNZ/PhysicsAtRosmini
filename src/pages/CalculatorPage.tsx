import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { KeySteps } from '../calculator/KeySteps';
import { MANUAL_URL, RESET_GUIDES, SET_DEGREES, SETUP_CHECKS, SKILL_GUIDES, type Guide } from '../calculator/fxcg50Guides';
import { HubLayout } from './HubLayout';
import { Panel } from './Panel';

const GuidePanel = ({ guide, accent }: { readonly guide: Guide; readonly accent: 'primary' | 'info' | 'secondary' }) => (
  <Box id={guide.id} sx={{ scrollMarginTop: 16 }}>
    <Panel accent={accent} title={guide.title}>
      <KeySteps guide={guide} />
    </Panel>
  </Box>
);

export const Component = () => (
  <HubLayout title="fx-CG50 calculator" eyebrow="Casio fx-CG50 · key presses for physics" accent="calculator">
    <title>fx-CG50 calculator - Physics@Rosmini</title>
    <Typography sx={{ color: 'text.secondary', maxWidth: '78ch' }}>
      The key presses on the Casio fx-CG50, the graphics calculator approved for NCEA. Each step names the keys as they are printed on the calculator. A soft key is shown as F1 to F6 with the word above it on the screen.
    </Typography>

    <Panel accent="secondary" title="After any reset: check the angle">
      <p>
        <strong>Look at the bar at the top of the screen before you start.</strong> It shows Deg or Rad. In the Casio manual for software version 3.70, a reset sets the angle to Rad (radians). Calculators on other software
        versions can behave differently, so never assume: check that it shows Deg, the mode physics uses.
      </p>
      <p>If it shows Rad, set degrees as below. A quick test: sin 30 should give 0.5.</p>
    </Panel>

    <GuidePanel guide={SET_DEGREES} accent="secondary" />
    {RESET_GUIDES.map((guide) => (
      <GuidePanel key={guide.id} guide={guide} accent="primary" />
    ))}

    <Panel accent="secondary" title="Other settings to check after a reset">
      <p>Each is set the same way: SHIFT MENU (SET UP), ▼ to the line, the F-key, then EXIT.</p>
      <Box component="ul" sx={{ m: 0, pl: 3 }}>
        {SETUP_CHECKS.map((check) => (
          <li key={check.line}>
            <strong>{check.line}:</strong> {check.want}. {check.why}
          </li>
        ))}
      </Box>
    </Panel>

    <Typography component="h2" sx={{ fontSize: 19, mt: 1 }}>
      Physics skills
    </Typography>
    {SKILL_GUIDES.map((guide) => (
      <GuidePanel key={guide.id} guide={guide} accent="info" />
    ))}

    <Typography sx={{ color: 'text.secondary', fontSize: 14 }}>
      Key presses follow the{' '}
      <a href={MANUAL_URL} target="_blank" rel="noreferrer">
        Casio fx-CG50 Software Version 3.70 User&apos;s Guide
      </a>
      . Menus can differ slightly on other software versions.
    </Typography>
  </HubLayout>
);
