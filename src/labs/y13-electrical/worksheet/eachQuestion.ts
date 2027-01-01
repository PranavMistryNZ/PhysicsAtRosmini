import type { WorksheetTemplate } from '../../../components/content/worksheet/worksheet';

/** Each template becomes its own question of a topic sheet. */
export const eachQuestion = (templates: readonly WorksheetTemplate[]) => templates.map((template): [WorksheetTemplate] => [template]);
