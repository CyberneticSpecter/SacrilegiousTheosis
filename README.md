# Fumadocs Template

This is an Astro application generated with [Create Fumadocs](https://github.com/fuma-nama/fumadocs) and then modified by AI.

Run development server:

```bash
npm run dev
# or
pnpm dev
# or
yarn dev
```

## Modifications

This is modified in the following ways:

1. Citation support from a bib file added. `content/references.bib` is the source of truth for bibtext references. They can be then cited using `[@ref-key]` or `[@ref-key1,ref-key2]`. The references are generated automatically local to each documentation page.
1. Support for more advanced multi-line latex math with numbering and sorts both for html export during static-cite generation and also for epub. 
1. Pre-build epubs when building (`npm run dev`) with latex math rendering support. The generated epubs can be converted to pdf using calibre if wished. 
  1. An epub is generated for each root directory.
  1. The epubs can be linked as `/export/<dir_name>.epub` (example in `content/docs/export.mdx`). 
1. Some minor theme customization.
