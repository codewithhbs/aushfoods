'use client';
import dynamic from 'next/dynamic';
import { marked } from 'marked';
import { useMemo, useRef } from 'react';

// Jodit touches the document as it loads, so it is only loaded in the browser.
const JoditEditor = dynamic(() => import('jodit-react'), { ssr: false, loading: () => <p>Loading editor…</p> });

/** Rich text editor. Older Markdown text is converted to HTML the first time it is opened. */
export function HtmlEditor({ value, onChange, label }: { value: string; onChange: (v: string) => void; label: string }) {
  // Jodit keeps its own text while typing; feeding every keystroke back would move the cursor.
  const initial = useRef(!value || value.trimStart().startsWith('<') ? value || '' : (marked.parse(value, { async: false }) as string));
  const config = useMemo(() => ({
    height: 420,
    toolbarAdaptive: false,
    askBeforePasteHTML: false,
    askBeforePasteFromWord: false,
    buttons: 'bold,italic,underline,strikethrough,|,paragraph,brush,|,ul,ol,align,|,link,image,table,hr,|,eraser,source,|,undo,redo,fullsize',
    uploader: {
      url: '/api/admin/upload',
      filesVariableName: () => 'file',
      withCredentials: true,
      isSuccess: (r: any) => !!r.url,
      getMessage: (r: any) => r.error || 'Upload failed',
      process: (r: any) => ({ files: [r.url], baseurl: '', isImages: [true], error: r.error ? 1 : 0, msg: r.error }),
      defaultHandlerSuccess(this: any, data: any) {
        for (const url of data.files || []) this.s.insertImage(url);
      },
    },
  }), []);
  return (
    <div aria-label={label} className="text-ink [&_.jodit-wysiwyg_h2]:text-2xl [&_.jodit-wysiwyg_h3]:text-xl [&_.jodit-wysiwyg_ol]:list-decimal [&_.jodit-wysiwyg_ul]:list-disc">
      <JoditEditor value={initial.current} config={config} onChange={onChange} />
    </div>
  );
}
