"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import Sidebar from "@/components/Sidebar";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import {
  SendHorizontal,
  Eye,
  RefreshCw,
  Bot,
  User,
  Code2,
  X,
  FileCode,
  FolderOpen,
  Plus,
  Play,
  Terminal as TerminalIcon,
  Trash2,
  Save,
  Download,
  Info,
  ChevronRight,
  Maximize2,
  Minimize2,
  Sparkles,
  Settings as SettingsIcon,
  ChevronDown
} from "lucide-react";

// File interface
interface WorkspaceFile {
  name: string;
  content: string;
  language: string;
}

// Map extensions to file icons and colors
const getFileMeta = (fileName: string) => {
  const ext = fileName.split(".").pop()?.toLowerCase() || "";
  switch (ext) {
    case "html":
      return { icon: FileCode, color: "text-orange-500", lang: "html", pistonLang: "html" };
    case "css":
      return { icon: FileCode, color: "text-blue-400", lang: "css", pistonLang: "css" };
    case "js":
    case "jsx":
      return { icon: FileCode, color: "text-yellow-500", lang: "javascript", pistonLang: "javascript" };
    case "ts":
    case "tsx":
      return { icon: FileCode, color: "text-blue-500", lang: "typescript", pistonLang: "typescript" };
    case "py":
      return { icon: FileCode, color: "text-emerald-400", lang: "python", pistonLang: "python" };
    case "java":
      return { icon: FileCode, color: "text-red-500", lang: "java", pistonLang: "java" };
    case "cpp":
    case "cc":
      return { icon: FileCode, color: "text-cyan-500", lang: "cpp", pistonLang: "c++" };
    case "c":
      return { icon: FileCode, color: "text-slate-400", lang: "c", pistonLang: "c" };
    case "cs":
      return { icon: FileCode, color: "text-indigo-500", lang: "csharp", pistonLang: "csharp" };
    case "go":
      return { icon: FileCode, color: "text-sky-400", lang: "go", pistonLang: "go" };
    case "rs":
      return { icon: FileCode, color: "text-amber-600", lang: "rust", pistonLang: "rust" };
    case "rb":
      return { icon: FileCode, color: "text-red-600", lang: "ruby", pistonLang: "ruby" };
    case "php":
      return { icon: FileCode, color: "text-violet-400", lang: "php", pistonLang: "php" };
    case "swift":
      return { icon: FileCode, color: "text-orange-600", lang: "swift", pistonLang: "swift" };
    case "kt":
      return { icon: FileCode, color: "text-indigo-600", lang: "kotlin", pistonLang: "kotlin" };
    case "sh":
    case "bash":
      return { icon: FileCode, color: "text-green-500", lang: "bash", pistonLang: "bash" };
    case "sql":
      return { icon: FileCode, color: "text-pink-500", lang: "sql", pistonLang: "sqlite3" };
    case "json":
      return { icon: FileCode, color: "text-amber-500", lang: "json", pistonLang: "json" };
    case "md":
      return { icon: FileCode, color: "text-teal-400", lang: "markdown", pistonLang: "markdown" };
    default:
      return { icon: FileCode, color: "text-gray-400", lang: "plaintext", pistonLang: "plaintext" };
  }
};

