import { ThemeProvider } from '@mui/material/styles';
import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { theme } from '../../../../theme/theme';
import { allQuestions } from '..';
import { questionDiagrams } from '.';

const diagramCases = Object.entries(questionDiagrams).flatMap(([id, diagrams]) => diagrams.map(({ part, Diagram }) => ({ name: `${id} ${part ?? 'question'}`, Diagram })));

describe('question diagrams', () => {
  it.each(allQuestions.map(({ id }) => id))('gives question %s at least one diagram', (id) => {
    expect(questionDiagrams[id]?.length ?? 0).toBeGreaterThan(0);
  });

  it('keys every part to a real part of its question', () => {
    for (const { id, parts } of allQuestions) {
      const partIds = parts.map((part) => part.id);

      for (const { part } of questionDiagrams[id] ?? []) {
        if (part !== undefined) expect(partIds, `${id} part ${part}`).toContain(part);
      }
    }
  });

  it('has no diagrams for unknown questions', () => {
    expect(Object.keys(questionDiagrams).filter((id) => !allQuestions.some((question) => question.id === id))).toEqual([]);
  });

  it.each(diagramCases)('draws $name as a labelled svg', ({ Diagram }) => {
    const { container } = render(
      <ThemeProvider theme={theme} defaultMode="light">
        <Diagram />
      </ThemeProvider>,
    );

    expect(container.querySelector('svg')).not.toBeNull();
    expect(container.querySelectorAll('svg text').length).toBeGreaterThan(0);
  });
});
