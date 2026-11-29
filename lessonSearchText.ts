import { createProcessor } from '@mdx-js/mdx';
import { readFile } from 'node:fs/promises';
import type { Plugin } from 'vite';
import { mdxOptions } from './mdxOptions.ts';
import { plainText } from './src/progress/plainText.ts';

type MdastNode = { readonly type: string; readonly value?: string; readonly children?: readonly MdastNode[] };

/** Code and markup, not text a student reads. Attributes are never visited, so text in a prop is not searchable either. */
const SKIPPED = new Set(['mdxjsEsm', 'mdxFlowExpression', 'mdxTextExpression']);

const MATH = new Set(['math', 'inlineMath']);

/** Text that flows into its neighbours without a gap. Anything else starts a new word. */
const INLINE = new Set(['text', 'emphasis', 'strong', 'delete', 'link', 'inlineCode', 'inlineMath', 'mdxJsxTextElement']);

const textOf = (node: MdastNode): string => {
  if (SKIPPED.has(node.type)) return '';
  if (MATH.has(node.type)) return plainText(node.value);
  if (node.children === undefined) return node.value ?? '';

  return node.children.map((child) => (INLINE.has(child.type) ? '' : ' ') + textOf(child)).join('');
};

const processor = createProcessor({ remarkPlugins: mdxOptions.remarkPlugins });

/** The readable text of a lesson: words, formulas as plain text and the text inside components. */
export const lessonSearchText = async (source: string): Promise<string> => textOf(processor.parse(source)).replace(/\s+/g, ' ').trim();

const SEARCH_QUERY = '?search';

/** Lets `import text from './lesson.mdx?search'` give a lesson's readable text, so search can load it without the lesson code. */
export const lessonSearchTextPlugin = (): Plugin => ({
  name: 'lesson-search-text',
  enforce: 'pre',
  async load(id) {
    if (!id.endsWith(SEARCH_QUERY)) return;

    const path = id.slice(0, -SEARCH_QUERY.length);
    this.addWatchFile(path);

    return `export default ${JSON.stringify(await lessonSearchText(await readFile(path, 'utf8')))};`;
  },
});
