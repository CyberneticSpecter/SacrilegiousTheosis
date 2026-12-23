import { getReference } from '@/lib/bibliography';

interface CiteProps {
  id: string;
  numbers?: string;
}

export function Cite({ id, numbers }: CiteProps) {
  const references = id
    .split(';')
    .map((key) => getReference(key.trim()));
  const citationNumbers = numbers?.split(',').map(Number) ?? [];

  return (
    <sup>
      {'['}
      {references.map((reference, index) => (
        <span key={`${reference.key}-${index}`}>
          {index > 0 ? ', ' : ''}
          <a
            href={`#reference-${reference.key}`}
            title={reference.title}
            data-citation-key={reference.key}
          >
            {citationNumbers[index] ?? reference.number}
          </a>
        </span>
      ))}
      {']'}
    </sup>
  );
}
