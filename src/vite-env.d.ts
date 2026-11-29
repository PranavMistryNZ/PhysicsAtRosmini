/// <reference types="vite/client" />

/** Readable text of a lesson, made at build time. It leaves out the markup, so searching never downloads the lesson source. */
declare module '*.mdx?search' {
  const text: string;
  export default text;
}

declare module '*.mdx' {
  import type { ComponentType } from 'react';

  const Content: ComponentType;
  export default Content;
}
