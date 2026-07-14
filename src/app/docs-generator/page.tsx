"use client";

import { useState } from "react";
import CanvasGenerator from "@/components/CanvasGenerator";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

export default function DocsGenerator() {
  const [isGenerating, setIsGenerating] = useState(false);
  const [content, setContent] = useState<string | null>(null);

  const handleGenerate = (prompt: string, file: File | null, aspectRatio: string, shape: string) => {
    setIsGenerating(true);
    setTimeout(() => {
      setContent(`Generated Doc Content for: ${prompt}\n\n1. Introduction\n2. Key Findings\n3. Conclusion`);
      setIsGenerating(false);
    }, 2000);
  };

  return (
    <CanvasGenerator
      title="VedaS Docs"
      subtitle="AI DOCUMENT GENERATOR"
      description="Enter your document topic..."
      onGenerate={handleGenerate}
      isGenerating={isGenerating}
      history={[]}
    >
      {content ? (
        <div className="p-8 text-sm text-foreground/80 markdown-content">
          <ReactMarkdown remarkPlugins={[remarkGfm]}>
            {content}
          </ReactMarkdown>
        </div>
      ) : (
        <span className="text-foreground/20">Your document will appear here...</span>
      )}
    </CanvasGenerator>
  );
}
