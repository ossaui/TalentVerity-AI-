import React from "react";

interface MarkdownRendererProps {
  content: string;
  className?: string;
}

export const MarkdownRenderer: React.FC<MarkdownRendererProps> = ({ content, className = "" }) => {
  // Parse inline markdown tokens: bold, italic, code, links
  const renderInline = (text: string): React.ReactNode[] => {
    // Escape angle brackets to prevent XSS
    const safeText = text.replace(/</g, "&lt;").replace(/>/g, "&gt;");
    
    // Split by markdown inline markers: **bold**, *italic*, `code`, [label](url)
    const tokens = safeText.split(/(\*\*.*?\*\*|\*.*?\*|`.*?`|\[.*?\]\(.*?\))/g);

    return tokens.map((token, idx) => {
      if (token.startsWith("**") && token.endsWith("**") && token.length >= 4) {
        return <strong key={idx} className="font-bold text-text-primary">{token.slice(2, -2)}</strong>;
      }
      if (token.startsWith("*") && token.endsWith("*") && token.length >= 2) {
        return <em key={idx} className="italic text-text-secondary">{token.slice(1, -1)}</em>;
      }
      if (token.startsWith("`") && token.endsWith("`") && token.length >= 2) {
        return (
          <code key={idx} className="px-1.5 py-0.5 rounded bg-surface-muted text-secondary font-mono text-[11px] border border-border">
            {token.slice(1, -1)}
          </code>
        );
      }
      if (token.startsWith("[") && token.includes("](") && token.endsWith(")")) {
        const match = token.match(/^\[(.*?)\]\((.*?)\)$/);
        if (match) {
          const [, label, url] = match;
          const isSafeUrl = /^https?:\/\//i.test(url) || url.startsWith("#");
          return (
            <a
              key={idx}
              href={isSafeUrl ? url : "#"}
              target="_blank"
              rel="noreferrer"
              className="text-secondary hover:underline font-medium"
            >
              {label}
            </a>
          );
        }
      }
      return token;
    });
  };

  // Split lines into structured blocks
  const lines = content.split("\n");
  const blocks: React.ReactNode[] = [];
  let inCodeBlock = false;
  let codeBuffer: string[] = [];
  let inList = false;
  let listItems: string[] = [];

  const flushList = (key: string) => {
    if (listItems.length > 0) {
      blocks.push(
        <ul key={key} className="list-disc list-inside space-y-1.5 my-2 pl-2 text-text-primary text-xs leading-relaxed">
          {listItems.map((item, i) => (
            <li key={i} className="text-text-primary">
              {renderInline(item)}
            </li>
          ))}
        </ul>
      );
      listItems = [];
      inList = false;
    }
  };

  lines.forEach((line, index) => {
    const trimmed = line.trim();

    // Code blocks
    if (trimmed.startsWith("```")) {
      if (inCodeBlock) {
        blocks.push(
          <pre key={`code_${index}`} className="p-3 my-2 rounded-lg bg-primary text-white font-mono text-xs overflow-x-auto leading-relaxed border border-border">
            <code>{codeBuffer.join("\n")}</code>
          </pre>
        );
        codeBuffer = [];
        inCodeBlock = false;
      } else {
        flushList(`list_pre_${index}`);
        inCodeBlock = true;
      }
      return;
    }

    if (inCodeBlock) {
      codeBuffer.push(line);
      return;
    }

    // Unordered lists
    if (trimmed.startsWith("- ") || trimmed.startsWith("* ")) {
      inList = true;
      listItems.push(trimmed.slice(2));
      return;
    }

    // Numbered lists
    if (/^\d+\.\s/.test(trimmed)) {
      flushList(`list_num_${index}`);
      const textAfterNum = trimmed.replace(/^\d+\.\s/, "");
      blocks.push(
        <div key={`num_${index}`} className="flex gap-2 my-1 text-xs text-text-primary leading-relaxed">
          <span className="font-bold text-secondary">{trimmed.match(/^\d+\./)?.[0]}</span>
          <span>{renderInline(textAfterNum)}</span>
        </div>
      );
      return;
    }

    // Flush any pending list
    flushList(`list_flush_${index}`);

    // Headings
    if (trimmed.startsWith("#### ")) {
      blocks.push(
        <h4 key={`h4_${index}`} className="text-xs font-bold uppercase tracking-wider text-secondary mt-3 mb-1">
          {renderInline(trimmed.slice(5))}
        </h4>
      );
      return;
    }
    if (trimmed.startsWith("### ")) {
      blocks.push(
        <h3 key={`h3_${index}`} className="text-sm font-bold text-text-primary mt-3 mb-1 border-b border-border/60 pb-1">
          {renderInline(trimmed.slice(4))}
        </h3>
      );
      return;
    }
    if (trimmed.startsWith("## ")) {
      blocks.push(
        <h2 key={`h2_${index}`} className="text-base font-bold text-text-primary mt-4 mb-2">
          {renderInline(trimmed.slice(3))}
        </h2>
      );
      return;
    }
    if (trimmed.startsWith("# ")) {
      blocks.push(
        <h1 key={`h1_${index}`} className="text-lg font-extrabold text-primary mt-4 mb-2">
          {renderInline(trimmed.slice(2))}
        </h1>
      );
      return;
    }

    // Blockquotes
    if (trimmed.startsWith("> ")) {
      blocks.push(
        <blockquote key={`quote_${index}`} className="p-2.5 my-2 border-l-4 border-secondary bg-surface-muted rounded-r text-xs text-text-primary italic">
          {renderInline(trimmed.slice(2))}
        </blockquote>
      );
      return;
    }

    // Empty lines
    if (!trimmed) {
      blocks.push(<div key={`sp_${index}`} className="h-1.5" />);
      return;
    }

    // Regular paragraphs
    blocks.push(
      <p key={`p_${index}`} className="text-xs leading-relaxed text-text-primary my-1">
        {renderInline(trimmed)}
      </p>
    );
  });

  flushList("list_final");

  return <div className={`space-y-1 ${className}`}>{blocks}</div>;
};
