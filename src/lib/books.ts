export interface Book {
  slug: string;
  title: string;
}

interface BookMeta {
  title?: string;
}

const metaFiles = import.meta.glob('../../content/docs/*/meta.json', {
  eager: true,
  import: 'default',
}) as Record<string, BookMeta>;

export const books: Book[] = Object.entries(metaFiles)
  .map(([path, meta]) => {
    const parts = path.split('/');
    const slug = parts[parts.length - 2];
    if (!slug) return null;
    return { slug, title: meta.title ?? slug };
  })
  .filter((book): book is Book => book !== null)
  .sort((a, b) => a.slug.localeCompare(b.slug));
