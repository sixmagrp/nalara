"use client";

import { useEffect } from 'react';
import katex from 'katex';
import Image from 'next/image';

interface MathRendererProps {
  text: string;
  /** false = inline (default), true = block/paragraph mode dengan newline & gambar */
  block?: boolean;
  className?: string;
}

let katexCssLoaded = false;

function renderMathHtml(math: string, displayMode: boolean): string {
  try {
    return katex.renderToString(math, { displayMode, throwOnError: false });
  } catch {
    return math;
  }
}

// Tokenize satu baris menjadi node: teks biasa, inline math, block math, gambar
function tokenizeLine(line: string, lineKey: string): React.ReactNode[] {
  const tokens = line.split(/(\$\$[\s\S]*?\$\$|\$[^$\n]+?\$|\[IMG:[^\]]+\])/);
  return tokens.filter(Boolean).map((token, i) => {
    const key = `${lineKey}-${i}`;

    if (token.startsWith('$$') && token.endsWith('$$')) {
      const html = renderMathHtml(token.slice(2, -2), true);
      return (
        <span
          key={key}
          className="block overflow-x-auto my-2 text-center"
          dangerouslySetInnerHTML={{ __html: html }}
        />
      );
    }

    if (token.startsWith('$') && token.endsWith('$') && token.length > 2) {
      const html = renderMathHtml(token.slice(1, -1), false);
      return <span key={key} dangerouslySetInnerHTML={{ __html: html }} />;
    }

    if (token.startsWith('[IMG:') && token.endsWith(']')) {
      // Format: [IMG:url] atau [IMG:url|alt text]
      const inner = token.slice(5, -1);
      const [url, alt = 'Gambar materi'] = inner.split('|');
      return (
        <span key={key} className="block my-4">
          <Image
            src={url.trim()}
            alt={alt.trim()}
            width={720}
            height={480}
            unoptimized
            className="max-w-full h-auto rounded-2xl shadow-md border border-slate-100"
          />
        </span>
      );
    }

    return <span key={key}>{token}</span>;
  });
}

export default function MathRenderer({ text, block = false, className }: MathRendererProps) {
  useEffect(() => {
    if (!katexCssLoaded) {
      const link = document.createElement('link');
      link.rel = 'stylesheet';
      link.href = 'https://cdn.jsdelivr.net/npm/katex@0.16.9/dist/katex.min.css';
      document.head.appendChild(link);
      katexCssLoaded = true;
    }
  }, []);

  if (!text) return null;

  // Block mode: render paragraf, newline, LaTeX, dan gambar secara penuh
  if (block || text.includes('\n')) {
    const paragraphs = text.split(/\n\n+/);
    return (
      <div className={className}>
        {paragraphs.map((para, pi) => {
          const lines = para.split('\n');
          return (
            <p key={pi} className="mb-4 last:mb-0 leading-relaxed">
              {lines.map((line, li) => (
                <span key={li}>
                  {tokenizeLine(line, `${pi}-${li}`)}
                  {li < lines.length - 1 && <br />}
                </span>
              ))}
            </p>
          );
        })}
      </div>
    );
  }

  // Inline mode: satu baris, tanpa pembungkus <div>
  return (
    <span className={className}>
      {tokenizeLine(text, 'inline')}
    </span>
  );
}
