"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { MOCK_AI_RESPONSES } from "@/lib/mock-data";
import { chat } from "@/lib/api";
import ChatSuggestedTracks from "@/components/ChatSuggestedTracks";
import { useAuth } from "@/contexts/AuthContext";

type Message = { role: "user" | "ai"; text: string };

interface ChatSession {
  id: string;
  title: string;
  createdAt: number;
  messages: Message[];
}

const SUGGESTIONS = [
  { icon: "🎧", label: "Recommend songs for my mood", text: "Recommend songs based on how I'm feeling right now" },
  { icon: "☀️", label: "Music for sunny weather", text: "What music goes well with sunny weather?" },
  { icon: "🌙", label: "Relaxing night vibes", text: "I need relaxing music for a quiet night" },
  { icon: "🤖", label: "Surprise me with AI picks", text: "Surprise me with your top music recommendations" },
  { icon: "🌧️", label: "Rainy day playlist", text: "Suggest a playlist for a rainy day" },
  { icon: "🏃", label: "Workout energy boost", text: "Energetic songs for my workout" },
  { icon: "📖", label: "Chill focus music", text: "Chill lo-fi or ambient for focus and work" },
  { icon: "🎉", label: "Party bangers", text: "Upbeat party music recommendations" },
];

const STORAGE_PREFIX = "skyvibe-chat-sessions-";
const OLD_STORAGE_KEY = "music-weather-ai-chat-history";
const MAX_SESSIONS = 50;
const MAX_MESSAGES_PER_SESSION = 100;

function getStorageKey(userEmail: string | undefined): string {
  return `${STORAGE_PREFIX}${userEmail ? encodeURIComponent(userEmail) : "anon"}`;
}

function loadSessions(userEmail: string | undefined): ChatSession[] {
  if (typeof window === "undefined") return [];
  try {
    const key = getStorageKey(userEmail);
    const s = localStorage.getItem(key);
    if (s) {
      const parsed = JSON.parse(s) as ChatSession[];
      if (Array.isArray(parsed)) return parsed;
    }
    const old = localStorage.getItem(OLD_STORAGE_KEY);
    if (old) {
      const msgs = JSON.parse(old) as Message[];
      if (Array.isArray(msgs) && msgs.length > 0) {
        const title = msgs[0]?.role === "user" ? msgs[0].text.slice(0, 40) : "Previous chat";
        const session: ChatSession = { id: crypto.randomUUID(), title, createdAt: Date.now(), messages: msgs };
        return [session];
      }
    }
  } catch {
    /* ignore */
  }
  return [];
}

function saveSessions(userEmail: string | undefined, sessions: ChatSession[]) {
  if (typeof window === "undefined") return;
  try {
    const key = getStorageKey(userEmail);
    const trimmed = sessions.slice(0, MAX_SESSIONS).map((s) => ({
      ...s,
      messages: s.messages.slice(-MAX_MESSAGES_PER_SESSION),
    }));
    localStorage.setItem(key, JSON.stringify(trimmed));
  } catch {
    /* ignore */
  }
}

function formatDate(ts: number): string {
  const d = new Date(ts);
  const now = new Date();
  const diff = now.getTime() - d.getTime();
  if (diff < 86400000) return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  if (diff < 604800000) return d.toLocaleDateString([], { weekday: "short" });
  return d.toLocaleDateString([], { month: "short", day: "numeric" });
}

function isApiError(text: string): boolean {
  const t = text.toLowerCase();
  return t.includes("429") || t.includes("resource_exhausted") || t.includes("quota exceeded");
}

function isRecommendationResponse(text: string): boolean {
  const t = text.toLowerCase();
  return (
    /\b(recommend|suggest|try|check out|here are|would recommend|go for|perfect for)\b/.test(t) ||
    /\b(lo-fi|pop|jazz|indie|acoustic|edm|ambient)\b/.test(t)
  );
}

function IconSend() {
  return (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
    </svg>
  );
}
function IconSparkles() {
  return (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
    </svg>
  );
}
function IconMusic() {
  return (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2z" />
    </svg>
  );
}
function IconHistory() {
  return (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
  );
}
function IconPlus() {
  return (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
    </svg>
  );
}

