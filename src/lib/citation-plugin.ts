import {
  defineMdastPlugin,
  type MdastContent,
  type MdastVisitorContext,
} from 'satteri';

const citationPattern = /\[@([A-Za-z0-9_:.+-]+(?:\s*;\s*@?[A-Za-z0-9_:.+-]+)*)\]/g;
const stateKey = '__bibtexCitationState';

interface CitationState {
  numbers: Map<string, number>;
}

function getState(ctx: MdastVisitorContext): CitationState {
  const existing = ctx.data[stateKey] as CitationState | undefined;
  if (existing) return existing;

  const state: CitationState = { numbers: new Map() };
  ctx.data[stateKey] = state;
  return state;
}

function citeElement(keys: string, numbers: string): MdastContent {
  return {
    type: 'mdxJsxTextElement',
    name: 'Cite',
    attributes: [
      {
        type: 'mdxJsxAttribute',
        name: 'id',
        value: keys,
      },
      {
        type: 'mdxJsxAttribute',
        name: 'numbers',
        value: numbers,
      },
    ],
    children: [],
  };
}

function referencesHeading(): MdastContent {
  return {
    type: 'heading',
    depth: 2,
    children: [{ type: 'text', value: 'References' }],
  };
}

function bibliographyElement(keys: string): MdastContent {
  return {
    type: 'mdxJsxFlowElement',
    name: 'Bibliography',
    attributes: [
      {
        type: 'mdxJsxAttribute',
        name: 'keys',
        value: keys,
      },
    ],
    children: [],
  };
}

export const citationPlugin = defineMdastPlugin({
  name: 'bibtex-citations',
  before(_root, ctx) {
    ctx.data[stateKey] = { numbers: new Map<string, number>() } satisfies CitationState;
  },
  text(node, ctx) {
    if (!node.value.includes('[@')) return;

    const state = getState(ctx);
    const replacements: MdastContent[] = [];
    let lastIndex = 0;

    for (const match of node.value.matchAll(citationPattern)) {
      const citation = match[1];
      if (!citation) continue;
      const index = match.index ?? 0;

      if (index > lastIndex) {
        replacements.push({
          type: 'text',
          value: node.value.slice(lastIndex, index),
        });
      }

      const keys = citation
        .split(';')
        .map((key) => key.trim().replace(/^@/, ''))
        .filter(Boolean);
      const numbers = keys.map((key) => {
        let number = state.numbers.get(key);
        if (number === undefined) {
          number = state.numbers.size + 1;
          state.numbers.set(key, number);
        }
        return number;
      });

      replacements.push(citeElement(keys.join(';'), numbers.join(',')));
      lastIndex = index + match[0].length;
    }

    if (lastIndex === 0) return;
    if (lastIndex < node.value.length) {
      replacements.push({
        type: 'text',
        value: node.value.slice(lastIndex),
      });
    }

    ctx.replaceNode(node, replacements);
  },
  after(root, ctx) {
    const state = ctx.data[stateKey] as CitationState | undefined;
    if (!state || state.numbers.size === 0) return;

    ctx.appendChild(root, [
      referencesHeading(),
      bibliographyElement([...state.numbers.keys()].join(';')),
    ]);
  },
});
