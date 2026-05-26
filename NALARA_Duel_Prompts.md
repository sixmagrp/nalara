# NALARA — Duel Mode: Design & Code Prompts
> **Cara pakai:** Mulai Stitch AI dengan PROMPT 0 dari file `NALARA_Stitch_Prompts.md` (Design System) di sesi yang sama, lalu lanjutkan dengan prompt di bawah ini secara berurutan.

---

## CATATAN ARSITEKTUR SEBELUM MULAI

```
PERUBAHAN NAVIGASI v2.0:
- Menu utama: "Ask AI" / "Assistant" → DIGANTI dengan "Duel" 
- Fitur Ask AI tetap ada, tapi HANYA di dalam halaman /practice (tombol kecil di dalam question card)
- Route /assistant tetap exist tapi tidak di nav utama

BANK SOAL DUEL (TERPISAH dari Practice):
- Practice Mode → membaca dari: /public/questions.csv
- Duel Mode     → membaca dari: /public/duel_questions.csv (file BARU)
  atau Supabase table: public.duel_questions (preferred untuk v2)
- Schema sama persis: topic, difficulty, question, optA, optB, optC, optD, optE, correct, exp1, exp2
- User tidak bisa "hafal jawaban" dari Practice untuk curang di Duel
```

---

## ═══════════════════════════════════════
## BAGIAN 1 — STITCH AI DESIGN PROMPTS
## ═══════════════════════════════════════

---

### PROMPT D1 — Duel Hub (Lobby)
> Halaman utama Duel Mode, menggantikan posisi "AI Assistant" di navigasi.

```
Design the "Duel Hub" page for NALARA — the main entry point for the real-time 1v1 duel feature.

CONTEXT:
This page replaces the "AI Assistant" in the main navigation. It is the competitive heart of NALARA where students challenge each other to 10-question real-time battles across SNBT subject domains.

LAYOUT (Desktop):
- Left column (60%): Main action area
- Right column (40%): Stats + recent history panel

LEFT COLUMN — TOP SECTION:
- Large heading: "Duel Arena" in bold black (#131B2E), with a subtle electric/lightning visual motif
- Subheading: "Tantang siapa saja. Buktikan kemampuanmu." in slate gray
- A prominent domain selector: 8 pill-shaped buttons in a 2×4 grid
  Domains: "Penalaran Umum", "Pengetahuan Kuantitatif", "Pemahaman Umum", "PBM", 
           "Lit. Bahasa Indonesia", "Lit. Bahasa Inggris", "Penalaran Matematika", "Matematika SMA"
  Selected state: indigo gradient background + white text + subtle glow
  Unselected state: white card with slate border

LEFT COLUMN — BOTTOM SECTION:
- A large CTA card (rounded-3xl, white with indigo left-border accent):
  - Icon: crossed lightning bolts ⚡ in indigo circle
  - Title: "Cari Lawan" (Find Opponent) — bold, 24px
  - Subtitle: "Pertandingan 10 soal · 30 detik/soal · Real-time"
  - Stats row: small chips showing "avg wait: ~15 detik" and "X players online now"
  - Big pill button: "Mulai Duel ⚡" — indigo gradient, full width, height 64px

RIGHT COLUMN:
- Card 1 — "Statistik Duel":
  - 3 stats in a row: Win/Loss ratio (as fraction like "24/8"), Win streak (flame icon), Total duels
  - Each stat has a large number + colored label
- Card 2 — "Riwayat Terbaru" (Recent History):
  - List of 5 recent duel results
  - Each row: opponent avatar + name, domain name, score "8:6", result badge (WIN green / LOSS red / DRAW gray), date
  - "Lihat Semua" link at bottom
- Card 3 — "Leaderboard Duel" teaser (top 3 duelists with rank, name, win rate)

MOBILE LAYOUT:
- Stack vertically: heading → domain selector (2-col grid) → CTA card → stats → history
- Domain pills scroll horizontally on mobile

VISUAL MOOD:
- This page feels slightly more intense/competitive than the calm practice pages
- Use subtle dark elements: the CTA card has a very subtle dark gradient background on the left strip
- Lightning/electric motif: a faint bolt icon watermark behind the CTA card
- Arena feeling: think Pokémon battle meets a clean SaaS dashboard
```

---

### PROMPT D2 — Matchmaking Screen (Waiting)
> Muncul setelah user klik "Mulai Duel", saat mencari lawan.

