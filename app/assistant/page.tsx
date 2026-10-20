"use client";

import { useCallback, useEffect, useState } from "react";
import { AlertCircle, ArrowUp, BrainCircuit, Loader2, MessageSquarePlus, Trash2 } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { useAuth } from "@/components/AuthProvider";
import { useRouter } from "next/navigation";

type ChatMessage = { role: "user" | "assistant"; content: string; createdAt: string };
type Conversation = { id: string; title: string; updatedAt: string; messages: ChatMessage[] };
const MAX_CONVERSATIONS = 30;
const HISTORY_KEY = "nalara-assistant-history-v1";

function readHistory(userId: string): Conversation[] {
  try {
    const stored = localStorage.getItem(`${HISTORY_KEY}:${userId}`);
    if (!stored) return [];
    const parsed: unknown = JSON.parse(stored);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((item): item is Conversation =>
      !!item && typeof item.id === "string" && typeof item.title === "string" &&
      typeof item.updatedAt === "string" && Array.isArray(item.messages) &&
      item.messages.every((message: ChatMessage) =>
        (message.role === "user" || message.role === "assistant") &&
        typeof message.content === "string" && typeof message.createdAt === "string",
      ),
    ).slice(0, MAX_CONVERSATIONS);
  } catch {
    return [];
  }
}

