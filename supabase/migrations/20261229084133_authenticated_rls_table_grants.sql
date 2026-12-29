begin;

grant select, update on table public.profiles to authenticated;

grant select, insert, update on table public.organizations to authenticated;
grant select, insert, update, delete
  on table public.organization_memberships to authenticated;
grant select, insert, update, delete on table public.classes to authenticated;
grant select, insert, delete on table public.class_memberships to authenticated;

grant select on table public.subjects to authenticated;
grant select on table public.topics to authenticated;
grant select on table public.learning_objectives to authenticated;
grant select, insert, update, delete on table public.questions to authenticated;
grant select, insert on table public.game_sessions to authenticated;
grant select on table public.attempts to authenticated;
grant select on table public.xp_events to authenticated;
grant select on table public.player_profiles to authenticated;

commit;