```
Design the "Matchmaking" screen for NALARA Duel Mode. This appears as a full-screen overlay or dedicated page after clicking "Mulai Duel".

LAYOUT: Centered, single-column, dark cosmic background (#131B2E or very dark indigo)

TOP SECTION:
- Small breadcrumb/domain tag: pill chip showing selected domain (e.g., "⚡ Penalaran Umum")
- Large animated element: Two avatar circles connected by a pulsing line/bolt
  - Left: user's avatar with name + level badge below it
  - Center: animated "VS" text that pulses, with scanning/searching animation between the two sides
  - Right: silhouette/ghost avatar with "?" and "Mencari lawan..." text below it
  
MIDDLE SECTION:
- Animated loading indicator: 3 dots or a spinning ring in indigo/purple
- Status text (large, white): "Mencari lawan yang sepadan..."
- Subtext (slate): "Ini biasanya hanya butuh beberapa detik"
- A subtle progress bar that slowly fills, suggesting active search

BOTTOM SECTION:
- Timer showing how long the search has been running: "00:23"
- Two secondary text lines:
  - "Tidak menemukan lawan setelah 2 menit → otomatis dibatalkan"
- Cancel button: ghost/outline style, pill-shaped, white text with border — "Batalkan Pencarian"

VISUAL MOOD:
- Dark cosmic background with subtle star particle effect (very faint)
- The pulsing animation between the two avatar circles is the key visual — it suggests "scanning for match"
- Color accent: indigo/purple glow on the user's avatar side
- This screen should feel like you're about to enter a battle — exciting tension
```

---

### PROMPT D3 — Countdown Screen (Match Found)
> Muncul 1–2 detik setelah lawan ditemukan. Durasi 3 detik sebelum masuk Battle.

```
Design the "Match Found" countdown screen for NALARA Duel Mode.

TRIGGER: Opponent has been found. Screen shows for exactly 3 seconds before battle starts.

FULL-SCREEN LAYOUT (dark, dramatic):

TOP: 
- Green success flash: "Lawan Ditemukan! ✓" — in emerald, bold, with a fast entrance animation
- Domain + format info: "Penalaran Umum · 10 Soal · 30 detik/soal"

CENTER (main visual):
- Two large player cards side by side with a "VS" badge in the middle:
  
  LEFT CARD — current user:
  - Large circular avatar (80px), indigo ring border
  - Display name + "Kamu" label
  - Level badge (e.g., "Lv. 3")
  - Win rate stat: "Win Rate: 72%"
  - Card background: subtle indigo gradient

  VS BADGE (center):
  - Large bold "VS" text with lightning bolt icon
  - Electric/spark particle effect around it
  - Pulsing animation

  RIGHT CARD — opponent:
  - Same layout but with opponent's avatar, name, level, win rate
  - Card background: subtle purple gradient

BOTTOM:
- Giant countdown number: 3 → 2 → 1 
  - Each number drops in from top with a scale animation
  - Color: white on dark, very large (120px+)
  - "Pertandingan dimulai dalam..." label above the number
- Progress bar at bottom filling up as countdown runs

VISUAL MOOD:
- Most dramatic screen in the entire app
- Full dark background with electric/lightning particles
- The VS area should have a visible "energy clash" effect — two light beams meeting in the middle
- Font for countdown: extra-bold, slightly condensed
```

---

### PROMPT D4 — Battle Screen (Active Duel)
> Layar pertandingan aktif. Dua player mengerjakan soal yang sama secara bersamaan.

```
Design the "Battle" screen for NALARA Duel Mode — the core gameplay screen.

KEY PRINCIPLE: Both players see the same question. No correct/wrong feedback until the duel ends. Player must answer all 10 questions within the time limit.

LAYOUT:

TOP BAR (sticky, dark #131B2E background):
- Left: User's avatar + name + current score (e.g., "7") — in indigo
- Center: Question counter "Soal 4/10" + Global timer bar (thin progress bar showing total time remaining for this question, fills from full to empty in 30s, color: indigo → orange → red as time runs out)
- Right: Opponent's avatar + name + "?" (opponent score hidden until end) — small indicator dots showing how many questions opponent has answered

QUESTION AREA (main content, white card, rounded-3xl):
- Question number badge: "04" — large, indigo, top-left
- Domain tag chip: "Penalaran Umum"
- Question text: large (20–22px), bold, #131B2E
- If question has a reading passage: collapsible "Teks Bacaan" section with BookOpen icon (same pattern as Practice)
- 5 answer options (A–E): same button style as Practice Mode
  - IMPORTANT: No green/red reveal on selection — just shows "selected" state in indigo
  - After submitting, options are LOCKED (disabled) but no color change to correct/wrong
  - "Kamu telah menjawab soal ini" subtle confirmation text

BOTTOM BAR (sticky):
- Left: Current streak indicator if user answered 3+ in a row correctly (won't know until end, so this is local prediction — skip if complex)
- Center: Large "Jawab ➜" button — pill, indigo, full width on mobile
  After answering: auto-advance or "Soal Berikutnya ➜" button
- Right: "Lawan sudah menjawab X soal" — subtle live counter showing opponent's progress

VISUAL DETAILS:
- Thin colored border at top of screen indicating urgency: indigo → transitions to orange/red as time per question runs out
- Opponent progress: shown as small dots (10 dots total, filled = answered) at top right — not the actual answers
- The question card should feel focused and clean, same quality as Practice Mode
- Mobile: full-screen question card, bottom bar always visible above keyboard

MICRO-INTERACTIONS:
- When opponent answers a question: small notification "Lawan menjawab soal X" fades in/out at top
- When timer is < 5 seconds: countdown number pulses in red
- Answer lock animation: options slightly dim after submitting (not hiding, just disabled visual)
```

