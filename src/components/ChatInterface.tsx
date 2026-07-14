"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import type { User } from "@supabase/supabase-js";
import {
  PenSquare,
  Search,
  Library,
  Image as ImageIcon,
  Video,
  Compass,
  Sparkles,
  ChevronDown,
  Plus,
  SlidersHorizontal,
  Mic,
  AudioLines,
  PanelLeft,
  SendHorizontal,
  X,
  Check,
  Trash2,
  LogOut,
  LogIn,
  Lock,
  Paperclip,
  Globe,
  SearchCode,
} from "lucide-react";
import Sidebar from "@/components/Sidebar";
import MessageContent from "@/components/MessageContent";
import { getClientAiSettings } from "@/lib/ai-settings";
import type { Chat, Folder, Message } from "@/types";
import {
  saveChatToSupabase,
  getChatsFromSupabase,
  deleteChatFromSupabase,
  saveFolderToSupabase,
  deleteFolderFromSupabase,
  getFoldersFromSupabase,
} from "@/lib/supabase/chat";

const HEADER_MODELS = [
  { name: "VedaApex", price: "free" },
  { name: "VedaApex Pro", price: "200" },
  { name: "VedaApex Ultra", price: "1000" },
  { name: "VedaApex Max", price: "500" }
];

const COMPOSER_MODELS = [
  { name: "Apex_2.1", price: "free" },
  { name: "Apex_2.2(Low)", price: "200" },
  { name: "Apex_2.2(High)", price: "500" },
  { name: "Apex_2.2(beta)", price: "1000" }
];

const canAccess = (plan: string | undefined, price: string) => {
  if (price === "free") return true;
  if (!plan) return false;
  if (price === "200") return ["200", "500", "1000"].includes(plan);
  if (price === "500") return ["500", "1000"].includes(plan);
  if (price === "1000") return plan === "1000";
  return false;
};

