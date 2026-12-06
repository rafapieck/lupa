-- Lupa Week 17: public dashboard of recorded activity. AGGREGATES ONLY.
-- Run after checks.sql, events.sql and example-flag.sql (and the Week 15
-- source column). Safe to re-run.
-- Adds NO table policy: anon still cannot select any row of checks or
-- check_events. This function returns counts, never rows, never offer text.

create or replace function public.dashboard_stats()
returns jsonb
language sql
stable
security definer
set search_path = public
as $$
  select jsonb_build_object(
    'checks_total',      (select count(*) from public.checks where not example),
    'checks_7d',         (select count(*) from public.checks where not example and created_at >= now() - interval '7 days'),
    'checks_repeat',     (select count(*) from public.checks where not example and repeat_visit),
    'checks_simulated',  (select count(*) from public.checks where not example and simulated),
    'checks_example',    (select count(*) from public.checks where example),
    'by_verdict',        coalesce((select jsonb_object_agg(verdict, n) from (
                            select verdict, count(*) as n from public.checks where not example group by verdict) v), '{}'::jsonb),
    'by_source',         coalesce((select jsonb_object_agg(coalesce(source, 'sin_dato'), n) from (
                            select source, count(*) as n from public.checks where not example group by source) s), '{}'::jsonb),
    'events_by_kind',    coalesce((select jsonb_object_agg(kind, n) from (
                            select e.kind, count(*) as n from public.check_events e
                              join public.checks c on c.id = e.check_id
                             where not c.example group by e.kind) k), '{}'::jsonb),
    'first_check_at',    (select min(created_at)::date from public.checks where not example)
  );
$$;

revoke all on function public.dashboard_stats() from public;
grant execute on function public.dashboard_stats() to anon;