---

### PROMPT D5 — Result Screen
> Layar setelah pertandingan selesai. Semua jawaban terungkap.

```
Design the "Duel Result" screen for NALARA — shown after both players finish all 10 questions.

LAYOUT: Scrollable page, light background (#FAF8FF), max-width 800px centered

HERO SECTION (top):
- Full-width result banner:
  - WIN: indigo/green gradient background, large trophy icon, "Kamu Menang! 🏆" bold heading
  - LOSS: slate dark background, "Kamu Kalah" heading (not too demoralizing — add "Coba Lagi?")
  - DRAW: purple gradient, "Seri! Pertarungan Seimbang ⚡" heading
  
- Score display (large, centered):
  YOUR SCORE [large number] : [large number] OPPONENT SCORE
  e.g., "8  :  6" with your side in indigo and opponent in slate

- Below score: XP and Gems earned badges:
  "+150 XP" and "+10 💎" — pill chips in gold/emerald

STATS ROW:
- 3 cards in a row (or 2 on mobile):
  - Akurasi: "80%" with accuracy bar
  - Waktu rata-rata per soal: "18 detik"
  - Soal benar: "8/10"

ANSWER REVIEW (main content):
- Heading: "Review Jawaban"
- List of all 10 questions with compact review:
  Each row shows:
  - Question number + short question text (truncated to 60 chars)
  - Your answer: letter (A/B/C/D/E) with green checkmark or red X
  - Opponent's answer: letter with same treatment
  - Correct answer: shown in emerald if both got it wrong
  - Expandable "Lihat Pembahasan" accordion per soal (shows exp1, exp2 fields)
- Color coding: both correct = full green row, split = half indigo/half red, both wrong = full red-tinted

BOTTOM CTA:
- Two large buttons side by side:
  - "Tantang Lagi ⚡" (rematch same opponent) — primary indigo
  - "Cari Lawan Baru" — secondary outline
- Below: "Kembali ke Duel Hub" text link

CONFETTI:
- If WIN: full confetti burst (same component as Practice level-up)
- If DRAW: subtle confetti in purple/silver
```

---

## ═══════════════════════════════════════
## BAGIAN 2 — CODE GENERATION PROMPTS
## ═══════════════════════════════════════

> Gunakan prompt ini setelah mendapat design dari Stitch. Paste design screenshot + prompt ke Claude / Cursor / v0.dev.

---

### PROMPT C0 — Arsitektur & Setup Awal

```
I'm building the Duel Mode feature for NALARA — a Next.js 15 App Router application with Supabase, TypeScript, and Tailwind CSS.

EXISTING STACK:
- Next.js 15 (App Router) + TypeScript
- Tailwind CSS + Framer Motion for animations
- Supabase (PostgreSQL + Auth + Realtime)
- lucide-react for icons
- PapaParse for CSV parsing (used in Practice Mode)
- Custom components: Card, Button from @/components/ui/

ARCHITECTURAL CHANGES FOR DUEL MODE:
1. Main navigation: remove "Assistant" / "Ask AI" link, add "Duel" link pointing to /duel
2. Practice page (/practice): keep "Ask AI" button ONLY inside the question card (existing BrainCircuit button)
3. Duel questions: separate from practice questions
   - Create /public/duel_questions.csv with same schema as questions.csv:
     topic,difficulty,question,optA,optB,optC,optD,optE,correct,exp1,exp2
   - OR use Supabase table public.duel_questions (preferred)

FILE STRUCTURE TO CREATE:
app/duel/
  page.tsx                   ← Duel Hub (Lobby)
  [id]/
    page.tsx                 ← Battle room orchestrator

components/duel/
  LobbyScreen.tsx
  WaitingScreen.tsx
  CountdownScreen.tsx
  BattleScreen.tsx
  ResultScreen.tsx
  OpponentProgressDots.tsx   ← 10-dot progress indicator

lib/
  duel.ts                    ← Core duel logic & Supabase calls

supabase/migrations/
  003_duel_sessions.sql      ← Schema, RLS, find_or_create_duel()

Please scaffold this file structure with empty components and proper TypeScript interfaces. 
Define the DuelSession type matching the database schema below:

DATABASE SCHEMA:
create table public.duel_sessions (
  id                  uuid primary key default gen_random_uuid(),
  challenger_id       uuid references public.profiles(id) not null,
  opponent_id         uuid references public.profiles(id),
  status              text default 'pending',
  subtest             text not null,
  questions           jsonb not null default '[]',
  answer_key          jsonb not null default '[]',
  challenger_answers  jsonb default '{}',
  opponent_answers    jsonb default '{}',
  challenger_score    int2 default 0,
  opponent_score      int2 default 0,
  challenger_done     boolean default false,
  opponent_done       boolean default false,
  winner_id           uuid references public.profiles(id),
  started_at          timestamptz,
  finished_at         timestamptz,
  created_at          timestamptz default now()
);
```

