# PRD — Notification Hub, Chat, Activity Friend & Welcome Popup

**Produk:** Nalara PWA  
**Versi:** 1.0  
**Tanggal:** Juni 2026  
**Status:** Draft  
**Author:** Product Team  

---

## Daftar Isi

1. [Overview & Latar Belakang](#1-overview--latar-belakang)
2. [Tujuan & Success Metrics](#2-tujuan--success-metrics)
3. [Fitur 1 — Notification Hub (Ikon Bell + Pesan)](#3-fitur-1--notification-hub)
4. [Fitur 2 — Chat (Kotak Pesan)](#4-fitur-2--chat-kotak-pesan)
5. [Fitur 3 — Menu Activity Friend](#5-fitur-3--menu-activity-friend)
6. [Fitur 4 — Welcome Popup (Login / Re-entry)](#6-fitur-4--welcome-popup)
7. [Perubahan Navigasi Global](#7-perubahan-navigasi-global)
8. [Arsitektur & Data Model](#8-arsitektur--data-model)
9. [Out of Scope](#9-out-of-scope)
10. [Dependensi & Risiko](#10-dependensi--risiko)
11. [Milestone & Timeline](#11-milestone--timeline)

---

## 1. Overview & Latar Belakang

Nalara adalah PWA gamifikasi belajar untuk pelajar dan mahasiswa (usia 15–25). Platform sudah memiliki fitur inti: Practice, Learn, Duel 1v1, Daily Challenge, Leaderboard, dan sistem Follow.

**Gap yang ditemukan dari codebase saat ini:**

- Tidak ada sistem notifikasi terpusat — tantangan duel, event follow, dan reward tidak pernah di-push ke user.
- Aktivitas teman (`ActivityFeed`) hanya tampil di Dashboard, tidak punya ruang khusus dan mudah terlewat.
- Tidak ada komunikasi real-time antar user (chat).
- Tidak ada mekanisme untuk menyambut user saat masuk dengan informasi penting (Daily Challenge, update fitur, dll.).

PRD ini mendefinisikan empat fitur yang saling terhubung untuk meningkatkan engagement sosial dan retensi user Nalara.

---

## 2. Tujuan & Success Metrics

| Tujuan | Metrik | Target (30 hari post-launch) |
|--------|--------|------------------------------|
| Tingkatkan engagement harian | DAU / MAU ratio | ≥ 35% |
| Dorong partisipasi duel | Duel dimulai per hari | +40% vs baseline |
| Tingkatkan interaksi sosial | Pesan terkirim per minggu | ≥ 500 |
| Informasikan update ke user | Daily Challenge completion rate | +25% |
| Kurangi churn D1 | User yang kembali setelah install | +15% |

---

## 3. Fitur 1 — Notification Hub

### 3.1 Deskripsi

Sebuah **ikon lonceng (bell)** di header/topbar yang menampilkan badge jumlah notifikasi belum-dibaca. Saat diklik, muncul **dropdown panel** dengan dua tab: **Notifikasi** dan **Pesan** (shortcut ke chat).

### 3.2 Lokasi di UI

```
[Topbar / AppShell]
  ┌─────────────────────────────────────────────────────────┐
  │  🌿 Nalara          [🔔 3]  [✉️ 2]   [Avatar]          │
  └─────────────────────────────────────────────────────────┘
```

Di **mobile bottom nav**, tab ke-5 saat ini adalah "Profile". Diganti/ditambah dengan ikon bell berisi badge, atau digabung dalam AppShell header atas.

### 3.3 Tipe Notifikasi

| Kategori | Event | Contoh Copy | Priority |
|----------|-------|-------------|----------|
| **Duel / Tantang** | Duel invite diterima | "⚔️ Budi menantangmu duel!" | High |
| **Duel / Tantang** | Hasil duel selesai | "🏆 Kamu menang duel vs Ani!" | High |
| **Duel / Tantang** | Pengingat duel belum dijawab | "⏳ Tantangan dari Cici belum kamu jawab (2j lagi)" | Medium |
| **Follow / Sosial** | Seseorang follow kamu | "👤 Deni mulai mengikutimu" | Low |
| **Follow / Sosial** | Teman kamu naik level | "🎉 Eka baru saja naik ke Level 8!" | Low |
| **Achievement** | Badge baru | "🥇 Kamu dapat badge 'Streak 7 Hari'!" | Medium |
| **Daily Challenge** | Pengingat DC belum dikerjakan | "📅 Daily Challenge hari ini belum selesai!" | High |
| **System** | Fitur baru / update | "✨ Fitur Chat sudah tersedia!" | Low |

### 3.4 Spesifikasi Panel Notifikasi

**Dropdown panel** (lebar 360px desktop / full-width mobile):

```
┌─────────────────────────────────────────┐
│  Notifikasi          [Tandai semua baca] │
├──────────────┬──────────────────────────┤
│ Notifikasi   │  Pesan                   │ ← dua tab
├──────────────┴──────────────────────────┤
│ [•] ⚔️ Budi menantangmu duel!    2m ago │
│     [Terima]  [Tolak]                   │
├─────────────────────────────────────────┤
│ [•] 👤 Deni mulai mengikutimu    1j ago │
├─────────────────────────────────────────┤
│     🥇 Kamu dapat badge 'Streak 7 Hari' │
│                                  Kemarin│
├─────────────────────────────────────────┤
│         Lihat semua notifikasi →        │
└─────────────────────────────────────────┘
```

- Notifikasi belum dibaca: background `#F0FDF4` + dot hijau di kiri.
- Inline action untuk duel invite (Terima / Tolak) tanpa harus buka halaman lain.
- Max 10 item di dropdown, sisanya di halaman `/notifications`.

### 3.5 Behavior Rules

- Badge count hanya hitung notifikasi **belum dibaca**.
- Klik notifikasi → mark as read → navigate ke halaman terkait (duel page, profile teman, dll.).
- "Tandai semua baca" → clear badge count.
- Notifikasi duel invite expired otomatis setelah 24 jam.
- Push notification (PWA Service Worker) untuk tipe **High priority** jika user memberikan izin.

### 3.6 Halaman `/notifications`

Halaman penuh untuk riwayat semua notifikasi, dengan filter: Semua | Duel | Sosial | Achievement | System.

---

## 4. Fitur 2 — Chat (Kotak Pesan)

### 4.1 Deskripsi

Fitur pesan langsung (Direct Message) antar pengguna Nalara yang saling follow. Chat bersifat **1-to-1**, tidak ada group chat pada v1.

### 4.2 Akses

- Tab **Pesan** di Notification Hub (shortcut).
- Menu **Chat** di sidebar/nav (ikon `MessageSquare` dari lucide-react, sudah ada di codebase).
- Route: `/chat` (inbox) dan `/chat/[userId]` (percakapan spesifik).

### 4.3 Inbox Chat (`/chat`)

```
┌─────────────────────────────────────────┐
│  💬 Pesan                    [✏️ Tulis] │
├─────────────────────────────────────────┤
│ 🔍 Cari percakapan...                   │
├─────────────────────────────────────────┤
│ [Avatar] Budi          "Siap duel?"  2m │
│          ● (unread 1)                   │
├─────────────────────────────────────────┤
│ [Avatar] Ani           "GG tadi!"   1j  │
├─────────────────────────────────────────┤
│ [Avatar] Cici          "Makasih tip" 2h │
└─────────────────────────────────────────┘
```

### 4.4 Halaman Chat (`/chat/[userId]`)

```
┌─────────────────────────────────────────┐
│ ← [Avatar] Budi  Lv.8  ⚔️ Tantang       │
├─────────────────────────────────────────┤
│                    [Hai! Siap duel?] ←  │
│ → [Boleh! Kapan?]                       │
│                    [Sekarang aja!]  ←   │
│ → [Siap!]                               │
├─────────────────────────────────────────┤
│  [Ketik pesan...]           [Kirim ➤]  │
└─────────────────────────────────────────┘
```

**Tombol ⚔️ Tantang** di header chat → langsung membuat duel invite ke lawan bicara (deep-link ke `/duel`).

### 4.5 Aturan & Batasan v1

| Aturan | Detail |
|--------|--------|
| Siapa yang bisa chat? | Hanya user yang **saling follow** (mutual follow) |
| Panjang pesan | Maksimal 500 karakter |
| Media | Teks saja di v1 (no image/file) |
| Retensi pesan | 30 hari |
| Real-time | Supabase Realtime subscriptions (WebSocket) |
| Notifikasi | Muncul di Notification Hub tab Pesan + push notif |

### 4.6 Data Model (Supabase)

```sql
-- Tabel conversations
create table conversations (
  id uuid primary key default gen_random_uuid(),
  user_a uuid references profiles(id),
  user_b uuid references profiles(id),
  last_message_at timestamptz,
  created_at timestamptz default now(),
  unique(user_a, user_b)
);

-- Tabel messages
create table messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid references conversations(id) on delete cascade,
  sender_id uuid references profiles(id),
  content text not null check (char_length(content) <= 500),
  read_at timestamptz,
  created_at timestamptz default now()
);
```

---

## 5. Fitur 3 — Menu Activity Friend

### 5.1 Deskripsi

**Memindahkan** `ActivityFeed` (komponen `components/dashboard/ActivityFeed.tsx`) dari Dashboard ke menu/halaman tersendiri: **`/activity`**.

Dashboard menjadi lebih bersih dan fokus pada progres belajar user sendiri. Aktivitas sosial teman mendapat ruang yang lebih proper.

### 5.2 Perubahan Dashboard

**Sebelum:** Dashboard berisi section "Aktivitas Teman" di bagian bawah.  
**Sesudah:** Section tersebut dihapus dari Dashboard. Gantinya, ada **widget kecil** (1–2 baris) yang menampilkan preview singkat + tombol "Lihat semua aktivitas →" menuju `/activity`.

### 5.3 Halaman `/activity`

```
┌─────────────────────────────────────────┐
│  👥 Aktivitas Teman        [Refresh 🔄] │
├─────────────────────────────────────────┤
│ Filter: [Semua] [Duel] [Achievement] [Streak] │
├─────────────────────────────────────────┤
│ [Ava] Budi  menyelesaikan Daily Challenge│
│             🔥 Streak 5 hari   · 5m ago │
├─────────────────────────────────────────┤
│ [Ava] Ani   memenangkan duel vs Cici    │
│             ⚔️ +50 XP           · 12m  │
├─────────────────────────────────────────┤
│ [Ava] Deni  naik ke Level 7 🎉          │
│                              · 1j ago  │
├─────────────────────────────────────────┤
│              Muat lebih banyak ↓        │
└─────────────────────────────────────────┘
```

### 5.4 Tipe Event yang Ditampilkan

| Event | Icon | Copy Template |
|-------|------|---------------|
| Selesaikan Daily Challenge | 📅 | `{name} menyelesaikan Daily Challenge` |
| Menang duel | ⚔️ | `{name} memenangkan duel vs {opponent}` |
| Naik level | 🎉 | `{name} naik ke Level {level}` |
| Dapat badge | 🏅 | `{name} mendapat badge "{badge_name}"` |
| Streak milestone | 🔥 | `{name} mencapai streak {n} hari` |
| Selesaikan modul | 📖 | `{name} menyelesaikan modul "{module}"` |

### 5.5 Navigasi

- Di **mobile bottom nav**: tambahkan ikon `Users` untuk `/activity` menggantikan atau di samping item yang ada.
- Di **sidebar desktop**: tambahkan item "Activity" dengan ikon `Users`.

---

## 6. Fitur 4 — Welcome Popup

### 6.1 Deskripsi

Modal/popup yang muncul **satu kali per sesi** saat user pertama kali membuka Dashboard setelah login. Berisi informasi penting yang perlu user ketahui hari ini.

### 6.2 Trigger & Frekuensi

| Kondisi | Tampil? |
|---------|---------|
| Login baru (fresh session) | ✅ Ya |
| Refresh halaman (sesi sama) | ❌ Tidak |
| Sudah dismiss hari ini | ❌ Tidak |
| User baru (onboarding pertama) | ✅ Ya, versi khusus onboarding |

**Implementasi:** Simpan timestamp dismiss di `sessionStorage` (tidak tampil ulang dalam satu sesi) + `localStorage` dengan key `nalara_popup_dismissed_date` (tidak tampil ulang dalam hari yang sama).

### 6.3 Konten Popup

Popup menampilkan **1 hingga 3 kartu** yang di-stack/carousel, berdasarkan prioritas:

#### Kartu 1 — Daily Challenge (Prioritas Tertinggi)

Tampil jika user **belum** mengerjakan Daily Challenge hari ini.

```
┌─────────────────────────────────────────┐
│  📅  Daily Challenge Tersedia!          │
│  ─────────────────────────────────────  │
│  Soal hari ini: Penalaran Matematika    │
│  ⏱️  Estimasi: 10 menit                 │
│  🏆  Reward: +100 XP + badge eksklusif  │
│                                         │
│  [Mulai Sekarang]   [Nanti]            │
└─────────────────────────────────────────┘
```

#### Kartu 2 — New Feature / Update

Tampil jika ada fitur baru yang belum pernah dilihat user (flag per user di DB atau localStorage).

```
┌─────────────────────────────────────────┐
│  ✨  Update Baru!                       │
│  ─────────────────────────────────────  │
│  [Ilustrasi fitur]                      │
│                                         │
│  Fitur Chat sudah hadir! 💬             │
│  Sekarang kamu bisa kirim pesan ke      │
│  teman yang saling follow.              │
│                                         │
│  [Coba Sekarang]    [Tutup]            │
└─────────────────────────────────────────┘
```

#### Kartu 3 — Selesaikan Sesi Kemarin / Reminder

Tampil jika ada **duel invite yang belum dijawab** atau **streak hampir putus**.

```
┌─────────────────────────────────────────┐
│  ⚔️  Tantangan Menunggumu!             │
│  ─────────────────────────────────────  │
│  Budi menantangmu duel kemarin.         │
│  Tantangan berakhir dalam 3 jam!        │
│                                         │
│  [Lihat Tantangan]  [Abaikan]          │
└─────────────────────────────────────────┘
```

```
┌─────────────────────────────────────────┐
│  🔥  Streak-mu hampir putus!           │
│  ─────────────────────────────────────  │
│  Kamu sudah 5 hari streak berturut.     │
│  Kerjakan 1 soal hari ini untuk         │
│  menjaga streak-mu!                     │
│                                         │
│  [Latihan Sekarang]  [Tutup]           │
└─────────────────────────────────────────┘
```

### 6.4 Layout & Interaksi

- Modal muncul di **center screen** dengan backdrop blur.
- Jika ada lebih dari 1 kartu: tampilkan sebagai **carousel** dengan dot indicator di bawah.
- Tombol **X** di pojok kanan atas untuk dismiss semua.
- Animasi masuk: `fade + slide-up` (gunakan `framer-motion` yang sudah ada di codebase).
- Di mobile: **bottom sheet** (slide up dari bawah) agar tidak memenuhi layar.
- Semua CTA (Call-to-Action) melakukan dismiss popup sebelum navigate.

### 6.5 Prioritas Tampil

```
Jika Daily Challenge belum selesai → tampilkan kartu DC
Jika ada feature flag "new_update" aktif → tambahkan kartu Update
Jika ada duel invite pending → tambahkan kartu Duel Reminder
Jika streak ≤ 1 hari tersisa → tambahkan kartu Streak Warning
Jika tidak ada satu pun kondisi → TIDAK tampilkan popup sama sekali
```

---

## 7. Perubahan Navigasi Global

### 7.1 Mobile Bottom Nav (saat ini → target)

| Slot | Saat Ini | Target |
|------|----------|--------|
| 1 | Home (Dashboard) | Home (Dashboard) |
| 2 | Practice | Practice |
| 3 | Duel ⭐ | Duel ⭐ |
| 4 | Learn | Activity (👥) |
| 5 | Profile | Profile |

> Learn dipindah ke sidebar/hamburger menu di mobile, karena frekuensi akses lebih rendah dibanding Activity sosial.

### 7.2 Desktop Sidebar

Tambahkan dua item baru:

```
📊  Dashboard
📖  Learn
⚔️  Practice
⚡  1v1 Duel
👥  Activity        ← BARU
💬  Chat            ← BARU
👑  Leaderboard
👤  Profile
```

### 7.3 Header / Topbar

```
[Logo Nalara]   [Nav links...]   [🔔 Bell + badge]   [✉️ Chat + badge]   [Avatar]
```

Di mobile, bell dan chat badge masuk ke header atas (bukan bottom nav), agar bottom nav tidak melebihi 5 item.

---

## 8. Arsitektur & Data Model

### 8.1 Tabel Supabase Baru

```sql
-- Notifikasi
create table notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references profiles(id) on delete cascade,
  type text not null,           -- 'duel_invite' | 'duel_result' | 'follow' | 'achievement' | 'system' | 'daily_challenge'
  title text not null,
  body text,
  action_url text,              -- deep link tujuan
  action_data jsonb,            -- data tambahan (duel_id, badge_id, dll.)
  read_at timestamptz,
  created_at timestamptz default now()
);

-- Index untuk performa
create index notifications_user_unread on notifications(user_id, read_at) where read_at is null;

-- RLS: user hanya bisa baca notifikasi miliknya
alter table notifications enable row level security;
create policy "own notifications" on notifications
  for all using (auth.uid() = user_id);

-- Chat: lihat Fitur 2 section 4.6
-- (conversations + messages sudah didefinisikan di atas)

-- Feature flags untuk popup
create table feature_flags (
  id text primary key,          -- e.g. 'chat_launch_v1'
  title text not null,
  description text,
  cta_label text,
  cta_url text,
  active boolean default true,
  created_at timestamptz default now()
);

-- Tracking user yang sudah lihat feature flag
create table user_feature_seen (
  user_id uuid references profiles(id),
  flag_id text references feature_flags(id),
  seen_at timestamptz default now(),
  primary key (user_id, flag_id)
);
```

### 8.2 Komponen Baru yang Perlu Dibuat

| Komponen | Path | Deskripsi |
|----------|------|-----------|
| `NotificationBell` | `components/notifications/NotificationBell.tsx` | Ikon + badge + dropdown panel |
| `NotificationPanel` | `components/notifications/NotificationPanel.tsx` | Dropdown dengan dua tab |
| `NotificationItem` | `components/notifications/NotificationItem.tsx` | Satu baris notifikasi |
| `WelcomePopup` | `components/WelcomePopup.tsx` | Modal carousel saat login |
| `WelcomeCard` | `components/welcome/WelcomeCard.tsx` | Satu kartu dalam popup |
| `ChatInbox` | `components/chat/ChatInbox.tsx` | Daftar percakapan |
| `ChatWindow` | `components/chat/ChatWindow.tsx` | Jendela chat 1-to-1 |
| `MessageBubble` | `components/chat/MessageBubble.tsx` | Satu gelembung pesan |

### 8.3 Route Baru

| Route | Halaman |
|-------|---------|
| `/notifications` | Semua notifikasi (halaman penuh) |
| `/activity` | Activity Friend feed |
| `/chat` | Inbox chat |
| `/chat/[userId]` | Percakapan dengan user tertentu |

### 8.4 Supabase Realtime

Chat dan notifikasi menggunakan **Supabase Realtime** (sudah tersedia di stack):

```typescript
// Subscribe ke notifikasi baru
supabase
  .channel('notifications')
  .on('postgres_changes', {
    event: 'INSERT',
    schema: 'public',
    table: 'notifications',
    filter: `user_id=eq.${userId}`
  }, (payload) => updateBadgeCount(payload.new))
  .subscribe();

// Subscribe ke pesan baru
supabase
  .channel(`chat:${conversationId}`)
  .on('postgres_changes', {
    event: 'INSERT',
    schema: 'public',
    table: 'messages',
    filter: `conversation_id=eq.${conversationId}`
  }, (payload) => appendMessage(payload.new))
  .subscribe();
```

---

## 9. Out of Scope

Fitur-fitur berikut **tidak** masuk v1 PRD ini:

- Group chat / channel
- Notifikasi email
- Push notification advanced (topic-based FCM)
- React / emoji pada pesan
- Voice / video call
- Status online/offline real-time
- Read receipts (double-check)
- Mute / block user
- Chat search / history export

---

## 10. Dependensi & Risiko

| Dependensi | Detail |
|------------|--------|
| Supabase Realtime | Sudah aktif di proyek, perlu enable untuk tabel `notifications` dan `messages` |
| PWA Service Worker | Sudah ada (`app/manifest.ts`), perlu tambah push notification handler |
| framer-motion | Sudah ada di codebase, dipakai untuk Welcome Popup |
| FollowButton | Sudah ada (`components/FollowButton.tsx`), dipakai untuk syarat akses chat |

| Risiko | Mitigasi |
|--------|----------|
| Spam chat antar user | Rate limit 30 pesan/menit per user via Supabase Edge Function |
| Notifikasi flood | Batasi max 20 notifikasi unread; auto-group notifikasi sejenis |
| Welcome popup ganggu UX | Hanya tampil jika minimal 1 kondisi terpenuhi; user bisa dismiss permanen |
| Performa Realtime | Gunakan Supabase connection pooling; unsubscribe saat komponen unmount |

---

## 11. Milestone & Timeline

| Fase | Durasi | Deliverable |
|------|--------|-------------|
| **Fase 1** — DB & Backend | 1 minggu | Buat tabel `notifications`, `conversations`, `messages`, `feature_flags`; setup RLS; buat Edge Function trigger notifikasi saat duel invite dibuat |
| **Fase 2** — Notification Hub | 1 minggu | `NotificationBell`, `NotificationPanel`, halaman `/notifications`; integrasi Realtime |
| **Fase 3** — Activity Friend | 3 hari | Pindah `ActivityFeed` ke `/activity`; update Dashboard; update nav |
| **Fase 4** — Welcome Popup | 3 hari | `WelcomePopup` dengan semua kartu; logic kondisi tampil |
| **Fase 5** — Chat | 1.5 minggu | `ChatInbox`, `ChatWindow`; Realtime messages; integrasi dengan Notification Hub |
| **Fase 6** — QA & Polish | 3 hari | Tes di PWA mobile; aksesibilitas; animasi; edge cases |

**Total estimasi: ~5 minggu**

---

*PRD ini adalah living document. Revisi dilakukan setelah sprint review.*
