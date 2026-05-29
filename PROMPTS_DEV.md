# Nalara — Dev Prompts

Prompt-prompt ini dibuat berdasarkan analisis kode aktual di repo ini.
Paste langsung ke Claude Code (claude) di terminal project root.

---

## PROMPT 1 — Fix: Matchmaking session tetap di DB saat user pindah menu

```
Kamu adalah engineer yang mengerjakan app Nalara (Next.js + Supabase).

**Bug:** Di `app/duel/page.tsx`, saat user sedang matchmaking (`isSearching = true`)
lalu pindah tab ke "Tantang", komponen tidak unmount karena tab switch hanya
mengubah `activeTab` state — jadi `cancelMatchmaking` tidak pernah dipanggil.
Akibatnya row `duel_sessions` dengan `status = "waiting"` tetap ada di database,
menyebabkan matchmaker RPC `find_or_create_duel` bisa memasangkan user lain
ke sesi "ghost" yang sudah ditinggalkan.

**File yang relevan:**
- `app/duel/page.tsx` — state `isSearching`, `currentSession`, `unsubscribeRef`
- `lib/duel.ts` — fungsi `cancelMatchmaking(sessionId)` yang mendelete row
- `components/duel/WaitingScreen.tsx` — tampil saat `isSearching === true`

**Yang harus diperbaiki:**

1. Di `app/duel/page.tsx`, tambahkan `useEffect` yang memantau `isSearching`.
   Jika `isSearching` berubah dari `true` ke `false` DAN ada `currentSession?.id`,
   pastikan `cancelMatchmaking` sudah dipanggil. (Ini safety net, bukan pengganti
   `handleCancelMatchmaking`.)

2. Tambahkan `useEffect` cleanup yang memanggil `handleCancelMatchmaking` saat
   komponen unmount HANYA JIKA `isSearching` sedang `true` pada saat itu.
   Gunakan ref untuk melacak nilai terbaru `isSearching` agar closure tidak stale:
   ```ts
   const isSearchingRef = React.useRef(isSearching);
   useEffect(() => { isSearchingRef.current = isSearching; }, [isSearching]);
   useEffect(() => {
     return () => {
       if (isSearchingRef.current) handleCancelMatchmaking();
     };
   }, []); // hanya saat unmount
   ```

3. Di `handleCancelMatchmaking`, tambahkan guard agar tidak double-call:
   set `isSearching = false` SEBELUM memanggil `cancelMatchmaking(currentSession.id)`,
   dan wrap dalam `if (currentSession?.id)` check.

4. Di `lib/duel.ts` fungsi `cancelMatchmaking`, ubah dari hard-delete menjadi
   soft-cancel: update `status` ke `"cancelled"` alih-alih `.delete()`, agar
   data historis tidak hilang dan RPC bisa mengabaikan baris `cancelled`:
   ```ts
   const { error } = await supabase
     .from("duel_sessions")
     .update({ status: "cancelled", updated_at: new Date().toISOString() })
     .eq("id", sessionId)
     .eq("status", "waiting"); // hanya cancel jika masih waiting
   ```
   Pastikan RPC `find_or_create_duel` di Supabase juga memfilter
   `status NOT IN ('cancelled', 'finished')` saat mencari sesi waiting.

5. Setelah semua perubahan, verifikasi tidak ada memory leak:
   `unsubscribeRef.current` harus selalu di-clear setelah dipanggil
   (set ke `null` setelah invoke).

Jangan ubah UI sama sekali. Hanya perbaiki logika cleanup/cancellation.
```

---

## PROMPT 2 — Feature: Menu "Find People" di Duel (cari by nama / ID nal-xxxxxx)

