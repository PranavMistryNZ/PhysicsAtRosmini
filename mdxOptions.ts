import type { Options } from '@mdx-js/rollup';
import rehypeKatex from 'rehype-katex';
import remarkGfm from 'remark-gfm';
import remarkMath from 'remark-math';

const KATEX_SOURCE = 'rehype-katex';

/** rehype-katex only warns about a bad formula and prints red text, so this stops the build instead. */
const failOnMathErrors: NonNullable<Options['rehypePlugins']>[number] = () => (_tree, file) => {
  const failure = file.messages.find((message) => message.source === KATEX_SOURCE);
  if (failure) throw new Error(`render maths in ${file.path}: ${failure.cause}`, { cause: failure });
};

/** Shared by the build and its tests, so the tests check the real settings. */
export const mdxOptions: Options = {
  providerImportSource: '@mdx-js/react',
  remarkPlugins: [remarkGfm, remarkMath],
  rehypePlugins: [rehypeKatex, failOnMathErrors],
};