const initialFiles: WorkspaceFile[] = [
  {
    name: "index.html",
    content: `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>KodiXApex Live App</title>
  <style>
    :root {
      color-scheme: light;
    }
    body {
      margin: 0;
      min-height: 100vh;
      display: grid;
      place-items: center;
      background: linear-gradient(180deg, #f8f8f6 0%, #ffffff 100%);
      color: #111827;
      font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
    }
    .card {
      width: min(460px, calc(100vw - 32px));
      padding: 2.25rem;
      border-radius: 24px;
      background: rgba(255, 255, 255, 0.94);
      border: 1px solid rgba(17, 24, 39, 0.08);
      box-shadow: 0 24px 60px rgba(17, 24, 39, 0.08);
      text-align: center;
    }
    h1 {
      font-size: 2.2rem;
      letter-spacing: -0.04em;
      margin-bottom: 0.5rem;
      color: #111827;
    }
    p {
      color: #4b5563;
      font-size: 1rem;
      margin-bottom: 1.5rem;
      line-height: 1.6;
    }
    button {
      background: #111827;
      color: white;
      border: none;
      padding: 0.8rem 1.35rem;
      border-radius: 9999px;
      font-size: 1rem;
      cursor: pointer;
      font-weight: 600;
      transition: transform 0.2s ease, box-shadow 0.2s ease;
      box-shadow: 0 10px 24px rgba(17, 24, 39, 0.12);
    }
    button:hover {
      transform: translateY(-1px);
      box-shadow: 0 14px 28px rgba(17, 24, 39, 0.16);
    }
    #out {
      margin-top: 1rem;
      font-weight: 600;
      color: #2563eb;
    }
  </style>
</head>
<body>
  <div class="card">
    <h1>KodiXApex IDE</h1>
    <p>Run Python, C++, Go, HTML, CSS, JavaScript, SQL and more directly in your browser.</p>
    <button onclick="displayGreeting()">Click to Run script.js</button>
    <div id="out"></div>
  </div>
  
  <script src="script.js"></script>
</body>
</html>`,
    language: "html"
  },
  {
    name: "script.js",
    content: `// This JavaScript runs inside the HTML preview frame!
function displayGreeting() {
  console.log("Greeting button was triggered!");
  const outputDiv = document.getElementById("out");
  outputDiv.innerText = "Hello from the integrated script.js module!";
  outputDiv.style.transform = "scale(1.1)";
  setTimeout(() => {
    outputDiv.style.transform = "scale(1.0)";
  }, 200);
}`,
    language: "javascript"
  },
  {
    name: "main.py",
    content: `# Welcome to KodiXApex Python Execution Node!
# Let's run a calculation block and print output.

def compute_fibonacci(limit):
    seq = [0, 1]
    while len(seq) < limit:
        seq.append(seq[-1] + seq[-2])
    return seq

print("--- Python Execution Successful ---")
print("Generating first 10 Fibonacci sequences:")
print(compute_fibonacci(10))
`,
    language: "python"
  },
  {
    name: "solution.cpp",
    content: `#include <iostream>
#include <vector>

using namespace std;

int main() {
    cout << "KodiXApex C++ Compilation Node" << endl;
    vector<string> items = {"Compilation", "Execution", "Sandbox"};
    for(string item : items) {
        cout << "[OK] " << item << " verified." << endl;
    }
    return 0;
}`,
    language: "cpp"
  }
];