```
Kamu adalah engineer yang mengerjakan app Nalara (Next.js + Supabase).

**Feature:** Tambahkan tab ketiga "Cari" di Duel Hub untuk mencari user
berdasarkan display_name ATAU Nalara ID dengan format `nal-xxxxxx`
(6 karakter alfanumerik dari UUID user, misal `nal-a3f9c2`).

**File yang relevan:**
- `app/duel/page.tsx` — tab switcher (`activeTab` state, 3 tombol)
- `components/duel/ChallengeTab.tsx` — pola komponen yang bisa dijadikan referensi
- `lib/social.ts` — fungsi Supabase query (tambahkan fungsi baru di sini)
- `lib/types.ts` — tipe `FollowListItem` (bisa reuse)
- `components/StudentCardModal.tsx` — modal profil yang sudah ada

**Yang harus diimplementasikan:**

### 1. `lib/social.ts` — tambahkan fungsi `searchUsers`
```ts
export async function searchUsers(query: string): Promise<FollowListItem[]> {
  const supabase = createClient();
  // Jika query dimulai dengan "nal-", ekstrak 6 char ID dan cari by substring UUID
  // Jika tidak, cari by display_name ILIKE
  const isNalId = query.toLowerCase().startsWith("nal-");
  let qb = supabase
    .from("profiles")
    .select("id, display_name, photo_url, current_level, total_points, is_public_card")
    .limit(10);

  if (isNalId) {
    const shortId = query.slice(4).toLowerCase(); // ambil setelah "nal-"
    qb = qb.ilike("id", `${shortId}%`); // UUID dimulai dengan shortId
  } else {
    qb = qb.ilike("display_name", `%${query}%`);
  }

  const { data, error } = await qb;
  if (error) throw error;
  return (data ?? []) as FollowListItem[];
}

// Helper: generate Nalara ID dari UUID (tampilkan saja di UI, bukan simpan)
export function toNalaraId(uuid: string): string {
  return "nal-" + uuid.replace(/-/g, "").slice(0, 6).toLowerCase();
}
```

### 2. Buat komponen baru `components/duel/FindPeopleTab.tsx`
Komponen ini harus:
- Memiliki `<input>` search dengan placeholder "Cari nama atau ID nal-xxxxxx"
- Debounce input 400ms sebelum query (gunakan `useEffect` + `setTimeout`)
- Loading spinner saat mencari
- Tampilkan hasil sebagai list card mirip `ChallengeTab` bagian "Tantang Following":
  avatar, display_name, level, total_points
- Di setiap card:
  - Tombol "Tantang" (call `sendChallenge` dari `lib/challenges.ts`) — hanya
    jika user sudah di-follow atau sudah mutual follow.
  - Tombol "Follow" (call `followUser` dari `lib/social.ts`) — jika belum follow.
  - Klik nama/avatar membuka `StudentCardModal`.
- Tampilkan Nalara ID user (`nal-xxxxxx`) sebagai teks kecil di bawah display_name,
  di-generate client-side dengan `toNalaraId(user.id)`.
- Empty state: "Ketik nama atau ID untuk mencari pemain lain."
- Error state: "Gagal mencari. Coba lagi."

### 3. `app/duel/page.tsx` — tambahkan tab ketiga
- Tambahkan `"cari"` ke tipe `activeTab`: `"arena" | "tantang" | "cari"`
- Tambahkan tombol tab ketiga dengan icon `Search` dari lucide-react, label "Cari"
- Render `<FindPeopleTab />` saat `activeTab === "cari"` (di dalam `div` yang sama
  dengan `ChallengeTab`)

### 4. Profile page `app/profile/[id]/page.tsx`
- Pastikan Nalara ID (`nal-xxxxxx`) ditampilkan di profil publik menggunakan
  `toNalaraId(userId)` — letakkan di bawah display_name sebagai badge/chip kecil
  dengan background slate-100, font mono, copyable (onClick copy to clipboard).

Styling harus konsisten dengan `ChallengeTab.tsx` (Tailwind, rounded-2xl, slate palette).
Jangan install package baru.
```

---

## PROMPT 3 — Enhancement: Learn Page

