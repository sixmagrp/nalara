-- Migration 005: Async Challenge Duel Support
-- Adds duel_type + expires_at to duel_sessions, plus create_challenge_duel RPC.

-- 1. Add columns
ALTER TABLE public.duel_sessions
  ADD COLUMN IF NOT EXISTS duel_type TEXT NOT NULL DEFAULT 'arena';

ALTER TABLE public.duel_sessions
  ADD COLUMN IF NOT EXISTS expires_at TIMESTAMPTZ;

-- 2. Extend column-level SELECT grant to include new columns
GRANT SELECT (duel_type, expires_at) ON public.duel_sessions TO authenticated, anon;

-- 3. RPC: create_challenge_duel
--    SECURITY DEFINER so it can bypass column-level restrictions and insert
--    both player IDs directly without going through arena matchmaking.
CREATE OR REPLACE FUNCTION public.create_challenge_duel(
  p_challenger_id  UUID,
  p_challenged_id  UUID,
  p_challenger_profile JSONB,
  p_challenged_profile JSONB,
  p_subtest        TEXT,
  p_questions      JSONB,
  p_answer_key     TEXT[]
)
RETURNS SETOF public.duel_sessions
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_id UUID;
BEGIN
  -- Only the challenged user (the one who accepted) may call this
  IF auth.uid() IS DISTINCT FROM p_challenged_id THEN
    RAISE EXCEPTION 'UNAUTHORIZED';
  END IF;

  INSERT INTO public.duel_sessions (
    player_1_id,
    player_2_id,
    player_1_profile,
    player_2_profile,
    subtest,
    status,
    duel_type,
    questions,
    answer_key,
    started_at,
    expires_at
  )
  VALUES (
    p_challenger_id,
    p_challenged_id,
    p_challenger_profile,
    p_challenged_profile,
    p_subtest,
    'battle',        -- skip arena countdown; both players answer async
    'challenge',
    p_questions,
    p_answer_key,
    timezone('utc', now()),
    timezone('utc', now()) + interval '24 hours'
  )
  RETURNING id INTO v_id;

  RETURN QUERY
    SELECT * FROM public.duel_sessions WHERE id = v_id;
END;
$$;
