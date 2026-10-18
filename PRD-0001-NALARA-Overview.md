# PRD-0001: NALARA Platform Total Rebuild & Product Overview

**Document ID:** PRD-0001  
**Title:** NALARA — Next-Gen Total Rebuild & Gamified Learning Platform  
**Author:** NALARA Product & Engineering Team  
**Date:** 22 July 2026  
**Status:** Approved for Total Rebuild — Architecture & Design Phase  
**Sprint Target:** Full Platform Rebuild in 6 Sprints (~12 Weeks)  
**Priority:** P0 — Critical Path (Total Overhaul: UI/UX, Gamification, & User Game Journey)  

---

## Executive Summary

**NALARA** adalah platform digital persiapan UTBK/SNBT (Ujian Tulis Berbasis Komputer / Seleksi Nasional Berbasis Tes) untuk siswa SMA kelas 12 dan *gap-year warriors* di Indonesia. PRD ini menetapkan spesifikasi lengkap untuk **Total Rebuild (Re-run Total)** platform NALARA — membangun ulang tampilan UI/UX dari nol, memperkuat sistem gamifikasi (*Duolingo-grade dopamine loops*), dan merancang ulang *User Game Journey* agar proses belajar persiapan ujian masuk PTN terasa seperti memainkan game RPG edukatif.

---

## Section 1 — Problem Statement

### 1.1 WHO HAS THIS PROBLEM

Persiapan UTBK/SNBT berdampak langsung pada **~900.000 siswa SMA/MA/SMK kelas 12 dan peserta *gap-year*** setiap tahunnya di Indonesia. Mereka memperebutkan **~200.000 kursi di Perguruan Tinggi Negeri (PTN) favorit** (persaingan rata-rata 4,5 : 1).

Masalah ini dialami secara nyata oleh 3 kelompok pengguna:
1. **Siswa Kelas 12 (16–18 tahun):** Menghadapi beban akademis sekolah sekaligus tekanan UTBK. Mudah terdistraksi oleh media sosial dan game mobile, sering mengalami *burnout* atau kebingungan memilih prioritas belajar.
2. **Gap-Year Warriors (18–20 tahun):** Memiliki waktu belajar mandiri yang fleksibel namun berjuang melawan fluktuasi motivasi, rasa terisolasi, dan hilangnya struktur harian sekolah.
3. **Orang Tua (40–50 tahun):** Khawatir akan masa depan anak dan tingginya biaya bimbingan belajar (bimbel) tatap muka (Rp 3–10 juta/tahun), namun kesulitan memantau keseriusan dan progres belajar anak.

### 1.2 THE TWO TYPES OF UTBK PREPARATION FAILURE (TYPE A VS TYPE B)

Banyak platform edtech mengasumsikan siswa gagal UTBK karena **tidak tahu materi** (Type B: Knowledge Gap). Akibatnya, platform berfokus pada ribuan jam rekaman video ceramah pasif. Namun, riset dan data perilaku pengguna menunjukkan penyebab utama kegagalan yang berbeda:

*   **Type A — Motivation & Consistency Gap (80% Kasus Siswa Indonesia):** Siswa memiliki akses materi tetapi **gagal membangun kebiasaan belajar harian yang konsisten**. Mereka cenderung menunda belajar hingga mendekati ujian (*cramming*), kehilangan motivasi di tengah jalan, dan merasa belajar UTBK itu membosankan serta menakutkan.
*   **Type B — Knowledge & Material Gap (20% Kasus Siswa):** Siswa tidak memahami rumus atau konsep dasar spesifik pada domain UTBK tertentu.

