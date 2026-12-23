declare module 'bibtex-parse' {
  export interface BibtexEntry {
    key: string;
    type: string;
    [field: string]: unknown;
  }

  const parser: {
    entries(source: string): BibtexEntry[];
  };

  export default parser;
}
