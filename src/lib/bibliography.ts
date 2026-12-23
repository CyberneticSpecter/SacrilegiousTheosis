import bibtexParse from 'bibtex-parse';
import bibliographySource from '../../content/references.bib?raw';

export interface Reference {
  key: string;
  number: number;
  type: string;
  title: string;
  authors: string;
  year: string;
  venue: string;
  url?: string;
  doi?: string;
}

function clean(value: unknown): string {
  if (value == null) return '';
  return String(value)
    .replace(/[{}]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

const entries = bibtexParse.entries(bibliographySource);

export const references: Reference[] = entries.map((entry, index) => ({
  key: entry.key,
  number: index + 1,
  type: entry.type,
  title: clean(entry.TITLE),
  authors: clean(entry.AUTHOR),
  year: clean(entry.YEAR),
  venue: clean(entry.JOURNAL || entry.BOOKTITLE || entry.PUBLISHER),
  url: clean(entry.URL) || undefined,
  doi: clean(entry.DOI) || undefined,
}));

const referencesByKey = new Map(references.map((reference) => [reference.key, reference]));

export function getReference(key: string): Reference {
  const reference = referencesByKey.get(key);
  if (!reference) {
    throw new Error(`Unknown citation key "${key}". Add it to content/references.bib.`);
  }
  return reference;
}

export function formatReference(reference: Reference): string {
  const parts = [
    reference.authors,
    reference.title,
    reference.venue,
    reference.year,
  ].filter(Boolean);
  return parts.length > 0 ? `${parts.join('. ')}.` : reference.key;
}
