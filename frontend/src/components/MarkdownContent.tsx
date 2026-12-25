"use client";

import React from "react";

interface MarkdownContentProps {
  content: string;
}

function renderInlineBold(text: string): React.ReactNode[] {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
      return (
        <strong
          key={idx}
          className="bg-[#FFDE59]/60 px-1 font-extrabold text-black"
        >
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

export function MarkdownContent({ content }: MarkdownContentProps) {
  const lines = content.split(/\r?\n/);

  return (
    <div className="space-y-2.5 text-sm font-medium leading-relaxed text-neutral-900">
      {lines.map((rawLine, index) => {
        const line = rawLine.trim();
        if (!line) {
          return <div key={index} className="h-1" />;
        }

        if (
          line.startsWith("### ") ||
          line.startsWith("## ") ||
          line.startsWith("# ")
        ) {
          const headingText = line.replace(/^#{1,3}\s+/, "");
          return (
            <h4
              key={index}
              className="border-b-2 border-black pb-1 pt-2 text-sm font-extrabold uppercase tracking-wide text-black"
            >
              {renderInlineBold(headingText)}
            </h4>
          );
        }

        if (/^[-*•]\s+/.test(line)) {
          const itemText = line.replace(/^[-*•]\s+/, "");
          return (
            <div key={index} className="flex items-start gap-2.5 pl-0.5">
              <span className="mt-1.5 h-2.5 w-2.5 shrink-0 border-2 border-black bg-[#FFDE59]" />
              <p className="flex-1">{renderInlineBold(itemText)}</p>
            </div>
          );
        }

        const numberedMatch = line.match(/^(\d+\.)\s+(.*)$/);
        if (numberedMatch) {
          return (
            <div key={index} className="flex items-start gap-2.5 pl-0.5">
              <span className="inline-flex min-w-[1.5rem] items-center justify-center border-2 border-black bg-[#60A5FA] px-1 text-xs font-extrabold text-black">
                {numberedMatch[1]}
              </span>
              <p className="flex-1">{renderInlineBold(numberedMatch[2])}</p>
            </div>
          );
        }

        return <p key={index}>{renderInlineBold(line)}</p>;
      })}
    </div>
  );
}
