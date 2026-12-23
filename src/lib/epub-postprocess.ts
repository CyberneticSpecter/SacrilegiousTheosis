import JSZip from 'jszip';
import katex from 'katex';

const namedEntities: Record<string, string> = {
  amp: '&',
  apos: "'",
  gt: '>',
  lt: '<',
  quot: '"',
};

function decodeXml(value: string): string {
  return value.replace(
    /&(#x[\da-f]+|#\d+|amp|apos|gt|lt|quot);/gi,
    (match, entity: string) => {
      const normalized = entity.toLowerCase();
      const named = namedEntities[normalized];
      if (named !== undefined) return named;

      const hexadecimal = normalized.startsWith('#x');
      const digits = hexadecimal ? normalized.slice(2) : normalized.slice(1);
      const codePoint = Number.parseInt(digits, hexadecimal ? 16 : 10);
      if (!Number.isFinite(codePoint) || codePoint < 0 || codePoint > 0x10ffff) {
        return match;
      }
      return String.fromCodePoint(codePoint);
    },
  );
}

function escapeXml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;');
}

function restoreEquationNumbers(mathml: string, tex: string): string {
  const tagStart = String.fromCharCode(92) + 'tag{';
  const tags: string[] = [];
  let cursor = 0;

  while (cursor < tex.length) {
    const start = tex.indexOf(tagStart, cursor);
    if (start === -1) break;
    const valueStart = start + tagStart.length;
    const end = tex.indexOf('}', valueStart);
    if (end === -1) break;
    tags.push(tex.slice(valueStart, end));
    cursor = end + 1;
  }

  if (tags.length === 0) return mathml;

  let index = 0;
  return mathml.replace(
    new RegExp('<mtd[^>]*mml-eqn-num[^>]*></mtd>', 'g'),
    (cell) => {
      const tag = tags[index];
      if (tag === undefined) return cell;
      index += 1;
      return `<mtd class="mml-eqn-num"><mtext>(${escapeXml(tag)})</mtext></mtd>`;
    },
  );
}

function restoreMathMarkup(source: string): string {
  return source.replace(
    /<span class="([^"]*\bkatex\b[^"]*)"[^>]*>[\s\S]*?<\/span>/g,
    (match, className: string) => {
      const annotation = match.match(/<annotation[^>]*>([\s\S]*?)<\/annotation>/);
      if (!annotation) return match;

      const displayMode = className.split(/\s+/).includes('epub-math-display');
      try {
        const tex = decodeXml(annotation[1] ?? '').replaceAll(
          'EPUBBACKSLASHTOKEN',
          String.fromCharCode(92),
        );
        const html = restoreEquationNumbers(
          katex.renderToString(tex, {
            displayMode,
            output: 'mathml',
            throwOnError: false,
            strict: false,
          }),
          tex,
        );
        return displayMode
          ? html.replace('<span class="katex">', '<span class="katex epub-math-display">')
          : html;
      } catch {
        return match;
      }
    },
  );
}

// epub-gen-memory strips MathML attributes while normalizing chapter HTML.
// Restore them after export, and keep the EPUB mimetype first and uncompressed.
export async function restoreEpubMath(buffer: Uint8Array): Promise<ArrayBuffer> {
  const zip = await JSZip.loadAsync(buffer);
  const replacements = new Map<string, string>();

  for (const file of Object.values(zip.files)) {
    if (file.dir || !file.name.endsWith('.xhtml')) continue;
    const source = await file.async('string');
    const restored = restoreMathMarkup(source).replaceAll(
      'EPUBBACKSLASHTOKEN',
      String.fromCharCode(92),
    );
    if (restored !== source) replacements.set(file.name, restored);
  }

  if (replacements.size === 0) {
    return buffer.buffer.slice(
      buffer.byteOffset,
      buffer.byteOffset + buffer.byteLength,
    ) as ArrayBuffer;
  }

  const output = new JSZip();
  const mimetype = await zip.file('mimetype')?.async('string');
  output.file('mimetype', mimetype ?? 'application/epub+zip', {
    compression: 'STORE',
  });

  for (const file of Object.values(zip.files)) {
    if (file.dir || file.name === 'mimetype') continue;
    const replacement = replacements.get(file.name);
    if (replacement !== undefined) {
      output.file(file.name, replacement, { compression: 'DEFLATE' });
    } else {
      output.file(file.name, await file.async('nodebuffer'), {
        compression: 'DEFLATE',
      });
    }
  }

  return output.generateAsync({
    type: 'arraybuffer',
    compression: 'DEFLATE',
  });
}
