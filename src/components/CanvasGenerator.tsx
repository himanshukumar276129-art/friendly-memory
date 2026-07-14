"use client";

import { useState, useRef } from "react";
import Link from "next/link";
import Sidebar from "@/components/Sidebar";
import {
  Sparkles,
  RefreshCw,
  Paperclip,
  ArrowLeft,
  Square,
  Circle,
  Smartphone,
  Monitor,
  X,
} from "lucide-react";

export default function CanvasGenerator({
  title,
  subtitle,
  description,
  onGenerate,
  isGenerating,
  children,
}: {
  title: string;
  subtitle: string;
  description: string;
  onGenerate: (prompt: string, file: File | null, aspectRatio: string, shape: string) => void | Promise<void>;
  isGenerating: boolean;
  history?: { id: string; url: string; prompt: string }[];
  children: React.ReactNode;
}) {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [prompt, setPrompt] = useState("");
  const [attachedFile, setAttachedFile] = useState<File | null>(null);
  const [aspectRatio, setAspectRatio] = useState("1:1");
  const [shape, setShape] = useState("square");
  const [model, setModel] = useState("Apex_2.2(High)");
  const [error, setError] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const handleGenerate = async () => {
    setError(null);
    try {
      await onGenerate(prompt, attachedFile, aspectRatio, shape);
    } catch (err: any) {
      console.error(err);
      setError(err.message || "An unexpected error occurred");
    }
  };


  const ratios = [
    { label: "1:1", value: "1:1" },
    { label: "16:9", value: "16:9" },
    { label: "9:16", value: "9:16" },
    { label: "4:3", value: "4:3" },
  ];

  const shapes = [
    { label: "Square", value: "square", icon: Square },
    { label: "Circle", value: "circle", icon: Circle },
    { label: "Portrait", value: "portrait", icon: Smartphone },
    { label: "Landscape", value: "landscape", icon: Monitor },
  ];

  const models = [
    { label: "Apex 2.2 (Low)", value: "Apex_2.2(Low)" },
    { label: "Apex 2.2 (High)", value: "Apex_2.2(High)" },
    { label: "Apex 2.2 (Beta)", value: "Apex_2.2(beta)" },
  ];

  const handleDownload = () => {
    // In a real app, you would download the generated artifact from the URL
    alert("Downloading your generation...");
  };


  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) setAttachedFile(file);
  };

  return (
    <div className="h-screen w-full flex bg-[#F9F9F9]">
      <Sidebar sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} />

      <main className="flex flex-1 flex-col overflow-hidden">
        <div className="flex items-center justify-between px-8 py-6">
          <div className="flex items-center gap-4">
            <Link href="/explore-vedas" className="rounded-lg p-2 hover:bg-secondary transition">
              <ArrowLeft className="h-5 w-5 text-foreground/60" />
            </Link>
            <div>
              <h1 className="text-xl font-semibold tracking-tight text-foreground/90">{title}</h1>
              <p className="text-xs text-foreground/50">{subtitle}</p>
            </div>
          </div>
          <button 
            onClick={handleDownload}
            className="flex items-center gap-2 px-4 py-2 bg-card border border-border shadow-sm rounded-lg text-sm font-medium text-foreground hover:bg-secondary transition"
          >
            Download
          </button>
        </div>

        <div className="flex flex-1 flex-col lg:flex-row gap-6 px-4 lg:px-8 pb-8 overflow-y-auto lg:overflow-hidden">
          {/* Controls */}
          <div className="flex w-full lg:w-[350px] flex-col gap-6 shrink-0">
            <div className="rounded-2xl border border-border bg-card p-5 shadow-sm">
              <label className="mb-2 block text-sm font-medium text-foreground/70">Prompt</label>
              <textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder={description}
                className="h-32 w-full resize-none rounded-xl border border-border bg-[#FAFAFA] p-3 text-sm focus:border-border focus:outline-none"
              />
              
              <input type="file" ref={fileRef} className="hidden" onChange={handleFileChange} />
              <button
                onClick={() => fileRef.current?.click()}
                className="mt-2 flex w-full items-center justify-center gap-2 rounded-lg border border-dashed border-border py-2 text-xs text-foreground/50 hover:bg-secondary"
              >
                <Paperclip className="h-3 w-3" />
                {attachedFile ? attachedFile.name : "Attach File"}
              </button>
              {attachedFile && (
                <button onClick={() => setAttachedFile(null)} className="text-[10px] text-red-500 mt-1">Remove file</button>
              )}

              <div className="mt-6">
                <label className="mb-2 block text-sm font-medium text-foreground/70">Aspect Ratio</label>
                <div className="grid grid-cols-4 gap-2">
                  {ratios.map((r) => (
                    <button
                      key={r.value}
                      onClick={() => setAspectRatio(r.value)}
                      className={`flex flex-col items-center justify-center rounded-lg border py-2 transition-all ${
                        aspectRatio === r.value
                          ? "border-black bg-black text-white"
                          : "border-border bg-[#FAFAFA] text-foreground/50 hover:border-border"
                      }`}
                    >
                      <span className="text-[10px] font-bold">{r.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="mt-6">
                <label className="mb-2 block text-sm font-medium text-foreground/70">Shape</label>
                <div className="grid grid-cols-4 gap-2">
                  {shapes.map((s) => (
                    <button
                      key={s.value}
                      onClick={() => setShape(s.value)}
                      title={s.label}
                      className={`flex flex-col items-center justify-center rounded-lg border py-2 transition-all ${
                        shape === s.value
                          ? "border-black bg-black text-white"
                          : "border-border bg-[#FAFAFA] text-foreground/50 hover:border-border"
                      }`}
                    >
                      <s.icon className="h-4 w-4" />
                    </button>
                  ))}
                </div>
              </div>

              <div className="mt-6">
                <label className="mb-2 block text-sm font-medium text-foreground/70">Model</label>
                <select
                  value={model}
                  onChange={(e) => setModel(e.target.value)}
                  className="w-full rounded-lg border border-border bg-[#FAFAFA] px-3 py-2 text-sm focus:border-border focus:outline-none"
                >
                  {models.map((m) => (
                    <option key={m.value} value={m.value}>
                      {m.label}
                    </option>
                  ))}
                </select>
              </div>

              <button
                onClick={handleGenerate}
                disabled={isGenerating || !prompt.trim()}
                className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-foreground py-3 font-medium text-white transition-opacity hover:opacity-90 disabled:opacity-50"
              >
                {isGenerating ? <RefreshCw className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
                {isGenerating ? "Processing..." : "Generate"}
              </button>
            </div>
          </div>

          {/* Canvas Area */}
          <div className="flex-1 rounded-3xl border border-border bg-card shadow-sm overflow-hidden p-4 lg:p-6 relative min-h-[400px]">
            <div className={`w-full h-full bg-[#FDFDFD] border border-dashed border-border transition-all duration-500 flex items-center justify-center overflow-hidden ${
              shape === "circle" ? "rounded-full aspect-square max-w-[400px] mx-auto" : 
              shape === "portrait" ? "rounded-2xl aspect-[9/16] max-h-full" :
              shape === "landscape" ? "rounded-2xl aspect-[16/9] max-w-full" :
              "rounded-2xl aspect-square max-w-[450px]"
            }`}>
              {isGenerating ? (
                <div className="flex flex-col items-center justify-center p-6 text-center gap-4 animate-in fade-in duration-300">
                  <div className="relative flex items-center justify-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b border-foreground"></div>
                    <Sparkles className="absolute h-5 w-5 text-foreground/70 animate-pulse" />
                  </div>
                  <h3 className="text-md font-medium text-foreground/70">Generating...</h3>
                  <p className="text-xs text-foreground/45 max-w-[280px]">
                    Hugging Face Spaces can take longer to respond on cold starts. Please wait up to 30 seconds.
                  </p>
                </div>
              ) : error ? (
                <div className="flex flex-col items-center justify-center p-6 text-center gap-4 animate-in fade-in duration-300">
                  <div className="rounded-full bg-red-50 p-3 text-red-500 border border-red-100 shadow-sm">
                    <X className="h-6 w-6" />
                  </div>
                  <h3 className="text-lg font-semibold text-foreground/80">Request Failed</h3>
                  <p className="text-sm text-foreground/50 max-w-xs leading-relaxed break-words">{error}</p>
                  <button 
                    onClick={handleGenerate}
                    className="flex items-center gap-2 px-5 py-2.5 bg-foreground text-white rounded-xl hover:opacity-95 transition shadow-sm text-sm font-medium"
                  >
                    <RefreshCw className="h-4 w-4" /> Retry
                  </button>
                </div>
              ) : (
                children
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
