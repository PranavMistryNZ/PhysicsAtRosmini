import type { ComponentType } from 'react';
import { Q2016_1aDiagram, Q2016_1bDiagram, Q2016_1dDiagram } from './q2016_1';
import { Q2016_2aDiagram, Q2016_2cDiagram, Q2016_2dDiagram } from './q2016_2';
import { Q2016_3Diagram, Q2016_3dDiagram } from './q2016_3';
import { Q2016_4Diagram, Q2016_4cDiagram, Q2016_4dDiagram } from './q2016_4';
import { Q2016_5Diagram, Q2016_5aDiagram } from './q2016_5';
import { Q2021_1aDiagram, Q2021_1cDiagram, Q2021_1dDiagram } from './q2021_1';
import { Q2021_2aDiagram, Q2021_2bDiagram, Q2021_2bStringsDiagram, Q2021_2cDiagram } from './q2021_2';
import { Q2021_3aDiagram, Q2021_3bDiagram, Q2021_3dDiagram } from './q2021_3';
import { Q2021_4aDiagram, Q2021_4bDiagram } from './q2021_4';
import { Q2024_1Diagram, Q2024_1bDiagram, Q2024_1cDiagram, Q2024_1dDiagram } from './q2024_1';
import { Q2024_2aDiagram, Q2024_2cDiagram, Q2024_2d1Diagram, Q2024_2d2Diagram } from './q2024_2';
import { Q2024_3aDiagram, Q2024_3cDiagram } from './q2024_3';
import { Q2024_4Diagram, Q2024_4dDiagram } from './q2024_4';
import { Q2025_1Diagram, Q2025_1bDiagram, Q2025_1cDiagram, Q2025_1dDiagram } from './q2025_1';
import { Q2025_2aDiagram, Q2025_2bDiagram, Q2025_2cDiagram } from './q2025_2';
import { Q2025_3Diagram } from './q2025_3';
import { Q2025_4aDiagram, Q2025_4bDiagram, Q2025_4cDiagram, Q2025_4dDiagram } from './q2025_4';

/** `part` left out means the figure is shown with the question itself; otherwise with that part id. */
type QuestionDiagram = { readonly part?: string; readonly Diagram: ComponentType };

/** One figure shown under each of the listed parts. */
const forParts = (parts: readonly string[], Diagram: ComponentType): QuestionDiagram[] => parts.map((part) => ({ part, Diagram }));

export const questionDiagrams: Readonly<Record<string, readonly QuestionDiagram[]>> = {
  '2025-q1': [...forParts(['a'], Q2025_1Diagram), ...forParts(['b(i)', 'b(ii)'], Q2025_1bDiagram), ...forParts(['c'], Q2025_1cDiagram), ...forParts(['d'], Q2025_1dDiagram)],
  '2025-q2': [...forParts(['a'], Q2025_2aDiagram), ...forParts(['b'], Q2025_2bDiagram), ...forParts(['c'], Q2025_2cDiagram)],
  '2025-q3': [{ Diagram: Q2025_3Diagram }],
  '2025-q4': [...forParts(['a(i)', 'a(ii)'], Q2025_4aDiagram), ...forParts(['b'], Q2025_4bDiagram), ...forParts(['c'], Q2025_4cDiagram), ...forParts(['d'], Q2025_4dDiagram)],
  '2024-q1': [{ Diagram: Q2024_1Diagram }, ...forParts(['b(i)', 'b(ii)'], Q2024_1bDiagram), ...forParts(['c'], Q2024_1cDiagram), ...forParts(['d'], Q2024_1dDiagram)],
  '2024-q2': [...forParts(['a', 'b(i)', 'b(ii)'], Q2024_2aDiagram), ...forParts(['c'], Q2024_2cDiagram), ...forParts(['d(i)'], Q2024_2d1Diagram), ...forParts(['d(ii)'], Q2024_2d2Diagram)],
  '2024-q3': [...forParts(['a', 'b'], Q2024_3aDiagram), ...forParts(['c(i)', 'c(ii)', 'd'], Q2024_3cDiagram)],
  '2024-q4': [{ Diagram: Q2024_4Diagram }, ...forParts(['d'], Q2024_4dDiagram)],
  '2021-q1': [...forParts(['a'], Q2021_1aDiagram), ...forParts(['c'], Q2021_1cDiagram), ...forParts(['d(i)', 'd(ii)'], Q2021_1dDiagram)],
  '2021-q2': [...forParts(['a(i)'], Q2021_2aDiagram), ...forParts(['a(ii)'], Q2021_2bStringsDiagram), ...forParts(['b'], Q2021_2bDiagram), ...forParts(['c', 'd'], Q2021_2cDiagram)],
  '2021-q3': [...forParts(['a'], Q2021_3aDiagram), ...forParts(['b', 'c'], Q2021_3bDiagram), ...forParts(['d(i)', 'd(ii)'], Q2021_3dDiagram)],
  '2021-q4': [...forParts(['a'], Q2021_4aDiagram), ...forParts(['b', 'c', 'd'], Q2021_4bDiagram)],
  '2016-q1': [...forParts(['a'], Q2016_1aDiagram), ...forParts(['b', 'c'], Q2016_1bDiagram), ...forParts(['d'], Q2016_1dDiagram)],
  '2016-q2': [...forParts(['a'], Q2016_2aDiagram), ...forParts(['c'], Q2016_2cDiagram), ...forParts(['d(i)', 'd(ii)'], Q2016_2dDiagram)],
  '2016-q3': [{ Diagram: Q2016_3Diagram }, ...forParts(['d'], Q2016_3dDiagram)],
  '2016-q4': [{ Diagram: Q2016_4Diagram }, ...forParts(['c'], Q2016_4cDiagram), ...forParts(['d'], Q2016_4dDiagram)],
  '2016-q5': [{ Diagram: Q2016_5Diagram }, ...forParts(['a', 'b', 'c'], Q2016_5aDiagram)],
};