```
Kamu adalah engineer yang mengerjakan app Nalara (Next.js + Supabase).

**Goal:** Tingkatkan `app/learn/page.tsx` dan `app/learn/[moduleId]/page.tsx`
agar lebih engaging dan informatif tanpa mengubah routing atau data structure.

**File yang relevan:**
- `app/learn/page.tsx` — halaman daftar modul
- `app/learn/[moduleId]/page.tsx` — halaman detail modul + lessons
- `lib/modules.ts` — data MODULES (ModuleData[])
- `components/MathRenderer.tsx` — render LaTeX
- `lib/types.ts` — UserProfile (completedLessons, domainProficiency, dll)

**Perubahan yang harus dilakukan:**

### A. `app/learn/page.tsx`

1. **Overall progress bar di atas grid:**
   Tambahkan section sebelum grid modul yang menampilkan:
   - Total lessons selesai dari semua modul vs total keseluruhan
   - Progress bar horizontal dengan persentase
   - Label "X pelajaran selesai · Y tersisa"
   Hitung dari `metadata.completedLessons` dan total `MODULES.reduce(...totalLessons)`.

2. **"Lanjutkan belajar" shortcut:**
   Cari modul terakhir yang paling recently accessed (modul dengan lesson completed
   terbanyak yang belum 100%). Tampilkan sebagai banner/highlight di atas grid
   dengan tombol "Lanjutkan →" yang langsung ke `/learn/${module.id}`.
   Jika semua selesai, tampilkan "Semua modul selesai 🎉".

3. **Filter/sort sederhana:**
   Tambahkan 3 toggle chip di atas grid: "Semua" | "Belum mulai" | "Sedang berjalan"
   Filter `MODULES` berdasarkan proficiency dari `domainProficiency`.
   State chip disimpan di `useState`, tidak perlu URL param.

4. **Module card — tambahkan estimated time:**
   Di `ModuleCard`, tambahkan teks kecil di bawah judul:
   "~{totalLessons × 15} menit" dengan icon Clock dari lucide-react.

### B. `app/learn/[moduleId]/page.tsx`

1. **Lesson card — status visual yang lebih jelas:**
   Setiap lesson di list harus memiliki state visual:
   - ✅ Selesai: background hijau muda, checkmark, teks "Selesai"
   - ▶️ Berikutnya: border indigo, label "Berikutnya" — lesson pertama yang belum selesai
   - 🔒 Terkunci (opsional, hanya jika lesson sebelumnya belum selesai): opacity 50%
   Gunakan `completedLessons` dari `metadata` untuk menentukan status.

2. **Completion celebration:**
   Saat `handleCompleteLesson` dipanggil dan modul mencapai 100%:
   Tampilkan modal/overlay celebration dengan animasi (framer-motion sudah ada)
   berisi: "Modul Selesai! 🎉", nama modul, XP gained (250 × jumlah lesson),
   dan tombol "Kembali ke Learning Path".

3. **Resume position:**
   Saat masuk ke halaman modul, auto-scroll ke lesson berikutnya yang harus
   diselesaikan (lesson pertama yang tidak ada di `completedLessons`).
   Gunakan `useEffect` + `element.scrollIntoView({ behavior: 'smooth' })`.

4. **Breadcrumb navigasi:**
   Di atas halaman tambahkan breadcrumb: "Belajar / {module.title}"
   Kedua item clickable (Belajar → /learn, title tidak clickable).

Semua perubahan menggunakan komponen Tailwind existing + framer-motion yang sudah
terinstall. Jangan install package baru. Jangan ubah `lib/modules.ts`.
```

---

## PROMPT 4 — Feature: Social Loop

```
Kamu adalah engineer yang mengerjakan app Nalara (Next.js + Supabase).

**Goal:** Tambahkan "social loop" — sistem activity feed sederhana yang membuat
users terus kembali ke app karena ingin tahu aktivitas teman/following mereka.

**File yang relevan:**
- `lib/social.ts` — follow/unfollow logic
- `lib/types.ts` — UserProfile
- `app/dashboard/page.tsx` — dashboard utama
- `components/GlobalNav.tsx` — navigasi global (untuk notif badge)
- `app/duel/page.tsx` — bisa diintegrasikan

**Implementasi dalam 3 bagian:**

---

### Bagian 1: Supabase — tabel `activity_feed`

Buat file SQL baru `supabase/migrations/006_activity_feed.sql`:
```sql
create table if not exists activity_feed (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid not null references profiles(id) on delete cascade,
  target_id uuid references profiles(id) on delete set null,
  activity_type text not null,
  -- Types: 'duel_win', 'duel_loss', 'duel_draw',
  --        'level_up', 'badge_earned', 'streak_milestone',
  --        'module_completed', 'followed_you'
  metadata jsonb default '{}',
  -- contoh metadata: { "level": 5 } atau { "badge": "fire_streak" }
  --                  atau { "duel_id": "xxx", "score": 8, "opponent": "Scholar" }
  created_at timestamptz default now()
);

