# NALARA — Stitch AI Design Prompts
> Gunakan prompt ini di Google Stitch AI (https://stitch.withgoogle.com)  
> **Cara pakai:** Mulai dengan PROMPT 0 (Design System) di percakapan baru, lalu lanjutkan dengan prompt per halaman dalam satu sesi yang sama agar style konsisten.

---

## PROMPT 0 — Design System & Brand Identity
> Paste ini PERTAMA sebelum meminta halaman apapun.

```
Design a modern web application called NALARA — an adaptive SNBT (Indonesian university entrance exam) preparation platform for high school students aged 16–19.

BRAND IDENTITY:
- Name: NALARA
- Tagline: "Master Math. With Logic."
- Personality: Smart, motivating, slightly gamified — like a premium game meets an elite study tool
- Target user: Indonesian high school students preparing for SNBT exam

DESIGN PHILOSOPHY:
- Clean and focused — no visual clutter, every element earns its place
- Gamified but not childish — think Duolingo meets Linear meets a cosmic RPG
- Two visual modes: Light mode (main learning pages) and Dark Cosmic mode (badges, mastery, leaderboard)

COLOR SYSTEM:
Primary: Indigo #4338CA (buttons, links, accents)
Secondary: Purple #7C3AED (headings, highlights)
Success/Positive: Emerald #059669
Brand Dark: #131B2E (dark backgrounds, headings)
Body Text: #464554
Background Light: #FAF8FF (off-white with slight purple tint)
Surface White: #FFFFFF
Border: #CBD5E1
Dark Surface: #0B0F19 (for dark mode pages)
Dark Accent: indigo/purple gradients on dark backgrounds

TYPOGRAPHY:
- Font: Inter or Plus Jakarta Sans (modern, clean)
- Heading weights: Black (900) and Bold (700)
- Body: Medium (500) and Regular (400)
- Math formulas: rendered inline with subtle background

COMPONENT STYLE:
- Border radius: Large (2rem/32px for cards, 9999px for buttons and tags)
- Shadows: Soft, colored shadows matching the accent (e.g., shadow-indigo-200)
- Cards: White with subtle border or shadow, generous padding (2rem)
- Buttons: Primary = indigo gradient, pill-shaped, tall (h-12 to h-16)
- Tags/chips: Small, rounded-full, colored background with matching text
- Inputs: Clean, minimal border, focus ring in indigo

GAMIFICATION VISUAL LANGUAGE:
- Gems: blue diamond icon 💎
- Streak: flame icon 🔥 in amber/orange
- Points/XP: star or lightning bolt in gold
- Level badges: cosmic theme (stars, planets, nebulas)
- Progress bars: thin, colorful, segmented per lesson count

SPACING & LAYOUT:
- Max content width: 1200px, centered
- Section padding: 6rem vertical on landing, 2.5rem on app pages
- Grid: 12-column, card grids use 1-2-3 columns (responsive)
- Navigation: Fixed top navbar (light) with logo left, nav items center-right

Now please design the complete UI system for NALARA based on these specifications.
```

---

## PROMPT 1 — Landing Page (Homepage)

```
Design the NALARA landing page. NALARA is an SNBT (Indonesian university entrance exam) preparation platform.

PAGE SECTIONS:

1. NAVBAR (fixed, white background, subtle bottom border):
   - Left: "NALARA" logo in indigo bold
   - Center: navigation links — Fitur, Modul, Tryout, Tentang
   - Right: "Masuk" (ghost button) + "Mulai Gratis" (indigo pill button)

2. HERO SECTION (large, full-width, light #FAF8FF background):
   - Top chip: "Platform Persiapan SNBT #1" — small pill badge in indigo-50
   - Headline (huge, black weight): "Kuasai SNBT." then "Dengan Logika." — second line in indigo gradient
   - Subheadline: "Stop hafal rumus. Mulai pahami MENGAPA. Platform adaptif berbasis AI untuk semua subtes SNBT."
   - CTA buttons: "Mulai Persiapan" (large indigo pill) + "Lihat Modul" (outline pill)
   - Background: subtle purple/indigo blur circles in corners (abstract, not distracting)

3. STATS STRIP (white background, full width):
   - 4 stats in a row: "10.000+ Pelajar Aktif" | "1 Juta+ Soal Dijawab" | "8 Subtes SNBT" | "94% Tingkat Keberhasilan"
   - Each stat: large bold number + small colored label below

4. FEATURES GRID (3 columns):
   - Card 1 — Think Mode: brain-circuit icon, indigo icon box
     Title: "Think Mode" | Desc: "Pelajari MENGAPA bukan hanya BAGAIMANA. Derivasi logis step-by-step."
   - Card 2 — Adaptive Path: target icon
     Title: "Adaptive Path" | Desc: "Sistem latihan yang fokus ke kelemahanmu secara real-time."
   - Card 3 — Social Learning: users icon + "Baru" badge in indigo
     Title: "Social Learning Loop" | Desc: "Duel teman, buat Streak Pact, dan pantau pencapaian komunitas."

5. SOCIAL PROOF / TESTIMONIALS:
   - 3 student cards with photo avatar, name, school, short quote about NALARA

6. FOOTER: minimal, centered copyright

Style: modern, clean, generous whitespace. Hero should feel premium and motivating.
```

---

## PROMPT 2 — Dashboard (Main App Hub)

```
Design the NALARA Dashboard — the main hub after login. This is what users see every day.

LAYOUT: Fixed left sidebar (desktop) or bottom tab bar (mobile) + main content area

LEFT SIDEBAR (narrow, indigo-branded):
- NALARA logo at top
- Navigation icons with labels: Dashboard, Belajar, Latihan, Duel, Leaderboard, Asisten AI, Profil
- Active state: white background pill, indigo text
- Bottom: user avatar + name + "Level 4 — Galactic Core" small text

MAIN CONTENT — TOP SECTION (Welcome Bar):
- "Halo, Rizky! 👋" heading
- Streak counter: flame icon 🔥 "12 Hari Streak" in amber pill
- Total points: ⭐ "4.820 Poin" 
- Gems: 💎 "320 Gems"
- Row of 3 quick stats, white card style

MAIN CONTENT — SNBT PROGRESS (8 radial/progress cards):
- Section title: "Progress SNBT-mu"
- 8 small cards in 4x2 grid, each showing:
  - Subtes name (e.g. "Penalaran Umum")
  - Circular progress ring with % in center
  - Color coded: red for <40%, amber for 40-70%, green for >70%

MAIN CONTENT — SOCIAL LOOP SECTION:
- Section title: "Social" with green dot "● Live"
- Left card — DUEL INVITE: 
  "Aulia mengundangmu duel! Penalaran Matematika · Medium"
  [Tolak] [Terima Duel →] buttons
- Right card — STREAK PACT STATUS:
  "Pact dengan Aulia" 
  Partner avatar + "✓ Sudah aktif hari ini" in green
  Your avatar + "Belum aktif hari ini" in amber — with CTA "Penuhi Pact →"

MAIN CONTENT — QUICK ACTIONS:
- 3 large cards: "Lanjutkan Belajar" (last module), "Mulai Latihan Cepat", "Lihat Try Out"

Style: clean white cards on #FAF8FF background, indigo accents, the social section should feel alive with subtle animations implied.
```

---

## PROMPT 3 — Practice Mode (Latihan Soal)

```
Design the NALARA Practice Mode page — adaptive SNBT question practice.

LAYOUT: Two-panel on desktop (left: question, right: progress/stats), single column on mobile.

TOP BAR:
- Back arrow + "Latihan Soal"
- Topic chip: "Penalaran Umum" (indigo pill, with dropdown chevron)
- Difficulty chip: "Medium" (amber pill, clickable)
- Think Mode toggle: small switch "Think Mode ON" with brain icon

STREAK COMBO BAR (below top bar, full width):
- Animated flame with current streak: "🔥 7x Streak"
- Combo multiplier shown: "2× Poin"
- Progress to next milestone: "3 lagi untuk 10× bonus!"
- Thin progress bar in amber

QUESTION CARD (main, large white card with shadow):
- Question number + total: "Soal 8 dari 20"
- Topic badge: "Penalaran Umum · Medium"
- Question text (large, readable): "Perhatikan pernyataan berikut: Semua mahasiswa rajin belajar. Rizky adalah mahasiswa. Maka kesimpulan yang tepat adalah..."
- Math formula if present: rendered in a subtle gray-bg inline block
- 5 answer options (A to E): white cards with left letter badge, hover state = indigo border, selected = indigo fill

AFTER ANSWER (feedback state):
- Correct: green checkmark overlay, "Benar! +20 Poin +4 💎" toast
- Wrong: red X overlay, correct answer highlighted in green
- Think Mode explanation: slides down below — Step 1: "Identifikasi premis..." Step 2: "Tarik kesimpulan..."
- "Soal Berikutnya →" button

RIGHT PANEL — SESSION STATS:
- "Sesi Ini" header
- Accuracy donut chart: "75% Akurat"  
- Points earned this session: "340 Poin"
- Questions: "8 Benar / 2 Salah"
- Domain proficiency bar: "Penalaran Umum +3%"

Style: focus on readability. Question card should be calm and focused. Feedback animations implied by design states shown.
```

---

## PROMPT 4 — Duel Mode (Social Learning — NEW)

```
Design the NALARA Duel Mode — real-time 1v1 competitive question battle between two users.

Show THREE states of the Duel screen:

STATE 1 — LOBBY / MATCHMAKING:
- Page title: "Duel Mode ⚡"
- Tab bar: "Tantang Teman" | "Lawan Acak"
- "Tantang Teman" tab:
  - Search input: "Cari username teman..."
  - Recent duels list: 3 users with avatar, name, win/loss record, "Tantang" button
- Subtes selector: horizontal pill chips for all 8 SNBT subtests
- Big "Mulai Cari Lawan" button (indigo gradient, full width)
- Bottom: "Win Rate-mu: 68% · 45 Duel Total · 5 Win Streak terbaik"

STATE 2 — ACTIVE DUEL (in-progress):
- Header: "DUEL — Penalaran Matematika ⚡ Medium"
- Timer bar: countdown "4:23" remaining, red when < 60s
- YOUR SIDE (left, indigo themed):
  - Your avatar + "Rizky (Level 5)"
  - Score: large "6 / 10"
  - Answer status dots: 10 circles, green = benar, red = salah, gray = belum
- VS divider in center with lightning bolt
- OPPONENT SIDE (right, purple themed):
  - Opponent avatar + "Aulia (Level 5)"
  - Score: "5 / 10" 
  - Their answer dots (only correct/wrong visible, not which option)
- QUESTION AREA (below scoreboard):
  - Current question #7 with 5 options
  - Timer per-soal: thin progress bar above question

STATE 3 — RESULTS:
- Winner announcement: large "KAMU MENANG! 🏆" or "Kamu Kalah 😤"
- Score comparison: Rizky 8/10 vs Aulia 5/10
- Time: 4 minutes 12 seconds
- Rewards box: "+50 Poin · +15 💎 · +1 Win Streak"
- Answer review: side-by-side comparison of both answers per question
- "Duel Lagi" + "Kembali ke Dashboard" buttons

Style: energetic, competitive feel. Active duel state should feel tense and exciting — bold typography, clear score visibility.
```

---

## PROMPT 5 — Streak Pact (Social Learning — NEW)

```
Design the NALARA Streak Pact page — a social accountability system where two users commit to study together daily.

LAYOUT: Single page with clear sections

HEADER:
- Title: "Streak Pact 🤝"
- Subtitle: "Buat komitmen belajar bersama. Kalau salah satu absen, keduanya kehilangan bonus."

ACTIVE PACT CARD (if user has one — large prominent card):
- Card style: gradient indigo-to-purple, white text
- "Pact Aktif" badge top-right
- Two user avatars connected by a chain/link icon in center
- Left: Your info — avatar, name, "✓ Sudah aktif hari ini" in green
- Right: Partner info — avatar, "Aulia Putri", "✓ Sudah aktif hari ini" in green
- CENTER: Pact Streak counter — large "🔥 12 Hari" 
- Progress to next milestone: "18 hari lagi untuk badge Partners in Logic"
- Progress bar showing 12/30
- Bottom: today's status — "Hari ini: Keduanya aktif! +10 💎 bonus terkunci" in green

PACT MILESTONES (horizontal timeline or cards):
- Milestone 1: "7 Hari — The Bond (Silver Badge) 🔗" — ACHIEVED, green checkmark
- Milestone 2: "30 Hari — Partners in Logic (Gold Badge) 🧩" — IN PROGRESS, 12/30
- Milestone 3: "100 Hari — Eternal Pact (Cosmic Badge) ⚗️" — locked, gray

INVITE / NEW PACT SECTION (if no pact OR "add second pact"):
- "Buat Pact Baru" section
- Search input: "Cari teman via username..."
- OR share invite code: copy-able code chip "NALARA-RZK-4892"
- Rules reminder card (subtle, light indigo bg):
  - "Minimal 5 soal/hari untuk dianggap aktif"
  - "Salah satu absen = Pact Streak reset"
  - "Maksimal 2 Pact aktif bersamaan"

PACT HISTORY (simple list):
- Previous pacts with duration and final streak count

Style: warm, collaborative feel — contrast with Duel's competitive energy. Green and teal accents for "together" feeling. The active pact card should feel like a team achievement.
```

---

## PROMPT 6 — Study Feed (Social Learning — NEW)

```
Design the NALARA Study Feed — a social timeline showing academic achievements of the community.

LAYOUT: Centered content column (max 680px), like a focused activity feed

HEADER:
- Title: "Study Feed"
- "● 24 aktif sekarang" live counter in green
- Filter tabs: "Semua" | "Teman" | "Duelku"

FEED ITEMS (card list, white cards with subtle border):

Feed Item 1 — LEVEL UP:
- Avatar (Rizky) + name + time "2 menit lalu"
- Icon: 🚀 level-up icon in indigo
- Text: "Rizky naik ke Level 5 — Nebula Flux!"
- Visual: level badge with planet/nebula graphic
- Reactions: small "🔥 12" count (like/fire reaction)

Feed Item 2 — BADGE EARNED:
- Avatar (Aulia) + name + "1 jam lalu"
- Icon: 🏆 trophy icon in amber
- Text: "Aulia mendapat badge Eternal Flame"
- Badge preview: small Bronze/Gold/Cosmic badge visual with name
- Reactions: "🔥 34"

Feed Item 3 — TRY OUT SCORE:
- Avatar (Bram) + name + "3 jam lalu"
- Icon: 📊 chart icon in purple
- Text: "Bram menyelesaikan SNBT Full Simulation #1"
- Score card: "Skor: 742 / 1000" with progress bar, percentile "Top 15%"
- Reactions: "⭐ 8"

Feed Item 4 — DUEL WIN STREAK:
- Avatar (Dinda) + name + "5 jam lalu"
- Icon: ⚡ lightning in gold
- Text: "Dinda menang 5 duel berturut-turut di Penalaran Matematika!"
- Win streak visual: 5 small duel win badges in a row
- Reactions: "🔥 21"

Feed Item 5 — STREAK PACT MILESTONE:
- Two avatars side by side (Rizky & Aulia) + "kemarin"
- Icon: 🤝 handshake in indigo
- Text: "Rizky & Aulia mencapai 30 hari Streak Pact!"
- Milestone badge: "Partners in Logic (Gold)" preview
- Reactions: "🎉 45"

PRIVACY TOGGLE (floating or in header):
- "Tampilkan aktivitasku di Feed" toggle switch

Style: clean, minimal feed. Achievement cards should feel celebratory but not noisy. Muted background, white cards. Reactions are lightweight — fire/star emoji counts only, no comments.
```

---

## PROMPT 7 — Badge Almanac

```
Design the NALARA Badge Almanac page — a dark-themed collection of 36 achievement badges.

OVERALL STYLE: Dark cosmic theme. Background: #0B0F19 (near black). Text: white/light gray. 
This is the ONE page that breaks from the light theme — it should feel like opening a trophy room.

HEADER:
- Background: dark #0B0F19
- Small label: "SUPREME TROPHIES" in tiny indigo uppercase tracking-widest
- Title: "Badge Almanac" in large white bold
- Subtitle: "Kumpulkan 36 trophy tertinggi. Setiap badge mewakili tonggak evolusi matematikamu."
- Right side: "12 / 36 Terbuka" in large white bold + "UNLOCKED TROPHIES" label

BADGE CATEGORY SECTION (repeat for each of 9 categories):
Category header: Category name (e.g., "STREAK") in indigo uppercase + count "5 badges"

Badge cards (horizontal scroll or grid of 5):
Each badge card:
- LOCKED state: dark gray card (#1A1F2E), gray icon box, gray text, lock icon
- UNLOCKED Bronze: amber-brown gradient, warm glow
- UNLOCKED Silver: light gray gradient, subtle white glow
- UNLOCKED Gold: yellow-orange gradient, golden glow
- UNLOCKED Platinum: cyan-blue gradient, bright blue glow
- UNLOCKED Cosmic: indigo-purple-black gradient, intense purple glow + sparkle effect

Badge card contents:
- Top: tier label (BRONZE/SILVER/GOLD/PLATINUM/COSMIC) in tiny uppercase
- Center: large emoji icon (e.g., 🔥 for streak badges)
- Badge name: e.g., "Eternal Flame"
- Requirement: "Reach a 100-Day streak"
- Locked: shows requirement with 🔒

SHOW 3 CATEGORIES in the design:
1. STREAK (5 badges): The Spark ✨ | The Fire Starter 🔥 | The Phoenix Fire 🦅 | Eternal Flame ☄️ | Sun God ☀️
2. GRIND (5 badges): First Steps 🚶 | Century Mark 💯 | Marathon Runner 🏃 | The Machine ⚙️ | Omniscient 👁️
3. PACT — NEW (3 badges): The Bond 🔗 | Partners in Logic 🧩 | Eternal Pact ⚗️

Show mix of locked and unlocked states within each category.

Style: premium, dark, cosmic. Badge cards should feel like physical collectibles. Glows and gradients are the main visual language here.
```

---

## PROMPT 8 — Mastery & Level Page

```
Design the NALARA Mastery page — shows user's overall learning mastery, level progression, and detailed stats.

SPLIT LAYOUT: Dark hero section (top 40%) + white content (bottom 60%)

TOP SECTION — DARK HERO (#131B2E background, white text):
- Stars/particles background (subtle)
- User's current level: large centered display
  - Planet/cosmic icon for level
  - "LEVEL 5" in huge bold
  - "NEBULA FLUX" in indigo/purple gradient
- XP Progress: "10.420 / 15.000 Poin untuk Level 6 — Pulsar Pulse"
- Wide XP bar in indigo gradient
- Three stats in a row: "Top 15% Global" | "12 Hari Streak" | "847 Soal Selesai"

LEVEL ROADMAP (horizontal scrollable or vertical timeline):
Show 10 levels with icons:
🌱 L1 Foundations (completed, green)
🛰️ L2 Orbitals (completed)
🕳️ L3 Singularity (completed)
⚛️ L4 Galactic Core (completed)
☁️ L5 Nebula Flux ← CURRENT (indigo, active state)
⚡ L6 Pulsar Pulse (locked, gray)
🌌 L7 Event Horizon (locked)
💥 L8 Supernova (locked)
💎 L9 Quasar (locked)
👑 L10 The Apex (locked, special golden treatment)

DOMAIN MASTERY SECTION (white background, 8 progress bars):
Title: "Penguasaan per Subtes SNBT"
Each subtest as a row:
- Subtest name + icon
- Thin colored progress bar
- Percentage + "X/Y Lesson"
Color coding: red <40%, amber 40-70%, green >70%

BADGES PREVIEW (bottom):
"Badgemu" — horizontal scroll of unlocked badges (small versions)
"Lihat Semua →" link

Style: the top dark section should feel epic and aspirational. Bottom white section is clean data display.
```

---

## PROMPT 9 — Leaderboard

```
Design the NALARA Leaderboard page — global ranking of top students.

HEADER:
- Title: "Leaderboard"
- "● Update setiap 10 menit" live indicator
- Filter tabs: "Overall" + 8 SNBT subtest tabs (horizontal scroll)
- Tab 2: "Duel Ranking" (new tab for Social Loop)

TOP 3 PODIUM (hero section, indigo bg):
- Podium visual with 3 students:
  - 1st (center, tallest): Gold crown 👑, large avatar, name, score "12.840 Poin"
  - 2nd (left): Silver medal 🥈, avatar, name, score
  - 3rd (right): Bronze medal 🥉, avatar, name, score
- All 3 show streak badge and current level

LEADERBOARD TABLE (ranks 4-20):
Each row (white card style):
- Rank number (bold, colored for top 10)
- Avatar
- Name + Level badge ("Lv.5 Nebula Flux")
- Points (bold right-aligned)
- Streak 🔥 count
- Trend arrow (↑↓ vs yesterday)

YOUR RANK HIGHLIGHT:
- Sticky row or highlighted row: "Kamu — #47" with indigo background
- "Top 40% Pengguna" percentile badge

DUEL RANKING TAB:
Different columns: Avatar | Name | Win Rate | Total Duels | Best Streak | Rank

Style: competitive, energetic. Podium top section can have stars/confetti particles. Table rows are clean and scannable.
```

---

## PROMPT 10 — Try Out Page

```
Design the NALARA Try Out page — SNBT simulation with IRT scoring.

HEADER:
- Title: "Try Out SNBT"
- Subtitle: "Simulasi ujian penuh dengan IRT scoring — akurasi prediktif setara SNBT resmi"
- Gem balance: "Saldo: 💎 840 Gems"

TRY OUT PACKAGE CARDS (3 cards):

Card 1 — FREE DEMO (indigo gradient card):
- Badge: "GRATIS" in green
- Title: "SNBT 2024 Simulation — Demo"
- Details: "80 Soal · 120 Menit · Semua Subtes SNBT · IRT Scoring"
- Previous score (if done): "Skor Terakhir: 650" with progress bar
- CTA: "Mulai Try Out →" (white button on indigo)

Card 2 — PREMIUM (white card with indigo border):
- Badge: "PREMIUM" in indigo
- Lock icon 🔒 if not purchased
- Title: "SNBT Full Simulation #2"
- Details: "80 Soal · 120 Menit · Tingkat Kesulitan Lebih Tinggi · IRT Scoring"
- Price: "💎 1.000 Gems"
- CTA: "Buka dengan Gems" or "Mulai" if owned

Card 3 — PREMIUM (same structure, different content)

IRT SCORING EXPLANATION BOX (subtle info box):
- "Apa itu IRT Scoring?" collapsible
- Brief explanation with icon
- "Skor SNBT kami setara format resmi (0–1000)"

PAST RESULTS SECTION (if user has completed tryouts):
- Title: "Riwayat Try Out"
- Table: Date | Package | Skor | Breakdown per Subtes | Percentile
- Score trend small line chart

Style: professional and trustworthy. Try out is a serious feature — design should convey reliability and accuracy, not gamey.
```

---

## CATATAN PENGGUNAAN

### Urutan yang Disarankan di Stitch:
1. Paste PROMPT 0 dulu di sesi baru
2. Lanjutkan dengan PROMPT 1 (Landing) di sesi yang sama
3. Prompt 2–10 bisa di sesi yang sama atau terpisah

### Tips untuk Hasil Terbaik:
- Jika Stitch menghasilkan warna yang berbeda, tambahkan: *"Use indigo #4338CA as the primary color, not blue"*
- Jika layout kurang sesuai, tambahkan: *"Show desktop and mobile view side by side"*
- Untuk iterasi: *"Keep the same design system but make the [section] more [compact/spacious/dark]"*
- Minta specific component: *"Also design the badge card component in all 5 tier states: Bronze, Silver, Gold, Platinum, Cosmic"*

### Komponen Tambahan yang Bisa Diminta:
- Student Card (profile card yang bisa dibagikan)
- Streak Combo animation states (3×, 5×, 10×)
- Duel invitation notification modal
- Level-up celebration popup
- Think Mode explanation panel
- Mobile bottom navigation bar
- Onboarding flow (3-step tour)
