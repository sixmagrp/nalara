"use client";

import 'katex/dist/katex.min.css';
import katex from 'katex';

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

  // If the text has $ markers, we need to split and render parts
  if (text.includes('$')) {
    // Split by $$...$$ first, then by $...$
    const parts = text.split(/(\$\$.*?\$\$|\$.*?\$)/g);
    return (
      <span>
        {parts.map((part, i) => {
          if (part.startsWith('$$') && part.endsWith('$$')) {
            return <span key={i}>{renderMath(part.slice(2, -2), true)}</span>;
          }
          if (part.startsWith('$') && part.endsWith('$')) {
            return <span key={i}>{renderMath(part.slice(1, -1), false)}</span>;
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