---

### PROMPT C1 — lib/duel.ts (Core Logic)

```
Create lib/duel.ts for NALARA's Duel Mode. This file handles all Supabase interactions for duels.

TECH: TypeScript, Supabase JS v2 client (@/lib/supabase/client), Next.js 15

INTERFACES TO DEFINE:
- DuelQuestion: { question: string; optA: string; optB: string; optC: string; optD: string; optE: string }
  (no 'correct' field — never sent to client during active duel)
- DuelSession: mirrors duel_sessions table exactly
- DuelResult: { result: 'win' | 'loss' | 'draw'; xp: number; gems: number; myScore: number; opponentScore: number }

FUNCTIONS TO IMPLEMENT:

1. selectDuelQuestions(subtest: string, count = 10): Promise<{ display: DuelQuestion[]; answerKey: string[] }>
   - Load from /public/duel_questions.csv using PapaParse (same pattern as practice/page.tsx)
   - Filter by subtest, pick `count` random questions
   - Return display questions (without 'correct') and separate answerKey array
   - Cache the CSV parse result in module-level variable to avoid re-fetching

2. findOrCreateDuel(userId: string, subtest: string): Promise<string>
   - Load questions first via selectDuelQuestions()
   - Call Supabase RPC: find_or_create_duel(p_user_id, p_subtest, p_questions, p_answer_key)
   - Returns session ID
   - On error: throw with clear message

3. subscribeDuelSession(sessionId: string, onUpdate: (session: DuelSession) => void): RealtimeChannel
   - Subscribe to postgres_changes on duel_sessions where id=sessionId
   - Returns channel for cleanup

4. subscribeDuelBroadcast(sessionId: string, onOpponentProgress: (questionIndex: number) => void): RealtimeChannel
   - Subscribe to broadcast channel `duel-broadcast-${sessionId}`
   - Listen for event 'progress' → calls onOpponentProgress
   - Returns channel for cleanup

5. broadcastProgress(channel: RealtimeChannel, questionIndex: number): void
   - Sends broadcast event 'progress' with { questionIndex }

6. submitAnswer(sessionId: string, userId: string, isChallenger: boolean, questionIndex: number, answer: string): Promise<void>
   - Update duel_sessions: set challenger_answers or opponent_answers jsonb
   - Use jsonb_set approach: patch the specific key without overwriting other answers
   - Pattern: .update({ challenger_answers: { ...existing, [questionIndex]: answer } })

7. markDone(sessionId: string, isChallenger: boolean): Promise<DuelSession>
   - Set challenger_done or opponent_done to true
   - Returns updated session
   - If both done: trigger Edge Function score-duel via supabase.functions.invoke('score-duel', { body: { sessionId } })

8. calculateClientRewards(myScore: number, opponentScore: number, totalQuestions: number): DuelResult
   - Pure function, no async
   - win: 150 XP + (accuracy × 50 bonus) + 10 gems
   - draw: 75 XP + 5 gems
   - loss: 30 XP + 0 gems

9. cancelDuel(sessionId: string): Promise<void>
   - Update status to 'cancelled'
   - Used when user clicks "Batalkan Pencarian" during matchmaking

IMPORTANT PATTERNS:
- All Supabase calls use createClient() from @/lib/supabase/client
- Error handling: all functions throw Error with descriptive messages so callers can .catch()
- The 'correct' field from CSV is used ONLY inside selectDuelQuestions() to build answerKey — never stored in DuelQuestion or exposed to other functions
```

---

### PROMPT C2 — app/duel/page.tsx (Lobby)

