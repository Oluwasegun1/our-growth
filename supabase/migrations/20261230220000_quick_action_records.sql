-- Our Growth: records created through Quick Actions.
-- Visibility model: private = creator only; counts_only = creator only at row level (partner counts need a
-- dedicated aggregate function, not yet built); shared = every workspace member.
-- Reflections are constrained to visibility = 'shared' because the encrypted private-note architecture
-- (Milestone 07) does not exist yet and private plaintext must not be stored.

create or replace function private.assert_linked_goal_workspace()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if new.goal_id is not null and not exists (
    select 1 from public.goals g
     where g.id = new.goal_id
       and g.workspace_id = new.workspace_id
       and (g.created_by = new.created_by or g.visibility = 'shared')
  ) then
    raise exception 'Linked goal must belong to this workspace and be visible to you.';
  end if;
  return new;
end $$;
revoke all on function private.assert_linked_goal_workspace() from public, anon, authenticated;

create or replace function private.assert_participants_in_workspace()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if cardinality(new.participant_ids) > 0 and exists (
    select 1 from unnest(new.participant_ids) pid
     where not exists (
       select 1 from public.workspace_members wm
        where wm.workspace_id = new.workspace_id and wm.user_id = pid
     )
  ) then
    raise exception 'All participants must be members of this workspace.';
  end if;
  return new;
end $$;
revoke all on function private.assert_participants_in_workspace() from public, anon, authenticated;