export default function ChatPage() {
  const { user } = useAuth();
  const userEmail = user?.email;
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [apiError, setApiError] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const activeSession = sessions.find((s) => s.id === activeId);
  const messages = activeSession?.messages ?? [];

  useEffect(() => {
    const loadedSessions = loadSessions(userEmail);
    setSessions(loadedSessions);
    if (loadedSessions.length > 0) {
      setActiveId(loadedSessions[0].id);
    } else {
      const newId = crypto.randomUUID();
      setSessions([{ id: newId, title: "New chat", createdAt: Date.now(), messages: [] }]);
      setActiveId(newId);
    }
    setLoaded(true);
  }, [userEmail]);

  useEffect(() => {
    if (!loaded) return;
    saveSessions(userEmail, sessions);
  }, [sessions, loaded, userEmail]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, isTyping]);

  const updateSession = useCallback((id: string, updater: (s: ChatSession) => ChatSession) => {
    setSessions((prev) => prev.map((s) => (s.id === id ? updater(s) : s)));
  }, []);

  const newChat = () => {
    const newId = crypto.randomUUID();
    const newSession: ChatSession = { id: newId, title: "New chat", createdAt: Date.now(), messages: [] };
    setSessions((prev) => [newSession, ...prev]);
    setActiveId(newId);
  };

  const clearSession = (id: string) => {
    setSessions((prev) => prev.filter((s) => s.id !== id));
    if (activeId === id) {
      const rest = sessions.filter((s) => s.id !== id);
      setActiveId(rest[0]?.id ?? null);
      if (rest.length === 0) newChat();
    }
  };

  const sendMessage = async (textOverride?: string) => {
    const text = (textOverride ?? input).trim();
    if (!text) return;

    const currentId = activeId;
    if (!currentId) return;

    const userMsg: Message = { role: "user", text };
    updateSession(currentId, (s) => ({
      ...s,
      title: s.messages.length === 0 ? text.slice(0, 50) + (text.length > 50 ? "…" : "") : s.title,
      messages: [...s.messages, userMsg],
    }));
    setInput("");
    setIsTyping(true);
    setApiError(false);

    const currentMsgs = activeSession?.messages ?? [];
    const history = [...currentMsgs, userMsg].map((m) => ({ role: m.role, text: m.text }));

    try {
      let response = await chat({ message: text, conversation_history: history });
      if (isApiError(response)) {
        setApiError(true);
        response = MOCK_AI_RESPONSES[Math.floor(Math.random() * MOCK_AI_RESPONSES.length)];
      }
      updateSession(currentId, (s) => ({
        ...s,
        messages: [...s.messages, { role: "ai", text: response }],
      }));
    } catch {
      setApiError(true);
      const fallback = MOCK_AI_RESPONSES[Math.floor(Math.random() * MOCK_AI_RESPONSES.length)];
      updateSession(currentId, (s) => ({
        ...s,
        messages: [...s.messages, { role: "ai", text: fallback }],
      }));
    } finally {
      setIsTyping(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <div className="fixed inset-0 top-20 left-0 right-0 bottom-0 flex w-full h-[calc(100vh-5rem)] bg-sky-midnight z-10">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-1/2 -left-1/4 w-1/2 h-full bg-gradient-to-br from-sky-day/10 via-transparent to-transparent rounded-full blur-3xl animate-pulse" />
        <div className="absolute -bottom-1/2 -right-1/4 w-1/2 h-full bg-gradient-to-tl from-weather-night/10 via-transparent to-transparent rounded-full blur-3xl animate-pulse" style={{ animationDelay: "1s" }} />
      </div>

      {/* History sidebar */}
      <AnimatePresence>
        {sidebarOpen && (
          <motion.aside
            initial={{ width: 0, opacity: 0 }}
            animate={{ width: 280, opacity: 1 }}
            exit={{ width: 0, opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="flex-shrink-0 border-r border-sky-day/10 bg-sky-night/40 backdrop-blur-sm overflow-hidden z-10 flex flex-col"
          >
            <div className="p-4 border-b border-sky-day/10">
              <div className="flex items-center justify-between mb-3">
                <span className="flex items-center gap-2 text-sm font-medium text-weather-cloud/90">
                  <IconHistory />
                  Chat history
                </span>
                <button
                  onClick={() => setSidebarOpen(false)}
                  className="text-weather-cloud/60 hover:text-white p-1 rounded"
                  aria-label="Close sidebar"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
              {user && (
                <p className="text-xs text-weather-cloud/70 mb-2">
                  Linked to {user.email.split("@")[0]}
                </p>
              )}
              <motion.button
                whileHover={{ scale: 1.01 }}
                whileTap={{ scale: 0.99 }}
                onClick={newChat}
                className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-gradient-to-r from-weather-sunny/30 to-sky-day/20 border border-sky-day/20 text-weather-sunny font-medium text-sm"
              >
                <IconPlus />
                New chat
              </motion.button>
            </div>
            <div className="flex-1 overflow-y-auto py-2" style={{ scrollbarWidth: "thin" }}>
              {sessions.map((s) => (
                <motion.button
                  key={s.id}
                  whileHover={{ backgroundColor: "rgba(56,189,248,0.1)" }}
                  onClick={() => setActiveId(s.id)}
                  className={`w-full text-left px-4 py-2.5 mx-2 rounded-xl mb-1 transition-colors ${
                    activeId === s.id
                      ? "bg-sky-day/20 border border-weather-sunny/30 text-white"
                      : "text-weather-cloud/90 hover:bg-sky-day/5"
                  }`}
                >
                  <p className="text-sm truncate font-medium">{s.title || "New chat"}</p>
                  <p className="text-xs text-weather-cloud/60 mt-0.5">{formatDate(s.createdAt)}</p>
                </motion.button>
              ))}
            </div>
          </motion.aside>
        )}
      </AnimatePresence>

      {!sidebarOpen && (
        <button
          onClick={() => setSidebarOpen(true)}
          className="absolute left-4 top-4 z-20 flex items-center gap-2 px-3 py-2 rounded-lg bg-sky-night/60 border border-sky-day/20 text-weather-cloud/90 hover:text-white text-sm"
        >
          <IconHistory />
          History
        </button>
      )}

      {/* Main chat */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="flex-shrink-0 flex items-center justify-between px-6 py-4 border-b border-sky-day/10 bg-sky-night/60 backdrop-blur-sm z-10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-sky-day/40 via-weather-sunny/30 to-weather-night/20 flex items-center justify-center border border-sky-day/20">
              <IconMusic />
            </div>
            <div>
              <h1 className="text-lg font-semibold">SkyVibe</h1>
              <p className="text-xs text-weather-cloud/80">Music • Mood • Weather</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Link
              href="/weather-mood"
              className="text-sm text-weather-cloud/80 hover:text-weather-sunny transition-colors px-3 py-2 rounded-lg hover:bg-sky-day/10"
            >
              Weather & Mood
            </Link>
            {messages.length > 0 && activeId && (
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => clearSession(activeId)}
                className="text-sm text-weather-cloud/80 hover:text-white transition-colors px-4 py-2 rounded-lg hover:bg-sky-day/10 border border-sky-day/10"
              >
                Clear
              </motion.button>
            )}
          </div>
        </header>

        {apiError && (
          <div className="flex-shrink-0 px-6 py-2 bg-amber-500/10 border-b border-amber-500/20 text-amber-300/90 text-sm">
            SkyVibe service limited. Showing smart recommendations.
          </div>
        )}

        <div
          ref={scrollRef}
          className="flex-1 overflow-y-auto overflow-x-hidden px-4 md:px-8 py-8"
          style={{ scrollbarWidth: "thin" }}
        >
          <div className="max-w-3xl mx-auto">
            {messages.length === 0 && !isTyping && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4 }}
                className="flex flex-col items-center justify-center min-h-[50vh] text-center"
              >
                <motion.div
                  initial={{ scale: 0.9, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ delay: 0.1, duration: 0.3 }}
                  className="w-20 h-20 rounded-2xl bg-gradient-to-br from-sky-day/30 via-weather-sunny/20 to-weather-night/20 border border-sky-day/20 flex items-center justify-center mb-8 shadow-glow-moon"
                >
                  <IconSparkles />
                </motion.div>
                <h2 className="text-2xl font-semibold mb-2">How can I help you today?</h2>
                <p className="text-weather-cloud/80 text-sm mb-10 max-w-md">Tell me your mood, the weather, or what you&apos;re doing—I&apos;ll recommend music that fits.</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full max-w-2xl">
                  {SUGGESTIONS.map((item, i) => (
                    <motion.button
                      key={item.label}
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.15 + i * 0.03 }}
                      whileHover={{ scale: 1.02, y: -2 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => sendMessage(item.text)}
                      className="group flex items-center gap-4 px-5 py-4 rounded-2xl bg-sky-night/40 hover:bg-sky-day/10 border border-sky-day/20 hover:border-weather-sunny/40 text-left transition-all duration-200"
                    >
                      <span className="text-2xl">{item.icon}</span>
                      <span className="text-sm text-weather-cloud/90 group-hover:text-white font-medium">{item.label}</span>
                    </motion.button>
                  ))}
                </div>
              </motion.div>
            )}

            <AnimatePresence>
              {messages.map((msg, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.25 }}
                  className={`flex gap-4 mb-8 ${msg.role === "user" ? "flex-row-reverse" : ""}`}
                >
                  {msg.role === "ai" && (
                    <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-weather-night/40 to-sky-day/20 border border-sky-day/20 flex items-center justify-center shrink-0 text-sky-day">
                      <IconSparkles />
                    </div>
                  )}
                  <div
                    className={`max-w-[85%] md:max-w-[80%] ${
                      msg.role === "user"
                        ? "bg-weather-sunny text-sky-midnight rounded-2xl rounded-tr-md px-5 py-3.5 shadow-glow-sun"
                        : "bg-sky-night/60 border border-sky-day/20 rounded-2xl rounded-tl-md px-5 py-3.5"
                    }`}
                  >
                    <p className="text-[15px] leading-relaxed whitespace-pre-wrap">{msg.text}</p>
                    {msg.role === "ai" && isRecommendationResponse(msg.text) && (
                      <ChatSuggestedTracks messageText={msg.text} />
                    )}
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>

            {isTyping && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex gap-4 mb-8"
              >
                <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-ai/30 to-spotify/10 border border-white/10 flex items-center justify-center shrink-0 text-ai">
                  <IconSparkles />
                </div>
                <div className="px-5 py-4 rounded-2xl rounded-tl-md bg-sky-night/60 border border-sky-day/20">
                  <div className="flex gap-1.5">
                    <span className="w-2 h-2 bg-weather-sunny rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
                    <span className="w-2 h-2 bg-weather-sunny rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
                    <span className="w-2 h-2 bg-weather-sunny rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
                  </div>
                </div>
              </motion.div>
            )}
          </div>
        </div>

        <div className="flex-shrink-0 px-4 md:px-8 py-6 pb-20 bg-gradient-to-t from-sky-midnight/95 to-transparent border-t border-sky-day/10">
          <div className="max-w-3xl mx-auto flex gap-3 items-end">
            <div className="flex-1 relative">
              <textarea
                ref={textareaRef}
                value={input}
                onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => {
                  setInput(e.target.value);
                  const el = e.target;
                  el.style.height = "auto";
                  el.style.height = `${Math.min(el.scrollHeight, 128)}px`;
                }}
                onKeyDown={handleKeyDown}
                placeholder="Tell me how you feel and I'll recommend music…"
                rows={1}
                className="w-full px-5 py-3.5 pr-14 rounded-2xl bg-sky-night/50 border border-sky-day/20 focus:border-weather-sunny focus:outline-none focus:ring-2 focus:ring-weather-sunny/30 placeholder-weather-cloud/60 text-[15px] resize-none min-h-[52px] max-h-32 transition-all overflow-hidden"
              />
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => sendMessage()}
                disabled={!input.trim() || isTyping}
                className="absolute right-2 bottom-2.5 p-2 rounded-xl bg-weather-sunny text-sky-midnight disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:scale-100"
              >
                <IconSend />
              </motion.button>
            </div>
          </div>
          <p className="text-center text-[11px] text-weather-cloud/60 mt-2">
            Enter to send • Shift+Enter for new line
          </p>
        </div>
      </div>
    </div>
  );
}
