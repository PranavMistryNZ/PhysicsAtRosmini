const VIEW_PATH = /^\.\/views\/(.+)\.mdx$/;

/** The readable text of every view, by 'topic/view'. Pass the `import.meta.glob<string>` of './views/**\/*.mdx' with the ?search query. */
export const loadSearchTexts = async (sources: Readonly<Record<string, () => Promise<string>>>) =>
  Object.fromEntries(await Promise.all(Object.entries(sources).map(async ([path, load]) => [path.replace(VIEW_PATH, '$1'), await load()] as const)));