create table public.goals (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  created_by uuid not null references public.profiles(id) on delete cascade,
  ownership text not null default 'personal' check (ownership in ('personal', 'shared')),
  title text not null check (char_length(btrim(title)) between 2 and 140),
  description text check (char_length(description) <= 2000),
  category text not null check (category in ('spiritual','academic','career','financial','reading_learning','health_wellbeing','relationship','personal_development','family_home','other')),
  desired_outcome text check (char_length(desired_outcome) <= 1000),
  goal_type text not null default 'qualitative' check (goal_type in ('qualitative', 'measurable')),
  target_value numeric check (target_value > 0),
  current_value numeric not null default 0 check (current_value >= 0),
  unit text check (char_length(unit) <= 40),
  start_date date,
  target_date date,
  priority text not null default 'medium' check (priority in ('low', 'medium', 'high')),
  status text not null default 'not_started' check (status in ('not_started','in_progress','paused','completed','cancelled')),
  health text not null default 'on_track' check (health in ('on_track', 'at_risk')),
  visibility text not null default 'private' check (visibility in ('private','counts_only','shared')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (ownership = 'personal' or visibility = 'shared'),
  check (target_date is null or start_date is null or target_date >= start_date),
  check (goal_type = 'measurable' or target_value is null)
);

create table public.goal_milestones (
  id uuid primary key default gen_random_uuid(),
  goal_id uuid not null references public.goals(id) on delete cascade,
  title text not null check (char_length(btrim(title)) between 1 and 140),
  due_date date,
  completed boolean not null default false,
  position integer not null default 0,
  created_at timestamptz not null default now()
);
create index goal_milestones_goal_id_idx on public.goal_milestones (goal_id);

create table public.commitments (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  created_by uuid not null references public.profiles(id) on delete cascade,
  title text not null check (char_length(btrim(title)) between 2 and 140),
  description text check (char_length(description) <= 2000),
  category text not null check (category in ('spiritual','academic','career','financial','reading_learning','health_wellbeing','relationship','personal_development','family_home','other')),
  goal_id uuid references public.goals(id) on delete set null,
  scheduled_date date not null,
  scheduled_time time,
  duration_minutes integer check (duration_minutes between 1 and 1440),
  recurrence jsonb not null default '{"type":"once"}'::jsonb,
  reminder text not null default 'none' check (reminder in ('none','at_time','15_min','1_hour','1_day')),
  status text not null default 'pending' check (status in ('pending','partial','completed','skipped','rescheduled','unlogged')),
  visibility text not null default 'private' check (visibility in ('private','counts_only','shared')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.activities (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  created_by uuid not null references public.profiles(id) on delete cascade,
  title text not null check (char_length(btrim(title)) between 2 and 140),
  description text check (char_length(description) <= 2000),
  activity_type text not null check (activity_type in ('study_session','exercise','bible_study','prayer_meeting','book_discussion','relationship_meeting','university_application','wedding_planning','other')),
  activity_date date not null,
  start_time time not null,
  end_time time,
  location text check (char_length(location) <= 200),
  participant_ids uuid[] not null default '{}',
  goal_id uuid references public.goals(id) on delete set null,
  recurrence jsonb not null default '{"type":"once"}'::jsonb,
  reminder text not null default 'none' check (reminder in ('none','at_time','15_min','1_hour','1_day')),
  visibility text not null default 'private' check (visibility in ('private','counts_only','shared')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (end_time is null or end_time > start_time),
  check (cardinality(participant_ids) = 0 or visibility = 'shared')
);

create table public.reflections (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  created_by uuid not null references public.profiles(id) on delete cascade,
  title text check (char_length(title) <= 140),
  content text not null check (char_length(btrim(content)) >= 1 and char_length(content) <= 20000),
  category text not null check (category in ('general','gratitude','learning','challenge','growth','relationship','spiritual')),
  reflection_date date not null,
  goal_id uuid references public.goals(id) on delete set null,
  visibility text not null default 'shared' check (visibility = 'shared'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.reading_notes (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  created_by uuid not null references public.profiles(id) on delete cascade,
  kind text not null check (kind in ('book_note','highlight','discussion_topic','conversation_note','question')),
  book_title text check (char_length(book_title) <= 200),
  author text check (char_length(author) <= 200),
  chapter_ref text check (char_length(chapter_ref) <= 100),
  title text check (char_length(title) <= 200),
  content text check (char_length(content) <= 20000),
  why_it_matters text check (char_length(why_it_matters) <= 2000),
  questions text[] not null default '{}',
  discussion_date date,
  participant_ids uuid[] not null default '{}',
  note_date date not null default current_date,
  visibility text not null default 'private' check (visibility in ('private','counts_only','shared')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (cardinality(participant_ids) = 0 or visibility = 'shared')
);

create table public.scripture_readings (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  created_by uuid not null references public.profiles(id) on delete cascade,
  title text not null check (char_length(btrim(title)) between 2 and 140),
  bible_book text not null check (char_length(bible_book) <= 40),
  passage text not null check (char_length(btrim(passage)) between 1 and 100),
  reading_date date not null,
  plan_name text check (char_length(plan_name) <= 140),
  ownership text not null default 'personal' check (ownership in ('personal','shared')),
  notes text check (char_length(notes) <= 10000),
  visibility text not null default 'private' check (visibility in ('private','counts_only','shared')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (ownership = 'personal' or visibility = 'shared')
);

create table public.prayer_sessions (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  created_by uuid not null references public.profiles(id) on delete cascade,
  title text not null check (char_length(btrim(title)) between 2 and 140),
  session_date date not null,
  start_time time not null,
  duration_minutes integer not null check (duration_minutes between 1 and 720),
  participant_ids uuid[] not null default '{}',
  focus text check (char_length(focus) <= 2000),
  visibility text not null default 'private' check (visibility in ('private','counts_only','shared')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (cardinality(participant_ids) = 0 or visibility = 'shared')
);

create table public.academic_applications (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  created_by uuid not null references public.profiles(id) on delete cascade,
  institution text not null check (char_length(btrim(institution)) between 2 and 200),
  programme text not null check (char_length(btrim(programme)) between 2 and 200),
  degree_type text not null check (degree_type in ('bachelor','master','phd','diploma','certificate','other')),
  country text check (char_length(country) <= 100),
  deadline date,
  tuition_estimate numeric check (tuition_estimate >= 0),
  tuition_currency text not null default 'NGN' check (char_length(tuition_currency) = 3),
  funding_opportunity text check (char_length(funding_opportunity) <= 300),
  status text not null default 'researching' check (status in ('researching','preparing','submitted','interview','offer','accepted','declined','rejected')),
  documents_required text[] not null default '{}',
  notes text check (char_length(notes) <= 10000),
  goal_id uuid references public.goals(id) on delete set null,
  visibility text not null default 'private' check (visibility in ('private','counts_only','shared')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.projects (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  created_by uuid not null references public.profiles(id) on delete cascade,
  kind text not null default 'project' check (kind in ('project','wedding')),
  name text not null check (char_length(btrim(name)) between 2 and 140),
  description text check (char_length(description) <= 2000),
  category text not null default 'other' check (category in ('home','travel','business','moving','celebration','family','other')),
  start_date date,
  target_date date,
  participant_ids uuid[] not null default '{}',
  status text not null default 'planning' check (status in ('planning','active','on_hold','completed','cancelled')),
  details jsonb not null default '{}'::jsonb,
  visibility text not null default 'private' check (visibility in ('private','counts_only','shared')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (target_date is null or start_date is null or target_date >= start_date),
  check (cardinality(participant_ids) = 0 or visibility = 'shared')
);

create table public.project_goals (
  project_id uuid not null references public.projects(id) on delete cascade,
  goal_id uuid not null references public.goals(id) on delete cascade,
  primary key (project_id, goal_id)
);
create index project_goals_goal_id_idx on public.project_goals (goal_id);

create table public.savings_goals (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  created_by uuid not null references public.profiles(id) on delete cascade,
  name text not null check (char_length(btrim(name)) between 2 and 140),
  description text check (char_length(description) <= 2000),
  target_amount numeric(14,2) not null check (target_amount > 0),
  currency text not null default 'NGN' check (char_length(currency) = 3),
  target_date date,
  ownership text not null default 'personal' check (ownership in ('personal','shared')),
  contribution_arrangement text not null default 'flexible' check (contribution_arrangement in ('flexible','equal','proportional')),
  project_id uuid references public.projects(id) on delete set null,
  visibility text not null default 'private' check (visibility in ('private','counts_only','shared')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (ownership = 'personal' or visibility = 'shared')
);

create index commitments_goal_id_idx on public.commitments (goal_id);
create index activities_goal_id_idx on public.activities (goal_id);
create index reflections_goal_id_idx on public.reflections (goal_id);
create index academic_applications_goal_id_idx on public.academic_applications (goal_id);
create index savings_goals_project_id_idx on public.savings_goals (project_id);
create index goals_owner_status_idx on public.goals (workspace_id, status);
create index commitments_date_idx on public.commitments (workspace_id, scheduled_date);
create index activities_date_idx on public.activities (workspace_id, activity_date);

create trigger commitments_goal_workspace before insert or update of goal_id, workspace_id on public.commitments for each row execute function private.assert_linked_goal_workspace();
create trigger activities_goal_workspace before insert or update of goal_id, workspace_id on public.activities for each row execute function private.assert_linked_goal_workspace();
create trigger reflections_goal_workspace before insert or update of goal_id, workspace_id on public.reflections for each row execute function private.assert_linked_goal_workspace();
create trigger academic_goal_workspace before insert or update of goal_id, workspace_id on public.academic_applications for each row execute function private.assert_linked_goal_workspace();
create trigger activities_participants before insert or update of participant_ids, workspace_id on public.activities for each row execute function private.assert_participants_in_workspace();
create trigger reading_notes_participants before insert or update of participant_ids, workspace_id on public.reading_notes for each row execute function private.assert_participants_in_workspace();
create trigger prayer_sessions_participants before insert or update of participant_ids, workspace_id on public.prayer_sessions for each row execute function private.assert_participants_in_workspace();
create trigger projects_participants before insert or update of participant_ids, workspace_id on public.projects for each row execute function private.assert_participants_in_workspace();

do $$
declare t text;
begin
  foreach t in array array['goals','commitments','activities','reflections','reading_notes','scripture_readings','prayer_sessions','academic_applications','projects','savings_goals']
  loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from public, anon', t);
    execute format('grant select, insert, update, delete on public.%I to authenticated', t);
    execute format('grant all on public.%I to service_role', t);
    execute format('create index %I on public.%I (workspace_id)', t || '_workspace_id_idx', t);
    execute format('create index %I on public.%I (created_by)', t || '_created_by_idx', t);
    execute format('create trigger %I before update on public.%I for each row execute function private.set_updated_at()', 'set_' || t || '_updated_at', t);
    execute format($p$create policy %I on public.%I for select to authenticated using (created_by = (select auth.uid()) or (visibility = 'shared' and (select private.is_workspace_member(workspace_id))))$p$, t || '_select', t);
    execute format($p$create policy %I on public.%I for insert to authenticated with check (created_by = (select auth.uid()) and (select private.is_workspace_member(workspace_id)))$p$, t || '_insert', t);
    execute format($p$create policy %I on public.%I for update to authenticated using (created_by = (select auth.uid())) with check (created_by = (select auth.uid()) and (select private.is_workspace_member(workspace_id)))$p$, t || '_update', t);
    execute format($p$create policy %I on public.%I for delete to authenticated using (created_by = (select auth.uid()))$p$, t || '_delete', t);
  end loop;
end $$;

alter table public.goal_milestones enable row level security;
revoke all on public.goal_milestones from public, anon;
grant select, insert, update, delete on public.goal_milestones to authenticated;
grant all on public.goal_milestones to service_role;
create policy goal_milestones_select on public.goal_milestones for select to authenticated
  using (exists (select 1 from public.goals g where g.id = goal_id));
create policy goal_milestones_insert on public.goal_milestones for insert to authenticated
  with check (exists (select 1 from public.goals g where g.id = goal_id and g.created_by = (select auth.uid())));
create policy goal_milestones_update on public.goal_milestones for update to authenticated
  using (exists (select 1 from public.goals g where g.id = goal_id and g.created_by = (select auth.uid())))
  with check (exists (select 1 from public.goals g where g.id = goal_id and g.created_by = (select auth.uid())));
create policy goal_milestones_delete on public.goal_milestones for delete to authenticated
  using (exists (select 1 from public.goals g where g.id = goal_id and g.created_by = (select auth.uid())));

alter table public.project_goals enable row level security;
revoke all on public.project_goals from public, anon;
grant select, insert, delete on public.project_goals to authenticated;
grant all on public.project_goals to service_role;
create policy project_goals_select on public.project_goals for select to authenticated
  using (exists (select 1 from public.projects p where p.id = project_id));
create policy project_goals_insert on public.project_goals for insert to authenticated
  with check (
    exists (select 1 from public.projects p where p.id = project_id and p.created_by = (select auth.uid()))
    and exists (select 1 from public.goals g where g.id = goal_id)
  );
create policy project_goals_delete on public.project_goals for delete to authenticated
  using (exists (select 1 from public.projects p where p.id = project_id and p.created_by = (select auth.uid())));
