-- Notifications table
CREATE TABLE notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  type text NOT NULL CHECK (type IN ('duel_invite', 'duel_result', 'follow', 'achievement', 'system', 'daily_challenge')),
  title text NOT NULL,
  body text,
  action_url text,
  action_data jsonb,
  read_at timestamptz,
  created_at timestamptz DEFAULT now()
);

-- Index for performance
CREATE INDEX notifications_user_unread ON notifications(user_id, read_at) WHERE read_at IS NULL;
CREATE INDEX notifications_user_created ON notifications(user_id, created_at DESC);

-- Enable RLS
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;

-- RLS Policy: Users can only read their own notifications
CREATE POLICY "users_read_own_notifications" ON notifications
  FOR SELECT USING (auth.uid() = user_id);

-- RLS Policy: Service role can insert notifications
CREATE POLICY "service_role_insert_notifications" ON notifications
  FOR INSERT WITH CHECK (auth.role() = 'service_role');

-- Feature flags table
CREATE TABLE feature_flags (
  id text PRIMARY KEY,
  title text NOT NULL,
  description text,
  cta_label text,
  cta_url text,
  active boolean DEFAULT true,
  created_at timestamptz DEFAULT now()
);

-- User feature seen tracking
CREATE TABLE user_feature_seen (
  user_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  flag_id text REFERENCES feature_flags(id) ON DELETE CASCADE NOT NULL,
  seen_at timestamptz DEFAULT now(),
  PRIMARY KEY (user_id, flag_id)
);

-- Enable RLS on feature_flags
ALTER TABLE feature_flags ENABLE ROW LEVEL SECURITY;
CREATE POLICY "public_read_feature_flags" ON feature_flags FOR SELECT USING (true);

-- Enable RLS on user_feature_seen
ALTER TABLE user_feature_seen ENABLE ROW LEVEL SECURITY;
CREATE POLICY "users_read_own_feature_seen" ON user_feature_seen FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "users_insert_own_feature_seen" ON user_feature_seen FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Sample feature flags
INSERT INTO feature_flags (id, title, description, cta_label, cta_url, active) VALUES
  ('chat_launch_v1', 'Chat Feature Launch', 'Fitur Chat sudah hadir! Sekarang kamu bisa kirim pesan ke teman yang saling follow.', 'Coba Sekarang', '/chat', true),
  ('activity_feed_v1', 'Activity Feed Update', 'Lihat aktivitas teman-teman kamu di satu tempat!', 'Lihat Aktivitas', '/activity', true)
ON CONFLICT DO NOTHING;

-- Enable Realtime for notification subscriptions
ALTER PUBLICATION supabase_realtime ADD TABLE public.notifications;