-- Index untuk query feed following
create index activity_feed_actor_idx on activity_feed(actor_id, created_at desc);
create index activity_feed_target_idx on activity_feed(target_id, created_at desc);

-- RLS
alter table activity_feed enable row level security;

-- User bisa baca activity dari orang yang di-follow + milik sendiri
create policy "read own and following activity"
  on activity_feed for select
  using (
    actor_id = auth.uid()
    or actor_id in (
      select following_id from user_follows where follower_id = auth.uid()
    )
  );

-- Insert hanya via service role (dari API route atau trigger)
create policy "service insert"
  on activity_feed for insert
  with check (actor_id = auth.uid());
```

---

### Bagian 2: `lib/feed.ts` — helper functions (buat file baru)

```ts
import { createClient } from "@/lib/supabase/client";

export interface FeedItem {
  id: string;
  actor_id: string;
  target_id: string | null;
  activity_type: string;
  metadata: Record<string, any>;
  created_at: string;
  actor?: {
    display_name: string | null;
    photo_url: string | null;
    current_level: number;
  };
}

/** Ambil feed dari user yang di-follow + diri sendiri. Limit 20 item terbaru. */
export async function getFeed(userId: string): Promise<FeedItem[]> { ... }

/** Catat satu aktivitas baru. */
export async function logActivity(
  actorId: string,
  type: FeedItem["activity_type"],
  metadata: Record<string, any> = {},
  targetId?: string
): Promise<void> { ... }

/** Berapa notif baru sejak `since` timestamp. */
export async function getUnreadCount(userId: string, since: string): Promise<number> { ... }
```

Implementasikan ketiga fungsi dengan query Supabase yang sesuai.

---

### Bagian 3: UI — Feed widget di Dashboard

Di `app/dashboard/page.tsx`, tambahkan section "Aktivitas Teman" setelah stats:

**Feed card per item harus menampilkan:**
- Avatar + nama actor (clickable → `/profile/[id]`)
- Teks aktivitas berdasarkan `activity_type`:
  - `duel_win`: "🏆 {name} menang duel melawan {meta.opponent}"
  - `duel_loss`: "⚔️ {name} kalah duel melawan {meta.opponent}"
  - `level_up`: "🚀 {name} naik ke Level {meta.level}!"
  - `badge_earned`: "🎖️ {name} mendapat badge {meta.badge}"
  - `streak_milestone`: "🔥 {name} streak {meta.days} hari!"
  - `module_completed`: "📚 {name} menyelesaikan modul {meta.module}"
  - `followed_you`: "👥 {name} mulai mengikutimu"
- Relative timestamp (misal "2 jam lalu") — buat helper `timeAgo(date: string)`.
- Empty state: "Belum ada aktivitas. Follow teman dari Leaderboard!"

**Integrasi `logActivity` di tempat yang tepat:**
- `app/duel/[id]/page.tsx` — saat duel `finished`, log `duel_win`/`duel_loss`/`duel_draw`
  untuk kedua player (gunakan `app/api/score-duel/route.ts` yang sudah ada).
- `app/learn/[moduleId]/page.tsx` — saat `handleCompleteLesson` membuat modul 100%,
  log `module_completed`.
- `lib/social.ts` `followUser` — log `followed_you` dengan `targetId` = user yang di-follow.
- Cek di `AuthProvider` atau profile update — jika `current_level` naik, log `level_up`.

**Tidak perlu realtime** untuk feed ini — cukup fetch saat halaman load.
Tambahkan tombol "Refresh" kecil di header section feed.

Jangan ubah schema tabel yang sudah ada. Semua perubahan harus backward-compatible.
```

---

> **Cara pakai:** Buka terminal di root project Nalara, jalankan `claude`, lalu paste
> satu prompt sekaligus. Selesaikan dan commit sebelum lanjut ke prompt berikutnya.
