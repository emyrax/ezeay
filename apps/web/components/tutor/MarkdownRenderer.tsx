"use client";

import type { CSSProperties, ReactNode } from "react";
import type { ThemeColors } from "../../constants/themes";

interface MarkdownRendererProps {
  content: string;
  theme: ThemeColors;
  compact?: boolean;
}

const INLINE_PATTERN =
  /(\*\*[^*]+\*\*|`[^`]+`|\[[^\]]+\]\([^)]+\)|\*[^*]+\*|_[^_]+_)/g;

function renderInline(
  text: string,
  theme: ThemeColors,
  keyPrefix: string,
): ReactNode[] {
  const nodes: ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  INLINE_PATTERN.lastIndex = 0;
  while ((match = INLINE_PATTERN.exec(text)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(text.slice(lastIndex, match.index));
    }
    const token = match[0];
    const key = `${keyPrefix}-${match.index}`;

    if (token.startsWith("**")) {
      nodes.push(
        <strong key={key} style={{ fontWeight: 700, color: theme.text }}>
          {token.slice(2, -2)}
        </strong>,
      );
    } else if (token.startsWith("`")) {
      nodes.push(
        <code
          key={key}
          style={{
            fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
            fontSize: "0.92em",
            background: theme.surfaceAlt,
            border: `1px solid ${theme.border}`,
            borderRadius: 6,
            padding: "1px 5px",
            color: theme.text,
          }}
        >
          {token.slice(1, -1)}
        </code>,
      );
    } else if (token.startsWith("[")) {
      const split = token.indexOf("](");
      const label = token.slice(1, split);
      const href = token.slice(split + 2, -1);
      nodes.push(
        <a
          key={key}
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          style={{ color: theme.primary, textDecoration: "underline" }}
        >
          {label}
        </a>,
      );
    } else if (token.startsWith("*") || token.startsWith("_")) {
      nodes.push(
        <em key={key} style={{ fontStyle: "italic" }}>
          {token.slice(1, -1)}
        </em>,
      );
    }

    lastIndex = match.index + token.length;
  }

  if (lastIndex < text.length) nodes.push(text.slice(lastIndex));
  return nodes;
}

