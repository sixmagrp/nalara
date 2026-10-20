"use client";

import { useCallback, useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { BrainElectricity, Message, NavArrowUp, Trash, WarningCircle } from "iconoir-react";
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
        <Loader2 className="w-8 h-8 text-[var(--brand-700)] animate-spin mb-4" />
        <p className="text-slate-500 font-medium">Menghubungkan...</p>
      </div>
    );
  }

  return (
    <div className="w-full max-w-[1200px] mx-auto px-4 sm:px-6 pt-8 flex flex-col min-h-[75vh]">
      <section className="mb-6">
        <div className="flex items-center justify-between gap-3 mb-2">
          <div className="flex items-center gap-3">
            <span className="w-11 h-11 rounded-2xl bg-[var(--brand-100)] text-[var(--brand-800)] flex items-center justify-center">
              <BrainElectricity className="w-6 h-6" strokeWidth={1.8} aria-hidden="true" />
            </span>
            <h1 className="text-3xl font-extrabold tracking-tight text-[var(--text-primary)]">Asisten UTBK</h1>
          </div>
          <button onClick={startConversation} aria-label="Mulai chat baru" className="sm:hidden flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--action-primary)] text-white shadow-card focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">
            <Message className="w-5 h-5" strokeWidth={1.8} aria-hidden="true" />
          </button>
        </div>
        <p className="text-[var(--text-secondary)] text-sm leading-relaxed max-w-xl">
          Tanyakan materi atau strategi UTBK. Asisten menggunakan ringkasan latihanmu bila relevan.
        </p>
      </section>

      <div className="flex flex-1 gap-5 min-h-[460px] pb-6">
        <aside className="w-56 shrink-0 hidden sm:flex flex-col gap-3 rounded-2xl border border-[var(--border)] bg-white p-3">
          <button onClick={startConversation} className="flex items-center justify-center gap-2 rounded-xl bg-[var(--action-primary)] px-4 py-3 text-sm font-bold text-white hover:bg-[var(--action-primary-hover)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">
            <Message className="w-4 h-4" strokeWidth={1.8} aria-hidden="true" /> Chat baru
          </button>
          <h2 className="px-1 pt-2 text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)]">Riwayat chat</h2>
          <div className="flex-1 space-y-1 overflow-y-auto">
            {conversations.length === 0 ? (
              <p className="px-2 py-3 text-xs leading-relaxed text-[var(--text-secondary)]">Percakapanmu akan muncul di sini.</p>
            ) : conversations.map((conversation) => (
              <div key={conversation.id} className={`group flex items-center gap-1 rounded-lg ${activeId === conversation.id ? "bg-[var(--brand-50)]" : "hover:bg-[var(--surface-subtle)]"}`}>
                <button onClick={() => { setActiveId(conversation.id); setErrorMsg(""); }} className="min-w-0 flex-1 px-3 py-2.5 text-left text-sm text-[var(--text-primary)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--focus-ring)]">
                  <span className="block truncate font-medium">{conversation.title}</span>
                  <span className="mt-0.5 block text-[11px] text-[var(--text-secondary)]">{new Date(conversation.updatedAt).toLocaleDateString("id-ID")}</span>
                </button>
                <button onClick={() => deleteConversation(conversation.id)} aria-label={`Hapus chat ${conversation.title}`} className="mr-1 rounded-md p-1.5 text-[var(--text-secondary)] opacity-0 hover:bg-[var(--danger-50)] hover:text-[var(--danger-700)] group-hover:opacity-100 focus:opacity-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--focus-ring)]">
                  <Trash className="h-3.5 w-3.5" strokeWidth={1.8} aria-hidden="true" />
                </button>
              </div>
            ))}
          </div>
          <p className="px-1 text-[11px] text-[var(--text-secondary)]">Tersimpan di perangkat ini · maks. 30 chat</p>
        </aside>

        <section className="flex min-w-0 flex-1 flex-col rounded-2xl">
          <div className="flex-1 space-y-4 overflow-y-auto pb-5">
            {activeConversation?.messages.map((message, index) => message.role === "user" ? (
              <div key={`${message.createdAt}-${index}`} className="flex justify-end">
                <div className="max-w-[85%] rounded-2xl rounded-br-md bg-[var(--brand-700)] px-5 py-3.5 whitespace-pre-wrap text-sm leading-relaxed text-white">{message.content}</div>
              </div>
            ) : (
              <div key={`${message.createdAt}-${index}`} className="flex justify-start">
                <Card className="w-full p-5 sm:p-6 rounded-2xl border border-[var(--border)] shadow-card whitespace-pre-wrap text-[var(--text-primary)] leading-relaxed">
                  <div className="flex items-center gap-2 text-[var(--brand-800)] mb-3">
                    <BrainElectricity className="w-5 h-5" strokeWidth={1.8} aria-hidden="true" />
                    <span className="text-xs font-bold uppercase tracking-widest">Asisten NALARA</span>
                  </div>
                  {message.content}
                </Card>
              </div>
            ))}
            {sending && <div className="flex items-center gap-2 px-2 text-sm text-[var(--text-secondary)]"><Loader2 className="h-4 w-4 animate-spin" /> Asisten sedang menjawab...</div>}
            {!activeConversation && !sending && (
              <div className="flex min-h-64 items-center justify-center text-center text-sm text-[var(--text-secondary)]">
                Mulai percakapan dengan Asisten UTBK.
              </div>
            )}
          </div>

          <div className="sticky bottom-0 bg-gradient-to-t from-[var(--surface-page)] via-[var(--surface-page)] to-transparent pt-5 pb-2">
            {errorMsg && <div role="alert" className="text-[var(--danger-700)] text-sm font-semibold flex items-center gap-2 px-4 pb-2"><WarningCircle className="w-4 h-4" aria-hidden="true" /> {errorMsg}</div>}
            <div className="relative">
              <input
                type="text"
                value={prompt}
                onChange={(event) => setPrompt(event.target.value)}
                onKeyDown={(event) => event.key === "Enter" && handleAsk()}
                placeholder="Tanyakan materi atau latihan UTBK..."
                maxLength={4000}
                className="w-full bg-white border border-[var(--border)] focus:outline-none focus:border-[var(--action-primary)] focus:ring-2 focus:ring-[var(--brand-200)] rounded-full py-4 pl-6 pr-16 text-[15px] placeholder-[var(--neutral-600)] shadow-card transition-all"
              />
              <button onClick={handleAsk} disabled={sending || !prompt.trim()} aria-label="Kirim pertanyaan" className="absolute right-2 top-2 w-10 h-10 bg-[var(--action-primary)] text-white rounded-full flex items-center justify-center shadow-md transition-transform hover:bg-[var(--action-primary-hover)] disabled:opacity-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">
                {sending ? <Loader2 className="w-5 h-5 animate-spin" /> : <NavArrowUp className="w-5 h-5" strokeWidth={1.8} aria-hidden="true" />}
              </button>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