export default function AssistantPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [prompt, setPrompt] = useState("");
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState("");
  const [sending, setSending] = useState(false);

  useEffect(() => {
    if (!authLoading && !user) router.push("/auth");
  }, [user, authLoading, router]);

  useEffect(() => {
    if (!user) return;
    const history = readHistory(user.uid);
    setConversations(history);
    setActiveId(history[0]?.id ?? null);
  }, [user]);

  const persist = useCallback((next: Conversation[]) => {
    if (!user) return;
    const limited = next.slice(0, MAX_CONVERSATIONS);
    setConversations(limited);
    try {
      localStorage.setItem(`${HISTORY_KEY}:${user.uid}`, JSON.stringify(limited));
    } catch {
      setErrorMsg("Riwayat tidak dapat disimpan di perangkat ini.");
    }
  }, [user]);

  const activeConversation = conversations.find((conversation) => conversation.id === activeId) ?? null;

  const startConversation = () => {
    setActiveId(null);
    setPrompt("");
    setErrorMsg("");
  };

  const deleteConversation = (id: string) => {
    const next = conversations.filter((conversation) => conversation.id !== id);
    persist(next);
    if (activeId === id) setActiveId(next[0]?.id ?? null);
  };

  const handleAsk = async () => {
    const message = prompt.trim();
    if (!message || !user || sending) return;

    const current = activeConversation;
    const conversationId = current?.id ?? crypto.randomUUID();
    const now = new Date().toISOString();
    const userMessage: ChatMessage = { role: "user", content: message, createdAt: now };
    const priorMessages = current?.messages ?? [];
    setSending(true);
    setErrorMsg("");
    setPrompt("");

    try {
      const response = await fetch("/api/assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message,
          history: priorMessages.slice(-10).map(({ role, content }) => ({ role, content })),
        }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Permintaan asisten gagal.");

      const updated: Conversation = {
        id: conversationId,
        title: current?.title ?? message.slice(0, 64),
        updatedAt: now,
        messages: [...priorMessages, userMessage, { role: "assistant", content: result.answer, createdAt: new Date().toISOString() }],
      };
      const next = [updated, ...conversations.filter((conversation) => conversation.id !== conversationId)]
        .slice(0, MAX_CONVERSATIONS);
      persist(next);
      setActiveId(conversationId);
    } catch (error) {
      setPrompt(message);
      setErrorMsg(error instanceof Error ? error.message : "Terjadi kendala saat menghubungi asisten.");
    } finally {
      setSending(false);
    }
  };

  if (authLoading || !user) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center">
        <Loader2 className="w-8 h-8 text-[#22C55E] animate-spin mb-4" />
        <p className="text-slate-500 font-medium">Menghubungkan...</p>
      </div>
    );
  }

  return (
    <div className="w-full max-w-[1200px] mx-auto px-4 sm:px-6 pt-8 flex flex-col min-h-[75vh]">
      <section className="mb-6">
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 mb-2">Asisten UTBK</h1>
        <p className="text-slate-500 text-sm leading-relaxed max-w-xl">
          Tanyakan materi atau strategi UTBK. Asisten menggunakan ringkasan latihanmu bila relevan.
        </p>
      </section>

      <div className="flex flex-1 gap-5 min-h-[460px] pb-6">
        <aside className="w-56 shrink-0 hidden sm:flex flex-col gap-3">
          <button onClick={startConversation} className="flex items-center justify-center gap-2 rounded-xl bg-[#0EA5E9] px-4 py-3 text-sm font-bold text-white hover:bg-[#0284c7]">
            <MessageSquarePlus className="w-4 h-4" /> Chat baru
          </button>
          <h2 className="px-1 pt-2 text-xs font-bold uppercase tracking-wider text-slate-400">Riwayat chat</h2>
          <div className="flex-1 space-y-1 overflow-y-auto">
            {conversations.length === 0 ? (
              <p className="px-2 py-3 text-xs leading-relaxed text-slate-400">Percakapanmu akan muncul di sini.</p>
            ) : conversations.map((conversation) => (
              <div key={conversation.id} className={`group flex items-center gap-1 rounded-lg ${activeId === conversation.id ? "bg-sky-50" : "hover:bg-white"}`}>
                <button onClick={() => { setActiveId(conversation.id); setErrorMsg(""); }} className="min-w-0 flex-1 px-3 py-2.5 text-left text-sm text-slate-700">
                  <span className="block truncate font-medium">{conversation.title}</span>
                  <span className="mt-0.5 block text-[11px] text-slate-400">{new Date(conversation.updatedAt).toLocaleDateString("id-ID")}</span>
                </button>
                <button onClick={() => deleteConversation(conversation.id)} aria-label={`Hapus chat ${conversation.title}`} className="mr-1 rounded-md p-1.5 text-slate-400 opacity-0 hover:bg-red-50 hover:text-red-600 group-hover:opacity-100 focus:opacity-100">
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
          <p className="px-1 text-[11px] text-slate-400">Tersimpan di perangkat ini · maks. 30 chat</p>
        </aside>

        <section className="flex min-w-0 flex-1 flex-col rounded-2xl">
          <div className="flex-1 space-y-4 overflow-y-auto pb-5">
            {activeConversation?.messages.map((message, index) => message.role === "user" ? (
              <div key={`${message.createdAt}-${index}`} className="flex justify-end">
                <div className="max-w-[85%] rounded-2xl rounded-br-md bg-[#0EA5E9] px-5 py-3.5 whitespace-pre-wrap text-sm leading-relaxed text-white">{message.content}</div>
              </div>
            ) : (
              <div key={`${message.createdAt}-${index}`} className="flex justify-start">
                <Card className="w-full p-5 sm:p-6 rounded-2xl border-none shadow-sm whitespace-pre-wrap text-slate-700 leading-relaxed">
                  <div className="flex items-center gap-2 text-[#0EA5E9] mb-3">
                    <BrainCircuit className="w-5 h-5" />
                    <span className="text-xs font-bold uppercase tracking-widest">Asisten NALARA</span>
                  </div>
                  {message.content}
                </Card>
              </div>
            ))}
            {sending && <div className="flex items-center gap-2 px-2 text-sm text-slate-400"><Loader2 className="h-4 w-4 animate-spin" /> Asisten sedang menjawab...</div>}
            {!activeConversation && !sending && (
              <div className="flex min-h-64 items-center justify-center text-center text-sm text-slate-400">
                Mulai percakapan dengan Asisten UTBK.
              </div>
            )}
          </div>

          <div className="sticky bottom-0 bg-gradient-to-t from-[#F7FEFB] via-[#F7FEFB] to-transparent pt-5 pb-2">
            {errorMsg && <div className="text-red-600 text-sm font-semibold flex items-center gap-2 px-4 pb-2"><AlertCircle className="w-4 h-4" /> {errorMsg}</div>}
            <div className="relative">
              <input
                type="text"
                value={prompt}
                onChange={(event) => setPrompt(event.target.value)}
                onKeyDown={(event) => event.key === "Enter" && handleAsk()}
                placeholder="Tanyakan materi atau latihan UTBK..."
                maxLength={4000}
                className="w-full bg-white border border-slate-200 focus:outline-none focus:border-[#0EA5E9] focus:ring-2 focus:ring-[#bae6fd] rounded-full py-4 pl-6 pr-16 text-[15px] placeholder-slate-400 shadow-sm transition-all"
              />
              <button onClick={handleAsk} disabled={sending || !prompt.trim()} aria-label="Kirim pertanyaan" className="absolute right-2 top-2 w-10 h-10 bg-[#0EA5E9] text-white rounded-full flex items-center justify-center shadow-md transition-transform hover:bg-[#0284c7] disabled:opacity-50">
                {sending ? <Loader2 className="w-5 h-5 animate-spin" /> : <ArrowUp className="w-5 h-5" />}
              </button>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
