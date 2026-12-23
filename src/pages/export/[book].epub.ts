import type { APIRoute, GetStaticPaths } from 'astro';
import { exportEpub } from 'fumadocs-epub';
import { books } from '@/lib/books';
import { renderEpubMarkdown } from '@/lib/epub-markdown';
import { restoreEpubMath } from '@/lib/epub-postprocess';
import { source } from '@/lib/source';

export const prerender = true;

export const getStaticPaths = (() => {
  return books.map((book) => ({ params: { book: book.slug } }));
}) satisfies GetStaticPaths;

export const GET: APIRoute = async ({ params }) => {
  const book = books.find((item) => item.slug === params.book);
  if (!book) return new Response('Not found', { status: 404 });

  const buffer = await exportEpub({
    source,
    title: book.title,
    includePages: (page) =>
      page.path === book.slug || page.path.startsWith(`${book.slug}/`),
    getMarkdown: async (page) => {
      const markdown = await page.data.getText('processed');
      return renderEpubMarkdown(markdown);
    },
  });

  const epub = await restoreEpubMath(buffer);

  return new Response(epub, {
    headers: {
      'Content-Type': 'application/epub+zip',
      'Content-Disposition': `attachment; filename="${book.slug}.epub"`,
    },
  });
};
