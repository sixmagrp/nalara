# NALARA — Rencana Implementasi PWA

## Overview

NALARA akan dikonversi menjadi **Progressive Web App (PWA)** sehingga pengguna dapat:
- Menginstall NALARA langsung dari browser ke home screen (Android/iOS/Desktop)
- Belajar dalam mode offline (modul & soal yang sudah dibuka sebelumnya)
- Mendapatkan push notification untuk pengingat belajar & notifikasi Duel
- Mendapat pengalaman app-native (full screen, splash screen, navigasi fluid)

Stack: **Next.js 15 App Router + TypeScript + Supabase**  
Pendekatan: **`@ducanh2912/next-pwa`** (fork next-pwa yang support Next.js 14/15) + **Workbox** untuk caching strategy.

---

## Fase 1 — Fondasi PWA (Wajib untuk installable)

### 1.1 Install Package

```bash
npm install @ducanh2912/next-pwa
npm install -D webpack
```

> `@ducanh2912/next-pwa` adalah fork aktif dari `next-pwa` yang kompatibel dengan Next.js 15 App Router.

---

### 1.2 Web App Manifest

Buat file **`app/manifest.ts`** (Next.js 15 cara native):

```ts
// app/manifest.ts
import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "NALARA — Persiapan UTBK",
    short_name: "NALARA",
    description: "Platform persiapan UTBK adaptif. Bukan hafal, tapi paham.",
    start_url: "/dashboard",
    display: "standalone",
    background_color: "#F7FEFB",
    theme_color: "#22C55E",
    orientation: "portrait-primary",
    categories: ["education"],
    lang: "id",
    icons: [
      { src: "/icons/icon-72x72.png",   sizes: "72x72",   type: "image/png" },
      { src: "/icons/icon-96x96.png",   sizes: "96x96",   type: "image/png" },
      { src: "/icons/icon-128x128.png", sizes: "128x128", type: "image/png" },
      { src: "/icons/icon-144x144.png", sizes: "144x144", type: "image/png" },
      { src: "/icons/icon-152x152.png", sizes: "152x152", type: "image/png" },
      { src: "/icons/icon-192x192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-384x384.png", sizes: "384x384", type: "image/png" },
      { src: "/icons/icon-512x512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    screenshots: [
      {
        src: "/screenshots/dashboard.png",
        sizes: "1080x1920",
        type: "image/png",
        form_factor: "narrow",
        label: "Dashboard NALARA",
      },
    ],
    shortcuts: [
      {
        name: "Latihan Soal",
        short_name: "Latihan",
        description: "Langsung ke sesi latihan",
        url: "/practice",
        icons: [{ src: "/icons/shortcut-practice.png", sizes: "96x96" }],
      },
      {
        name: "Daily Challenge",
        short_name: "Challenge",
        description: "Tantangan soal hari ini",
        url: "/daily-challenge",
        icons: [{ src: "/icons/shortcut-challenge.png", sizes: "96x96" }],
      },
      {
        name: "Duel Arena",
        short_name: "Duel",
        description: "Tantang teman",
        url: "/duel",
        icons: [{ src: "/icons/shortcut-duel.png", sizes: "96x96" }],
      },
    ],
  };
}
```

**Kenapa `start_url: "/dashboard"`?** — User yang sudah login langsung masuk ke dashboard, bukan landing page.

---

### 1.3 Ikon PWA

Buat folder **`public/icons/`** dan siapkan icon dalam ukuran:

| File | Ukuran | Keterangan |
|------|--------|------------|
| `icon-72x72.png` | 72×72 | Legacy Android |
| `icon-96x96.png` | 96×96 | Chrome |
| `icon-128x128.png` | 128×128 | Chrome Web Store |
| `icon-144x144.png` | 144×144 | Windows tile |
| `icon-152x152.png` | 152×152 | iOS |
| `icon-192x192.png` | 192×192 | Android (wajib) |
| `icon-384x384.png` | 384×384 | Android |
| `icon-512x512.png` | 512×512 | Android maskable (wajib) |
| `apple-touch-icon.png` | 180×180 | Safari iOS |