```
Create app/duel/page.tsx for NALARA — the Duel Hub lobby page.

TECH: Next.js 15 App Router, TypeScript, Tailwind CSS, Framer Motion, lucide-react
Use "use client" directive. Import useAuth from @/components/AuthProvider.

STATE:
- selectedSubtest: string (default: "Penalaran Umum")
- isSearching: boolean
- duelStats: { totalDuels: number; wins: number; currentWinStreak: number } | null
- recentDuels: Array<{ id: string; opponentName: string; opponentAvatar: string; subtest: string; myScore: number; opponentScore: number; result: 'win'|'loss'|'draw'; date: string }> | null

SUBTESTS LIST (constant):
const SUBTESTS = [
  "Penalaran Umum", "Pengetahuan Kuantitatif", "Pemahaman Umum", "PBM",
  "Lit. Bahasa Indonesia", "Lit. Bahasa Inggris", "Penalaran Matematika", "Matematika SMA"
]

ON MOUNT:
- If not authenticated → redirect to /auth
- Fetch duel stats from Supabase: count of duel_sessions where challenger_id = user.uid or opponent_id = user.uid, grouped by result
- Fetch last 5 finished duel sessions ordered by finished_at desc

HANDLE FIND OPPONENT:
async function handleFindOpponent() {
  setIsSearching(true);
  try {
    const sessionId = await findOrCreateDuel(user.uid, selectedSubtest);
    router.push(`/duel/${sessionId}`);
  } catch (err) {
    setIsSearching(false);
    // show error toast
  }
}

UI STRUCTURE:
- Page heading: "Duel Arena" with Zap icon from lucide-react
- Subtest grid: 2 columns on mobile, 4 columns on desktop, each as a button
  Selected: bg-indigo-600 text-white
  Unselected: bg-white border border-slate-200 text-slate-700 hover:border-indigo-400
- CTA card: white card with indigo left-border (border-l-4 border-indigo-600)
  Info chips: "10 soal", "30 detik/soal", "Real-time"
  Big button: "Mulai Duel ⚡" — disabled while isSearching, shows Loader2 icon when loading
- Stats card (right panel on desktop): wins/losses, streak
- Recent history list: each row with avatar, opponent name, score, WIN/LOSS/DRAW badge

RESPONSIVE: On mobile, stack everything vertically. Stats and history move below CTA.

ANIMATIONS:
- Page enters with staggered fade-in (Framer Motion, same pattern as other NALARA pages)
- Subtest button selection: spring scale animation
- CTA button: pulse animation on the "⚡" icon when idle
```

---

### PROMPT C3 — app/duel/[id]/page.tsx (Battle Orchestrator)

```
Create app/duel/[id]/page.tsx — the Duel battle room orchestrator for NALARA.

This component manages the full duel lifecycle and renders the correct screen based on session state.

TECH: Next.js 15 App Router, TypeScript, "use client", Supabase Realtime

SCREEN FLOW:
1. LOADING → fetching session data
2. WAITING → status === 'pending' (show WaitingScreen)
3. COUNTDOWN → status === 'active' AND now() < started_at + 3 seconds (show CountdownScreen)
4. BATTLE → status === 'active' AND countdown finished (show BattleScreen)
5. RESULT → status === 'finished' (show ResultScreen)
6. CANCELLED → status === 'cancelled' (show cancelled message with back button)

STATE:
- session: DuelSession | null
- opponentProfile: { display_name: string; photo_url: string; current_level: number } | null
- opponentProgress: number (how many questions opponent has answered, from broadcast)
- isCountingDown: boolean
- countdownValue: number (3 → 2 → 1)

ON MOUNT:
- Fetch initial session from Supabase (duel_sessions where id = params.id)
- Fetch opponent profile (challenger or opponent depending on current user)
- subscribeDuelSession(id, onSessionUpdate)
- subscribeDuelBroadcast(id, (idx) => setOpponentProgress(idx))

COUNTDOWN LOGIC:
useEffect(() => {
  if (session?.status !== 'active' || !session.started_at) return;
  const startTime = new Date(session.started_at).getTime();
  const countdownEnd = startTime + 3000; // 3 seconds countdown
  
  const tick = () => {
    const remaining = Math.ceil((countdownEnd - Date.now()) / 1000);
    if (remaining > 0) {
      setIsCountingDown(true);
      setCountdownValue(remaining);
    } else {
      setIsCountingDown(false);
    }
  };
  tick();
  const interval = setInterval(tick, 200);
  return () => clearInterval(interval);
}, [session?.status, session?.started_at]);

CLEANUP on unmount: unsubscribe both channels

PASS TO CHILD COMPONENTS:
- session, opponentProfile, opponentProgress to all screens
- isChallenger: boolean (session.challenger_id === user.uid)
- BattleScreen also needs: broadcastProgress callback, submitAnswer callback, markDone callback

RENDER:
<AnimatePresence mode="wait">
  {isLoading && <LoadingScreen />}
  {session?.status === 'pending' && <WaitingScreen session={session} onCancel={handleCancel} />}
  {session?.status === 'active' && isCountingDown && <CountdownScreen ... countdownValue={countdownValue} />}
  {session?.status === 'active' && !isCountingDown && <BattleScreen ... />}
  {session?.status === 'finished' && <ResultScreen ... />}
  {session?.status === 'cancelled' && <CancelledScreen />}
</AnimatePresence>
```

