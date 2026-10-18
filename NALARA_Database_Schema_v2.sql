-- =====================================================================
-- NALARA Next-Gen Total Rebuild — Full PostgreSQL / Supabase Schema (v2.0)
-- Equivalent DBML specification available at: NALARA_Database_Schema.dbml
// Use DBML to visualize at: https://dbdiagram.io
-- =====================================================================

BEGIN;

-- ---------------------------------------------------------------------
-- 0. EXTENSIONS & ENUMS
-- ---------------------------------------------------------------------
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Drop existing ENUMs if recreating schema
DO $$ BEGIN
    CREATE TYPE utbk_domain AS ENUM (
        'penalaran_umum',
        'pengetahuan_kuantitatif',
        'pemahaman_umum',
        'pbm',
        'literasi_indonesia',
        'literasi_inggris',
        'penalaran_matematika',
        'matematika_sma'
    );
EXCEPTION WHEN duplicate_object THEN null; END $$;

DO $$ BEGIN
    CREATE TYPE difficulty_level AS ENUM ('Easy', 'Medium', 'Hard');
EXCEPTION WHEN duplicate_object THEN null; END $$;

DO $$ BEGIN
    CREATE TYPE practice_mode AS ENUM ('practice', 'daily_challenge', 'duel', 'tryout', 'boss_battle');
EXCEPTION WHEN duplicate_object THEN null; END $$;

DO $$ BEGIN
    CREATE TYPE duel_status AS ENUM ('waiting', 'active', 'finished', 'cancelled');
EXCEPTION WHEN duplicate_object THEN null; END $$;


-- ---------------------------------------------------------------------
-- 1. USER IDENTITY & PROFILES
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email TEXT UNIQUE NOT NULL,
    display_name TEXT,
    photo_url TEXT,
    role TEXT NOT NULL DEFAULT 'scholar' CHECK (role IN ('scholar', 'admin')),

    -- Target PTN & Ambisi Akademis
    target_university TEXT,
    target_major TEXT,
    target_score INT DEFAULT 700,
    daily_question_goal INT DEFAULT 10,

    -- Core Gamification Stats
    gems INT NOT NULL DEFAULT 0,
    streak_count INT NOT NULL DEFAULT 0,
    last_streak_date DATE,
    current_level INT NOT NULL DEFAULT 1,
    current_xp INT NOT NULL DEFAULT 0,
    total_points INT NOT NULL DEFAULT 0,
    accuracy_rate NUMERIC NOT NULL DEFAULT 0,
    total_questions_done INT NOT NULL DEFAULT 0,

    -- JSON Dynamic Fields
    domain_proficiency JSONB NOT NULL DEFAULT '{}'::jsonb,
    inventory JSONB NOT NULL DEFAULT '{"streakFreezes": 0, "unlockedThemes": ["default"]}'::jsonb,
    card_config JSONB NOT NULL DEFAULT '{"themeId": "default", "badgeIds": []}'::jsonb,
    is_public_card BOOLEAN NOT NULL DEFAULT true,
    preferences JSONB NOT NULL DEFAULT '{}'::jsonb,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_profiles_points ON public.profiles(total_points DESC);
CREATE INDEX IF NOT EXISTS idx_profiles_streak ON public.profiles(streak_count DESC);


-- ---------------------------------------------------------------------
-- 2. QUESTION BANK
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.questions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    domain utbk_domain NOT NULL,
    topic TEXT NOT NULL,
    difficulty difficulty_level NOT NULL DEFAULT 'Medium',
    question_text TEXT NOT NULL,
    question_image_url TEXT,

    opt_a TEXT NOT NULL,
    opt_b TEXT NOT NULL,
    opt_c TEXT NOT NULL,
    opt_d TEXT NOT NULL,
    opt_e TEXT NOT NULL,
    correct_option VARCHAR(1) NOT NULL CHECK (correct_option IN ('A', 'B', 'C', 'D', 'E')),

    explanation_step1 TEXT,
    explanation_step2 TEXT,
    formula_used TEXT,

    active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_questions_domain ON public.questions(domain);
CREATE INDEX IF NOT EXISTS idx_questions_difficulty ON public.questions(difficulty);
CREATE INDEX IF NOT EXISTS idx_questions_active ON public.questions(active);


-- ---------------------------------------------------------------------
-- 3. QUESTION ATTEMPTS & ADAPTIVE PRACTICE HISTORY
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.question_attempts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    question_id UUID NOT NULL REFERENCES public.questions(id) ON DELETE CASCADE,
    domain utbk_domain NOT NULL,
    difficulty difficulty_level NOT NULL,
    selected_option VARCHAR(1) NOT NULL,
    is_correct BOOLEAN NOT NULL,
    time_taken_ms INT,
    mode practice_mode NOT NULL DEFAULT 'practice',
    earned_xp INT DEFAULT 0,
    earned_gems INT DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_attempts_user_domain ON public.question_attempts(user_id, domain);
CREATE INDEX IF NOT EXISTS idx_attempts_user_created ON public.question_attempts(user_id, created_at DESC);


-- ---------------------------------------------------------------------
-- 4. SCHOLAR'S PATH (LEARNING MAP & NODES)
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.scholar_chapters (
    id SERIAL PRIMARY KEY,
    chapter_number INT UNIQUE NOT NULL,
    title TEXT NOT NULL,
    description TEXT,
    required_level INT DEFAULT 1,
    boss_question_count INT DEFAULT 15
);

