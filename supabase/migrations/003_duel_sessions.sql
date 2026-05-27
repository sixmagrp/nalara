-- Supabase Migration: 003_duel_sessions.sql
-- Set up duel_sessions table, Row Level Security, and matchmaking RPC.

CREATE TABLE IF NOT EXISTS public.duel_sessions (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  player_1_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  player_2_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  player_1_profile JSONB,
  player_2_profile JSONB,
  subtest TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'waiting', -- 'waiting', 'countdown', 'battle', 'finished', 'cancelled'
  questions JSONB NOT NULL DEFAULT '[]'::jsonb, -- Array of 10 questions without 'correct' answer key
  answer_key TEXT[] NOT NULL DEFAULT '{}'::text[], -- Array of correct options ('A', 'B', etc.)
  player_1_answers TEXT[] DEFAULT '{}'::text[],
  player_2_answers TEXT[] DEFAULT '{}'::text[],
  player_1_progress INTEGER DEFAULT 0, -- number of questions answered
  player_2_progress INTEGER DEFAULT 0,
  player_1_score INTEGER,
  player_2_score INTEGER,
  winner_id UUID,
  rewards_xp INTEGER,
  rewards_gems INTEGER,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
  started_at TIMESTAMP WITH TIME ZONE
);

-- Enable Row Level Security (RLS)
ALTER TABLE public.duel_sessions ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist to avoid errors
DROP POLICY IF EXISTS "Users can view their own duel sessions" ON public.duel_sessions;
DROP POLICY IF EXISTS "Users can update their own duel sessions" ON public.duel_sessions;

-- RLS Policies
CREATE POLICY "Users can view their own duel sessions" 
  ON public.duel_sessions 
  FOR SELECT 
  USING (
    auth.uid() = player_1_id OR 
    auth.uid() = player_2_id OR 
    status = 'waiting'
  );

CREATE POLICY "Users can update their own duel sessions" 
  ON public.duel_sessions 
  FOR UPDATE 
  USING (
    auth.uid() = player_1_id OR 
    auth.uid() = player_2_id
  );

-- Column-Level Permissions (Anti-Cheating)
-- Hide the 'answer_key' column from public, anon, and authenticated roles.
REVOKE SELECT ON public.duel_sessions FROM public, anon, authenticated;

-- Grant select on all columns EXCEPT answer_key to authenticated and anon
GRANT SELECT (
  id, player_1_id, player_2_id, player_1_profile, player_2_profile, 
  subtest, status, questions, player_1_answers, player_2_answers, 
  player_1_progress, player_2_progress, player_1_score, player_2_score, 
  winner_id, rewards_xp, rewards_gems, created_at, updated_at, started_at
) ON public.duel_sessions TO authenticated, anon;

-- Grant update permissions on specific client-modifiable columns to authenticated users
GRANT UPDATE (
  player_1_answers, player_2_answers, 
  player_1_progress, player_2_progress, 
  status, updated_at
) ON public.duel_sessions TO authenticated;

-- Matchmaking Stored Procedure (Security Definer to bypass standard RLS restrictions for matchmaking logic)
CREATE OR REPLACE FUNCTION public.find_or_create_duel(
  p_user_id UUID,
  p_profile JSONB,
  p_subtest TEXT,
  p_questions JSONB,
  p_answer_key TEXT[]
)
RETURNS SETOF public.duel_sessions
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_session_id UUID;
  v_session public.duel_sessions;
BEGIN
  -- 1. Look for a waiting session on the same subtest where player_2 is empty and player_1 is not the current user
  SELECT id INTO v_session_id
  FROM public.duel_sessions
  WHERE subtest = p_subtest
    AND status = 'waiting'
    AND player_1_id IS NOT NULL
    AND player_1_id != p_user_id
    AND player_2_id IS NULL
  ORDER BY created_at ASC
  LIMIT 1
  FOR UPDATE; -- Lock row to prevent race conditions

  -- 2. If a session is found, join it
  IF v_session_id IS NOT NULL THEN
    UPDATE public.duel_sessions
    SET player_2_id = p_user_id,
        player_2_profile = p_profile,
        status = 'countdown',
        started_at = timezone('utc'::text, now()),
        updated_at = timezone('utc'::text, now())
    WHERE id = v_session_id;
    
    RETURN QUERY SELECT * FROM public.duel_sessions WHERE id = v_session_id;
  ELSE
    -- 3. If no session is found, create a new one
    INSERT INTO public.duel_sessions (
      player_1_id,
      player_1_profile,
      subtest,
      status,
      questions,
      answer_key
    )
    VALUES (
      p_user_id,
      p_profile,
      p_subtest,
      'waiting',
      p_questions,
      p_answer_key
    )
    RETURNING * INTO v_session;

  END IF;
END;
$$;

-- Enable Realtime publication for duel_sessions
ALTER PUBLICATION supabase_realtime ADD TABLE public.duel_sessions;

