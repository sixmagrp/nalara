# Panduan Aset & Konten Nalara

Dokumen ini berisi daftar lengkap lokasi logo, gambar, dan link navigasi — supaya mudah ditemukan dan diganti.

---

## 1. LOGO

Logo Nalara bukan file gambar (.png/.svg) — tapi **teks + ikon** dari kode.

| Lokasi | Baris | Bentuk | Cara Ganti |
|--------|-------|--------|-----------|
| `components/layout/Navbar.tsx` | 22 | Teks `"NALARA"` (warna indigo) | Ganti teks atau tambah tag `<Image>` |
| `components/AppShell.tsx` | 80–85 | Ikon `BrainCircuit` + teks `"Nalara"` | Ganti ikon atau teks di sini |

### Cara mengganti logo jadi file gambar:
1. Taruh file logo di `public/` (misalnya `public/logo.png`)
2. Di file di atas, ganti bagian teks/ikon dengan:
```tsx
import Image from "next/image";
<Image src="/logo.png" alt="Nalara" width={120} height={40} />
```

---

## 2. GAMBAR / IMAGE

### A. Gambar Lokal (ada di folder proyek)

| File | Lokasi | Digunakan di |
|------|--------|--------------|
| `images (1).png` | `public/questions/paket1/images (1).png` | Soal latihan (Practice) |

> Untuk menambah gambar soal baru, taruh di folder `public/questions/paket1/`

### B. Avatar Pengguna (generated otomatis)

Avatar dibuat otomatis dari layanan **DiceBear** berdasarkan nama pengguna.

- Format URL: `https://api.dicebear.com/7.x/avataaars/svg?seed={nama}`
- Digunakan di: `components/duel/BattleScreen.tsx:81`, `app/profile/page.tsx`, `app/profile/edit/page.tsx`, `app/leaderboard/page.tsx`

**Untuk ganti style avatar:** ubah `avataaars` di URL menjadi style lain (misal: `bottts`, `pixel-art`, `lorelei`).

### C. Gambar dari YouTube

Thumbnail video diambil otomatis dari YouTube:
- Format: `https://img.youtube.com/vi/{videoId}/hqdefault.jpg`
- **Video ID diatur di:** `lib/modules.ts` (properti `videoId` tiap lesson)

### D. Izin Domain Gambar Eksternal

Semua domain gambar eksternal yang diizinkan ada di:
**`next.config.ts` baris 11–43**

| Domain | Kegunaan |
|--------|----------|
| `api.dicebear.com` | Avatar pengguna |
| `img.youtube.com` | Thumbnail video |
| `lh3.googleusercontent.com` | Foto profil Google |
| `media.giphy.com` | GIF animasi |
| `picsum.photos` | Foto placeholder |

> Kalau mau pakai gambar dari domain lain, tambahkan di `next.config.ts` bagian `remotePatterns`.

---

## 3. LINK NAVIGASI

### A. Sidebar Desktop + Mobile Bottom Nav

**File:** `components/GlobalNav.tsx`

```
Baris 26–34 → navItems (sidebar desktop)
Baris 37–43 → mobileNavItems (bottom nav mobile)
```

| Nama | Tujuan | Ikon |
|------|--------|------|
| Dashboard | `/dashboard` | LayoutDashboard |
| Learn | `/learn` | BookOpen |
| Practice | `/practice` | Swords |
| 1v1 Duel | `/duel` | Zap |
| Try Out | `/tryout` | Trophy |
| Profile | `/profile` | User |
| Admin | `/admin` | ShieldCheck (khusus admin) |

**Cara ganti nama atau link:** edit array `navItems` / `mobileNavItems` di `components/GlobalNav.tsx`.

---

### B. Navbar Landing Page (halaman awal sebelum login)

**File:** `components/layout/Navbar.tsx` baris 24–37

| Nama | Tujuan |
|------|--------|
| Dashboard | `/dashboard` |
| Practice | `/practice` |
| Try Out | `/tryout` |
| Mastery | `/mastery` |

---

### C. Tombol di Landing Page (Hero Section)

**File:** `app/page.tsx`

| Tombol | Tujuan | Sekitar Baris |
|--------|--------|--------------|
| "Begin Your Journey" / "Get Started" | `/auth` | ~87 |
| "Explore Modules" | `/learn` | ~96 |

---

### D. Sidebar Admin

**File:** `components/admin/AdminSidebar.tsx`

| Nama | Tujuan |
|------|--------|
| Overview | `/admin` |
| Users | `/admin/users` |
| Analytics | `/admin/analytics` |
| Questions | `/admin/questions` |

---

## 4. KONTEN VIDEO/MODUL

**File utama:** `lib/modules.ts`

Semua judul modul, deskripsi, dan **video ID YouTube** ada di sini.

Struktur tiap modul:
```ts
{
  id: "01",
  title: "Kemampuan Penalaran Umum",    // ← judul modul
  description: "...",                    // ← deskripsi modul
  icon: Lightbulb,                       // ← ikon (dari lucide-react)
  lessons: [
    {
      id: 1,
      title: 'Nama Video',
      videoId: 'vDqOoI-4Z6M',           // ← ID video YouTube (ganti ini)
      duration: '12:15',
      description: '...'
    }
  ]
}
```

> **Cara ganti video:** cukup ganti nilai `videoId` dengan ID video YouTube yang baru.
> ID YouTube ada di URL: `youtube.com/watch?v=**ID_DI_SINI**`

---

## 5. TEKS ANTARMUKA (Labels & Navigasi)

Teks tombol, label, dan menu dalam Bahasa Indonesia/Inggris ada di:

**File:** `lib/translations.ts`

Struktur: `translations['id']['common']['dashboard']` → `"Dashboard"`

---

## RINGKASAN CEPAT

| Mau Ganti Apa | Buka File |
|---------------|-----------|
| Logo teks/ikon | `components/layout/Navbar.tsx` + `components/AppShell.tsx` |
| Gambar soal | `public/questions/paket1/` |
| Video pembelajaran | `lib/modules.ts` (ganti `videoId`) |
| Menu navigasi utama | `components/GlobalNav.tsx` |
| Menu navbar landing | `components/layout/Navbar.tsx` |
| Teks tombol/label | `lib/translations.ts` |
| Izin domain gambar | `next.config.ts` |
