-- Supabase Migration: 004_social_layer.sql
-- Social Layer v1.0: Follow System, Study Posts, Direct Duel Challenge

-- ============================================================
-- TABLE: user_follows
-- Asymmetric follow relation (no mutual approval required)
-- ============================================================
CREATE TABLE IF NOT EXISTS public.user_follows (
  follower_id  uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  following_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  created_at   timestamptz DEFAULT now() NOT NULL,
  PRIMARY KEY (follower_id, following_id),
  CONSTRAINT no_self_follow CHECK (follower_id != following_id)
);

CREATE INDEX IF NOT EXISTS user_follows_follower_idx  ON public.user_follows (follower_id);
CREATE INDEX IF NOT EXISTS user_follows_following_idx ON public.user_follows (following_id);

ALTER TABLE public.user_follows ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "follows_select_all"  ON public.user_follows;
DROP POLICY IF EXISTS "follows_insert_own"  ON public.user_follows;
DROP POLICY IF EXISTS "follows_delete_own"  ON public.user_follows;

-- Anyone can see who follows whom (public social graph)
CREATE POLICY "follows_select_all" ON public.user_follows
  FOR SELECT USING (true);

-- Can only follow as yourself
CREATE POLICY "follows_insert_own" ON public.user_follows
  FOR INSERT WITH CHECK (follower_id = auth.uid());

-- Can only unfollow yourself
CREATE POLICY "follows_delete_own" ON public.user_follows
  FOR DELETE USING (follower_id = auth.uid());

-- ============================================================
-- TABLE: user_posts
-- Diamond-gated study posts (4 types)
-- ============================================================
CREATE TABLE IF NOT EXISTS public.user_posts (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  author_id   uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  post_type   text NOT NULL CHECK (post_type IN ('study_note', 'achievement', 'question_share', 'challenge')),
  content     text NOT NULL CHECK (char_length(content) <= 280),
  tags        text[] DEFAULT '{}',
  question_id uuid,  -- for question_share posts (soft ref, no FK to avoid migration order issues)
  gem_cost    int NOT NULL CHECK (gem_cost >= 0),
  is_public   boolean NOT NULL DEFAULT true,
  deleted_at  timestamptz,
  created_at  timestamptz DEFAULT now() NOT NULL
);

CREATE INDEX IF NOT EXISTS user_posts_author_idx     ON public.user_posts (author_id);
CREATE INDEX IF NOT EXISTS user_posts_created_idx    ON public.user_posts (created_at DESC);
CREATE INDEX IF NOT EXISTS user_posts_public_idx     ON public.user_posts (is_public, deleted_at) WHERE deleted_at IS NULL;

ALTER TABLE public.user_posts ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "posts_select_public" ON public.user_posts;
DROP POLICY IF EXISTS "posts_insert_own"    ON public.user_posts;
DROP POLICY IF EXISTS "posts_update_own"    ON public.user_posts;
DROP POLICY IF EXISTS "posts_delete_own"    ON public.user_posts;

CREATE POLICY "posts_select_public" ON public.user_posts
  FOR SELECT USING (is_public = true AND deleted_at IS NULL);

CREATE POLICY "posts_insert_own" ON public.user_posts
  FOR INSERT WITH CHECK (author_id = auth.uid());

-- Soft delete: author can set deleted_at
CREATE POLICY "posts_update_own" ON public.user_posts
  FOR UPDATE USING (author_id = auth.uid());

CREATE POLICY "posts_delete_own" ON public.user_posts
  FOR DELETE USING (author_id = auth.uid());

-- ============================================================
-- TABLE: duel_challenges
-- Async 24-hour direct duel challenge between followers
-- ============================================================
CREATE TABLE IF NOT EXISTS public.duel_challenges (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  challenger_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  challenged_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  status        text NOT NULL DEFAULT 'pending'
                  CHECK (status IN ('pending', 'accepted', 'declined', 'expired')),
  duel_id       uuid REFERENCES public.duel_sessions(id) ON DELETE SET NULL,
  expires_at    timestamptz NOT NULL DEFAULT (now() + interval '24 hours'),
  created_at    timestamptz DEFAULT now() NOT NULL,
  CONSTRAINT no_self_challenge CHECK (challenger_id != challenged_id),
  -- One pending challenge per pair at a time (partial unique index)
  CONSTRAINT one_pending_per_pair UNIQUE NULLS NOT DISTINCT (challenger_id, challenged_id)
    DEFERRABLE INITIALLY IMMEDIATE
);

-- Note: The partial uniqueness for pending status is enforced via a unique index below
DROP INDEX IF EXISTS duel_challenges_pending_pair_idx;
CREATE UNIQUE INDEX duel_challenges_pending_pair_idx
  ON public.duel_challenges (challenger_id, challenged_id)
  WHERE status = 'pending';

CREATE INDEX IF NOT EXISTS duel_challenges_challenged_idx ON public.duel_challenges (challenged_id);
CREATE INDEX IF NOT EXISTS duel_challenges_challenger_idx ON public.duel_challenges (challenger_id);

-- Enable Realtime so challenged user receives instant notification
ALTER TABLE public.duel_challenges REPLICA IDENTITY FULL;

ALTER TABLE public.duel_challenges ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "challenges_read_own"   ON public.duel_challenges;
DROP POLICY IF EXISTS "challenges_insert_own" ON public.duel_challenges;
DROP POLICY IF EXISTS "challenges_update_challenged" ON public.duel_challenges;

-- Only challenger and challenged can see the challenge
CREATE POLICY "challenges_read_own" ON public.duel_challenges
  FOR SELECT USING (challenger_id = auth.uid() OR challenged_id = auth.uid());

-- Can only send challenge as yourself
CREATE POLICY "challenges_insert_own" ON public.duel_challenges
  FOR INSERT WITH CHECK (challenger_id = auth.uid());

-- Only the challenged person can accept/decline
CREATE POLICY "challenges_update_challenged" ON public.duel_challenges
  FOR UPDATE USING (challenged_id = auth.uid());

-- Enable Realtime publication
ALTER PUBLICATION supabase_realtime ADD TABLE public.duel_challenges;

-- ============================================================
-- RPC: spend_gems
-- Atomic diamond deduction — SECURITY DEFINER so it can bypass
-- client-side RLS while still validating balance server-side.
-- ============================================================
CREATE OR REPLACE FUNCTION public.spend_gems(
  uid    uuid,
  amount int,
  reason text DEFAULT 'post'
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Validate caller is spending their own gems
  IF uid != auth.uid() THEN
    RAISE EXCEPTION 'UNAUTHORIZED';
  END IF;

  UPDATE profiles
  SET gems = gems - amount,
      updated_at = now()
  WHERE id = uid AND gems >= amount;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'INSUFFICIENT_GEMS';
  END IF;
END;
$$;
