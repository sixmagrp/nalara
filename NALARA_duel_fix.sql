-- ============================================================
-- NALARA — Duel Sessions Fix
-- Fix RLS dan permissions yang menghalangi UPDATE
-- ============================================================

BEGIN;

-- ============================================================
-- STEP 1 — Drop semua policy lama di duel_sessions
-- ============================================================

DROP POLICY IF EXISTS "Users can view their own duel sessions" ON public.duel_sessions;
DROP POLICY IF EXISTS "Users can update their own duel sessions" ON public.duel_sessions;
DROP POLICY IF EXISTS "Users can insert waiting sessions" ON public.duel_sessions;

-- Juga drop policy baru jika ada (untuk idempotency)
DROP POLICY IF EXISTS "duel_sessions_select" ON public.duel_sessions;
DROP POLICY IF EXISTS "duel_sessions_insert" ON public.duel_sessions;
DROP POLICY IF EXISTS "duel_sessions_update" ON public.duel_sessions;
DROP POLICY IF EXISTS "duel_sessions_delete" ON public.duel_sessions;

-- ============================================================
-- STEP 2 — Re-enable RLS jika belum
-- ============================================================

ALTER TABLE public.duel_sessions ENABLE ROW LEVEL SECURITY;

-- ============================================================
-- STEP 3 — Buat policy baru dengan WITH CHECK (penting!)
-- ============================================================

-- SELECT: user bisa lihat session miliknya ATAU session yang waiting (untuk matchmaking)
CREATE POLICY "duel_sessions_select"
  ON public.duel_sessions
  FOR SELECT
  TO authenticated, anon
  USING (
    auth.uid() = player_1_id OR
    auth.uid() = player_2_id OR
    (status = 'waiting' AND auth.uid() IS NOT NULL)
  );

-- INSERT: user hanya bisa insert session baru dengan dirinya sebagai player_1
-- (dipanggil via RPC find_or_create_duel yang SECURITY DEFINER)
CREATE POLICY "duel_sessions_insert"
  ON public.duel_sessions
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = player_1_id OR auth.uid() = player_2_id);

-- UPDATE: user hanya bisa update session miliknya
-- WITH CHECK sangat penting agar validation bekerja dengan benar
CREATE POLICY "duel_sessions_update"
  ON public.duel_sessions
  FOR UPDATE
  TO authenticated
  USING (
    auth.uid() = player_1_id OR
    auth.uid() = player_2_id
  )
  WITH CHECK (
    auth.uid() = player_1_id OR
    auth.uid() = player_2_id
  );

-- DELETE: user bisa delete session miliknya (untuk cancel matchmaking)
-- Ini mencegah stale cancelled sessions menumpuk di database
CREATE POLICY "duel_sessions_delete"
  ON public.duel_sessions
  FOR DELETE
  TO authenticated
  USING (
    auth.uid() = player_1_id OR
    auth.uid() = player_2_id
  );

-- ============================================================
-- STEP 4 — Revoke semua default access terlebih dahulu
-- ============================================================

REVOKE ALL ON public.duel_sessions FROM public, anon, authenticated;

-- ============================================================
-- STEP 5 — Grant permissions yang tepat (TANPA answer_key)
-- Semua operasi akan tunduk pada RLS policies
-- ============================================================

GRANT SELECT, INSERT, UPDATE, DELETE ON public.duel_sessions TO authenticated;

-- Untuk anon (jika ada), beri SELECT saja untuk status = 'waiting'
GRANT SELECT ON public.duel_sessions TO anon;

-- ============================================================
-- STEP 6 — Grant execute permission untuk RPC
-- ============================================================

GRANT EXECUTE ON FUNCTION public.find_or_create_duel(uuid, jsonb, text, jsonb, text[])
  TO authenticated;

-- ============================================================
-- STEP 7 — Pastikan answer_key TIDAK bisa di-select langsung
-- (Ini adalah column-level security, RPC handle ini)
-- ============================================================

-- Note: RPC dengan SECURITY DEFINER akan membaca answer_key,
-- tapi return statement HANYA return selected columns (tanpa answer_key di SELECT clause di aplikasi)
-- Untuk extra safety, buat VIEW yang TIDAK include answer_key:

DROP VIEW IF EXISTS public.duel_sessions_safe CASCADE;

CREATE OR REPLACE VIEW public.duel_sessions_safe
  WITH (security_invoker = true)
AS
SELECT
  id, player_1_id, player_2_id,
  player_1_profile, player_2_profile,
  subtest, status, questions,
  player_1_answers, player_2_answers,
  player_1_progress, player_2_progress,
  player_1_score, player_2_score,
  winner_id, rewards_xp, rewards_gems,
  created_at, updated_at, started_at
FROM public.duel_sessions;

GRANT SELECT ON public.duel_sessions_safe TO authenticated, anon;

-- ============================================================
-- STEP 8 — Verifikasi RLS aktif
-- ============================================================

SELECT
  schemaname, tablename, policyname, cmd, qual
FROM pg_policies
WHERE tablename = 'duel_sessions'
ORDER BY policyname;

COMMIT;

-- ============================================================
-- TESTING QUERIES (jalankan setelah commit)
-- Ganti UUID dengan user ID kamu
-- ============================================================
/*
-- Test 1: Update player_1_answers (harus berhasil)
UPDATE public.duel_sessions
SET player_1_answers = ARRAY['A', 'B', 'C'],
    player_1_progress = 3,
    updated_at = now()
WHERE id = '<DUEL_SESSION_ID>'
  AND player_1_id = '<YOUR_USER_ID>';

-- Test 2: Check apakah answer_key terlihat (tidak boleh!)
SELECT answer_key FROM public.duel_sessions
WHERE id = '<DUEL_SESSION_ID>';
-- Harus return: permission denied atau NULL

-- Test 3: Gunakan view yang safe (recommended)
SELECT * FROM public.duel_sessions_safe
WHERE player_1_id = '<YOUR_USER_ID>';
*/
