import { marked } from 'marked';
import DOMPurify from 'dompurify';

marked.setOptions({
  breaks: true,
  gfm: true,
});

export function renderSafeMarkdown(markdown: string): string {
  const source = markdown?.trim();
  if (!source) return '<p>Belum ada keterangan biografi IC.</p>';
  const rawHtml = marked.parse(source, { async: false }) as string;
  return DOMPurify.sanitize(rawHtml, {
    USE_PROFILES: { html: true },
  });
}