export default function KodiXapex() {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [files, setFiles] = useState<WorkspaceFile[]>(initialFiles);
  const [activeFileName, setActiveFileName] = useState("index.html");
  const [openTabs, setOpenTabs] = useState<string[]>(["index.html", "script.js", "main.py", "solution.cpp"]);
  
  // File creation state
  const [isCreatingFile, setIsCreatingFile] = useState(false);
  const [newFileName, setNewFileName] = useState("");

  // AI assistant modal / chat state
  const [showAiModal, setShowAiModal] = useState(false);
  const [aiPrompt, setAiPrompt] = useState("");
  const [isAiThinking, setIsAiThinking] = useState(false);
  const [messages, setMessages] = useState<{ role: "user" | "assistant"; content: string }[]>([
    { role: "assistant", content: "I am Apex AI. Describe a module, script or page you want generated in this IDE." }
  ]);

  // Editor and terminal execution states
  const [isRunning, setIsRunning] = useState(false);
  const [terminalOutput, setTerminalOutput] = useState("Terminal ready. Select a file and click 'Run Code' to execute via Piston Compiler API.");
  const [terminalTab, setTerminalTab] = useState<"preview" | "terminal">("preview");
  
  // Editor layout
  const [fontSize, setFontSize] = useState(15);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const editorTextareaRef = useRef<HTMLTextAreaElement>(null);

  const activeFile = files.find(f => f.name === activeFileName) || files[0];

  // Sync editor file contents
  const handleContentChange = (val: string) => {
    setFiles(prev => prev.map(f => f.name === activeFileName ? { ...f, content: val } : f));
  };

  // Compile web artifacts (HTML + CSS + JS) for iframe preview
  useEffect(() => {
    if (!iframeRef.current) return;
    const htmlFile = files.find(f => f.name.endsWith(".html"));
    const cssFile = files.find(f => f.name.endsWith(".css"));
    const jsFile = files.find(f => f.name.endsWith(".js"));

    let combinedCode = htmlFile ? htmlFile.content : "<h3>No HTML file found in workspace</h3>";

    // Inject CSS
    if (cssFile) {
      const cssStyleTag = `<style>${cssFile.content}</style>`;
      if (combinedCode.includes("</head>")) {
        combinedCode = combinedCode.replace("</head>", `${cssStyleTag}</head>`);
      } else {
        combinedCode = cssStyleTag + combinedCode;
      }
    }

    // Inject JS script tag reference mapping
    if (jsFile) {
      const jsScriptTag = `<script>${jsFile.content}</script>`;
      // Check if reference is in HTML, replace or append
      if (combinedCode.includes('<script src="script.js"></script>')) {
        combinedCode = combinedCode.replace('<script src="script.js"></script>', jsScriptTag);
      } else if (combinedCode.includes("</body>")) {
        combinedCode = combinedCode.replace("</body>", `${jsScriptTag}</body>`);
      } else {
        combinedCode = combinedCode + jsScriptTag;
      }
    }

    const doc = iframeRef.current.contentDocument || iframeRef.current.contentWindow?.document;
    if (doc) {
      doc.open();
      doc.write(combinedCode);
      doc.close();
    }
  }, [files, activeFileName]);

  // Add a new file to workspace
  const handleCreateFile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFileName.trim()) return;

    // Check duplicate
    if (files.some(f => f.name.toLowerCase() === newFileName.toLowerCase())) {
      alert("A file with this name already exists.");
      return;
    }

    const extMeta = getFileMeta(newFileName);
    const newFile: WorkspaceFile = {
      name: newFileName,
      content: `// Created file ${newFileName}\n`,
      language: extMeta.lang
    };

    setFiles(prev => [...prev, newFile]);
    setOpenTabs(prev => prev.includes(newFileName) ? prev : [...prev, newFileName]);
    setActiveFileName(newFileName);
    setNewFileName("");
    setIsCreatingFile(false);
  };

  // Delete file
  const handleDeleteFile = (name: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (files.length <= 1) {
      alert("You must keep at least one file in the workspace.");
      return;
    }
    if (confirm(`Are you sure you want to delete ${name}?`)) {
      setFiles(prev => prev.filter(f => f.name !== name));
      setOpenTabs(prev => prev.filter(t => t !== name));
      if (activeFileName === name) {
        const remaining = files.filter(f => f.name !== name);
        setActiveFileName(remaining[0].name);
      }
    }
  };

  // Close tab
  const handleCloseTab = (name: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setOpenTabs(prev => prev.filter(t => t !== name));
    if (activeFileName === name) {
      const remainingTabs = openTabs.filter(t => t !== name);
      if (remainingTabs.length > 0) {
        setActiveFileName(remainingTabs[0]);
      }
    }
  };

  // Execute Code using free Piston Execution API
  const runCodeExecution = async () => {
    setIsRunning(true);
    setTerminalTab("terminal");
    setTerminalOutput("Connecting to remote Piston sandbox node...\n");

    const meta = getFileMeta(activeFileName);

    // If it's a front-end layout (HTML/CSS), suggest Preview
    if (meta.lang === "html" || meta.lang === "css") {
      setTerminalOutput("Running Web Preview mode inside render container viewport.");
      setTerminalTab("preview");
      setIsRunning(false);
      return;
    }

    try {
      const response = await fetch("https://emkc.org/api/v2/piston/execute", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          language: meta.pistonLang,
          version: "*",
          files: [
            {
              name: activeFileName,
              content: activeFile.content
            }
          ]
        })
      });

      const data = await response.json();
      if (data && data.run) {
        const stdout = data.run.stdout || "";
        const stderr = data.run.stderr || "";
        const code = data.run.code;
        
        let outputString = "";
        if (stdout) outputString += stdout;
        if (stderr) outputString += `\n[STDERR]:\n${stderr}`;
        if (!stdout && !stderr) outputString += `Program exited with code ${code} (No output generated).`;
        
        setTerminalOutput(outputString);
      } else {
        setTerminalOutput("Compilation Error: Piston API returned an invalid response schema.");
      }
    } catch (err) {
      console.error(err);
      setTerminalOutput("Sandbox Network Error: Failed to execute code via Piston compiler API node.");
    } finally {
      setIsRunning(false);
    }
  };

  // AI prompt generator integration
  const handleAiGeneration = async () => {
    if (!aiPrompt.trim()) return;
    setIsAiThinking(true);
    setMessages(prev => [...prev, { role: "user", content: aiPrompt }]);

    try {
      const targetLang = getFileMeta(activeFileName).lang;
      const systemInstruction = `You are a premium coding AI assistant. Write clean, complete code inside ${activeFileName} using ${targetLang}. Respond ONLY with the raw source code. Absolutely no markdown blocks, no explanation text, and no backticks.`;

      const response = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          message: `${systemInstruction}\nPrompt: ${aiPrompt}`,
          model: "Apex_2.2(High)",
          intent: "coding",
          responseMode: "raw",
        }),
      });

      const data = await response.json().catch(() => null);

      if (!response.ok) {
        throw new Error(data?.error ?? data?.message ?? "AI generation failed");
      }

      if (data?.quotaExceeded) {
        setMessages(prev => [...prev, {
          role: "assistant",
          content: "AI usage is exhausted right now. The editor is still usable, but generation is temporarily unavailable."
        }]);
        return;
      }

      const generatedCode = typeof data?.response === "string"
        ? data.response
        : Array.isArray(data?.response)
          ? data.response.map((part: unknown) => (typeof part === "string" ? part : (part as any)?.text || "")).join("")
          : "";

      if (generatedCode) {
        // Overwrite active file or ask to write
        handleContentChange(generatedCode);
        setMessages(prev => [...prev, { role: "assistant", content: `Successfully wrote generated code to ${activeFileName}!` }]);
      } else {
        setMessages(prev => [...prev, { role: "assistant", content: "No output generated from cloud reasoning node." }]);
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : "Cognitive server returned an execution fault error.";
      if (message.toLowerCase().includes("insufficient_funds") || message.toLowerCase().includes("no usage left")) {
        setMessages(prev => [...prev, {
          role: "assistant",
          content: "AI usage is exhausted right now. The editor is still usable, but generation is temporarily unavailable."
        }]);
      } else {
        console.error("KodiXapex AI generation failed:", err);
        setMessages(prev => [...prev, { role: "assistant", content: message }]);
      }
    } finally {
      setIsAiThinking(false);
      setAiPrompt("");
    }
  };

  // Line numbers count helper
  const lineCount = activeFile.content.split("\n").length;
  const lineNumbersArray = Array.from({ length: lineCount }, (_, i) => i + 1);

  return (
    <div className="h-screen w-full flex bg-[#F5F3EE] text-foreground overflow-hidden font-sans">
      <Sidebar sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} activeTool="KodiXapex" />

      <main className="flex-1 flex flex-col h-full bg-[#FAF9F5] relative overflow-hidden">
        {/* Action Header */}
        <header className="h-[72px] bg-card border-b border-border px-8 flex items-center justify-between z-10 shrink-0 shadow-sm">
          <div className="flex items-center gap-3">
            <Code2 className="h-5 w-5 text-foreground/70" />
            <div>
              <span className="block text-[15px] font-semibold text-foreground/90 tracking-tight">KodiXApex IDE Workspace</span>
              <span className="text-xs text-foreground/45">
                v3.2 Production
              </span>
              <p className="mt-0.5 text-[11px] text-foreground/40">
                Hand-tuned workspace with a little more breathing room.
              </p>
            </div>
            <span className="text-[10px] bg-black/[0.04] text-foreground/55 px-3 py-1 rounded-full border border-border">
              Human-made
            </span>
          </div>

          <div className="flex items-center gap-3">
            {/* Run Button */}
            <button
              onClick={runCodeExecution}
              disabled={isRunning}
              className="flex items-center gap-2 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-semibold shadow-sm active:scale-95 disabled:opacity-50 transition"
            >
              {isRunning ? (
                <RefreshCw className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Play className="h-3.5 w-3.5 fill-current" />
              )}
              Run Code
            </button>

            {/* AI Assistant Button */}
            <button
              onClick={() => setShowAiModal(true)}
              className="flex items-center gap-2 px-4 py-2.5 bg-foreground hover:bg-foreground/90 text-white rounded-xl text-xs font-semibold shadow-sm active:scale-95 transition"
            >
              <Sparkles className="h-3.5 w-3.5" />
              AI Assistant
            </button>

            <Link
              href="/settings"
              className="p-2.5 bg-card hover:bg-secondary text-foreground/60 rounded-xl border border-border transition shadow-sm"
              title="Settings"
            >
              <SettingsIcon className="h-4 w-4" />
            </Link>
          </div>
        </header>

        {/* Workspace Body */}
        <div className="flex-1 flex overflow-hidden">
          {/* File explorer sidebar (Left) */}
          <div className="w-[288px] bg-card border-r border-border flex flex-col justify-between shrink-0 shadow-[1px_0_0_rgba(0,0,0,0.02)]">
            <div className="p-5 flex-1 overflow-y-auto space-y-4">
              <div className="flex justify-between items-center text-[11px] font-bold text-foreground/45 uppercase tracking-[0.16em]">
                <span className="flex items-center gap-2">
                  <FolderOpen className="h-3.5 w-3.5 text-amber-500" /> Workspace Files
                </span>
                <button
                  onClick={() => setIsCreatingFile(!isCreatingFile)}
                  className="p-1 hover:bg-secondary rounded text-foreground/40 hover:text-foreground transition"
                  title="Add File"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>

              {/* Create File Input Form */}
              {isCreatingFile && (
                <form onSubmit={handleCreateFile} className="space-y-2.5 animate-fade-in">
                  <input
                    type="text"
                    placeholder="e.g. app.py, style.css"
                    value={newFileName}
                    onChange={(e) => setNewFileName(e.target.value)}
                    className="w-full px-3.5 py-2 bg-[#FAFAFA] border border-border rounded-xl text-xs focus:ring-1 focus:ring-black/10 outline-none text-foreground font-mono"
                    autoFocus
                  />
                  <div className="flex gap-2 justify-end">
                    <button
                      type="button"
                      onClick={() => setIsCreatingFile(false)}
                      className="px-2.5 py-1.5 bg-black/5 text-foreground/55 hover:text-foreground rounded-lg text-[10px]"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-2.5 py-1.5 bg-foreground hover:bg-foreground/90 text-white rounded-lg text-[10px] font-semibold"
                    >
                      Create
                    </button>
                  </div>
                </form>
              )}

              {/* File List */}
              <div className="space-y-1">
                {files.map((file) => {
                  const meta = getFileMeta(file.name);
                  const isSelected = file.name === activeFileName;
                  return (
                    <div
                      key={file.name}
                    onClick={() => {
                      setActiveFileName(file.name);
                      if (!openTabs.includes(file.name)) {
                        setOpenTabs(prev => [...prev, file.name]);
                      }
                    }}
                    className={`group flex items-center justify-between px-3.5 py-2.5 rounded-xl text-[13px] font-medium cursor-pointer transition ${
                      isSelected
                          ? "bg-black/[0.04] text-foreground border border-border shadow-sm"
                          : "hover:bg-black/[0.03] text-foreground/60 hover:text-foreground border border-transparent"
                    }`}
                  >
                    <div className="flex items-center gap-2.5 truncate">
                      <meta.icon className={`h-4 w-4 shrink-0 ${meta.color}`} />
                      <span className="truncate font-mono">{file.name}</span>
                    </div>
                    <button
                      onClick={(e) => handleDeleteFile(file.name, e)}
                      className="opacity-0 group-hover:opacity-100 p-0.5 hover:bg-secondary rounded text-foreground/35 hover:text-rose-500 transition"
                      title="Delete File"
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </div>
                  );
                })}
              </div>
            </div>

            {/* Sandbox details */}
            <div className="p-5 border-t border-border bg-[#FAFAFA] space-y-2 text-xs">
              <div className="flex justify-between items-center text-foreground/45">
                <span>Compiler Server</span>
                <span className="text-emerald-500 flex items-center gap-1">
                  <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" /> Online
                </span>
              </div>
              <div className="flex justify-between items-center text-foreground/45">
                <span>Active Sandbox</span>
                <span>Piston V2 API</span>
              </div>
            </div>
          </div>

          {/* Code Editor Area & Tab Bar (Middle) */}
          <div className="flex-1 flex flex-col min-w-0 bg-[#F8F8F6]">
            {/* Tabs Header */}
            <div className="h-12 bg-card/90 border-b border-border flex items-center px-3 overflow-x-auto shrink-0 select-none scrollbar-none">
              {openTabs.map((tabName) => {
                const isTabActive = tabName === activeFileName;
                const tabMeta = getFileMeta(tabName);
                return (
                  <div
                    key={tabName}
                    onClick={() => setActiveFileName(tabName)}
                    className={`flex items-center gap-2 px-3.5 py-2 rounded-t-xl text-[13px] font-mono cursor-pointer border-t-2 transition shrink-0 ${
                      isTabActive
                        ? "bg-[#F8F8F6] text-foreground border-t-black border-x border-x-black/5"
                        : "text-foreground/45 hover:bg-secondary hover:text-foreground/70 border-t-transparent border-x border-x-transparent"
                    }`}
                  >
                    <tabMeta.icon className={`h-3.5 w-3.5 ${tabMeta.color}`} />
                    <span>{tabName}</span>
                    <button
                      onClick={(e) => handleCloseTab(tabName, e)}
                      className="p-0.5 hover:bg-secondary rounded-md text-foreground/40 hover:text-foreground transition"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                );
              })}
            </div>

            {/* Code Textarea & Gutter */}
            <div className="flex-1 flex overflow-hidden font-mono text-[15px] relative">
              {/* Line Numbers Gutter */}
              <div className="bg-card text-foreground/35 py-4 px-3.5 select-none text-right border-r border-border space-y-[2px] leading-6 shrink-0 w-14 overflow-hidden">
                {lineNumbersArray.map((num) => (
                  <div key={num} className="text-[11px]">
                    {num}
                  </div>
                ))}
              </div>

              {/* Raw Code Textarea */}
              <textarea
                ref={editorTextareaRef}
                value={activeFile.content}
                onChange={(e) => handleContentChange(e.target.value)}
                style={{ fontSize: `${fontSize}px` }}
                className="flex-1 h-full py-5 px-5 bg-[#FAFAFA] text-foreground outline-none resize-none font-mono leading-7 border-none focus:ring-0 selection:bg-black/10"
                placeholder="// Write code here..."
                spellCheck={false}
              />
            </div>

            {/* Status Footer */}
            <div className="h-9 bg-card border-t border-border px-5 flex items-center justify-between text-[11px] text-foreground/45 select-none shrink-0">
              <div className="flex items-center gap-4">
                <span className="text-foreground font-semibold uppercase">
                  {getFileMeta(activeFileName).lang}
                </span>
                <span>Lines: {lineCount}</span>
                <span>Characters: {activeFile.content.length}</span>
              </div>
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setFontSize(Math.max(10, fontSize - 1))}
                  className="hover:text-foreground transition font-mono px-1.5 bg-black/5 rounded border border-border"
                >
                  A-
                </button>
                <span className="font-mono">{fontSize}px</span>
                <button
                  onClick={() => setFontSize(Math.min(24, fontSize + 1))}
                  className="hover:text-foreground transition font-mono px-1.5 bg-black/5 rounded border border-border"
                >
                  A+
                </button>
                <span>UTF-8</span>
              </div>
            </div>
          </div>

          {/* Preview / Execution Output (Right Panel) */}
          <div className="w-[540px] bg-card border-l border-border flex flex-col shrink-0">
            {/* Header Tabs */}
            <div className="h-12 bg-card/90 border-b border-border flex items-center justify-between px-5 shrink-0">
              <div className="flex gap-2">
                <button
                  onClick={() => setTerminalTab("preview")}
                  className={`px-3.5 py-2 rounded-xl text-[12px] font-semibold transition ${
                    terminalTab === "preview"
                      ? "bg-black/[0.04] text-foreground border border-border"
                      : "text-foreground/45 hover:text-foreground"
                  }`}
                >
                  <span className="flex items-center gap-1.5">
                    <Eye className="h-3.5 w-3.5" /> HTML Preview
                  </span>
                </button>

                <button
                  onClick={() => setTerminalTab("terminal")}
                  className={`px-3.5 py-2 rounded-xl text-[12px] font-semibold transition ${
                    terminalTab === "terminal"
                      ? "bg-black/[0.04] text-foreground border border-border"
                      : "text-foreground/45 hover:text-foreground"
                  }`}
                >
                  <span className="flex items-center gap-1.5">
                    <TerminalIcon className="h-3.5 w-3.5" /> Console Execution
                  </span>
                </button>
              </div>
            </div>

            {/* Pane Container */}
            <div className="flex-1 bg-[#F8F8F6] relative overflow-hidden">
              {terminalTab === "preview" ? (
                <iframe
                  ref={iframeRef}
                  className="w-full h-full bg-card"
                  title="html-preview"
                />
              ) : (
                <div className="w-full h-full p-4 overflow-y-auto font-mono text-xs text-foreground/75 leading-5 whitespace-pre-wrap select-text bg-[#FAFAFA] selection:bg-emerald-500/20">
                  {terminalOutput}
                </div>
              )}
            </div>
          </div>
        </div>
      </main>

      {/* AI Assistant Generator Modal Panel */}
      {showAiModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/35 backdrop-blur-[2px] p-4">
          <div className="bg-card border border-border rounded-[28px] w-full max-w-3xl overflow-hidden shadow-2xl flex flex-col h-[540px]">
            {/* Modal Header */}
            <div className="px-7 py-5 bg-card border-b border-border flex justify-between items-center">
              <div className="flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-foreground/70" />
                <div>
                  <h3 className="text-[15px] font-bold text-foreground">VedaApex AI Copilot assistant</h3>
                  <p className="text-[10px] text-foreground/45 font-mono">Writing into: {activeFileName}</p>
                </div>
              </div>
              <button
                onClick={() => setShowAiModal(false)}
                className="p-1.5 hover:bg-secondary rounded-lg text-foreground/45 hover:text-foreground transition"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Messages body */}
            <div className="flex-1 p-7 overflow-y-auto space-y-4 bg-[#FAFAFA]">
              {messages.map((msg, i) => (
                <div
                  key={i}
                  className={`flex gap-3 text-xs ${msg.role === "user" ? "justify-end" : "justify-start"}`}
                >
                  {msg.role === "assistant" && (
                    <div className="w-7 h-7 rounded-full bg-black/[0.04] flex items-center justify-center shrink-0">
                      <Bot className="h-4 w-4 text-foreground/70" />
                    </div>
                  )}
                  <div
                    className={`p-3 rounded-xl max-w-[80%] leading-relaxed markdown-content ${
                      msg.role === "user"
                        ? "bg-foreground text-white font-medium"
                        : "bg-card text-foreground/75 border border-border"
                    }`}
                  >
                    <ReactMarkdown remarkPlugins={[remarkGfm]}>
                      {msg.content}
                    </ReactMarkdown>
                  </div>
                  {msg.role === "user" && (
                    <div className="w-7 h-7 rounded-full bg-black/[0.04] flex items-center justify-center shrink-0">
                      <User className="h-4 w-4" />
                    </div>
                  )}
                </div>
              ))}
              {isAiThinking && (
                <div className="flex gap-3 text-xs justify-start">
                  <div className="w-7 h-7 rounded-full bg-black/[0.04] flex items-center justify-center shrink-0 animate-pulse">
                    <Bot className="h-4 w-4 text-foreground/70" />
                  </div>
                  <div className="p-3 bg-card text-foreground/70 border border-border rounded-xl">
                    Thinking and writing source code...
                  </div>
                </div>
              )}
            </div>

            {/* Input field */}
            <div className="p-5 border-t border-border bg-card">
              <div className="relative">
                <input
                  type="text"
                  placeholder="Ask AI to write code, e.g. Write a quicksort script..."
                  value={aiPrompt}
                  onChange={(e) => setAiPrompt(e.target.value)}
                  className="w-full pl-4 pr-12 py-3.5 bg-[#FAFAFA] border border-border rounded-xl text-xs outline-none text-foreground focus:border-black/20 transition font-sans"
                  onKeyDown={(e) => e.key === "Enter" && handleAiGeneration()}
                  disabled={isAiThinking}
                />
                <button
                  onClick={handleAiGeneration}
                  disabled={isAiThinking || !aiPrompt.trim()}
                  className="absolute right-2 top-2 p-1.5 bg-foreground hover:bg-foreground/90 text-white rounded-lg disabled:opacity-50 transition"
                >
                  <SendHorizontal className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