> **The Critical Insight:**  
> Materi UTBK sudah berlimpah di internet. Yang langka adalah **sistem yang mampu menjaga motivasi, konsistensi harian, dan memberikan umpan balik langsung**. NALARA Total Rebuild dirancang khusus untuk menyelesaikan masalah **Type A** dengan mengubah proses belajar menjadi *User Game Journey* berbasis gamifikasi mendalam (*streaks, gems, levels, duels, Scholar's Path*), sembari menyediakan Gemini AI Tutor untuk menyelesaikan masalah **Type B**.

### 1.3 WHAT IS THE PROBLEM

Platform latihan UTBK dan bimbel konvensional yang ada saat ini dipenuhi berbagai friksi utama:

*   **UI/UX Kuno & Kaku:** Antarmuka web terasa seperti formulir ujian formal yang monoton, tidak sesuai dengan standar aplikasi modern yang digunakan Gen Z (TikTok, Duolingo, Genshin Impact).
*   **Tanpa Feedback Loop Instant:** Siswa mengerjakan puluhan soal tanpa tahu secara tepat di mana letak kesalahan logika mereka atau domain mana yang perlu diperbaiki saat itu juga.
*   **Tidak Ada User Game Journey yang Jelas:** Siswa masuk ke app tanpa arah (*"harus mulai dari mana?"*). Tidak ada peta kemajuan (*learning map*) yang memberikan rasa pencapaian (*sense of progression*).
*   **Belajar Sendirian (Solitary Isolation):** Tidak ada elemen kompetisi sosial yang sehat, tidak ada duel antar teman, dan tidak ada pengakuan atas pencapaian harian.
*   **Biaya Bimbel Tidak Terjangkau:** Bimbel fisik mahal dan tidak fleksibel, membatasi akses bagi siswa di luar kota besar atau dari keluarga menengah ke bawah.

### 1.4 WHY NOW

Tiga kondisi menjadikan momentum ini paling tepat untuk melakukan total rebuild:

1.  **Ekosistem Gen Z Mobile-First:** Generasi peserta UTBK saat ini memiliki ekspektasi visual dan interaktivitas yang sangat tinggi. Aplikasi tanpa mikro-animasi, *sound feedback*, dan visual polish akan cepat ditinggalkan.
2.  **Kematangan Generative AI:** Integrasi Gemini AI memungkinkan tutoring interaktif personal 24/7 dan penjelasan rumus/konsep secara instant dengan biaya operasional yang sangat efisien.
3.  **White Space Positioning:** Belum ada platform edtech UTBK di Indonesia yang secara utuh menggabungkan *adaptive learning engine* dengan *Duolingo-grade gamification system*.

### 1.5 WHAT USERS ARE ACTUALLY BUYING

Siswa tidak membeli "kumpulan soal PDF". Pengguna NALARA membeli dua hasil (*outcomes*):
1.  **Kebiasaan belajar harian 15–30 menit tanpa rasa terpaksa atau stres.**
2.  **Kepastian dan rasa percaya diri bahwa skor UTBK mereka meningkat setiap hari untuk menembus PTN impian.**

> **North Star Vision:** “Membuat siswa ketagihan belajar UTBK setiap hari sebagaimana mereka ketagihan membuka game favorit mereka.”

---

## Section 2 — Goals & Non-Goals

### 2.1 Primary Goal (North Star Metrics)

Merancang dan membangun ulang (*total rebuild*) NALARA dengan standar visual modern, *mobile-first*, dan *game journey* yang solid untuk mencapai:
*   **D7 Retention Rate:** **> 50%** (Siswa kembali belajar 7 hari setelah pendaftaran).
*   **Daily Habit Rate:** **> 70%** pengguna aktif mempertahankan *Streak* ≥ 7 hari berturut-turut.
*   **Session 2 Return Rate (24 Jam):** **> 65%** pengguna melakukan sesi belajar kedua dalam kurun waktu 24 jam setelah sesi pertama.

### 2.2 Secondary Goals

*   **Engagement:** Mencapai rasio DAU/MAU **> 45%**.
*   **Social Competition:** Menggerakkan rata-rata **> 2.5 sesi PvP Duel per user per minggu**.
*   **Learning Velocity:** Rata-rata menjawab **> 15 soal adaptif per user per hari**.
*   **System Polish:** 100% halaman utama konsisten mengikuti *NALARA Bridge + Fire Design System* (Forest Green `#2A9D6E` + Amber `#F5A623`).

### 2.3 The 5 Moats vs Free AI Tools & Generic Bimbel

| # | Moat / Daya Saing | Mengapa Kompetitor / Free AI Tidak Bisa Meniru |
|---|-------------------|------------------------------------------------|
| 1 | **Duolingo-Grade Game Journey** | Peta kemajuan (*Scholar's Path*) terstruktur 4 Chapter & 10 Level dengan *Zeigarnik Effect* (kemajuan visual yang mendorong penyelesaian). Free AI/Quiz app hanya memberikan daftar soal acak. |
| 2 | **Adaptive Difficulty per 8 Domain UTBK** | Engine otomatis menyesuaikan tingkat kesulitan (Easy, Medium, Hard) berdasarkan profisiensi real-time di tiap domain (*Zone of Proximal Development*). |
| 3 | **Real-time PvP Duel Arena** | Pertarungan 1v1 10 soal secara synchronous dengan waktu terbatas, memicu adrenalin dan motivasi kompetitif harian. |
| 4 | **Dopamine-Driven Reward Economy** | Kombinasi *Streak (WIB reset)*, *Gem Economy*, *25+ Badges* dengan animasi perayaan *full-screen*, dan *Level Multiplier*. |
| 5 | **Domain Radar Analytics** | Visualisasi bentuk profisiensi 8 domain UTBK secara instant yang mengarahkan fokus belajar siswa secara presisi. |

### 2.4 Non-Goals (Scope Boundaries)

*   **Phase 1 Out of Scope:** Aplikasi native iOS/Android (fokus penuh pada PWA & Responsive Web App yang *app-like*).
*   **Phase 1 Out of Scope:** Sistem pembayaran/langganan berbayar kompleks (MVP difokuskan pada *core loop engagement* dan *freemium mechanics*).
*   **Phase 1 Out of Scope:** Perubahan pada algoritma dasar grading UTBK atau perombakan total isi bank soal 8 domain (fokus pada perbaikan total UI/UX, arsitektur frontend, dan *game flow*).

---

## Section 3 — User Stories & Personas

### 3.1 Primary Personas

#### Persona 1: Arif (17 Tahun) — Siswa Kelas 12 IPA
*   **Profil:** Siswa SMA aktif, menargetkan Teknik Informatika UI. Gemar bermain game mobile (Mobile Legends) dan menggunakan TikTok.
*   **Problem:** Mudah bosan belajar buku bimbel tebal. Sering overthinking dan menunda belajar.
*   **Core Need:** Platform belajar yang cepat, terasa seperti game, dapat dimainkan di HP di sela-sela jam istirahat sekolah, dengan indikator kemajuan harian yang jelas.

#### Persona 2: Sinta (19 Tahun) — Gap-Year Warrior
*   **Profil:** Lulusan SMA tahun lalu yang belajar mandiri di rumah untuk mencoba UTBK kembali tahun ini.
*   **Problem:** Merasa kesepian, motivasi naik-turun tanpa struktur kelas sekolah, takut tertinggal dari teman-temannya.
*   **Core Need:** Sistem akuntabilitas harian (*Streak*), komunitas duel PvP untuk menguji kemampuan, dan analitik radar domain untuk mengukur kesiapan.

#### Persona 3: Pak Budi (45 Tahun) — Orang Tua Siswa
*   **Profil:** Ayah pekerja yang ingin mendukung anaknya masuk PTN namun terkendala biaya bimbel fisik yang mahal.
*   **Problem:** Tidak tahu apakah anak belajar atau hanya bermain gadget saat di kamar.
*   **Core Need:** Bukti perkembangan nyata (laporan akurasi & kenaikan level) yang dapat dibagikan anak (*Student Card*).

---

### 3.2 System Characters & Personas

*   **Mas Nalar (The Octopus Mascot):** Maskot gurita bijak namun menyenangkan. Hadir memberi semangat saat *streak*, merayakan *level up*, dan menghibur saat jawaban salah.
*   **Gemini AI Tutor:** Asisten belajar pintar yang memberikan penjelas soal dengan nada santai, komunikatif, dan memotivasi (*"Yuk, pahami pola rumus ini!"*).

---

### 3.3 User Game Journey (The Core Loop)

```mermaid
flowchart TD
    A[Landing Page & Instant Auth] --> B[Gamified Onboarding & Target PTN Setup]
    B --> C[Dashboard / Hub Utama]
    C --> D{Pilih Aktivitas Harian}
    D -->|Daily Quest| E[Daily Challenge 5 Soal]
    D -->|Learning Path| F[Scholar's Path Map Node]
    D -->|Social Competition| G[PvP Duel Arena 1v1]
    E --> H[Session Accuracy & Before/After Summary]
    F --> H
    G --> H
    H --> I[Reward Loop: XP + Gems + Streak + Badge Check]
    I --> J[Full-Screen Celebration Modal if Level Up / Badge]
    J --> C
```

---

### 3.4 Detailed User Stories

| ID | Persona | Story Statement | Acceptance Goal |
|---|---|---|---|
| **US-01** | Arif | Sebagai siswa Kls 12, saya ingin langsung melihat *Streak*, *Level*, dan rekomendasi tantangan hari ini saat membuka app, agar saya tahu pasti aksi belajar yang harus dilakukan tanpa kebingungan. | Dashboard menampilkan *Streak Widget*, *XP Bar*, *Gem Balance*, dan tombol *Primary Action* dalam 1 layar tanpa scroll di HP. |
| **US-02** | Sinta | Sebagai gap-year student, saya ingin alur belajar saya terpetakan dalam bentuk peta jalan (*Scholar's Path*), agar saya merasakan sensasi kemajuan progresif layaknya menamatkan stage game. | *Scholar's Path* menampilkan node 4 Chapter yang terkunci/terbuka secara berurutan dengan indikator bintang & progress. |
| **US-03** | Arif | Sebagai pemain game, saya ingin menantang pengguna lain dalam *PvP Duel 1v1*, agar belajar terasa seru dan kompetitif. | Fitur PvP Duel menyediakan matchmaking cepat, countdown timer per soal, indikator progres lawan, dan perayaan kemenangan. |
| **US-04** | Arif | Sebagai pengguna Gen Z, saya ingin setiap pencapaian (level up, badge unlock, duel win) dirayakan dengan animasi dan efek suara menarik, agar saya merasa terimbangi atas usaha saya. | Modal *full-screen celebration* dengan efek confetti, animasi badge, dan audio feedback berjalan mulus. |
| **US-05** | Sinta | Sebagai pengguna mandiri, saya ingin melihat radar chart profisiensi 8 domain UTBK saya, agar saya mengetahui dengan presisi domain mana yang paling lemah. | Tampilan *Domain Radar Chart* diperbarui secara real-time berdasarkan akurasi sesi latihan adaptif. |
| **US-06** | Arif/Sinta | Sebagai pengguna yang terkendala saat latihan, saya ingin bertanya kepada *Gemini AI Tutor*, agar saya mendapat penjelasan langkah demi langkah yang mudah dipahami. | Fitur AI Tutor tersedia di akhir setiap latihan untuk memberikan penjelasan kontekstual berbasis Gemini API. |

---

## Section 4 — Functional Requirements (Total Rebuild Scope)

### 4.1 Entry, Onboarding & First-Session Hook

| ID | Requirement | Description | Priority |
|---|---|---|---|
| **FR-0001-1** | Redesigned High-Conversion Landing Page | Landing page modern *mobile-first* menonjolkan value proposition NALARA, statistik pengguna, cuplikan game journey, dan CTA *Mulai Gratis* yang menonjol. | Must Have |
| **FR-0001-2** | Frictionless Authentication & OAuth | Login/Register via Google OAuth & Email dengan pembuatan profil instant dalam < 15 detik. | Must Have |
| **FR-0001-3** | Interactive Gamified Onboarding | Flow 3 langkah pendaftaran: (1) Pilih Target PTN & Jurusan, (2) Set Target Belajar Harian (5/10/20 soal), (3) Diagnostic Quiz 3 Soal instant untuk rekomendasi level awal. | Must Have |

---

### 4.2 Next-Gen Gamified Student Dashboard

| ID | Requirement | Description | Priority |
|---|---|---|---|
| **FR-0001-4** | Unified Hero Header | Menampilkan Avatar Mascot, Level Badge (L1–L10), Progress Bar XP, Gem Balance, dan Daily Streak Counter (WIB reset) secara terpadu. | Must Have |
| **FR-0001-5** | Daily Quest & Recommended Action Widget | Kartu aksi utama menyoroti rekomendasi hari ini (misal: *"Selesaikan Daily Challenge Hari Ini — Bonus 30 Gems!"*) dengan tombol CTA bergaya 3D game button. | Must Have |
| **FR-0001-6** | Streak Preservation Indicator | Memberikan peringatan visual jika pengguna belum belajar hari ini (*Streak in Danger*), disertai akses cepat ke *Streak Freeze* menggunakan Gems. | Must Have |

---

### 4.3 Gamified User Game Journey & Scholar's Path

| ID | Requirement | Description | Priority |
|---|---|---|---|
| **FR-0001-7** | Interactive Scholar's Path (Learning Map) | Tampilan peta jalan bergaya Duolingo terdiri dari 4 Chapter (Fondasi → Master → Apex) dan 10 Node Level. Node dapat berupa *Lesson*, *Practice Drill*, atau *Domain Boss Battle*. | Must Have |
| **FR-0001-8** | Node State & Lock System | Node menampilkan status: *Completed* (3 Bintang), *Active* (Animasi Pulsing), atau *Locked*. Pengguna harus menyelesaikan node sebelumnya untuk membuka node berikutnya. | Must Have |
| **FR-0001-9** | Domain Boss Battle Sessions | Setiap akhir Chapter menyediakan *Boss Battle* — Sesi ujian khusus 15 soal waktu terbatas yang harus diselesaikan dengan akurasi ≥ 80% untuk unlock Chapter berikutnya. | Must Have |

---

### 4.4 Adaptive Practice Engine (8 UTBK Domains)

| ID | Requirement | Description | Priority |
|---|---|---|---|
| **FR-0001-10** | 8 UTBK Domain Coverage | Mendukung 8 domain formal: Penalaran Umum, PK, PU, PBM, Literasi Indo, Literasi Inggris, Penalaran Matematika, Matematika SMA. | Must Have |
| **FR-0001-11** | Real-Time Adaptive Difficulty Engine | Kesulitan soal (Easy, Medium, Hard) menyesuaikan tingkat profisiensi pengguna di domain tersebut: profisiensi <35% → Easy, 35–69% → Medium, ≥70% → Hard. | Must Have |
| **FR-0001-12** | Instant Feedback & Explanation Card | Setelah menjawab tiap soal, pengguna langsung mendapatkan umpan balik (Benar/Salah), kunci jawaban, penjelasan singkat, dan opsi bertanya ke AI Tutor. | Must Have |
| **FR-0001-13** | Before/After Accuracy Summary Screen | Tampilan ringkasan setelah 10 soal yang menunjukkan perubahan persentase akurasi, peningkatan XP, serta perolehan Gems secara eksplisit. | Must Have |

---

### 4.5 Real-Time PvP Duel Arena

| ID | Requirement | Description | Priority |
|---|---|---|---|
| **FR-0001-14** | Duel Lobby & Domain Selection | Pengguna dapat memilih domain tanding spesifik atau *All Domains*, serta mengundang teman atau menggunakan *Quick Matchmaking*. | Must Have |
| **FR-0001-15** | Synchronous Battle Screen | Tampilan tanding tuju-soal (10 Soal) menampilkan timer per soal, status jawaban real-time (dot progres hijau/merah lawan), dan combo streak multiplier. | Must Have |
| **FR-0001-16** | Victory & Reward Celebration | Halaman hasil duel menampilkan pemenang, selisih skor, perolehan XP & Gems (Win: 50 Gems + 200 XP; Loss Consolation: 10 Gems + 40 XP). | Must Have |

---

### 4.6 Gamification & Reward System

| ID | Requirement | Description | Priority |
|---|---|---|---|
| **FR-0001-17** | Gem Economy & Virtual Shop Modal | Pengguna dapat menukarkan Gems yang diperoleh untuk membeli *Streak Freeze*, *Theme Customization*, atau *Tryout Pass*. | Must Have |
| **FR-0001-18** | 25+ Badge System & Unlock Modal | Badge di 8 kategori (Streak, Grind, Accuracy, Duel Master, dll). Pembukaan badge memicu modal *full-screen celebration* dengan efek confetti. | Must Have |
| **FR-0001-19** | Level Multiplier Curve | Level 1 (1.0x) hingga Level 10 (2.0x) memberikan multiplier poin & gems pada setiap latihan yang berhasil diselesaikan. | Must Have |

---

### 4.7 Domain Radar & Analytics

| ID | Requirement | Description | Priority |
|---|---|---|---|
| **FR-0001-20** | Interactive Domain Radar Chart | Grafik spider web 8-axis menampilkan nilai profisiensi pengguna secara visual, memuat indikator *Strongest Domain* & *Weakest Domain*. | Must Have |
| **FR-0001-21** | Global & Local Leaderboard | Menampilkan peringkat Top 100 Global serta *Zone of Competition* yang menampilkan 5 peringkat di atas dan 5 peringkat di bawah pengguna. | Must Have |

---

### 4.8 Gemini AI Tutor Integration

| ID | Requirement | Description | Priority |
|---|---|---|---|
| **FR-0001-22** | Context-Aware AI Chat Assistant | Asisten AI berbasis Gemini API yang memahami soal yang sedang dikerjakan pengguna, menjawab pertanyaan lanjutan, dan memberikan contoh soal serupa. | Must Have |
| **FR-0001-23** | LaTeX Math & Formula Rendering | Integrasi KaTeX untuk merender rumus matematika formal pada soal dan penjelasan AI Tutor tanpa keterlambatan visual. | Must Have |

---

## Section 5 — Phase 2 & Phase 3 Roadmap

```mermaid
gantt
    title NALARA Product Roadmap & Expansion
    dateFormat  YYYY-MM-DD
    section Phase 1 (MVP Rebuild)
    UI/UX Total Redesign & Design System :active, p1_1, 2026-08-01, 30d
    Core Game Journey & Scholar Path      :active, p1_2, 2026-08-15, 30d
    PvP Duel & Gemini AI Tutor           :p1_3, 2026-09-01, 30d
    section Phase 2 (v2.1 Polish)
    Guilds & Study Squads                :p2_1, 2026-10-01, 30d
    Tournament Mode & Dark Mode          :p2_2, 2026-10-15, 30d
    section Phase 3 (v2.2 Scale)
    Full UTBK Tryout Simulator           :p3_1, 2026-11-15, 30d
    Parent Progress Dashboard            :p3_2, 2026-12-01, 30d
```

---

## Section 6 — Non-Functional Requirements

### 6.1 Performance
*   **NFR-0001-1 (Mobile Speed):** Largest Contentful Paint (LCP) **< 2.0 detik** pada jaringan mobile 4G di Indonesia.
*   **NFR-0001-2 (Frame Rate):** Animasi interaktif (confetti, node pulse, modal transition) berjalan pada **60 fps** tanpa stutters pada perangkat smartphone mid-range.

### 6.2 Scalability
*   **NFR-0001-3 (Peak Capacity):** Infrastruktur backend (Supabase + Next.js API) sanggup menangani hingga **10.000 pengguna aktif bersamaan (*concurrent sessions*)** pada musim puncak UTBK (Maret–Mei) tanpa kenaikan latency melebihi 20%.

### 6.3 AI Cost & Efficiency
*   **NFR-0001-4 (Gemini API Optimization):** Penjelasan AI Tutor menggunakan strategi caching respons untuk soal yang sama, menekan biaya API **< Rp 50 per pengguna per bulan**.

### 6.4 Session & Timezone Integrity
*   **NFR-0001-5 (WIB Reset Logic):** Perhitungan *Daily Streak* dan *Daily Challenge* direset secara ketat berdasarkan zona waktu WIB (UTC+7) tepat pada pukul 00:00:00 WIB.
*   **NFR-0001-6 (Anti-Cheat Server Scoring):** Penilaian jawaban PvP Duel dan pembagian Gems dihitung secara penuh di *server-side* (Supabase RPC / API route) untuk mencegah manipulasi *client-side*.

---

## Section 7 — Acceptance Criteria

### FR-0001-4: Unified Hero Header & Dashboard
```gherkin
Given pengguna telah berhasil login
When pengguna membuka halaman Dashboard di perangkat mobile
Then sistem menampilkan Avatar Mascot, Level Badge, XP Progress Bar, Gem Balance, dan Daily Streak Counter di bagian atas layar tanpa perlu melakukan scrolling
And jika pengguna belum belajar hari ini, indikator Streak menampilkan efek visual "Streak in Danger"
```

### FR-0001-7: Interactive Scholar's Path
```gherkin
Given pengguna berada di halaman Scholar's Path
When pengguna mengetuk Node Level yang berstatus "Active"
Then sistem membuka modal pratinjau level yang berisi nama materi, jumlah soal, estimasi waktu, dan tombol "Mulai Latihan"
And Node yang berstatus "Locked" tidak dapat dibuka sebelum Node sebelumnya diselesaikan dengan minimal 1 Bintang
```

### FR-0001-15: Synchronous PvP Duel Screen
```gherkin
Given pengguna berada dalam sesi PvP Duel aktif dengan lawan
When salah satu pengguna memilih jawaban pada soal nomor N
Then indikator progres lawan di bagian atas layar secara instant diperbarui (berwarna hijau jika benar, merah jika salah)
And timer 15 detik per soal terus berjalan secara independen tanpa dapat di-pause
```

---

## Section 8 — Success Metrics (KPI Dashboard)

| Metrik Utama | Target | Cara Pengukuran | Frekuensi Review |
|---|---|---|---|
| **D7 Retention Rate** | **> 50%** | Cohort analytics pada Supabase Auth | Mingguan |
| **D30 Retention Rate** | **> 35%** | Cohort analytics pada Supabase Auth | Bulanan |
| **DAU / MAU Ratio** | **> 45%** | Product Analytics (Vercel / PostHog) | Harian |
| **% Users Streak ≥ 7 Hari** | **> 70%** | Database query pada field `user_streaks` | Mingguan |
| **Sesi Duel per User / Minggu** | **> 2.5 Sesi** | Aggregate analytics dari tabel `duel_sessions` | Mingguan |
| **Peningkatan Akurasi (30 Hari)** | **> +15%** | Rata-rata perbandingan akurasi awal vs hoki 30 hari | Bulanan |

---

## Section 9 — Dependencies & Open Questions

### 9.1 Critical Path Dependencies
1.  **Design System Tokenization:** Finalisasi token warna (Forest Green `#2A9D6E`, Amber `#F5A623`, Off-white background `#F7FAF9`) dan komponen UI dasar (Button 3D, Cards, Progress Bars).
2.  **Supabase Database Migrations:** Memastikan skema database pendukung real-time duel (`duel_sessions`, `duel_participants`), *streaks*, dan *question_attempts* terindeks dengan benar.

### 9.2 Open Questions
*   *OQ-1:* Apakah fitur *Sound Effects* (Web Audio API) diaktifkan secara *default* atau *muted by default* untuk pengguna mobile? (Rekomendasi: *Enabled by default* dengan *toggle mute* cepat di header).

---

## Appendix A — Unit Economics & Cost Categories

1.  **Hosting & Compute (Vercel):** $20–$100/bulan (Next.js 15 App Router serverless execution).
2.  **Database & Auth (Supabase):** $25–$110/bulan (PostgreSQL + Realtime subscriptions + Auth).
3.  **AI Services (Google Gemini API):** ~$0.0001 per query dengan prompt caching; diperkirakan < Rp 50/user/bulan.
4.  **Static Assets & CDN:** Free Tier / Included in Vercel (Icons Lucide, Google Fonts Inter).

---

## Appendix B — 8 UTBK Domain Taxonomy

1.  **Penalaran Umum (PU):** Logika analitis, pola paragraf, inferensi sebab-akibat.
2.  **Pengetahuan Kuantitatif (PK):** Aritmetika, persamaan garis, aljabar dasar.
3.  **Pemahaman Bacaan & Menulis (PBM):** EYD, keefektifan kalimat, struktur paragraf.
4.  **Pengetahuan & Pemahaman Umum (PPU):** Sinonim/antonim, ide pokok, konteks kata.
5.  **Literasi Bahasa Indonesia:** Pemahaman bacaan panjang, analisis argumen.
6.  **Literasi Bahasa Inggris:** Main idea, inference, tone of text, vocabulary in context.
7.  **Penalaran Matematika (PM):** Soal cerita kontekstual, interpretasi tabel/grafik data.
8.  **Matematika SMA:** Kalkulus dasar, trigonometri, matriks, peluang lanjutan (LaTeX rendered).

---

## Appendix C — Design System & Color Identity

*   **Anchor / Bridge Color (Forest Green `#2A9D6E`):** Digunakan untuk navigasi, background utama, status sukses, dan elemen netral yang tenang.
*   **Fire / Dopamine Color (Amber `#F5A623`):** Digunakan secara eksklusif (15-20% visual area) untuk *Streak Flame*, *Gems*, *Badge Unlocks*, *XP Level Up*, dan *Call to Action Utama*.
*   **Neutral Base (Off-White `#F7FAF9` & Slate `#1E293B`):** Menyediakan 50-55% ruang bernapas visual agar pengguna tidak mengalami kelelahan mata.