---

### PROMPT C4 — components/duel/BattleScreen.tsx

```
Create components/duel/BattleScreen.tsx for NALARA — the core battle UI during an active duel.

PROPS:
interface BattleScreenProps {
  session: DuelSession;
  isChallenger: boolean;
  opponentProgress: number;  // how many questions opponent answered
  opponentProfile: { display_name: string; photo_url: string } | null;
  onAnswerSubmit: (questionIndex: number, answer: string) => void;
  onDuelComplete: () => void;  // called when all 10 answered
}

STATE:
- currentIndex: number (0–9), calculated from elapsed time
- selectedAnswers: Record<number, string>  — { 0: 'B', 1: 'C', ... }
- isLocked: boolean  — true after submitting current question's answer
- timeLeft: number  — seconds remaining for current question (30 → 0)

TIMER LOGIC:
useEffect(() => {
  if (!session.started_at) return;
  const QUESTION_DURATION = 30;
  const TRANSITION = 1;
  const startMs = new Date(session.started_at).getTime() + 3000; // after countdown
  
  const tick = () => {
    const elapsed = (Date.now() - startMs) / 1000;
    const questionMs = QUESTION_DURATION + TRANSITION;
    const newIndex = Math.min(Math.floor(elapsed / questionMs), 9);
    const timeInQuestion = elapsed - (newIndex * questionMs);
    const remaining = Math.max(0, QUESTION_DURATION - timeInQuestion);
    
    setCurrentIndex(newIndex);
    setTimeLeft(Math.ceil(remaining));
    setIsLocked(selectedAnswers[newIndex] !== undefined || remaining <= 0);
    
    if (newIndex >= 9 && remaining <= 0 && !doneFired.current) {
      doneFired.current = true;
      onDuelComplete();
    }
  };
  tick();
  const interval = setInterval(tick, 100);
  return () => clearInterval(interval);
}, [session.started_at, selectedAnswers]);

HANDLE SELECT ANSWER:
const handleSelect = (answer: string) => {
  if (isLocked) return;
  const newAnswers = { ...selectedAnswers, [currentIndex]: answer };
  setSelectedAnswers(newAnswers);
  setIsLocked(true);
  onAnswerSubmit(currentIndex, answer);
};

UI STRUCTURE:

TOP BAR (sticky, dark bg):
- Left: User avatar (24px) + score count (correct answers so far — computed client-side)
- Center: "Soal {currentIndex+1}/10" + timer progress bar
  Bar color: indigo if > 15s, orange if 8–15s, red if < 8s
  Timer number: large, changes color accordingly
- Right: OpponentProgressDots component (10 dots)

QUESTION CARD (white, rounded-3xl):
- Question number badge: large indigo number
- Domain chip
- Question text (support MathRenderer component if available)
- 5 answer buttons (A–E):
  - Unselected: same style as Practice Mode
  - Selected (pre-submit): indigo selected state
  - After answering: options dim slightly (opacity-60) but NO green/red reveal
  - "✓ Jawaban tercatat" small confirmation text below options

BOTTOM:
- If not answered: "Pilih jawaban di atas"
- After answering: "Soal Berikutnya ➜" button (or auto-advance after 1.5s)
- Opponent activity toast: when opponentProgress changes, show brief "Lawan menjawab soal {n}" toast

ANIMATIONS:
- Question card transitions: slide out left, new slide in right (Framer Motion AnimatePresence)
- Timer bar: animated width transition
- Opponent progress dot fills in with pop animation
```

---

### PROMPT C5 — components/duel/ResultScreen.tsx

