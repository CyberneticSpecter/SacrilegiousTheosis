import type { APIRoute, GetStaticPaths } from 'astro';
import { basePath } from '@/lib/shared';
import { docsLlms } from '@/lib/source';

export const prerender = true;

type Props = { filePath: string };

export const getStaticPaths = (async () => {
  const paths: { params: { path: string }; props: Props }[] = [];
  for (const filePath of await docsLlms.files()) {
    // Keep emitted files at /docs/... while Fumadocs keeps base-prefixed URLs.
    const relative = filePath.startsWith(`${basePath}/`)
      ? filePath.slice(basePath.length)
      : filePath;
    paths.push({ params: { path: decodeURI(relative.slice(1)) }, props: { filePath } });
  }
  return paths;
}) satisfies GetStaticPaths;

export const GET: APIRoute<Props> = async ({ props }) =>
  (await docsLlms.serve(props.filePath))!;
