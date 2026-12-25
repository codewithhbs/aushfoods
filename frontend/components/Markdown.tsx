import { marked } from 'marked';
import sanitize from 'sanitize-html';

const align = [/^(left|right|center|justify)$/];
const colour = [/^#[0-9a-f]{3,8}$/i, /^rgb\([\d\s,.]+\)$/];

/** Renders editor HTML (or older Markdown text), keeping only safe tags. */
export function Markdown({ source }: { source?: string }) {
  if (!source) return null;
  const raw = source.trimStart().startsWith('<') ? source : marked.parse(source, { async: false });
  const html = sanitize(raw, {
    allowedTags: [...sanitize.defaults.allowedTags, 'img', 'u', 's', 'span'],
    allowedAttributes: { a: ['href', 'title', 'target', 'rel'], img: ['src', 'alt', 'width', 'height', 'loading'], td: ['colspan', 'rowspan'], th: ['colspan', 'rowspan'], '*': ['style'] },
    allowedStyles: { '*': { 'text-align': align, color: colour, 'background-color': colour } },
    transformTags: { h1: 'h2', a: (tagName, attribs) => ({ tagName, attribs: attribs.target ? { ...attribs, rel: 'noopener noreferrer' } : attribs }) }, // one H1 per page
  });
  return <div className="prose max-w-[46rem] [&_img]:max-w-full [&_table]:block [&_table]:overflow-x-auto" dangerouslySetInnerHTML={{ __html: html }} />;
}