CREATE TABLE IF NOT EXISTS public.scholar_nodes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    chapter_id INT NOT NULL REFERENCES public.scholar_chapters(id) ON DELETE CASCADE,
    node_order INT NOT NULL,
    title TEXT NOT NULL,
    domain utbk_domain NOT NULL,
    node_type TEXT NOT NULL DEFAULT 'practice' CHECK (node_type IN ('lesson', 'practice', 'boss_battle')),
    question_count INT DEFAULT 5,
    xp_reward INT DEFAULT 100,
    gem_reward INT DEFAULT 10
);

CREATE TABLE IF NOT EXISTS public.user_scholar_progress (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    node_id UUID NOT NULL REFERENCES public.scholar_nodes(id) ON DELETE CASCADE,
    stars INT DEFAULT 0 CHECK (stars BETWEEN 0 AND 3),
    completed BOOLEAN DEFAULT false,
    score NUMERIC DEFAULT 0,
    completed_at TIMESTAMPTZ,
    UNIQUE(user_id, node_id)
);


-- ---------------------------------------------------------------------
-- 5. GAMIFICATION & BADGES SYSTEM
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.badges (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    description TEXT NOT NULL,
    category TEXT NOT NULL CHECK (category IN ('streak', 'grind', 'accuracy', 'duel', 'secret')),
    icon_name TEXT NOT NULL,
    gem_reward INT DEFAULT 50,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.user_badges (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    badge_id TEXT NOT NULL REFERENCES public.badges(id) ON DELETE CASCADE,
    unlocked_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(user_id, badge_id)
);

CREATE TABLE IF NOT EXISTS public.gem_transactions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    amount INT NOT NULL,
    source TEXT NOT NULL,
    description TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);


-- ---------------------------------------------------------------------
-- 6. REAL-TIME PVP DUEL ARENA
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.duel_sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    player_1_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    player_2_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
    domain utbk_domain,
    status duel_status NOT NULL DEFAULT 'waiting',
    questions_data JSONB NOT NULL DEFAULT '[]'::jsonb,

    player_1_answers JSONB NOT NULL DEFAULT '[]'::jsonb,
    player_2_answers JSONB NOT NULL DEFAULT '[]'::jsonb,
    player_1_score INT NOT NULL DEFAULT 0,
    player_2_score INT NOT NULL DEFAULT 0,

    winner_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    started_at TIMESTAMPTZ,
    finished_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_duel_status ON public.duel_sessions(status);
CREATE INDEX IF NOT EXISTS idx_duel_p1 ON public.duel_sessions(player_1_id);
CREATE INDEX IF NOT EXISTS idx_duel_p2 ON public.duel_sessions(player_2_id);


-- ---------------------------------------------------------------------
-- 7. SOCIAL LAYER & ACTIVITY FEED
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.follows (
    follower_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    following_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    PRIMARY KEY (follower_id, following_id)
);

CREATE TABLE IF NOT EXISTS public.activity_feed (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    activity_type TEXT NOT NULL,
    payload JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ DEFAULT NOW()
);


-- ---------------------------------------------------------------------
-- 8. NOTIFICATIONS
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.notifications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    message TEXT NOT NULL,
    notification_type TEXT DEFAULT 'system',
    is_read BOOLEAN DEFAULT false,
    link_url TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_notifications_user_read ON public.notifications(user_id, is_read);


-- ---------------------------------------------------------------------
-- 9. TRIGGERS & AUTOMATION
-- ---------------------------------------------------------------------

-- Function: Auto-update updated_at timestamp
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS trg_profiles_updated_at ON public.profiles;
CREATE TRIGGER trg_profiles_updated_at BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_questions_updated_at ON public.questions;
CREATE TRIGGER trg_questions_updated_at BEFORE UPDATE ON public.questions
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- Function: Auto-create profile upon auth.users signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, email, display_name, photo_url)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.raw_user_meta_data->>'name', SPLIT_PART(NEW.email, '@', 1)),
    NEW.raw_user_meta_data->>'avatar_url'
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();


-- ---------------------------------------------------------------------
-- 10. LEADERBOARD VIEW
-- ---------------------------------------------------------------------
CREATE OR REPLACE VIEW public.leaderboard AS
SELECT
  id,
  display_name AS name,
  photo_url AS avatar_url,
  total_points AS points,
  current_level,
  streak_count AS streak,
  target_university,
  target_major,
  domain_proficiency,
  card_config
FROM public.profiles
WHERE is_public_card = true
ORDER BY total_points DESC;


-- ---------------------------------------------------------------------
-- 11. ROW LEVEL SECURITY (RLS) POLICIES
-- ---------------------------------------------------------------------
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.question_attempts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_scholar_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_badges ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.duel_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

-- Profiles: Public read, own update
CREATE POLICY "profiles_select_auth" ON public.profiles FOR SELECT TO authenticated USING (true);
CREATE POLICY "profiles_update_own" ON public.profiles FOR UPDATE TO authenticated USING (auth.uid() = id);

-- Questions: Public read active questions
CREATE POLICY "questions_select_active" ON public.questions FOR SELECT TO authenticated USING (active = true);

-- Attempts: Own read and insert
CREATE POLICY "attempts_select_own" ON public.question_attempts FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "attempts_insert_own" ON public.question_attempts FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);

-- Duel Sessions: Participants select & update
CREATE POLICY "duel_select_participant" ON public.duel_sessions FOR SELECT TO authenticated 
  USING (auth.uid() = player_1_id OR auth.uid() = player_2_id OR status = 'waiting');
CREATE POLICY "duel_update_participant" ON public.duel_sessions FOR UPDATE TO authenticated 
  USING (auth.uid() = player_1_id OR auth.uid() = player_2_id);

-- Notifications: Own select
CREATE POLICY "notif_select_own" ON public.notifications FOR SELECT TO authenticated USING (auth.uid() = user_id);

COMMIT;