export default function ChatInterface({ initialChatId }: { initialChatId?: string }) {
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [activeChatId, setActiveChatId] = useState<string | null>(initialChatId || null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [chats, setChats] = useState<Chat[]>([]);
  const [folders, setFolders] = useState<Folder[]>([]);
  const [input, setInput] = useState("");
  const [model, setModel] = useState(COMPOSER_MODELS[0].name);
  const [headerModel, setHeaderModel] = useState(HEADER_MODELS[0].name);
  const [modelOpen, setModelOpen] = useState(false);
  const [headerModelOpen, setHeaderModelOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [plusMenuOpen, setPlusMenuOpen] = useState(false);
  const [isThinking, setIsThinking] = useState(false);
  const [toolsOpen, setToolsOpen] = useState(false);
  const [activeTool, setActiveTool] = useState<string | null>(null);
  const [listening, setListening] = useState(false);
  const [promoModalOpen, setPromoModalOpen] = useState(false);
  const [promoCode, setPromoCode] = useState("");
  const [authResolved, setAuthResolved] = useState(false);
  const [showQuickOptions, setShowQuickOptions] = useState(true);
  const clickCountRef = useRef(0);
  const lastClickRef = useRef(0);
  const fileRef = useRef<HTMLInputElement>(null);

  const handleLogoClick = () => {
    const now = Date.now();
    if (now - lastClickRef.current > 1000) clickCountRef.current = 0;
    clickCountRef.current++;
    lastClickRef.current = now;
    if (clickCountRef.current === 10) {
        setPromoModalOpen(true);
        clickCountRef.current = 0;
    }
  };

  const applyPromoCode = async () => {
    const promoMap: Record<string, string> = {
        "Aman_200": "200", "Ansh_200": "200", "Himanshu_200": "200", "Raman_200": "200", "Apex_200_2.1": "200",
        "Aman_500": "500", "Raman_500": "500", "Ansh_500": "500", "Himanshu_500": "500", "Apex_500_2.2": "500",
        "Aman_1000": "1000", "Raman_1000": "1000", "Ansh_1000": "1000", "Himanshu_1000": "1000", "Apex_10001_2.2": "1000"
    };
    
    const code = promoCode.trim();
    const newPlan = promoMap[code];
    
    if (newPlan && user) {
        const { data, error } = await supabase.auth.updateUser({
          data: { plan: newPlan }
        });
        
        if (error) {
            console.error("Supabase update error:", error);
            alert("Error: " + error.message);
        } else {
            // Update local user state immediately
            setUser(prev => prev ? { 
                ...prev, 
                user_metadata: { ...prev.user_metadata, plan: newPlan } 
            } : null);
            
            alert("Plan upgraded successfully!");
            setPromoModalOpen(false);
            setPromoCode("");
        }
    } else {
        alert("Invalid promo code");
    }
  };

  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Listen to browser Back/Forward navigation
  useEffect(() => {
    const handlePopState = () => {
      const path = window.location.pathname;
      const match = path.match(/^\/c\/([^/]+)$/);
      if (match) {
        setActiveChatId(match[1]);
      } else {
        setActiveChatId(null);
      }
    };

    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  // Load messages when activeChatId changes or chats load
  useEffect(() => {
    if (activeChatId && chats.length > 0) {
      const activeChat = chats.find(c => c.id === activeChatId);
      if (activeChat) {
        setMessages(activeChat.messages);
      }
    } else if (!activeChatId) {
      setMessages([]);
    }
  }, [activeChatId, chats]);

  // Monitor auth state
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setUser(data.session?.user ?? null);
      setAuthResolved(true);
    });
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_e, session) => {
      setUser(session?.user ?? null);
      setAuthResolved(true);
    });
    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (mounted && authResolved && !user) {
      router.replace("/login");
    }
  }, [mounted, authResolved, user, router]);

  // Load state from localStorage or Supabase
  useEffect(() => {
    let active = true;

    async function loadData() {
      if (user) {
        try {
          const [dbChats, dbFolders] = await Promise.all([
            getChatsFromSupabase().catch(() => []),
            getFoldersFromSupabase().catch(() => [])
          ]);

          if (!active) return;

          // Migrate local storage chats to supabase if supabase is empty
          const savedChats = localStorage.getItem("apex_chats_v2");
          const savedFolders = localStorage.getItem("apex_folders");

          let finalChats = dbChats;
          let finalFolders = dbFolders;

          if (dbChats.length === 0 && savedChats) {
            try {
              const localChats = JSON.parse(savedChats) as Chat[];
              if (localChats.length > 0) {
                await Promise.all(localChats.map(c => saveChatToSupabase(c).catch(console.error)));
                finalChats = localChats;
              }
            } catch (e) {
              console.error("Failed to migrate local chats", e);
            }
          }

          if (dbFolders.length === 0 && savedFolders) {
            try {
              const localFolders = JSON.parse(savedFolders) as Folder[];
              if (localFolders.length > 1 || (localFolders.length === 1 && localFolders[0].name !== ":C")) {
                await Promise.all(localFolders.map(f => saveFolderToSupabase(f).catch(console.error)));
                finalFolders = localFolders;
              }
            } catch (e) {
              console.error("Failed to migrate local folders", e);
            }
          }

          // Ensure default folder :C exists
          if (finalFolders.length === 0) {
            const defaultFolder = { id: "folder-c", name: ":C" };
            finalFolders = [defaultFolder];
            await saveFolderToSupabase(defaultFolder).catch(console.error);
          }

          setChats(finalChats);
          setFolders(finalFolders);
        } catch (e) {
          console.error("Failed to fetch data from Supabase", e);
          loadFromLocalStorage();
        }
      } else {
        loadFromLocalStorage();
      }
    }

    function loadFromLocalStorage() {
      const savedChats = localStorage.getItem("apex_chats_v2");
      const savedFolders = localStorage.getItem("apex_folders");
      
      if (savedChats) {
        try {
          setChats(JSON.parse(savedChats));
        } catch (e) {
          console.error("Failed to load chats", e);
        }
      } else {
        setChats([]);
      }
      
      if (savedFolders) {
        try {
          setFolders(JSON.parse(savedFolders));
        } catch (e) {
          console.error("Failed to load folders", e);
        }
      } else {
        const defaultFolder = { id: "folder-c", name: ":C" };
        setFolders([defaultFolder]);
        localStorage.setItem("apex_folders", JSON.stringify([defaultFolder]));
      }
    }

    loadData();

    return () => {
      active = false;
    };
  }, [user]);

  // Backup saves to localStorage on local state changes
  useEffect(() => {
    if (chats.length > 0) {
      localStorage.setItem("apex_chats_v2", JSON.stringify(chats));
    }
  }, [chats]);

  useEffect(() => {
    if (folders.length > 0) {
      localStorage.setItem("apex_folders", JSON.stringify(folders));
    }
  }, [folders]);

  function openChat(id: string | null) {
    setActiveChatId(id);
    if (id) {
      window.history.pushState(null, "", `/c/${id}`);
    } else {
      window.history.pushState(null, "", "/");
    }
  }

  function newChat() {
    setActiveChatId(null);
    setInput("");
    setShowQuickOptions(true);
    window.history.pushState(null, "", "/");
  }

  async function createFolder(name: string) {
    const newFolder: Folder = { id: Date.now().toString(), name };
    setFolders([...folders, newFolder]);
    if (user) {
      await saveFolderToSupabase(newFolder).catch(console.error);
    }
  }

  async function deleteFolder(id: string) {
    setFolders(folders.filter(f => f.id !== id));
    const updatedChats = chats.map(c => c.folderId === id ? { ...c, folderId: undefined } : c);
    setChats(updatedChats);
    
    if (user) {
      await deleteFolderFromSupabase(id).catch(console.error);
      // Update orphaned chats in database to have no folder
      const orphanedChats = updatedChats.filter(c => c.folderId === undefined);
      await Promise.all(orphanedChats.map(c => saveChatToSupabase(c).catch(console.error)));
    }
  }

  async function deleteChat(id: string) {
    setChats(chats.filter(c => c.id !== id));
    if (activeChatId === id) {
      setActiveChatId(null);
      setMessages([]);
    }
    if (user) {
      await deleteChatFromSupabase(id).catch(console.error);
    }
  }

  async function renameChat(id: string, newName: string) {
    const updatedChats = chats.map(c => c.id === id ? { ...c, name: newName } : c);
    setChats(updatedChats);
    const targetChat = updatedChats.find(c => c.id === id);
    if (targetChat && user) {
      await saveChatToSupabase(targetChat).catch(console.error);
    }
  }

  async function renameFolder(id: string, newName: string) {
    const updatedFolders = folders.map(f => f.id === id ? { ...f, name: newName } : f);
    setFolders(updatedFolders);
    const targetFolder = updatedFolders.find(f => f.id === id);
    if (targetFolder && user) {
      await saveFolderToSupabase(targetFolder).catch(console.error);
    }
  }

  async function moveChatToFolder(chatId: string, folderId?: string) {
    const updatedChats = chats.map(c => c.id === chatId ? { ...c, folderId } : c);
    setChats(updatedChats);
    const targetChat = updatedChats.find(c => c.id === chatId);
    if (targetChat && user) {
      await saveChatToSupabase(targetChat).catch(console.error);
    }
  }

  function generateName(text: string) {
    // Basic automatic name generation
    const clean = text.trim().split("\n")[0];
    return clean.length > 30 ? clean.slice(0, 27) + "..." : clean;
  }

  async function send() {
    const text = input.trim();
    if (!text) return;

    const userMsg: Message = { role: "user", text };
    
    // Immediate UI update
    setMessages(prev => [...prev, userMsg]);
    setInput("");
    setShowQuickOptions(false);
    setIsThinking(true); // Start thinking animation
    setToolsOpen(false); // Close tools menu on send

    let assistantText = "AI Brain is unavailable right now.";

    const getAccuracy = (plan: string | undefined) => {
      if (!plan || plan === "free") return "50%";
      if (plan === "200") return "75%";
      if (plan === "500") return "90%";
      if (plan === "1000") return "100%";
      return "50%";
    };

    const { data: sessionData } = await supabase.auth.getSession();
    const token = sessionData.session?.access_token;
    
    const headers: Record<string, string> = { 
        "Content-Type": "application/json" 
    };
    if (token) {
        headers["Authorization"] = `Bearer ${token}`;
    }

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers,
        body: JSON.stringify({ 
          message: text, 
          chat_id: activeChatId, 
          model,
          intent: "general",
          responseMode: "structured",
          accuracy: getAccuracy(user?.user_metadata?.plan),
          system_prompt: getClientAiSettings().systemPrompt,
        }),
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data?.error ?? "AI Brain request failed");
      }

      assistantText =
        typeof data?.assistant_response === "string" && data.assistant_response.trim().length > 0
          ? data.assistant_response
          : typeof data?.response === "string" && data.response.trim().length > 0
            ? data.response
            : data?.quotaExceeded
              ? "AI usage is exhausted right now. Please try again later."
              : "AI Brain returned an empty response.";
    } catch (error) {
      console.error("Failed to send chat message", error);
      if (error instanceof Error && error.message) {
        assistantText = error.message;
      }
    }

    setIsThinking(false); // Stop thinking animation
    const assistantMsg: Message = { role: "assistant", text: assistantText };
    const nextMessages = [...messages, userMsg, assistantMsg];
    setMessages(nextMessages);

    if (!activeChatId) {
      const newId = Date.now().toString();
      const defaultFolder = folders.find(f => f.name === ":C")?.id;
      const newChatObj: Chat = {
        id: newId,
        name: generateName(text),
        messages: nextMessages,
        createdAt: Date.now(),
        folderId: defaultFolder
      };
      setChats([newChatObj, ...chats]);
      setActiveChatId(newId);
      window.history.pushState(null, "", `/c/${newId}`);
      if (user) {
        await saveChatToSupabase(newChatObj).catch(console.error);
      }
    } else {
      const currentChat = chats.find(c => c.id === activeChatId);
      if (currentChat) {
        const updatedChat: Chat = {
          ...currentChat,
          messages: nextMessages,
        };
        setChats(chats.map(c => c.id === activeChatId ? updatedChat : c));
        if (user) {
          await saveChatToSupabase(updatedChat).catch(console.error);
        }
      }
    }
  }

  const greeting = useMemo(() => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good morning";
    if (hour < 18) return "Good afternoon";
    return "Good evening";
  }, []);

  const displayName = useMemo(() => {
    if (!user) return "User";
    return user.user_metadata?.full_name || user.email?.split("@")[0] || "User";
  }, [user]);

  return (
    <div className="h-screen w-full">
      <div className="flex h-full w-full overflow-hidden bg-background">
        <Sidebar
          sidebarOpen={sidebarOpen}
          setSidebarOpen={setSidebarOpen}
          activeTool={activeTool}
          setActiveTool={setActiveTool}
          newChat={newChat}
          activeChatId={activeChatId}
          setActiveChat={openChat}
          chats={chats}
          deleteChat={deleteChat}
          renameChat={renameChat}
          onLogoClick={handleLogoClick}
        />

        {/* Main */}
        <main className="relative flex flex-1 flex-col">
          {/* Chat header */}
          <div className="relative flex items-center justify-between px-6 pt-5">
            <div className="flex items-center gap-8">
                {!sidebarOpen && (
                <button
                    onClick={() => setSidebarOpen(true)}
                    className="rounded-md p-1.5 text-foreground/60 hover:bg-secondary"
                    aria-label="Show sidebar"
                >
                    <PanelLeft className="h-[18px] w-[18px]" />
                </button>
                )}
                {/* Header Model Selector */}
                <div className="relative">
                    <button
                        onClick={() => setHeaderModelOpen(!headerModelOpen)}
                        className="flex items-center gap-2 text-[15px] font-medium text-foreground/80 hover:text-foreground"
                    >
                        {headerModel}
                        <ChevronDown className="h-4 w-4 text-foreground/55" />
                    </button>
                    {headerModelOpen && (
                        <div className="absolute left-0 top-8 z-20 w-48 rounded-lg border border-border bg-card p-1 shadow-lg">
                            {HEADER_MODELS.map((m) => {
                                const allowed = canAccess(user?.user_metadata?.plan, m.price);
                                return (
                                    <button
                                        key={m.name}
                                        onClick={() => {
                                            if (allowed) {
                                                setHeaderModel(m.name);
                                                setHeaderModelOpen(false);
                                            } else {
                                                router.push("/upgrade");
                                            }
                                        }}
                                        className="flex w-full items-center justify-between rounded-md px-3 py-2 text-sm hover:bg-secondary"
                                    >
                                        {m.name}
                                        {!allowed && <Lock className="h-3 w-3 text-foreground/40" />}
                                        {headerModel === m.name && allowed && <Check className="h-4 w-4 text-foreground/70" />}
                                    </button>
                                );
                            })}
                        </div>
                    )}
                </div>
            </div>
            
            <Link href="/upgrade" className="px-4 py-1.5 bg-gradient-to-r from-primary to-primary/80 text-primary-foreground text-sm font-semibold rounded-full shadow hover:opacity-90 transition-all">
                Upgrade
            </Link>
          </div>

          {/* Center area */}
          <div className="flex flex-1 flex-col items-center px-6">
            {messages.length === 0 ? (
              <div className="flex w-full max-w-[720px] items-center justify-center py-20">
                <h1 className="text-center text-[28px] font-medium tracking-tight text-foreground/85 md:text-[32px]">
                  {greeting}, {displayName}
                </h1>
              </div>
            ) : (
              <div className="flex-1 w-full max-w-[720px] space-y-4 overflow-y-auto py-6">
                {messages.map((m, i) => (
                  <div
                    key={i}
                    className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}
                  >
                    <div
                      className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-[15px] ${
                        m.role === "user" ? "bg-secondary text-foreground" : "text-foreground/85"
                      }`}
                    >
                      {m.role === "assistant" ? (
                        <MessageContent
                          text={m.text}
                          onSendPrompt={(prompt) => {
                            setInput(prompt);
                            setTimeout(() => {
                              const textarea = document.querySelector<HTMLInputElement>(
                                'input[placeholder*="Ask"]',
                              );
                              textarea?.focus();
                            }, 0);
                          }}
                        />
                      ) : (
                        <div className="markdown-content">
                          <ReactMarkdown remarkPlugins={[remarkGfm]}>
                            {m.text}
                          </ReactMarkdown>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
                {isThinking && (
                  <div className="flex justify-start">
                    <div className="rounded-2xl px-4 py-2.5 text-[15px] bg-secondary text-foreground/50 animate-pulse">
                      Thinking...
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Composer */}
            <div className="w-full max-w-[720px] pb-10 pt-5">
              {activeTool && (
                <div className="mb-2 inline-flex items-center gap-2 rounded-full bg-secondary px-3 py-1 text-xs text-foreground/70">
                  {activeTool}
                  <button onClick={() => setActiveTool(null)} aria-label="Clear tool">
                    <X className="h-3 w-3" />
                  </button>
                </div>
              )}
              <div className="rounded-3xl border border-border bg-card px-5 py-4 shadow-[0_10px_30px_-12px_rgba(60,50,40,0.12)]">
                <div className="flex flex-col gap-2">
                  <input
                    value={input}
                    onChange={(e) => {
                      setInput(e.target.value);
                      if (e.target.value.trim()) {
                        setShowQuickOptions(false);
                      } else if (!messages.length) {
                        setShowQuickOptions(true);
                      }
                    }}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && !e.shiftKey) {
                        e.preventDefault();
                        send();
                      }
                    }}
                    className="w-full bg-transparent text-[15px] text-foreground placeholder:text-foreground/45 focus:outline-none"
                    placeholder={activeTool ? `Ask in ${activeTool}...` : "Ask anything"}
                  />
                </div>
                <div className="mt-3 flex items-center justify-between">
                  <div className="relative flex items-center gap-1">
                    <input
                      ref={fileRef}
                      type="file"
                      className="hidden"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) setInput((v) => `${v} [${f.name}]`.trim());
                      }}
                    />
                    <div className="relative">
                      <button
                        onClick={() => {
                          setPlusMenuOpen((o) => !o);
                          setToolsOpen(false);
                        }}
                        className="rounded-full p-2 text-foreground/60 hover:bg-secondary"
                        aria-label="Add content"
                      >
                        <Plus className="h-[18px] w-[18px]" />
                      </button>
                      {plusMenuOpen && (
                        <div className="absolute bottom-12 left-0 z-20 w-56 rounded-xl border border-border bg-card p-1 shadow-xl animate-in fade-in zoom-in-95 duration-200">
                          {[
                            { name: "Attach File", icon: <Paperclip className="h-4 w-4" />, action: () => fileRef.current?.click() },
                            { name: "Image Generation", icon: <ImageIcon className="h-4 w-4" />, action: () => router.push("/image-generator") },
                            { name: "Recent Files", icon: <Library className="h-4 w-4" />, action: () => router.push("/recent-files") },
                            { name: "Web Search", icon: <Globe className="h-4 w-4" />, action: () => setActiveTool("Web Search") },
                            { name: "Deep Search", icon: <SearchCode className="h-4 w-4" />, action: () => {
                              const plan = user?.user_metadata?.plan || "free";
                              if (["ultra", "max"].includes(plan)) {
                                setActiveTool("Deep Search");
                              } else {
                                router.push("/upgrade");
                              }
                            }, locked: !["ultra", "max"].includes(user?.user_metadata?.plan || "") }
                          ].map((item) => (
                            <button
                              key={item.name}
                              onClick={() => {
                                item.action();
                                setPlusMenuOpen(false);
                              }}
                              className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-sm hover:bg-secondary text-foreground/80 hover:text-foreground transition-colors"
                            >
                              <div className="flex items-center gap-2">
                                {item.icon}
                                {item.name}
                              </div>
                              {item.locked && <Lock className="h-3 w-3 text-foreground/40" />}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                    <button
                      onClick={() => setToolsOpen((o) => !o)}
                      className="flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm text-foreground/70 hover:bg-secondary"
                    >
                      <SlidersHorizontal className="h-4 w-4" />
                      Tools
                    </button>
                    {toolsOpen && (
                      <div className="absolute bottom-12 left-10 z-20 w-44 rounded-lg border border-border bg-card p-1 shadow-lg">
                        {["Image", "Video", "PPT", "KodiXapex", "Explore Apex"].map((t) => (
                          <button
                            key={t}
                            onClick={() => {
                              if (t === "Explore Apex") {
                                router.push("/explore-vedas");
                              } else if (t === "Image") {
                                router.push("/image-generator");
                              } else if (t === "Video") {
                                router.push("/video-generator");
                              } else if (t === "PPT") {
                                router.push("/ppt-generator");
                              } else {
                                setActiveTool(t);
                              }
                              setToolsOpen(false);
                            }}
                            className="block w-full rounded-md px-3 py-2 text-left text-sm hover:bg-secondary"
                          >
                            {t}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    {/* Model Selector in Composer */}
                    <div className="relative">
                        <button 
                            onClick={() => setModelOpen(!modelOpen)}
                            className="flex items-center gap-1.5 px-3 py-1.5 text-sm bg-secondary rounded-full text-foreground/70 hover:bg-secondary/80"
                        >
                            {model}
                            <ChevronDown className="h-3 w-3" />
                        </button>
                        {modelOpen && (
                            <div className="absolute bottom-10 right-0 z-20 w-48 rounded-lg border border-border bg-card p-1 shadow-lg">
                                {COMPOSER_MODELS.map((m) => {
                                    const allowed = canAccess(user?.user_metadata?.plan, m.price);
                                    return (
                                        <button
                                            key={m.name}
                                            onClick={() => {
                                                if (allowed) {
                                                    setModel(m.name);
                                                    setModelOpen(false);
                                                } else {
                                                    router.push("/upgrade");
                                                }
                                            }}
                                            className="flex w-full items-center justify-between rounded-md px-3 py-2 text-sm hover:bg-secondary"
                                        >
                                            {m.name}
                                            {!allowed && <Lock className="h-3 w-3 text-foreground/40" />}
                                            {model === m.name && allowed && <Check className="h-4 w-4 text-foreground/70" />}
                                        </button>
                                    );
                                })}
                            </div>
                        )}
                    </div>
                    
                    <button
                      onClick={() => setListening((l) => !l)}
                      className={`rounded-full p-2 hover:bg-secondary ${listening ? "text-red-500" : "text-foreground/55"}`}
                      aria-label="Voice input"
                    >
                      <Mic className="h-[18px] w-[18px]" />
                    </button>
                    {input.trim() ? (
                      <button
                        onClick={send}
                        className="rounded-full bg-foreground p-2 text-white hover:opacity-90"
                        aria-label="Send"
                      >
                        <SendHorizontal className="h-[18px] w-[18px]" />
                      </button>
                    ) : (
                      <button
                        onClick={() => alert("Voice mode")}
                        className="rounded-full border border-border p-2 text-foreground/70 hover:bg-secondary"
                        aria-label="Audio mode"
                      >
                        <AudioLines className="h-[18px] w-[18px]" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </main>
        {promoModalOpen && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
                <div className="w-80 rounded-xl bg-card p-6 shadow-xl">
                    <h2 className="mb-4 text-lg font-semibold">Enter Promo Code</h2>
                    <input
                        value={promoCode}
                        onChange={(e) => setPromoCode(e.target.value)}
                        className="mb-4 w-full rounded border p-2"
                        placeholder="Enter code"
                    />
                    <div className="flex justify-end gap-2">
                        <button onClick={() => setPromoModalOpen(false)} className="px-3 py-1 text-sm">Cancel</button>
                        <button onClick={applyPromoCode} className="rounded bg-black px-3 py-1 text-sm text-white">Apply</button>
                    </div>
                </div>
            </div>
        )}
      </div>
    </div>
  );
}
