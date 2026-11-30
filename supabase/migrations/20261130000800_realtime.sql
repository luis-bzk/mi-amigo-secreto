-- ============================================================================
-- 08 · Realtime: live notifications (RLS applies, each user only gets their own)
-- ============================================================================
alter publication supabase_realtime add table public.notifications;