```
Create components/duel/ResultScreen.tsx for NALARA — the duel result and review screen.

PROPS:
interface ResultScreenProps {
  session: DuelSession;
  isChallenger: boolean;
  opponentProfile: { display_name: string; photo_url: string; current_level: number } | null;
  onRematch: () => void;
  onNewDuel: () => void;
}

DERIVED DATA (compute from props):
- myAnswers: Record<string,string> — session.challenger_answers or session.opponent_answers
- opponentAnswers: the other one
- myScore / opponentScore from session
- result: 'win' | 'loss' | 'draw' based on winner_id vs user.uid
- rewards = calculateClientRewards(myScore, opponentScore, 10) from lib/duel.ts

ON MOUNT:
- Call updateProfile({ totalPoints: ..., gems: ... }) to save rewards
- If win: fire confetti (import Confetti from @/components/Confetti)

UI STRUCTURE:

HERO BANNER (full width card):
- WIN: gradient from indigo-600 to purple-600, Trophy icon, "Kamu Menang! 🏆"
- LOSS: bg-slate-800, "Kamu Kalah" + "Tetap semangat, coba lagi!"
- DRAW: gradient from purple-600 to indigo-400, "Seri! ⚡"
- Score display: "{myScore} : {opponentScore}" in very large font
- XP + Gems chips below score: "+{rewards.xp} XP" and "+{rewards.gems} 💎"

STATS ROW (3 cards):
- Akurasi: `{(myScore/10*100).toFixed(0)}%`
- Soal Benar: `{myScore}/10`
- vs label: "vs {opponentProfile?.display_name || 'Lawan'}"

ANSWER REVIEW:
- Map session.questions (array of 10) to review rows
- Each row: question index, short text (first 60 chars), my answer pill, opponent answer pill, correct answer
- Color: if my answer === correct → my pill is green. If opponent answer === correct → their pill is green. Wrong = red.
- NOTE: session.answer_key is available after game ends (server puts it in the response)
- "Lihat Pembahasan" accordion per question: shows session.questions[i].exp1 + exp2 if included

Wait — questions stored in duel_sessions.questions don't include exp1/exp2 to keep payload small.
So review only shows: which answer was correct. Full pembahasan not available in duel (refer user to Practice Mode for deeper explanation).
Show a subtle note: "Latih soal serupa di Practice Mode untuk lihat pembahasan lengkap →"

CTA BUTTONS:
- "Tantang Lagi ⚡" → calls onRematch (same opponent, same subtest)
- "Cari Lawan Baru" → calls onNewDuel → router.push('/duel')
- "Lihat Profil" → router.push('/profile')

ANIMATIONS:
- Hero banner: scale in from 0.8 on mount
- Stats cards: stagger in with 0.1s delay each
- Answer review rows: stagger in with 0.05s delay each
- If win: Confetti component fires on mount
```

---

### PROMPT C6 — Navigasi: Ganti AI Assistant → Duel

```
Update the main navigation in NALARA to replace "AI Assistant" with "Duel Mode".

FILES TO UPDATE:

1. app/layout.tsx (or wherever the main nav component is defined):
   - Find the navigation link that points to /assistant
   - Replace with: { href: '/duel', label: 'Duel', icon: Zap } from lucide-react
   - Active state: same indigo highlight as other nav items
   - On mobile bottom nav: replace assistant icon (BrainCircuit) with Zap icon for Duel

2. app/practice/page.tsx:
   - The "Ask AI" button (BrainCircuit icon, line ~641 in current code) that calls router.push('/assistant')
   - KEEP THIS BUTTON — it's the only remaining entry point to AI Assistant from practice context
   - No changes needed here

3. If there is a dashboard/home page (app/page.tsx or app/dashboard/page.tsx):
   - If there's a card/shortcut for "Ask AI Assistant", update it to "Duel Arena" pointing to /duel
   - Update icon from BrainCircuit to Zap
   - Update description to: "Tantang siswa lain dalam pertandingan soal 1v1 real-time"

4. app/assistant/page.tsx:
   - Add a banner at top: "AI Assistant hanya tersedia dari menu Practice. Gunakan tombol 'Ask AI' saat mengerjakan soal."
   - Add a button: "Ke Practice Mode →" 
   - This handles any bookmarks/direct URLs to /assistant
   - Alternatively, add a redirect: if user navigates directly to /assistant, redirect to /practice

Show the exact code changes needed for each file. Use the existing nav patterns (className, icon style) from the current codebase.
```

---

## ═══════════════════════════════════════
## BAGIAN 3 — SQL MIGRATION LENGKAP
## ═══════════════════════════════════════

> Jalankan di Supabase SQL Editor setelah `NALARA_supabase_fix.sql` berhasil.

