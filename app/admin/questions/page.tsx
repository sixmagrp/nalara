"use client";

import { useState, useEffect } from "react";
import AdminSidebar from "@/components/admin/AdminSidebar";
import {
  Plus,
  Pencil,
  Trash2,
  X,
  Save,
  Loader2,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  ToggleLeft,
  ToggleRight,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";

const TOPICS = [
  "Penalaran Umum",
  "Pengetahuan Kuantitatif",
  "Pemahaman Umum",
  "PBM",
  "Lit. Bahasa Indonesia",
  "Lit. Bahasa Inggris",
  "Penalaran Matematika",
  "Matematika SMA",
];

const DIFFICULTIES = ["Easy", "Medium", "Hard"];

interface Question {
  id?: string;
  topic: string;
  difficulty: string;
  question: string;
  opt_a: string;
  opt_b: string;
  opt_c: string;
  opt_d: string;
  opt_e: string;
  correct: string;
  exp1: string;
  exp2: string;
  active?: boolean;
  created_at?: string;
}

const EMPTY_QUESTION: Omit<Question, "id"> = {
  topic: "Penalaran Umum",
  difficulty: "Medium",
  question: "",
  opt_a: "",
  opt_b: "",
  opt_c: "",
  opt_d: "",
  opt_e: "",
  correct: "A",
  exp1: "",
  exp2: "",
  active: true,
};

const PAGE_SIZE = 15;

export default function AdminQuestionsPage() {
  const supabase = createClient();
  const [questions, setQuestions] = useState<Question[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [topicFilter, setTopicFilter] = useState("all");
  const [diffFilter, setDiffFilter] = useState("all");
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingQ, setEditingQ] = useState<Question | null>(null);
  const [form, setForm] = useState<Omit<Question, "id">>(EMPTY_QUESTION);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState<string | null>(null);

  const fetchQuestions = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from("questions")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;
      const IS_DEV = typeof window !== "undefined" && (window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1");
      const rawQuestions = (data || []) as Question[];
      if (rawQuestions.length === 0 && IS_DEV) {
        throw new Error("No questions in DB, falling back to local questions.csv");
      } else {
        setQuestions(rawQuestions);
      }
    } catch (e) {
      console.warn("[ADMIN QUESTIONS] Supabase query failed. Falling back to local questions.csv:", e);
      try {
        const response = await fetch('/questions.csv');
        const csvText = await response.text();
        const Papa = (await import("papaparse")).default;
        Papa.parse(csvText, {
          header: true,
          skipEmptyLines: true,
          complete: (results) => {
            const parsed = (results.data || []).map((q: any, idx: number) => ({
              id: `csv-${idx}`,
              topic: q.topic || "Penalaran Umum",
              difficulty: q.difficulty || "Medium",
              question: q.question || "",
              opt_a: q.optA || "",
              opt_b: q.optB || "",
              opt_c: q.optC || "",
              opt_d: q.optD || "",
              opt_e: q.optE || "",
              correct: q.correct || "A",
              exp1: q.exp1 || "",
              exp2: q.exp2 || "",
              active: true,
            }));
            setQuestions(parsed);
          }
        });
      } catch (csvError) {
        console.error("Failed to parse local CSV questions fallback:", csvError);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchQuestions();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const filtered = questions.filter((q) => {
    const matchTopic = topicFilter === "all" || q.topic === topicFilter;
    const matchDiff = diffFilter === "all" || q.difficulty === diffFilter;
    return matchTopic && matchDiff;
  });

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const openCreate = () => {
    setEditingQ(null);
    setForm(EMPTY_QUESTION);
    setIsFormOpen(true);
  };

  const openEdit = (q: Question) => {
    setEditingQ(q);
    setForm({
      topic: q.topic,
      difficulty: q.difficulty,
      question: q.question,
      opt_a: q.opt_a,
      opt_b: q.opt_b,
      opt_c: q.opt_c,
      opt_d: q.opt_d,
      opt_e: q.opt_e,
      correct: q.correct,
      exp1: q.exp1,
      exp2: q.exp2,
      active: q.active !== false,
    });
    setIsFormOpen(true);
  };

  const handleSave = async () => {
    if (!form.question || !form.opt_a || !form.opt_b || !form.opt_c) {
      alert("Question, opt_a, opt_b, opt_c are required.");
      return;
    }
    setSaving(true);
    try {
      if (editingQ?.id) {
        const { error } = await supabase
          .from("questions")
          .update(form)
          .eq("id", editingQ.id);
        if (error) throw error;
      } else {
        const { error } = await supabase.from("questions").insert(form);
        if (error) throw error;
      }
      setIsFormOpen(false);
      fetchQuestions();
    } catch (e) {
      console.error(e);
      alert("Failed to save. Check console.");
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async (q: Question) => {
    if (!q.id) return;
    try {
      const { error } = await supabase
        .from("questions")
        .update({ active: !q.active })
        .eq("id", q.id);
      if (error) throw error;
      setQuestions((prev) =>
        prev.map((item) =>
          item.id === q.id ? { ...item, active: !item.active } : item
        )
      );
    } catch (e) {
      console.error(e);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Yakin hapus soal ini?")) return;
    setDeleting(id);
    try {
      const { error } = await supabase.from("questions").delete().eq("id", id);
      if (error) throw error;
      setQuestions((prev) => prev.filter((q) => q.id !== id));
    } catch (e) {
      console.error(e);
    } finally {
      setDeleting(null);
    }
  };

  const DIFF_COLOR: Record<string, string> = {
    Easy: "bg-emerald-500/20 text-emerald-400",
    Medium: "bg-amber-500/20 text-amber-400",
    Hard: "bg-red-500/20 text-red-400",
  };

  return (
    <div className="flex h-screen overflow-hidden">
      <AdminSidebar />

      <main className="flex-1 overflow-y-auto p-8 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs font-bold tracking-widest text-[#22C55E] uppercase mb-1">
              Admin Panel
            </p>
            <h1 className="text-3xl font-black text-white tracking-tight">
              Question Management
            </h1>
            <p className="text-sm text-slate-500 mt-1">
              {filtered.length} questions · Supabase table:{" "}
              <code className="text-[#22C55E]">questions</code>
            </p>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={fetchQuestions}
              disabled={loading}
              className="flex items-center gap-2 px-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-sm font-bold text-slate-300 hover:bg-white/10 transition-all disabled:opacity-50"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
              Refresh
            </button>
            <button
              onClick={openCreate}
              className="flex items-center gap-2 px-5 py-2.5 bg-[#22C55E] hover:bg-[#16A34A] text-white rounded-xl text-sm font-bold transition-all shadow-lg shadow-green-900/40"
            >
              <Plus className="w-4 h-4" />
              Add Question
            </button>
          </div>
        </div>

        <div className="flex flex-wrap gap-3">
          <select
            value={topicFilter}
            onChange={(e) => { setTopicFilter(e.target.value); setPage(1); }}
            className="bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-[#22C55E] transition-colors"
          >
            <option value="all" className="bg-[#0a0b1e]">All Topics</option>
            {TOPICS.map((t) => (
              <option key={t} value={t} className="bg-[#0a0b1e]">{t}</option>
            ))}
          </select>
          <select
            value={diffFilter}
            onChange={(e) => { setDiffFilter(e.target.value); setPage(1); }}
            className="bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-[#22C55E] transition-colors"
          >
            <option value="all" className="bg-[#0a0b1e]">All Difficulties</option>
            {DIFFICULTIES.map((d) => (
              <option key={d} value={d} className="bg-[#0a0b1e]">{d}</option>
            ))}
          </select>
        </div>

        <div className="bg-white/5 border border-white/10 rounded-2xl overflow-hidden">
          <div className="grid grid-cols-[3fr_1fr_1fr_1fr_auto] gap-4 px-6 py-3 border-b border-white/10 text-[10px] font-black text-slate-500 uppercase tracking-widest">
            <span>Question</span>
            <span>Topic</span>
            <span>Difficulty</span>
            <span>Status</span>
            <span>Actions</span>
          </div>

          {loading ? (
            <div className="py-16 text-center text-slate-500 font-semibold">Loading questions...</div>
          ) : paginated.length === 0 ? (
            <div className="py-16 text-center text-slate-500 font-semibold">No questions found. Add your first question!</div>
          ) : (
            <div className="divide-y divide-white/5">
              {paginated.map((q) => (
                <div
                  key={q.id}
                  className="grid grid-cols-[3fr_1fr_1fr_1fr_auto] gap-4 items-center px-6 py-4 hover:bg-white/5 transition-colors"
                >
                  <p className="text-white text-sm font-medium line-clamp-2">{q.question}</p>
                  <span className="text-slate-400 text-xs font-semibold truncate">{q.topic}</span>
                  <span
                    className={`text-[10px] font-black uppercase tracking-widest px-2 py-1 rounded-full w-fit ${
                      DIFF_COLOR[q.difficulty] || DIFF_COLOR["Medium"]
                    }`}
                  >
                    {q.difficulty}
                  </span>
                  <button
                    onClick={() => handleToggleActive(q)}
                    className="flex items-center gap-1.5 text-xs font-bold transition-colors"
                  >
                    {q.active !== false ? (
                      <>
                        <ToggleRight className="w-5 h-5 text-emerald-400" />
                        <span className="text-emerald-400">Active</span>
                      </>
                    ) : (
                      <>
                        <ToggleLeft className="w-5 h-5 text-slate-600" />
                        <span className="text-slate-600">Inactive</span>
                      </>
                    )}
                  </button>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => openEdit(q)}
                      className="w-8 h-8 rounded-lg bg-[#22C55E]/10 hover:bg-[#22C55E]/20 flex items-center justify-center text-[#22C55E] transition-colors"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => q.id && handleDelete(q.id)}
                      disabled={deleting === q.id}
                      className="w-8 h-8 rounded-lg bg-red-500/10 hover:bg-red-500/20 flex items-center justify-center text-red-400 transition-colors disabled:opacity-50"
                    >
                      {deleting === q.id ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Trash2 className="w-3.5 h-3.5" />
                      )}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="flex items-center justify-between">
          <p className="text-xs text-slate-500 font-semibold">
            Page {page} of {totalPages}
          </p>
          <div className="flex gap-2">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page === 1}
              className="w-9 h-9 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-slate-400 hover:bg-white/10 disabled:opacity-40 transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page === totalPages}
              className="w-9 h-9 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-slate-400 hover:bg-white/10 disabled:opacity-40 transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </main>

      {isFormOpen && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center">
          <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={() => setIsFormOpen(false)} />
          <div className="relative bg-[#1A2E1F] border border-white/10 rounded-3xl w-full max-w-2xl mx-4 shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
            <div className="flex items-center justify-between px-6 py-5 border-b border-white/10 shrink-0">
              <h2 className="font-black text-white text-lg">
                {editingQ ? "Edit Question" : "Add New Question"}
              </h2>
              <button
                onClick={() => setIsFormOpen(false)}
                className="w-8 h-8 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center transition-colors"
              >
                <X className="w-4 h-4 text-slate-400" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-widest block mb-1.5">
                    Topic
                  </label>
                  <select
                    value={form.topic}
                    onChange={(e) => setForm((f) => ({ ...f, topic: e.target.value }))}
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:border-[#22C55E]"
                  >
                    {TOPICS.map((t) => (
                      <option key={t} value={t} className="bg-[#1A2E1F]">{t}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-widest block mb-1.5">
                    Difficulty
                  </label>
                  <select
                    value={form.difficulty}
                    onChange={(e) => setForm((f) => ({ ...f, difficulty: e.target.value }))}
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:border-[#22C55E]"
                  >
                    {DIFFICULTIES.map((d) => (
                      <option key={d} value={d} className="bg-[#1A2E1F]">{d}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-400 uppercase tracking-widest block mb-1.5">
                  Question *
                </label>
                <textarea
                  value={form.question}
                  onChange={(e) => setForm((f) => ({ ...f, question: e.target.value }))}
                  rows={3}
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-[#22C55E] resize-none"
                  placeholder="Enter question text (supports LaTeX: $formula$)"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {(["a", "b", "c", "d", "e"] as const).map((opt) => (
                  <div key={opt}>
                    <label className="text-xs font-bold text-slate-400 uppercase tracking-widest block mb-1.5">
                      Option {opt.toUpperCase()} {opt === "a" || opt === "b" || opt === "c" ? "*" : ""}
                    </label>
                    <input
                      type="text"
                      value={(form as any)[`opt_${opt}`]}
                      onChange={(e) =>
                        setForm((f) => ({ ...f, [`opt_${opt}`]: e.target.value }))
                      }
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:border-[#22C55E]"
                      placeholder={`Option ${opt.toUpperCase()}`}
                    />
                  </div>
                ))}
                <div>
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-widest block mb-1.5">
                    Correct Answer *
                  </label>
                  <select
                    value={form.correct}
                    onChange={(e) => setForm((f) => ({ ...f, correct: e.target.value }))}
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:border-[#22C55E]"
                  >
                    {["A", "B", "C", "D", "E"].map((o) => (
                      <option key={o} value={o} className="bg-[#1A2E1F]">{o}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-400 uppercase tracking-widest block mb-1.5">
                  Explanation Step 1
                </label>
                <input
                  type="text"
                  value={form.exp1}
                  onChange={(e) => setForm((f) => ({ ...f, exp1: e.target.value }))}
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:border-[#22C55E]"
                  placeholder="First step of explanation"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-400 uppercase tracking-widest block mb-1.5">
                  Explanation Step 2
                </label>
                <input
                  type="text"
                  value={form.exp2}
                  onChange={(e) => setForm((f) => ({ ...f, exp2: e.target.value }))}
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:border-[#22C55E]"
                  placeholder="Second step / conclusion"
                />
              </div>
            </div>

            <div className="shrink-0 px-6 py-5 border-t border-white/10 flex justify-end gap-3">
              <button
                onClick={() => setIsFormOpen(false)}
                className="px-5 py-2.5 bg-white/5 border border-white/10 rounded-xl text-sm font-bold text-slate-300 hover:bg-white/10 transition-all"
              >
                Cancel
              </button>
              <button
                onClick={handleSave}
                disabled={saving}
                className="flex items-center gap-2 px-5 py-2.5 bg-[#22C55E] hover:bg-[#16A34A] text-white rounded-xl text-sm font-bold transition-all shadow-lg shadow-green-900/40 disabled:opacity-50"
              >
                {saving ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Save className="w-4 h-4" />
                )}
                {editingQ ? "Save Changes" : "Add Question"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
