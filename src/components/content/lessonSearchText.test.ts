import { describe, expect, it } from 'vitest';
import { lessonSearchText } from '../../../lessonSearchText';
import sampleText from '../../test/sample.mdx?search';

describe('lesson search text', () => {
  it('keeps the words a student reads, including headings, list items, table cells and text inside components', async () => {
    const text = await lessonSearchText(
      ['## Standing waves', '', '- Nodes do not move', '', '| Name | Value |', '| --- | --- |', '| Speed | fast |', '', '<Note>Check the <b>units</b>.</Note>'].join('\n'),
    );

    expect(text).toContain('Standing waves');
    expect(text).toContain('Nodes do not move');
    expect(text).toContain('Speed');
    expect(text).toContain('Check the units.');
  });

  it('writes formulas as plain text, like the progress summaries', async () => {
    const text = await lessonSearchText('Energy $E = mc^2$ and\n\n$$\\frac{a}{b}$$');

    expect(text).toContain('E = mc^2');
    expect(text).toContain('(a)/(b)');
    expect(text).not.toContain('$');
    expect(text).not.toContain('\\frac');
  });

  it('leaves out markup, imports, expressions and attribute text', async () => {
    const text = await lessonSearchText(
      ['import Thing from "./thing"', '', 'export const secret = "hidden export"', '', '**Bold** word {hiddenExpression}', '', '<Figure caption="Only in an attribute" />'].join('\n'),
    );

    expect(text).toContain('Bold word');
    expect(text).not.toMatch(/\*\*|import|secret|hiddenExpression|Only in an attribute|Figure/);
  });

  it('is what a lesson file gives when imported with ?search', () => {
    expect(sampleText).toContain('Energy');
    expect(sampleText).toContain('Check the units.');
    expect(sampleText).toContain('p = mv');
    expect(sampleText).not.toContain('<Note>');
  });
});
