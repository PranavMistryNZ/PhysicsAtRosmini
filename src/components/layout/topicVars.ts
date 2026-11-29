import type { Theme } from '@mui/material/styles';
import type { LabTopic } from '../../labs/LabDefinition';
import { TOPIC_CONTRAST } from '../../theme/theme';

/** Sets a topic colour and its text colour as CSS variables for dark and light mode. */
export const topicVars = (theme: Theme, color: LabTopic['color'], name = '--topic') => ({
  [name]: color.dark,
  [`${name}-contrast`]: TOPIC_CONTRAST.dark,
  ...theme.applyStyles('light', { [name]: color.light, [`${name}-contrast`]: TOPIC_CONTRAST.light }),
});
