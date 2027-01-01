import { paper2016 } from './paper2016';
import { paper2021 } from './paper2021';
import { paper2024 } from './paper2024';
import { paper2025 } from './paper2025';
import type { PaperQuestion } from './types';

export const PAPER_LINK = 'https://www2.nzqa.govt.nz/ncea/subjects/scholarship-subjects/physics/';

export const allQuestions: readonly PaperQuestion[] = [...paper2025, ...paper2024, ...paper2021, ...paper2016];

export { paper2016, paper2021, paper2024, paper2025 };
