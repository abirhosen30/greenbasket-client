"use client";

import * as React from "react";

function isSafeHref(rawUrl: string): boolean {
  const trimmed = rawUrl.trim();
  if (trimmed.startsWith("/")) return !trimmed.startsWith("//");
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

function renderInline(text: string, keyPrefix: string): React.ReactNode[] {
  const tokens: React.ReactNode[] = [];
  const pattern =
    /(\[([^\]]+)\]\(([^)\s]+)\)|`([^`]+)`|\*\*([^*]+)\*\*|__([^_]+)__|\*([^*]+)\*|_([^_]+)_)/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let partIdx = 0;

  while ((match = pattern.exec(text)) !== null) {
    if (match.index > lastIndex) {
      tokens.push(text.slice(lastIndex, match.index));
    }

    const key = `${keyPrefix}-${partIdx++}`;
    if (match[2] !== undefined && match[3] !== undefined) {
      const label = match[2];
      const href = match[3];
      if (isSafeHref(href)) {
        const isExternal = href.startsWith("http://") || href.startsWith("https://");
        tokens.push(
          <a
            key={key}
            href={href}
            target={isExternal ? "_blank" : undefined}
            rel={isExternal ? "noopener noreferrer" : undefined}
            className="font-medium text-[var(--gb-primary)] underline decoration-[var(--gb-primary)]/40 underline-offset-2 hover:decoration-[var(--gb-primary)]"
          >
            {label}
          </a>
        );
      } else {
        tokens.push(label);
      }
    } else if (match[4] !== undefined) {
      tokens.push(
        <code
          key={key}
          className="rounded bg-[var(--gb-surface-muted)] px-1.5 py-0.5 font-mono text-[0.85em] text-[var(--gb-text-primary)]"
        >
          {match[4]}
        </code>
      );
    } else if (match[5] !== undefined || match[6] !== undefined) {
      tokens.push(
        <strong key={key} className="font-semibold text-[var(--gb-text-primary)]">
          {match[5] ?? match[6]}
        </strong>
      );
    } else if (match[7] !== undefined || match[8] !== undefined) {
      tokens.push(
        <em key={key} className="italic">
          {match[7] ?? match[8]}
        </em>
      );
    }

    lastIndex = pattern.lastIndex;
  }

  if (lastIndex < text.length) {
    tokens.push(text.slice(lastIndex));
  }

  return tokens;
}

interface ListNode {
  ordered: boolean;
  items: Array<{ text: string; children: ListNode[] }>;
}

function parseListBlock(
  lines: string[],
  startIndex: number,
  baseIndent: number
): { node: ListNode; nextIndex: number } {
  const firstMatch = /^(\s*)([-*]|\d+\.)\s+(.*)$/.exec(lines[startIndex]);
  const ordered = Boolean(firstMatch && /\d+\./.test(firstMatch[2]));
  const items: Array<{ text: string; children: ListNode[] }> = [];
  let i = startIndex;

  while (i < lines.length) {
    const match = /^(\s*)([-*]|\d+\.)\s+(.*)$/.exec(lines[i]);
    if (!match) break;

    const indent = match[1].length;
    const isOrdered = /\d+\./.test(match[2]);

    if (indent < baseIndent) break;
    if (indent > baseIndent) {
      if (items.length === 0) break;
      const nested = parseListBlock(lines, i, indent);
      items[items.length - 1].children.push(nested.node);
      i = nested.nextIndex;
      continue;
    }

    if (isOrdered !== ordered) break;
    items.push({ text: match[3], children: [] });
    i++;
  }

  return { node: { ordered, items }, nextIndex: i };
}

function renderListNode(node: ListNode, keyPrefix: string, depth = 0): React.ReactNode {
  const Tag = node.ordered ? "ol" : "ul";
  const listClass = node.ordered
    ? "list-decimal space-y-1 pl-5 text-sm leading-relaxed"
    : depth > 0
      ? "list-[circle] space-y-1 pl-5 text-sm leading-relaxed"
      : "list-disc space-y-1 pl-5 text-sm leading-relaxed";

  return (
    <Tag key={keyPrefix} className={listClass}>
      {node.items.map((item, idx) => (
        <li key={`${keyPrefix}-li-${idx}`} className="text-[var(--gb-text-primary)]">
          <span>{renderInline(item.text, `${keyPrefix}-li-${idx}`)}</span>
          {item.children.map((child, childIdx) =>
            renderListNode(child, `${keyPrefix}-li-${idx}-c-${childIdx}`, depth + 1)
          )}
        </li>
      ))}
    </Tag>
  );
}

function splitTableRow(row: string): string[] {
  return row
    .trim()
    .replace(/^\|/, "")
    .replace(/\|$/, "")
    .split("|")
    .map((cell) => cell.trim());
}

function isTableSeparator(line: string): boolean {
  const trimmed = line.trim();
  if (!trimmed.includes("|")) return false;
  const cells = splitTableRow(trimmed);
  return cells.length > 0 && cells.every((c) => /^:?-{3,}:?$/.test(c));
}

export function AiMarkdown({ content }: { content: string }) {
  const lines = content.replace(/\r\n/g, "\n").split("\n");
  const blocks: React.ReactNode[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    if (!trimmed) {
      i++;
      continue;
    }

    // Fenced code block
    if (trimmed.startsWith("```")) {
      const lang = trimmed.slice(3).trim();
      const codeLines: string[] = [];
      i++;
      while (i < lines.length && !lines[i].trim().startsWith("```")) {
        codeLines.push(lines[i]);
        i++;
      }
      if (i < lines.length) i++;
      blocks.push(
        <div
          key={`code-${i}`}
          className="overflow-x-auto rounded-xl border border-[var(--gb-border)] bg-[#14261c] p-3 text-xs text-[#f3f5f1]"
        >
          {lang ? (
            <div className="mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-[#9db8a6]">
              {lang}
            </div>
          ) : null}
          <pre className="font-mono leading-relaxed">
            <code>{codeLines.join("\n")}</code>
          </pre>
        </div>
      );
      continue;
    }

    // Horizontal rule (---, ***, ___)
    if (/^(\*{3,}|-{3,}|_{3,})$/.test(trimmed)) {
      blocks.push(<hr key={`hr-${i}`} className="my-2 border-t border-[var(--gb-border)]" />);
      i++;
      continue;
    }

    // Heading (# .. ####)
    const headingMatch = /^(#{1,4})\s+(.*)$/.exec(trimmed);
    if (headingMatch) {
      const level = headingMatch[1].length;
      const headingText = headingMatch[2];
      const headingClasses: Record<number, string> = {
        1: "font-serif text-base font-semibold text-[var(--gb-text-primary)] pt-1",
        2: "font-serif text-[15px] font-semibold text-[var(--gb-text-primary)] pt-1",
        3: "text-sm font-semibold text-[var(--gb-primary)] pt-0.5",
        4: "text-xs font-semibold uppercase tracking-wide text-[var(--gb-text-secondary)] pt-0.5",
      };
      const Tag = (`h${Math.min(level + 1, 5)}`) as "h2" | "h3" | "h4" | "h5";
      blocks.push(
        <Tag key={`h-${i}`} className={headingClasses[level]}>
          {renderInline(headingText, `h-${i}`)}
        </Tag>
      );
      i++;
      continue;
    }

    // Markdown table
    if (
      trimmed.includes("|") &&
      i + 1 < lines.length &&
      isTableSeparator(lines[i + 1])
    ) {
      const headers = splitTableRow(trimmed);
      i += 2;
      const rows: string[][] = [];
      while (i < lines.length && lines[i].trim().includes("|") && lines[i].trim() !== "") {
        rows.push(splitTableRow(lines[i]));
        i++;
      }
      blocks.push(
        <div
          key={`tbl-${i}`}
          className="overflow-x-auto rounded-xl border border-[var(--gb-border)] bg-[var(--gb-canvas)]"
        >
          <table className="w-full min-w-[260px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-[var(--gb-border)] bg-[var(--gb-surface-muted)]">
                {headers.map((header, idx) => (
                  <th
                    key={`th-${idx}`}
                    className="px-3 py-2 font-semibold text-[var(--gb-text-primary)] whitespace-nowrap"
                  >
                    {renderInline(header, `th-${i}-${idx}`)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--gb-border)]">
              {rows.map((row, rIdx) => (
                <tr key={`tr-${rIdx}`}>
                  {headers.map((_, cIdx) => (
                    <td
                      key={`td-${rIdx}-${cIdx}`}
                      className="px-3 py-2 text-[var(--gb-text-secondary)] align-top"
                    >
                      {renderInline(row[cIdx] ?? "", `td-${i}-${rIdx}-${cIdx}`)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
      continue;
    }

    // Blockquote
    if (trimmed.startsWith(">")) {
      const quoteLines: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith(">")) {
        quoteLines.push(lines[i].trim().replace(/^>\s?/, ""));
        i++;
      }
      blocks.push(
        <blockquote
          key={`bq-${i}`}
          className="border-l-2 border-[var(--gb-primary)] bg-[var(--gb-primary-tint)]/45 pl-3 pr-2 py-1.5 text-xs italic text-[var(--gb-text-secondary)] rounded-r-lg"
        >
          {renderInline(quoteLines.join(" "), `bq-${i}`)}
        </blockquote>
      );
      continue;
    }

    // Ordered or unordered list (with nested support)
    const listStartMatch = /^(\s*)([-*]|\d+\.)\s+/.exec(line);
    if (listStartMatch) {
      const { node, nextIndex } = parseListBlock(lines, i, listStartMatch[1].length);
      blocks.push(renderListNode(node, `list-${i}`));
      i = nextIndex;
      continue;
    }

    // Paragraph (collect consecutive non-special lines)
    const paraLines: string[] = [];
    while (i < lines.length) {
      const cur = lines[i];
      const curTrim = cur.trim();
      if (
        !curTrim ||
        curTrim.startsWith("```") ||
        /^(\*{3,}|-{3,}|_{3,})$/.test(curTrim) ||
        /^(#{1,4})\s+/.test(curTrim) ||
        curTrim.startsWith(">") ||
        /^(\s*)([-*]|\d+\.)\s+/.test(cur) ||
        (curTrim.includes("|") && i + 1 < lines.length && isTableSeparator(lines[i + 1]))
      ) {
        break;
      }
      paraLines.push(curTrim);
      i++;
    }

    if (paraLines.length > 0) {
      blocks.push(
        <p key={`p-${i}`} className="text-sm leading-relaxed text-[var(--gb-text-primary)]">
          {renderInline(paraLines.join(" "), `p-${i}`)}
        </p>
      );
    }
  }

  return <div className="space-y-2.5 break-words">{blocks}</div>;
}
