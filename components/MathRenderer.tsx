"use client";

import 'katex/dist/katex.min.css';
import katex from 'katex';
import Image from 'next/image';

interface MathRendererProps {
  text: string;
  block?: boolean;
}

export default function MathRenderer({ text, block = false }: MathRendererProps) {
  if (!text) return null;

  const renderMath = (math: string, isBlock: boolean) => {
    try {
      const html = katex.renderToString(math, {
        displayMode: isBlock,
        throwOnError: false,
      });
      return <span dangerouslySetInnerHTML={{ __html: html }} />;
    } catch (e) {
      console.error('Katex error:', e);
      return <span>{math}</span>;
    }
  };

  // If the text has $ markers or [IMG:] markers, we need to split and render parts
  if (text.includes('$') || text.includes('[IMG:')) {
    // Split by $$...$$, $...$, and [IMG:...]
    const parts = text.split(/(\$\$.*?\$\$|\$.*?\$|\[IMG:.*?\])/g);
    return (
      <span className="flex flex-col gap-2">
        {parts.map((part, i) => {
          if (part.startsWith('$$') && part.endsWith('$$')) {
            return <span key={i}>{renderMath(part.slice(2, -2), true)}</span>;
          }
          if (part.startsWith('$') && part.endsWith('$')) {
            return <span key={i}>{renderMath(part.slice(1, -1), false)}</span>;
          }
          if (part.startsWith('[IMG:') && part.endsWith(']')) {
            const url = part.slice(5, -1);
            return (
              <Image 
                key={i} 
                src={url} 
                alt="Content Visual" 
                width={800}
                height={600}
                unoptimized
                className="max-w-full h-auto rounded-xl shadow-sm border border-slate-100 my-2 self-start" 
              />
            );
          }
          return <span key={i}>{part}</span>;
        })}
      </span>
    );
  }

  // If no $ markers but contains common math symbols/commands, 
  // we can check if it looks like LaTeX.
  const isLikelyMath = /[\\]|[\^]|[_]|[{]|[}]/.test(text);
  if (isLikelyMath && !text.includes(' ')) {
    return renderMath(text, block);
  }

  return <span>{text}</span>;
}