export default function MarkdownRenderer({
  content,
  theme,
  compact = false,
}: MarkdownRendererProps) {
  const fontSize = compact ? 13 : 14;
  const lineHeight = compact ? 1.55 : 1.65;
  const lines = content.replace(/\r\n/g, "\n").split("\n");
  const blocks: ReactNode[] = [];

  let paragraph: string[] = [];
  let listItems: string[] = [];
  let orderedItems: string[] = [];
  let codeLines: string[] = [];
  let inCode = false;

  const baseText: CSSProperties = {
    color: theme.text,
    fontSize,
    lineHeight,
    margin: 0,
  };

  const flushParagraph = () => {
    if (paragraph.length === 0) return;
    const key = `p-${blocks.length}`;
    blocks.push(
      <p key={key} style={{ ...baseText, whiteSpace: "pre-wrap" }}>
        {renderInline(paragraph.join(" "), theme, key)}
      </p>,
    );
    paragraph = [];
  };

  const flushList = () => {
    if (listItems.length === 0) return;
    const key = `ul-${blocks.length}`;
    blocks.push(
      <ul
        key={key}
        style={{
          ...baseText,
          margin: 0,
          paddingLeft: 20,
          display: "flex",
          flexDirection: "column",
          gap: 4,
        }}
      >
        {listItems.map((item, index) => {
          const checkbox = /^\[([ xX])\]\s+/.exec(item);
          return (
            <li key={`${key}-${index}`} style={{ listStyleType: "disc" }}>
              {checkbox ? (
                <span
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 6,
                  }}
                >
                  <span
                    style={{
                      width: 14,
                      height: 14,
                      borderRadius: 4,
                      border: `1px solid ${theme.border}`,
                      background:
                        checkbox[1].toLowerCase() === "x"
                          ? theme.primary
                          : "transparent",
                      display: "inline-block",
                    }}
                  />
                  {renderInline(
                    item.slice(checkbox[0].length),
                    theme,
                    `${key}-${index}`,
                  )}
                </span>
              ) : (
                renderInline(item, theme, `${key}-${index}`)
              )}
            </li>
          );
        })}
      </ul>,
    );
    listItems = [];
  };

  const flushOrdered = () => {
    if (orderedItems.length === 0) return;
    const key = `ol-${blocks.length}`;
    blocks.push(
      <ol
        key={key}
        style={{
          ...baseText,
          margin: 0,
          paddingLeft: 22,
          display: "flex",
          flexDirection: "column",
          gap: 4,
        }}
      >
        {orderedItems.map((item, index) => (
          <li key={`${key}-${index}`} style={{ listStyleType: "decimal" }}>
            {renderInline(item, theme, `${key}-${index}`)}
          </li>
        ))}
      </ol>,
    );
    orderedItems = [];
  };

  const flushCode = () => {
    if (codeLines.length === 0) return;
    const key = `code-${blocks.length}`;
    blocks.push(
      <pre
        key={key}
        style={{
          margin: 0,
          padding: 12,
          borderRadius: 12,
          border: `1px solid ${theme.border}`,
          background: theme.surfaceAlt,
          color: theme.text,
          fontSize: 12,
          lineHeight: 1.5,
          overflowX: "auto",
          fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
        }}
      >
        <code>{codeLines.join("\n")}</code>
      </pre>,
    );
    codeLines = [];
  };

  const flushAll = () => {
    flushParagraph();
    flushList();
    flushOrdered();
  };

  for (const line of lines) {
    const trimmed = line.trim();

    if (trimmed.startsWith("```")) {
      if (inCode) {
        flushCode();
        inCode = false;
      } else {
        flushAll();
        inCode = true;
      }
      continue;
    }

    if (inCode) {
      codeLines.push(line);
      continue;
    }

    if (!trimmed) {
      flushAll();
      continue;
    }

    const heading = /^(#{1,6})\s+(.*)$/.exec(trimmed);
    if (heading) {
      flushAll();
      const level = heading[1].length;
      const size = level <= 2 ? fontSize + 5 : level === 3 ? fontSize + 2 : fontSize + 1;
      const key = `h-${blocks.length}`;
      blocks.push(
        <p
          key={key}
          style={{
            ...baseText,
            fontSize: size,
            fontWeight: 700,
            marginTop: blocks.length === 0 ? 0 : 4,
          }}
        >
          {renderInline(heading[2], theme, key)}
        </p>,
      );
      continue;
    }

    if (/^[-*_]{3,}$/.test(trimmed)) {
      flushAll();
      blocks.push(
        <hr
          key={`hr-${blocks.length}`}
          style={{ border: "none", borderTop: `1px solid ${theme.border}`, margin: 0 }}
        />,
      );
      continue;
    }

    const bullet = /^[-*+]\s+(.*)$/.exec(trimmed);
    if (bullet) {
      flushParagraph();
      flushOrdered();
      listItems.push(bullet[1]);
      continue;
    }

    const ordered = /^\d+[.)]\s+(.*)$/.exec(trimmed);
    if (ordered) {
      flushParagraph();
      flushList();
      orderedItems.push(ordered[1]);
      continue;
    }

    const quote = /^>\s?(.*)$/.exec(trimmed);
    if (quote) {
      flushAll();
      const key = `quote-${blocks.length}`;
      blocks.push(
        <blockquote
          key={key}
          style={{
            ...baseText,
            margin: 0,
            padding: "8px 12px",
            borderLeft: `3px solid ${theme.primary}`,
            background: theme.surfaceAlt,
            borderRadius: 8,
            color: theme.textSecondary,
          }}
        >
          {renderInline(quote[1], theme, key)}
        </blockquote>,
      );
      continue;
    }

    paragraph.push(trimmed);
  }

  if (inCode) flushCode();
  flushAll();

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
      {blocks}
    </div>
  );
}
