"use client";

import { useEffect, useRef } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import {
  parseMessageBlocks,
  splitTextParagraphs,
  type MessageBlock,
} from "@/lib/message-content";

type MessageContentProps = {
  text: string;
  onSendPrompt?: (prompt: string) => void;
};

function TextBlock({ content }: { content: string }) {
  return (
    <div className="markdown-content">
      <ReactMarkdown remarkPlugins={[remarkGfm]}>
        {content}
      </ReactMarkdown>
    </div>
  );
}

function DiagramBlock({
  block,
  onSendPrompt,
}: {
  block: Extract<MessageBlock, { type: "svg" | "html" }>;
  onSendPrompt?: (prompt: string) => void;
}) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!onSendPrompt) return;

    const handler = (prompt: string) => {
      if (typeof prompt === "string" && prompt.trim()) {
        onSendPrompt(prompt.trim());
      }
    };

    (window as Window & { sendPrompt?: (prompt: string) => void }).sendPrompt = handler;

    const node = containerRef.current;
    if (!node) {
      return () => {
        delete (window as Window & { sendPrompt?: (prompt: string) => void }).sendPrompt;
      };
    }

    const clickableNodes = node.querySelectorAll<SVGElement | HTMLElement>(".node, [data-prompt]");
    clickableNodes.forEach((el) => {
      el.style.cursor = "pointer";
      const prompt = el.getAttribute("data-prompt");
      if (prompt) {
        el.addEventListener("click", () => handler(prompt));
      }
    });

    return () => {
      delete (window as Window & { sendPrompt?: (prompt: string) => void }).sendPrompt;
    };
  }, [block.content, onSendPrompt]);

  if (block.type === "svg") {
    return (
      <div
        ref={containerRef}
        className="diagram-host my-3 overflow-x-auto rounded-xl border border-[var(--border)] bg-[var(--surface-2)] p-3"
        dangerouslySetInnerHTML={{ __html: block.content }}
      />
    );
  }

  return (
    <div
      ref={containerRef}
      className="diagram-host diagram-html my-3 overflow-x-auto rounded-xl border border-[var(--border)] bg-[var(--surface-2)] p-3"
      dangerouslySetInnerHTML={{ __html: block.content }}
    />
  );
}

function CodeBlock({ language, content }: { language: string; content: string }) {
  return (
    <pre className="my-3 overflow-x-auto rounded-xl border border-[var(--border)] bg-[var(--surface-1)] p-3 text-xs">
      <code>{content}</code>
    </pre>
  );
}

export default function MessageContent({ text, onSendPrompt }: MessageContentProps) {
  const blocks = parseMessageBlocks(text);

  return (
    <div className="space-y-2">
      {blocks.map((block, index) => {
        if (block.type === "text") {
          return <TextBlock key={index} content={block.content} />;
        }
        if (block.type === "svg" || block.type === "html") {
          return (
            <DiagramBlock
              key={index}
              block={block}
              onSendPrompt={onSendPrompt}
            />
          );
        }
        return <CodeBlock key={index} language={block.language} content={block.content} />;
      })}
    </div>
  );
}
