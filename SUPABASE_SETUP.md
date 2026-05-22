# Supabase Setup Guide untuk NALARA

Panduan langkah demi langkah migrasi dari Firebase + Clerk ke Supabase.

---

## 1. Buat Project Supabase

1. Buka https://supabase.com dan login (atau daftar gratis)
2. Klik **"New Project"**
3. Isi:
   - **Name:** `nalara`
   - **Database Password:** simpan password ini! Akan dipakai untuk koneksi langsung Postgres
   - **Region:** pilih yang terdekat (Singapore untuk Indonesia)
   - **Pricing Plan:** Free tier cukup untuk mulai
4. Tunggu ~2 menit sampai project siap.

## 2. Ambil API Keys

Setelah project siap, buka **Project Settings → API**:

- `Project URL` → ini `NEXT_PUBLIC_SUPABASE_URL`
- `anon` `public` key → ini `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `service_role` `secret` key → ini `SUPABASE_SERVICE_ROLE_KEY` (jangan pernah expose ke client!)

Salin ketiganya ke file `.env.local`:

```
NEXT_PUBLIC_SUPABASE_URL=https://xxxxxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGc...
SUPABASE_SERVICE_ROLE_KEY=eyJhbGc...
```

## 3. Setup Schema Database

Buka **SQL Editor** di Supabase, lalu paste dan jalankan isi file `supabase/schema.sql` di repo ini.

Schema ini akan membuat:
- `public.profiles` — menggantikan Firestore `users` collection + Clerk `unsafeMetadata`
- `public.questions` — menggantikan Firestore `questions` collection
- Trigger `on_auth_user_created` — otomatis bikin row profile saat user baru daftar
- Row Level Security (RLS) policies untuk keamanan

## 4. Enable Auth Providers

Buka **Authentication → Providers** di Supabase Dashboard:

### Email (sudah aktif default)
Ini sudah aktif. Setting yang disarankan:
- **Confirm email**: ON untuk production, OFF saat development
- **Secure email change**: ON

### Google OAuth
1. Buat OAuth client di [Google Cloud Console](https://console.cloud.google.com/apis/credentials)
2. Authorized redirect URI: `https://xxxxxxxx.supabase.co/auth/v1/callback`
3. Salin Client ID & Client Secret ke Supabase Auth provider settings
4. Toggle Google provider ke **Enabled**

## 5. Set Admin User

Setelah project deploy & user pertama daftar dengan email `falisaku79@gmail.com`, set sebagai admin via SQL Editor:

```sql
UPDATE public.profiles
SET role = 'admin'
WHERE email = 'falisaku79@gmail.com';
```

## 6. Install Dependencies

```bash
npm install @supabase/supabase-js @supabase/ssr
npm uninstall firebase firebase-tools @clerk/nextjs
```

## 7. Jalankan App

```bash
npm run dev
```

Auth flow: User akan diarahkan ke `/auth` (yang sudah menggunakan Supabase Auth UI custom).

---

## Mapping Konsep

| Sebelumnya (Firebase + Clerk) | Sekarang (Supabase) |
|---|---|
| Clerk `userId` | Supabase `auth.users.id` (UUID) |
| Clerk `unsafeMetadata` | `public.profiles` columns |
| Firestore `users/{uid}` doc | `public.profiles` row |
| Firestore `questions/{id}` doc | `public.questions` row |
| `clerkClient.users.getUserList()` | `supabase.from('profiles').select('*')` |
| `firestore.rules` | RLS policies di Postgres |

## Troubleshooting

- **"Invalid API key"**: Pastikan tidak ada spasi/quote di `.env.local`
- **User tidak bisa login**: Cek Auth → Settings → Site URL & Redirect URLs sudah include `http://localhost:3000`
- **Row tidak muncul setelah signup**: Cek trigger `on_auth_user_created` aktif di Dashboard → Database → Triggers
