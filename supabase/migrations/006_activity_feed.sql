create table if not exists activity_feed (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid not null references profiles(id) on delete cascade,
  target_id uuid references profiles(id) on delete set null,
  activity_type text not null,
  -- Types: 'duel_win', 'duel_loss', 'duel_draw',
  --        'level_up', 'badge_earned', 'streak_milestone',
  --        'module_completed', 'followed_you'
  metadata jsonb default '{}',
  created_at timestamptz default now()
);

create index if not exists activity_feed_actor_idx on activity_feed(actor_id, created_at desc);
create index if not exists activity_feed_target_idx on activity_feed(target_id, created_at desc);

alter table activity_feed enable row level security;

-- User bisa baca activity milik sendiri + dari orang yang di-follow
create policy "read own and following activity"
  on activity_feed for select
  using (
    actor_id = auth.uid()
    or actor_id in (
      select following_id from user_follows where follower_id = auth.uid()
    )
  );

-- Client bisa insert aktivitas milik sendiri saja
create policy "service insert"
  on activity_feed for insert
  with check (actor_id = auth.uid());
