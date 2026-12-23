import defaultMdxComponents from 'fumadocs-ui/mdx';
import { DocsBody } from 'fumadocs-ui/layouts/docs/page';
import type { MDXComponents } from 'mdx/types';
import { Bibliography } from './bibliography';
import { Cite } from './cite';

export function getMDXComponents(components?: MDXComponents) {
  return {
    ...defaultMdxComponents,
    Cite,
    Bibliography,
    ...components,
  } satisfies MDXComponents;
}

// for the Fumadocs integration, `wrapper` gives the content its prose styles
export default getMDXComponents({ wrapper: DocsBody });