```sql
-- ============================================================
-- NALARA — Migration 003: Duel Sessions
-- Jalankan setelah 001_initial_schema dan 002_supabase_fix
-- ============================================================

begin;

-- ── 1. Duel Sessions table ───────────────────────────────────

create table if not exists public.duel_sessions (
  id                  uuid primary key default gen_random_uuid(),
  challenger_id       uuid references public.profiles(id) on delete cascade not null,
  opponent_id         uuid references public.profiles(id) on delete set null,
  status              text not null default 'pending'
                        check (status in ('pending','active','finished','cancelled')),
  subtest             text not null,

  -- Soal yang dimainkan: [{question, optA, optB, optC, optD, optE}]
  -- Jawaban benar TIDAK ada di sini untuk anti-cheat
  questions           jsonb not null default '[]'::jsonb,

  -- Jawaban benar: ["B","C",...] — hanya bisa dibaca via SECURITY DEFINER
  answer_key          jsonb not null default '[]'::jsonb,

  challenger_answers  jsonb not null default '{}'::jsonb,
  opponent_answers    jsonb not null default '{}'::jsonb,
  challenger_score    int2  not null default 0,
  opponent_score      int2  not null default 0,
  challenger_done     boolean not null default false,
  opponent_done       boolean not null default false,

  winner_id           uuid references public.profiles(id) on delete set null,
  started_at          timestamptz,
  finished_at         timestamptz,
  created_at          timestamptz not null default now()
);

-- ── 2. Indexes ───────────────────────────────────────────────

create index if not exists idx_duel_challenger   on public.duel_sessions(challenger_id);
create index if not exists idx_duel_opponent     on public.duel_sessions(opponent_id);
create index if not exists idx_duel_status       on public.duel_sessions(status);
create index if not exists idx_duel_created      on public.duel_sessions(created_at desc);

-- ── 3. RLS ───────────────────────────────────────────────────

alter table public.duel_sessions enable row level security;

-- Hanya participant yang bisa lihat sesi mereka
create policy "duel_select_participant" on public.duel_sessions
  for select to authenticated
  using (auth.uid() = challenger_id or auth.uid() = opponent_id);

-- Hanya challenger yang bisa buat sesi
create policy "duel_insert_challenger" on public.duel_sessions
  for insert to authenticated
  with check (auth.uid() = challenger_id);

-- Participant bisa update (submit jawaban, mark done)
create policy "duel_update_participant" on public.duel_sessions
  for update to authenticated
  using (auth.uid() = challenger_id or auth.uid() = opponent_id);

-- ── 4. Matchmaking Function ──────────────────────────────────

create or replace function public.find_or_create_duel(
  p_user_id    uuid,
  p_subtest    text,
  p_questions  jsonb,
  p_answer_key jsonb
) returns uuid
language plpgsql
security definer
as $$
declare
  existing_id uuid;
  new_id      uuid;
begin
  -- Cari sesi pending yang menunggu lawan (bukan milik sendiri, max 2 menit)
  select id into existing_id
  from   public.duel_sessions
  where  status       = 'pending'
    and  opponent_id  is null
    and  challenger_id <> p_user_id
    and  subtest      = p_subtest
    and  created_at   > now() - interval '2 minutes'
  order by created_at asc
  limit 1
  for update skip locked;

  if existing_id is not null then
    -- Join sebagai opponent → langsung active
    update public.duel_sessions
    set
      opponent_id = p_user_id,
      status      = 'active',
      started_at  = now()
    where id = existing_id;

    return existing_id;
  end if;

  -- Tidak ada yang menunggu → buat sesi baru
  insert into public.duel_sessions
    (challenger_id, subtest, questions, answer_key)
  values
    (p_user_id, p_subtest, p_questions, p_answer_key)
  returning id into new_id;

  return new_id;
end;
$$;

grant execute on function public.find_or_create_duel(uuid, text, jsonb, jsonb)
  to authenticated;

-- ── 5. Auto-cancel stale pending sessions ────────────────────
-- (Opsional: jalankan via pg_cron atau Supabase scheduled function)

create or replace function public.cancel_stale_duels()
returns void
language sql
security definer
as $$
  update public.duel_sessions
  set status = 'cancelled'
  where status   = 'pending'
    and created_at < now() - interval '2 minutes';
$$;

-- ── 6. Verifikasi ────────────────────────────────────────────
select tablename, rowsecurity
from pg_tables
where tablename = 'duel_sessions';

commit;
```

---

## CHECKLIST IMPLEMENTASI DUEL MODE

```
PRE-CODE:
[ ] Jalankan 003_duel_sessions.sql di Supabase SQL Editor
[ ] Buat /public/duel_questions.csv (isi dengan soal berbeda dari questions.csv)
[ ] Aktifkan Supabase Realtime untuk tabel duel_sessions di Dashboard → Database → Replication

CODE:
[ ] lib/duel.ts — semua functions
[ ] app/duel/page.tsx — Lobby
[ ] app/duel/[id]/page.tsx — Orchestrator
[ ] components/duel/ — semua 5 screen components
[ ] Update navigasi (ganti /assistant → /duel di nav)
[ ] Buat supabase/functions/score-duel/ — Edge Function

TESTING:
[ ] Buka 2 tab browser berbeda, login dengan 2 akun berbeda
[ ] Keduanya pilih subtest yang sama, klik "Mulai Duel"
[ ] Verifikasi matchmaking: session yang sama terbuka di kedua tab
[ ] Verifikasi realtime: progress dot opponent update di tab lain
[ ] Verifikasi scoring: skor benar setelah keduanya selesai
[ ] Verifikasi XP/gems tersimpan ke profiles setelah selesai

POST-DEPLOY:
[ ] Monitor Supabase Realtime connection count
[ ] Set up auto-cancel cron untuk stale pending sessions
[ ] Pastikan answer_key tidak muncul di network tab (test dengan devtools)
```
