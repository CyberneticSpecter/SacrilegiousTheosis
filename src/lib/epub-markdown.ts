/// <reference types="remark-mdx" />

import type { Nodes, Root } from 'mdast';
import katex from 'katex';
import { remark } from 'remark';
import remarkGfm from 'remark-gfm';
import remarkMath from 'remark-math';
import remarkMdx from 'remark-mdx';
import { formatReference, getReference } from './bibliography';

const citationPattern = /\[@([A-Za-z0-9_:.+-]+(?:\s*;\s*@?[A-Za-z0-9_:.+-]+)*)\]/g;

type MathNode = Nodes & { value: string };

function isMathNode(node: Nodes): node is MathNode {
  const type = node.type as string;
  return type === 'inlineMath' || type === 'math';
}

function mathToNode(node: MathNode): Nodes {
  const displayMode = (node.type as string) === 'math';
  try {
    const html = katex
      .renderToString(node.value, {
        displayMode,
        output: 'mathml',
        throwOnError: false,
        strict: false,
      })
      .replaceAll(String.fromCharCode(92), 'EPUBBACKSLASHTOKEN');
    return {
      type: 'html',
      value: displayMode
        ? html.replace('<span class="katex">', '<span class="katex epub-math-display">')
        : html,
    };
  } catch {
    return {
      type: 'text',
      value: (node.type as string) === 'math' ? `$$\n${node.value}\n$$` : `$${node.value}$`,
    };
  }
}

function epubMathTransformer() {
  return (tree: Root) => {
    const transform = (node: Nodes): void => {
      if (!('children' in node)) return;
      for (let index = 0; index < node.children.length; index++) {
        const child = node.children[index];
        if (!child) continue;
        if (isMathNode(child)) {
          node.children[index] = mathToNode(child) as typeof child;
        } else {
          transform(child);
        }
      }
    };
    transform(tree);
  };
}

function transformText(node: Nodes, transform: (value: string) => string): void {
  if (node.type === 'text') {
    node.value = transform(node.value);
  }

  if ('children' in node) {
    for (const child of node.children) transformText(child, transform);
  }
}

function citationTransformer(
  keys: string[],
  numbers: Map<string, number>,
  citations: string[],
) {
  return () => (tree: Root) => {
    transformText(tree, (value) =>
      value.replace(citationPattern, (match, citation: string) => {
        const group = citation
          .split(';')
          .map((key) => key.trim().replace(/^@/, ''))
          .filter(Boolean);
        if (group.length === 0) return match;

        const links = group.map((key) => {
          let number = numbers.get(key);
          if (number === undefined) {
            number = numbers.size + 1;
            numbers.set(key, number);
            keys.push(key);
          }
          return `<a href="#reference-${key}">${number}</a>`;
        });
        const token = `EPUBCITATION${citations.length}TOKEN`;
        citations.push(`[${links.join(', ')}]`);
        return token;
      }),
    );
  };
}

export async function renderEpubMarkdown(markdown: string): Promise<string> {
  if (!markdown.includes('[@') && !markdown.includes('$')) return markdown;

  const keys: string[] = [];
  const numbers = new Map<string, number>();
  const citations: string[] = [];
  const file = await remark()
    .use(remarkGfm)
    .use(remarkMath)
    .use(remarkMdx)
    .use(epubMathTransformer)
    .use(citationTransformer(keys, numbers, citations))
    .process(markdown);

  let output = String(file).trimEnd();
  for (const [index, citation] of citations.entries()) {
    output = output.replaceAll(`EPUBCITATION${index}TOKEN`, citation);
  }
  if (keys.length === 0) return output;

  const references = keys.map((key, index) => {
    const reference = getReference(key);
    const links = [
      reference.url ? `[Source](${reference.url})` : '',
      reference.doi ? `[DOI](https://doi.org/${reference.doi})` : '',
    ]
      .filter(Boolean)
      .join(' · ');
    return `${index + 1}. <span id="reference-${key}"></span> ${formatReference(reference)}${links ? ` ${links}` : ''}`;
  });

  output += `\n\n## References\n\n${references.join('\n')}\n`;
  return output;
}