**Tool generate icon:** Upload 1 file SVG/PNG resolusi tinggi ke [https://maskable.app/editor](https://maskable.app/editor) untuk versi maskable, lalu [https://realfavicongenerator.net](https://realfavicongenerator.net) untuk semua ukuran.

Desain: Logo NALARA di atas background hijau `#22C55E`, dengan safe zone 10% untuk maskable icon.

---

### 1.4 Update `next.config.ts`

```ts
// next.config.ts
import type { NextConfig } from "next";
import withPWA from "@ducanh2912/next-pwa";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  typescript: { ignoreBuildErrors: false },
  outputFileTracingRoot: process.cwd(),
  turbopack: {},
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "picsum.photos" },
      { protocol: "https", hostname: "media.giphy.com" },
      { protocol: "https", hostname: "img.youtube.com" },
      { protocol: "https", hostname: "lh3.googleusercontent.com" },
      { protocol: "https", hostname: "api.dicebear.com" },
    ],
  },
  output: "standalone",
  transpilePackages: ["motion"],
  webpack: (config, { dev }) => {
    if (dev && process.env.DISABLE_HMR === "true") {
      config.watchOptions = { ignored: /.*/ };
    }
    return config;
  },
};

export default withPWA({
  dest: "public",
  cacheOnFrontEndNav: true,
  aggressiveFrontEndNavCaching: true,
  reloadOnOnline: true,
  swcMinify: true,
  disable: process.env.NODE_ENV === "development", // nonaktifkan SW saat dev
  workboxOptions: {
    disableDevLogs: true,
  },
})(nextConfig);
```

---

### 1.5 Update `app/layout.tsx` — Meta Tags PWA

```tsx
// app/layout.tsx
export const metadata: Metadata = {
  title: "NALARA | The Intellectual Sanctuary",
  description: "Belajar UTBK dengan cara berpikir, bukan menghafal.",
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "NALARA",
  },
  formatDetection: { telephone: false },
  openGraph: {
    type: "website",
    siteName: "NALARA",
    title: "NALARA — Persiapan UTBK",
    description: "Platform persiapan UTBK adaptif.",
  },
  twitter: {
    card: "summary",
    title: "NALARA",
    description: "Platform persiapan UTBK adaptif.",
  },
};
```

Tambahkan di `<head>` dalam layout:

```tsx
<head>
  <meta name="application-name" content="NALARA" />
  <meta name="apple-mobile-web-app-capable" content="yes" />
  <meta name="apple-mobile-web-app-status-bar-style" content="default" />
  <meta name="apple-mobile-web-app-title" content="NALARA" />
  <meta name="mobile-web-app-capable" content="yes" />
  <meta name="theme-color" content="#22C55E" />
  <meta name="msapplication-TileColor" content="#22C55E" />
  <link rel="apple-touch-icon" href="/icons/apple-touch-icon.png" />
  <link rel="shortcut icon" href="/favicon.ico" />
</head>
```

---

## Fase 2 — Caching Strategy

Strategi caching berbeda untuk tiap jenis resource.

### 2.1 Konfigurasi Workbox Runtime Caching

Tambahkan ke `withPWA` di `next.config.ts`:

```ts
workboxOptions: {
  disableDevLogs: true,
  runtimeCaching: [
    // Static assets: Cache First (long-lived)
    {
      urlPattern: /^https:\/\/fonts\.(googleapis|gstatic)\.com\/.*/i,
      handler: "CacheFirst",
      options: {
        cacheName: "google-fonts",
        expiration: { maxEntries: 4, maxAgeSeconds: 365 * 24 * 60 * 60 },
      },
    },
    // API routes: Network First (data selalu fresh)
    {
      urlPattern: /^https:\/\/.*\.supabase\.co\/.*/i,
      handler: "NetworkFirst",
      options: {
        cacheName: "supabase-api",
        networkTimeoutSeconds: 10,
        expiration: { maxEntries: 32, maxAgeSeconds: 24 * 60 * 60 },
      },
    },
    // App API routes: Network First
    {
      urlPattern: /\/api\/.*/i,
      handler: "NetworkFirst",
      options: {
        cacheName: "nalara-api",
        networkTimeoutSeconds: 10,
        expiration: { maxEntries: 16, maxAgeSeconds: 60 * 60 },
      },
    },
    // Image assets: Cache First
    {
      urlPattern: /\.(?:png|jpg|jpeg|svg|gif|webp|ico)$/i,
      handler: "CacheFirst",
      options: {
        cacheName: "nalara-images",
        expiration: { maxEntries: 64, maxAgeSeconds: 30 * 24 * 60 * 60 },
      },
    },
    // JS/CSS chunks: Stale While Revalidate
    {
      urlPattern: /\/_next\/static\/.*/i,
      handler: "CacheFirst",
      options: {
        cacheName: "next-static",
        expiration: { maxEntries: 64, maxAgeSeconds: 24 * 60 * 60 },
      },
    },
    // Pages: Stale While Revalidate
    {
      urlPattern: /^https?:\/\/.+\/(dashboard|learn|practice|mastery|leaderboard|badges).*/i,
      handler: "StaleWhileRevalidate",
      options: {
        cacheName: "nalara-pages",
        expiration: { maxEntries: 32, maxAgeSeconds: 24 * 60 * 60 },
      },
    },
  ],
},
```

### 2.2 Ringkasan Strategi per Halaman

| Halaman/Resource | Strategi | Alasan |
|---|---|---|
| `/dashboard` | StaleWhileRevalidate | Data user berubah tapi halaman perlu cepat |
| `/learn/**` | StaleWhileRevalidate | Konten modul jarang berubah |
| `/practice` | NetworkFirst | Soal harus fresh & acak |
| `/duel/**` | NetworkOnly | Real-time, tidak boleh cache |
| `/leaderboard` | StaleWhileRevalidate | Boleh sedikit stale |
| Supabase API | NetworkFirst | Data user kritis |
| Static assets | CacheFirst | Tidak berubah |
| Google Fonts | CacheFirst | Tidak berubah |

---

## Fase 3 — Offline Experience

### 3.1 Halaman Offline Fallback

Buat **`app/offline/page.tsx`**:

```tsx
// app/offline/page.tsx
export default function OfflinePage() {
  return (
    <div className="min-h-screen bg-[#F7FEFB] flex flex-col items-center justify-center text-center px-6">
      <div className="w-20 h-20 bg-[#DCFCE7] rounded-2xl flex items-center justify-center mb-6">
        <WifiOff className="w-10 h-10 text-[#22C55E]" />
      </div>
      <h1 className="text-2xl font-black text-[#0D1F15] mb-2">Kamu Offline</h1>
      <p className="text-[#4B6B57] mb-8 max-w-xs">
        Beberapa halaman yang sudah kamu buka sebelumnya masih bisa diakses.
        Hubungkan internet untuk sinkronisasi progress.
      </p>
      <button
        onClick={() => window.location.reload()}
        className="px-6 py-3 bg-[#22C55E] text-white font-bold rounded-full"
      >
        Coba Lagi
      </button>
    </div>
  );
}
```

Daftarkan sebagai fallback di `next.config.ts`:

```ts
withPWA({
  // ...
  fallbacks: {
    document: "/offline",
    image: "/icons/fallback-image.png",
  },
})
```

### 3.2 Indikator Status Koneksi

Buat komponen **`components/OfflineBanner.tsx`**:

```tsx
"use client";
import { useEffect, useState } from "react";
import { WifiOff } from "lucide-react";

export function OfflineBanner() {
  const [isOffline, setIsOffline] = useState(false);

  useEffect(() => {
    const handleOffline = () => setIsOffline(true);
    const handleOnline  = () => setIsOffline(false);

    window.addEventListener("offline", handleOffline);
    window.addEventListener("online",  handleOnline);
    return () => {
      window.removeEventListener("offline", handleOffline);
      window.removeEventListener("online",  handleOnline);
    };
  }, []);

  if (!isOffline) return null;

  return (
    <div className="fixed top-0 inset-x-0 z-50 bg-amber-500 text-white text-center text-sm py-2 flex items-center justify-center gap-2">
      <WifiOff className="w-4 h-4" />
      <span>Kamu sedang offline. Progress akan disinkron saat online.</span>
    </div>
  );
}
```

Tambahkan ke `AppShell.tsx`.

---

## Fase 4 — Install Prompt (Add to Home Screen)

### 4.1 Hook `useInstallPrompt`

Buat **`lib/useInstallPrompt.ts`**:

```ts
"use client";
import { useState, useEffect } from "react";

export function useInstallPrompt() {
  const [prompt, setPrompt] = useState<any>(null);
  const [isInstalled, setIsInstalled] = useState(false);

  useEffect(() => {
    // Cek apakah sudah installed
    if (window.matchMedia("(display-mode: standalone)").matches) {
      setIsInstalled(true);
      return;
    }

    const handler = (e: Event) => {
      e.preventDefault();
      setPrompt(e);
    };

    window.addEventListener("beforeinstallprompt", handler);
    window.addEventListener("appinstalled", () => setIsInstalled(true));

    return () => window.removeEventListener("beforeinstallprompt", handler);
  }, []);

  const install = async () => {
    if (!prompt) return false;
    prompt.prompt();
    const { outcome } = await prompt.userChoice;
    if (outcome === "accepted") setIsInstalled(true);
    setPrompt(null);
    return outcome === "accepted";
  };

  return { canInstall: !!prompt, isInstalled, install };
}
```

### 4.2 Komponen Install Banner

Buat **`components/InstallBanner.tsx`** — muncul di dashboard setelah user login, dismiss-able:

```tsx
"use client";
import { useInstallPrompt } from "@/lib/useInstallPrompt";
import { Download, X } from "lucide-react";
import { useState } from "react";

export function InstallBanner() {
  const { canInstall, isInstalled, install } = useInstallPrompt();
  const [dismissed, setDismissed] = useState(false);

  if (!canInstall || isInstalled || dismissed) return null;

  return (
    <div className="mx-4 mb-4 bg-[#DCFCE7] border border-[#bbf7d0] rounded-2xl p-4 flex items-center gap-3">
      <div className="w-10 h-10 bg-[#22C55E] rounded-xl flex items-center justify-center shrink-0">
        <Download className="w-5 h-5 text-white" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="font-bold text-[#0D1F15] text-sm">Install NALARA</p>
        <p className="text-xs text-[#4B6B57]">Akses lebih cepat langsung dari home screen</p>
      </div>
      <button
        onClick={install}
        className="px-4 py-2 bg-[#22C55E] text-white text-xs font-bold rounded-full shrink-0"
      >
        Install
      </button>
      <button onClick={() => setDismissed(true)} className="text-slate-400">
        <X className="w-4 h-4" />
      </button>
    </div>
  );
}
```

---

## Fase 5 — Push Notifications (Opsional, Fase Lanjutan)

Relevan untuk NALARA karena:
- **Pengingat belajar harian** ("Streak-mu hampir putus! Yuk latihan sekarang 🔥")
- **Notifikasi Duel** ("@user mengajakmu duel!")
- **Daily Challenge** ("Challenge hari ini sudah tersedia")

### 5.1 Setup VAPID Keys

```bash
npx web-push generate-vapid-keys
```

Simpan di `.env.local`:
```
NEXT_PUBLIC_VAPID_PUBLIC_KEY=...
VAPID_PRIVATE_KEY=...
```

### 5.2 Subscribe di Client

```ts
// lib/pushNotifications.ts
export async function subscribePush() {
  const registration = await navigator.serviceWorker.ready;
  const subscription = await registration.pushManager.subscribe({
    userVisibleOnly: true,
    applicationServerKey: process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY,
  });
  // Kirim subscription ke Supabase untuk disimpan per user
  await savePushSubscription(subscription);
}
```

### 5.3 API Route untuk Send Notification

```ts
// app/api/push/route.ts
import webpush from "web-push";

export async function POST(req: Request) {
  const { userId, title, body } = await req.json();
  // Ambil subscription dari Supabase berdasarkan userId
  // Kirim notifikasi
  await webpush.sendNotification(subscription, JSON.stringify({ title, body }));
}
```

---

## Fase 6 — Mobile UX Improvements

Saat berjalan sebagai standalone PWA, beberapa penyesuaian UX:

### 6.1 Safe Area untuk Notch & Home Indicator

```css
/* app/globals.css */
body {
  padding-top: env(safe-area-inset-top);
  padding-bottom: env(safe-area-inset-bottom);
}

.bottom-nav {
  padding-bottom: max(1rem, env(safe-area-inset-bottom));
}
```

### 6.2 Viewport Meta

Di `app/layout.tsx`:
```tsx
<meta
  name="viewport"
  content="width=device-width, initial-scale=1, viewport-fit=cover"
/>
```

### 6.3 Prevent Pull-to-Refresh (opsional)

```css
body {
  overscroll-behavior-y: contain;
}
```

### 6.4 Splash Screen (iOS)

```tsx
{/* Di layout.tsx <head> */}
<link rel="apple-touch-startup-image" href="/splash/splash-2048x2732.png" media="..." />
```

Gunakan tool [https://progressier.com/pwa-screenshots-and-ios-splash-screen-generator](https://progressier.com/pwa-screenshots-and-ios-splash-screen-generator) untuk generate semua ukuran splash screen iOS.

---

## Checklist Implementasi

### Fase 1 — Fondasi (Prioritas Tinggi)
- [ ] Install `@ducanh2912/next-pwa`
- [ ] Buat `app/manifest.ts`
- [ ] Buat folder `public/icons/` dan isi semua ukuran icon
- [ ] Update `next.config.ts` dengan `withPWA`
- [ ] Update `app/layout.tsx` dengan meta tags PWA
- [ ] Test Lighthouse PWA score (target ≥ 90)

### Fase 2 — Caching (Prioritas Tinggi)
- [ ] Konfigurasi `workboxOptions.runtimeCaching`
- [ ] Verifikasi `/duel/**` tidak di-cache (NetworkOnly)
- [ ] Test offline access untuk `/learn` dan `/dashboard`

### Fase 3 — Offline UX (Prioritas Menengah)
- [ ] Buat `app/offline/page.tsx`
- [ ] Buat `components/OfflineBanner.tsx`
- [ ] Tambahkan `OfflineBanner` ke `AppShell`

### Fase 4 — Install Prompt (Prioritas Menengah)
- [ ] Buat `lib/useInstallPrompt.ts`
- [ ] Buat `components/InstallBanner.tsx`
- [ ] Tambahkan `InstallBanner` ke `app/dashboard/page.tsx`

### Fase 5 — Push Notifications (Prioritas Rendah)
- [ ] Generate VAPID keys
- [ ] Setup tabel `push_subscriptions` di Supabase
- [ ] Buat `lib/pushNotifications.ts`
- [ ] Buat `app/api/push/route.ts`
- [ ] Integrasi dengan daily challenge & duel invite

### Fase 6 — Mobile Polish (Prioritas Menengah)
- [ ] Safe area CSS
- [ ] Viewport `viewport-fit=cover`
- [ ] iOS splash screens
- [ ] Test di Android Chrome & iOS Safari

---

## Estimasi Waktu

| Fase | Estimasi |
|------|----------|
| Fase 1 — Fondasi | 2–3 jam |
| Fase 2 — Caching | 1–2 jam |
| Fase 3 — Offline UX | 1 jam |
| Fase 4 — Install Prompt | 1 jam |
| Fase 5 — Push Notifications | 4–6 jam |
| Fase 6 — Mobile Polish | 1–2 jam |
| **Total (tanpa Push Notif)** | **~6–9 jam** |

---

## Cara Cek PWA Berhasil

1. **Chrome DevTools** → Application → Manifest (cek semua field terisi)
2. **Lighthouse** → PWA audit (target ≥ 90)
3. **Chrome DevTools** → Application → Service Workers (status: activated & running)
4. **Test offline**: DevTools → Network → Offline → reload halaman `/learn`
5. **Test install**: Cek ada ikon install di address bar Chrome

---

## Catatan Penting

- **`/duel/**` HARUS NetworkOnly** — fitur real-time tidak boleh di-cache sama sekali
- **Service worker dinonaktifkan di development** (`disable: process.env.NODE_ENV === "development"`) agar tidak konflik dengan HMR
- **`output: "standalone"`** sudah ada di `next.config.ts`, kompatibel dengan PWA
- **Supabase auth** — pastikan token refresh tetap berjalan saat PWA; tidak ada issue khusus karena `@supabase/ssr` sudah handle ini
- **Build dulu sebelum test PWA**: Service worker hanya aktif di production build (`next build && next start`)
