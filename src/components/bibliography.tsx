import { formatReference, getReference } from '@/lib/bibliography';

export function Bibliography({ keys }: { keys: string }) {
  const references = keys
    .split(';')
    .filter(Boolean)
    .map((key, index) => ({
      ...getReference(key.trim()),
      number: index + 1,
    }));

  if (references.length === 0) return null;

  return (
    <ol style={{ listStyle: 'none', paddingLeft: 0 }}>
      {references.map((reference) => (
        <li
          key={reference.key}
          id={`reference-${reference.key}`}
          style={{ marginBottom: '0.75rem' }}
        >
          <strong>[{reference.number}]</strong> {formatReference(reference)}{' '}
          {reference.url && <a href={reference.url}>Source</a>}
          {reference.url && reference.doi ? ' · ' : ''}
          {reference.doi && (
            <a href={`https://doi.org/${reference.doi}`}>DOI</a>
          )}
        </li>
      ))}
    </ol>
  );
}
