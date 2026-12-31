-- Our Growth — People Management, Hashed Invitations, Shared Responsibilities,
-- Audited Savings Ledger, and Workspace Collaboration History.

create extension if not exists pgcrypto with schema extensions;

-- 1. SHA-256 token hashing helper in private schema
create or replace function private.hash_invite_token(p_token text)
returns text
language sql
immutable
security invoker
set search_path = ''
as $$
  select pg_catalog.encode(
    extensions.digest(
      pg_catalog.convert_to(pg_catalog.upper(pg_catalog.btrim(coalesce(p_token, ''))), 'UTF8'),
      'sha256'
    ),
    'hex'
  );
$$;

revoke all on function private.hash_invite_token(text) from public, anon;
grant execute on function private.hash_invite_token(text) to authenticated, service_role;

-- 2. Extend workspaces, workspace_members, profiles, and workspace_invitations
alter table public.workspaces
  add column if not exists status text not null default 'active'
    check (status in ('active', 'closed')),
  add column if not exists closed_at timestamptz;

alter table public.workspace_members
  add column if not exists status text not null default 'active'
    check (status in ('active', 'left')),
  add column if not exists left_at timestamptz;

alter table public.profiles
  add column if not exists default_visibility text not null default 'private'
    check (default_visibility in ('private', 'counts_only', 'shared')),
  add column if not exists notify_partner_joined boolean not null default true,
  add column if not exists notify_shared_goals boolean not null default true,
  add column if not exists notify_shared_activities boolean not null default true,
  add column if not exists notify_shared_finance boolean not null default true,
  add column if not exists notify_weekly_review boolean not null default true;

-- Upgrade workspace_invitations from raw invite_code to hashed token_hash + masked code_hint
alter table public.workspace_invitations
  add column if not exists token_hash text,
  add column if not exists code_hint text,
  add column if not exists resent_count integer not null default 0 check (resent_count >= 0),
  add column if not exists last_sent_at timestamptz not null default now();

do $$
begin
  if exists (
    select 1
      from information_schema.columns
     where table_schema = 'public'
       and table_name = 'workspace_invitations'
       and column_name = 'invite_code'
  ) then
    update public.workspace_invitations
       set token_hash = coalesce(token_hash, private.hash_invite_token(invite_code)),
           code_hint = coalesce(
             code_hint,
             pg_catalog.left(invite_code, 5) || '••••-' || pg_catalog.right(invite_code, 4)
           )
     where token_hash is null or code_hint is null;

    alter table public.workspace_invitations drop column invite_code;
  end if;
end $$;

alter table public.workspace_invitations
  alter column token_hash set not null,
  alter column code_hint set not null;

do $$
begin
  if not exists (
    select 1 from pg_constraint where conname = 'workspace_invitations_token_hash_key'
  ) then
    alter table public.workspace_invitations
      add constraint workspace_invitations_token_hash_key unique (token_hash);
  end if;
end $$;

-- Prevent duplicate active pending invitations for the same email in a workspace
create unique index if not exists workspace_invitations_unique_pending_email_idx
  on public.workspace_invitations (workspace_id, invited_email)
  where status = 'pending';

-- 3. Update active membership helper and capacity trigger to respect status = 'active'
create or replace function private.is_workspace_member(p_workspace_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
      from public.workspace_members wm
      join public.workspaces w on w.id = wm.workspace_id
     where wm.workspace_id = $1
       and wm.user_id = (select auth.uid())
       and wm.status = 'active'
       and w.status = 'active'
  );
$$;

revoke all on function private.is_workspace_member(uuid) from public, anon;
grant execute on function private.is_workspace_member(uuid) to authenticated, service_role;

create or replace function private.assert_participants_in_workspace()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if cardinality(new.participant_ids) > 0 and exists (
    select 1
      from unnest(new.participant_ids) pid
     where not exists (
       select 1
         from public.workspace_members wm
        where wm.workspace_id = new.workspace_id
          and wm.user_id = pid
          and wm.status = 'active'
     )
  ) then
    raise exception 'All participants must be active members of this workspace.';
  end if;
  return new;
end;
$$;

revoke all on function private.assert_participants_in_workspace() from public, anon, authenticated;

create or replace function private.enforce_workspace_member_limit()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_max_members integer;
  v_ws_status text;
  v_current_count integer;
begin
  select w.max_members, w.status
    into v_max_members, v_ws_status
    from public.workspaces w
   where w.id = new.workspace_id
     for update;

  if v_max_members is null then
    raise exception 'Workspace does not exist.';
  end if;

  if v_ws_status <> 'active' then
    raise exception 'This workspace is closed and cannot accept new members.';
  end if;

  if new.status = 'active' then
    select pg_catalog.count(*)::integer
      into v_current_count
      from public.workspace_members wm
     where wm.workspace_id = new.workspace_id
       and wm.status = 'active';

    if v_current_count >= v_max_members then
      raise exception 'This workspace has already reached its partner limit (% members).', v_max_members;
    end if;
  end if;

  return new;
end;
$$;

revoke all on function private.enforce_workspace_member_limit() from public, anon, authenticated;

-- 4. Extend goals, goal_milestones, commitments, activities, savings_goals, and projects
--    with participants, responsibility assignment, and cross-module links
alter table public.goals
  add column if not exists participant_ids uuid[] not null default '{}';

drop trigger if exists goals_participants on public.goals;
create trigger goals_participants
  before insert or update of participant_ids, workspace_id on public.goals
  for each row execute function private.assert_participants_in_workspace();

alter table public.goal_milestones
  add column if not exists responsible_mode text not null default 'shared'
    check (responsible_mode in ('user', 'shared')),
  add column if not exists responsible_user_id uuid references public.profiles(id) on delete set null,
  add column if not exists completed_at timestamptz,
  add column if not exists completed_by uuid references public.profiles(id) on delete set null;

create index if not exists goal_milestones_responsible_user_idx
  on public.goal_milestones (responsible_user_id);
create index if not exists goal_milestones_completed_by_idx
  on public.goal_milestones (completed_by);

alter table public.commitments
  add column if not exists participant_ids uuid[] not null default '{}',
  add column if not exists responsible_mode text not null default 'user'
    check (responsible_mode in ('user', 'shared')),
  add column if not exists responsible_user_id uuid references public.profiles(id) on delete set null,
  add column if not exists project_id uuid references public.projects(id) on delete set null;

create index if not exists commitments_responsible_user_idx
  on public.commitments (responsible_user_id);
create index if not exists commitments_project_id_idx
  on public.commitments (project_id);

drop trigger if exists commitments_participants on public.commitments;
create trigger commitments_participants
  before insert or update of participant_ids, workspace_id on public.commitments
  for each row execute function private.assert_participants_in_workspace();

alter table public.activities
  add column if not exists responsible_mode text not null default 'shared'
    check (responsible_mode in ('user', 'shared')),
  add column if not exists responsible_user_id uuid references public.profiles(id) on delete set null,
  add column if not exists status text not null default 'planned'
    check (status in ('planned', 'in_progress', 'completed', 'rescheduled', 'cancelled')),
  add column if not exists notes text check (notes is null or pg_catalog.char_length(notes) <= 4000),
  add column if not exists project_id uuid references public.projects(id) on delete set null;

create index if not exists activities_responsible_user_idx
  on public.activities (responsible_user_id);
create index if not exists activities_project_id_idx
  on public.activities (project_id);

alter table public.savings_goals
  add column if not exists participant_ids uuid[] not null default '{}',
  add column if not exists status text not null default 'active'
    check (status in ('active', 'completed', 'paused', 'cancelled'));

drop trigger if exists savings_goals_participants on public.savings_goals;
create trigger savings_goals_participants
  before insert or update of participant_ids, workspace_id on public.savings_goals
  for each row execute function private.assert_participants_in_workspace();

alter table public.projects
  add column if not exists notes text check (notes is null or pg_catalog.char_length(notes) <= 10000);

-- 5. Project Milestones & Tasks table
create table if not exists public.project_items (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  created_by uuid not null references public.profiles(id) on delete cascade,
  kind text not null default 'task' check (kind in ('milestone', 'task')),
  title text not null check (pg_catalog.char_length(pg_catalog.btrim(title)) between 1 and 160),
  responsible_mode text not null default 'shared' check (responsible_mode in ('user', 'shared')),
  responsible_user_id uuid references public.profiles(id) on delete set null,
  due_date date,
  completed boolean not null default false,
  completed_at timestamptz,
  position integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists project_items_project_id_idx on public.project_items (project_id);
create index if not exists project_items_workspace_id_idx on public.project_items (workspace_id);
create index if not exists project_items_created_by_idx on public.project_items (created_by);
create index if not exists project_items_responsible_user_idx on public.project_items (responsible_user_id);

drop trigger if exists set_project_items_updated_at on public.project_items;
create trigger set_project_items_updated_at
  before update on public.project_items
  for each row execute function private.set_updated_at();

-- 6. Immutable-Audit Savings Transactions Ledger (Contributions, Withdrawals, Adjustments)
create table if not exists public.savings_transactions (
  id uuid primary key default gen_random_uuid(),
  savings_goal_id uuid not null references public.savings_goals(id) on delete cascade,
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  recorded_by uuid not null references public.profiles(id) on delete restrict,
  contributor_id uuid not null references public.profiles(id) on delete restrict,
  entry_type text not null default 'contribution'
    check (entry_type in ('contribution', 'withdrawal', 'adjustment')),
  amount numeric(14,2) not null check (amount > 0),
  transaction_date date not null default current_date,
  reference text check (reference is null or pg_catalog.char_length(reference) <= 140),
  description text check (description is null or pg_catalog.char_length(description) <= 1000),
  confirmation_status text not null default 'pending'
    check (confirmation_status in ('pending', 'confirmed')),
  confirmed_by uuid references public.profiles(id) on delete set null,
  confirmed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists savings_transactions_goal_id_idx
  on public.savings_transactions (savings_goal_id);
create index if not exists savings_transactions_workspace_id_idx
  on public.savings_transactions (workspace_id);
create index if not exists savings_transactions_recorded_by_idx
  on public.savings_transactions (recorded_by);
create index if not exists savings_transactions_contributor_id_idx
  on public.savings_transactions (contributor_id);
create index if not exists savings_transactions_confirmed_by_idx
  on public.savings_transactions (confirmed_by);

drop trigger if exists set_savings_transactions_updated_at on public.savings_transactions;
create trigger set_savings_transactions_updated_at
  before update on public.savings_transactions
  for each row execute function private.set_updated_at();

create or replace function private.protect_savings_transaction_history()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  if new.savings_goal_id <> old.savings_goal_id
     or new.workspace_id <> old.workspace_id
     or new.recorded_by <> old.recorded_by
     or new.contributor_id <> old.contributor_id
     or new.entry_type <> old.entry_type
     or new.amount <> old.amount
     or new.transaction_date <> old.transaction_date then
    raise exception 'Historical financial amounts, dates, and entry types cannot be overwritten. Record an adjustment instead.';
  end if;
  return new;
end;
$$;

revoke all on function private.protect_savings_transaction_history() from public, anon;

drop trigger if exists protect_savings_transactions_before_update on public.savings_transactions;
create trigger protect_savings_transactions_before_update
  before update on public.savings_transactions
  for each row execute function private.protect_savings_transaction_history();

-- 7. Shared Workspace Activity & Collaboration History (strictly shared / membership events)
create table if not exists public.workspace_activity_events (
  id bigint generated always as identity primary key,
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  actor_id uuid not null references public.profiles(id) on delete cascade,
  event_type text not null check (
    event_type in (
      'member_joined',
      'member_left',
      'invitation_sent',
      'invitation_revoked',
      'shared_goal_created',
      'shared_goal_updated',
      'milestone_completed',
      'shared_activity_scheduled',
      'shared_activity_rescheduled',
      'shared_activity_completed',
      'shared_project_created',
      'shared_project_updated',
      'savings_goal_created',
      'savings_contribution_recorded',
      'savings_transaction_confirmed',
      'shared_record_archived'
    )
  ),
  entity_type text not null,
  entity_id uuid,
  summary text not null check (pg_catalog.char_length(pg_catalog.btrim(summary)) between 3 and 300),
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists workspace_activity_events_workspace_created_idx
  on public.workspace_activity_events (workspace_id, created_at desc);
create index if not exists workspace_activity_events_actor_idx
  on public.workspace_activity_events (actor_id);

-- 8. Protect ownership & visibility changes on collaborative records
create or replace function private.protect_record_ownership_and_visibility()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_caller uuid := (select auth.uid());
begin
  if new.created_by <> old.created_by or new.workspace_id <> old.workspace_id then
    raise exception 'Record creator and workspace cannot be reassigned.';
  end if;

  if new.visibility <> old.visibility and v_caller is distinct from old.created_by then
    raise exception 'Only the person who created a record can change its visibility.';
  end if;

  return new;
end;
$$;

revoke all on function private.protect_record_ownership_and_visibility() from public, anon;

do $$
declare t text;
begin
  foreach t in array array['goals','commitments','activities','reading_notes','scripture_readings','prayer_sessions','academic_applications','projects','savings_goals']
  loop
    execute format('drop trigger if exists %I on public.%I', 'protect_' || t || '_ownership', t);
    execute format(
      'create trigger %I before update on public.%I for each row execute function private.protect_record_ownership_and_visibility()',
      'protect_' || t || '_ownership',
      t
    );
  end loop;
end $$;

-- 9. Upgrade RLS policies for collaborative shared editing & unilateral-delete protection
--    Single permissive policy per table/action to avoid 0006_multiple_permissive_policies
create or replace function private.active_workspace_member_count(p_workspace_id uuid)
returns integer
language sql
stable
security definer
set search_path = ''
as $$
  select case
    when (select private.is_workspace_member($1)) then (
      select pg_catalog.count(*)::integer
        from public.workspace_members wm
       where wm.workspace_id = $1
         and wm.status = 'active'
    )
    else 0
  end;
$$;

revoke all on function private.active_workspace_member_count(uuid) from public, anon;
grant execute on function private.active_workspace_member_count(uuid) to authenticated, service_role;

do $$
declare t text;
begin
  foreach t in array array['goals','commitments','activities','reading_notes','scripture_readings','prayer_sessions','academic_applications','projects','savings_goals']
  loop
    execute format('drop policy if exists %I on public.%I', t || '_select', t);
    execute format('drop policy if exists %I on public.%I', t || '_update', t);

    -- Active workspace members can read their own records OR shared records in their active workspace
    execute format(
      $p$create policy %I on public.%I for select to authenticated using (
        (select private.is_workspace_member(workspace_id))
        and (
          created_by = (select auth.uid())
          or visibility = 'shared'
        )
      )$p$,
      t || '_select',
      t
    );

    -- Creator can update their own records; any active workspace member can collaborate on shared records
    execute format(
      $p$create policy %I on public.%I for update to authenticated using (
        (select private.is_workspace_member(workspace_id))
        and (
          created_by = (select auth.uid())
          or visibility = 'shared'
        )
      ) with check (
        (select private.is_workspace_member(workspace_id))
        and (
          created_by = (select auth.uid())
          or visibility = 'shared'
        )
      )$p$,
      t || '_update',
      t
    );
  end loop;
end $$;

-- Reflections select policy must also require active workspace membership
drop policy if exists reflections_select on public.reflections;
create policy reflections_select
  on public.reflections
  for select
  to authenticated
  using (
    (select private.is_workspace_member(workspace_id))
    and (created_by = (select auth.uid()) or visibility = 'shared')
  );

-- Prevent silent unilateral hard-deletion of shared goals, projects, and savings_goals when 2+ partners are active
do $$
declare t text;
begin
  foreach t in array array['goals','projects','savings_goals']
  loop
    execute format('drop policy if exists %I on public.%I', t || '_delete', t);
    execute format(
      $p$create policy %I on public.%I for delete to authenticated using (
        created_by = (select auth.uid())
        and (select private.is_workspace_member(workspace_id))
        and (
          visibility <> 'shared'
          or (select private.active_workspace_member_count(workspace_id)) <= 1
        )
      )$p$,
      t || '_delete',
      t
    );
  end loop;
end $$;

-- Allow either workspace partner to add/complete milestones on shared goals
drop policy if exists goal_milestones_insert on public.goal_milestones;
drop policy if exists goal_milestones_update on public.goal_milestones;
drop policy if exists goal_milestones_delete on public.goal_milestones;

create policy goal_milestones_insert
  on public.goal_milestones
  for insert
  to authenticated
  with check (
    exists (
      select 1
        from public.goals g
       where g.id = goal_id
         and (select private.is_workspace_member(g.workspace_id))
         and (g.created_by = (select auth.uid()) or g.visibility = 'shared')
    )
  );

create policy goal_milestones_update
  on public.goal_milestones
  for update
  to authenticated
  using (
    exists (
      select 1
        from public.goals g
       where g.id = goal_id
         and (select private.is_workspace_member(g.workspace_id))
         and (g.created_by = (select auth.uid()) or g.visibility = 'shared')
    )
  )
  with check (
    exists (
      select 1
        from public.goals g
       where g.id = goal_id
         and (select private.is_workspace_member(g.workspace_id))
         and (g.created_by = (select auth.uid()) or g.visibility = 'shared')
    )
  );

create policy goal_milestones_delete
  on public.goal_milestones
  for delete
  to authenticated
  using (
    exists (
      select 1
        from public.goals g
       where g.id = goal_id
         and g.created_by = (select auth.uid())
         and (select private.is_workspace_member(g.workspace_id))
    )
  );

-- Allow either partner to link shared goals to shared projects
drop policy if exists project_goals_insert on public.project_goals;
create policy project_goals_insert
  on public.project_goals
  for insert
  to authenticated
  with check (
    exists (
      select 1
        from public.projects p
       where p.id = project_id
         and (select private.is_workspace_member(p.workspace_id))
         and (p.created_by = (select auth.uid()) or p.visibility = 'shared')
    )
    and exists (
      select 1 from public.goals g where g.id = goal_id
    )
  );

-- RLS for project_items
alter table public.project_items enable row level security;
revoke all on public.project_items from public, anon;
grant select, insert, update, delete on public.project_items to authenticated;
grant all on public.project_items to service_role;

create policy project_items_select
  on public.project_items
  for select
  to authenticated
  using (
    exists (select 1 from public.projects p where p.id = project_id)
  );

create policy project_items_insert
  on public.project_items
  for insert
  to authenticated
  with check (
    created_by = (select auth.uid())
    and (select private.is_workspace_member(workspace_id))
    and exists (
      select 1
        from public.projects p
       where p.id = project_id
         and p.workspace_id = public.project_items.workspace_id
         and (p.created_by = (select auth.uid()) or p.visibility = 'shared')
    )
  );

create policy project_items_update
  on public.project_items
  for update
  to authenticated
  using (
    exists (
      select 1
        from public.projects p
       where p.id = project_id
         and (select private.is_workspace_member(p.workspace_id))
         and (p.created_by = (select auth.uid()) or p.visibility = 'shared')
    )
  )
  with check (
    exists (
      select 1
        from public.projects p
       where p.id = project_id
         and (select private.is_workspace_member(p.workspace_id))
         and (p.created_by = (select auth.uid()) or p.visibility = 'shared')
    )
  );

create policy project_items_delete
  on public.project_items
  for delete
  to authenticated
  using (
    created_by = (select auth.uid())
    and (select private.is_workspace_member(workspace_id))
  );

-- RLS for savings_transactions (NO delete grant to authenticated — immutable ledger)
alter table public.savings_transactions enable row level security;
revoke all on public.savings_transactions from public, anon;
grant select, insert, update on public.savings_transactions to authenticated;
grant all on public.savings_transactions to service_role;

create policy savings_transactions_select
  on public.savings_transactions
  for select
  to authenticated
  using (
    exists (
      select 1
        from public.savings_goals sg
       where sg.id = savings_goal_id
    )
  );

create policy savings_transactions_insert
  on public.savings_transactions
  for insert
  to authenticated
  with check (
    recorded_by = (select auth.uid())
    and (select private.is_workspace_member(workspace_id))
    and exists (
      select 1
        from public.savings_goals sg
       where sg.id = savings_goal_id
         and sg.workspace_id = public.savings_transactions.workspace_id
         and (sg.created_by = (select auth.uid()) or sg.visibility = 'shared')
    )
  );

create policy savings_transactions_update
  on public.savings_transactions
  for update
  to authenticated
  using (
    exists (
      select 1
        from public.savings_goals sg
       where sg.id = savings_goal_id
         and (select private.is_workspace_member(sg.workspace_id))
         and (sg.created_by = (select auth.uid()) or sg.visibility = 'shared')
    )
  )
  with check (
    exists (
      select 1
        from public.savings_goals sg
       where sg.id = savings_goal_id
         and (select private.is_workspace_member(sg.workspace_id))
         and (sg.created_by = (select auth.uid()) or sg.visibility = 'shared')
    )
  );

-- RLS for workspace_activity_events
alter table public.workspace_activity_events enable row level security;
revoke all on public.workspace_activity_events from public, anon;
grant select, insert on public.workspace_activity_events to authenticated;
grant usage, select on sequence public.workspace_activity_events_id_seq to authenticated, service_role;
grant all on public.workspace_activity_events to service_role;

create policy workspace_activity_events_select
  on public.workspace_activity_events
  for select
  to authenticated
  using ((select private.is_workspace_member(workspace_id)));

create policy workspace_activity_events_insert
  on public.workspace_activity_events
  for insert
  to authenticated
  with check (
    actor_id = (select auth.uid())
    and (select private.is_workspace_member(workspace_id))
  );

-- Allow workspace members to update their own membership status (e.g. leave workspace)
grant update on public.workspace_members to authenticated;
drop policy if exists workspace_members_update_self on public.workspace_members;
create policy workspace_members_update_self
  on public.workspace_members
  for update
  to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()) and status in ('active', 'left'));

-- 10. Update accept_workspace_invitation RPC to validate SHA-256 token_hash
--     and record a collaboration history event for the inviter
drop function if exists public.accept_workspace_invitation(text, text, text);

create or replace function public.accept_workspace_invitation(
  p_invite_token text,
  p_display_name text default null,
  p_timezone text default null
)
returns uuid
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_user_id uuid := (select auth.uid());
  v_user_email text := (select private.current_user_email());
  v_token_hash text := private.hash_invite_token(p_invite_token);
  v_clean_name text := nullif(pg_catalog.btrim(coalesce(p_display_name, '')), '');
  v_clean_tz text := nullif(pg_catalog.btrim(coalesce(p_timezone, '')), '');
  v_resolved_name text;
  v_inv record;
begin
  if v_user_id is null or v_user_email is null then
    raise exception 'Authentication required to accept an invitation.';
  end if;

  select wi.id, wi.workspace_id, wi.invited_email, wi.status, wi.expires_at
    into v_inv
    from public.workspace_invitations wi
   where wi.token_hash = v_token_hash
     for update;

  if v_inv.id is null then
    raise exception 'This invitation link or code is invalid.';
  end if;

  if v_inv.invited_email <> v_user_email then
    raise exception 'This invitation was sent to a different email address.';
  end if;

  if v_inv.status = 'accepted' then
    if exists (
      select 1
        from public.workspace_members wm
       where wm.workspace_id = v_inv.workspace_id
         and wm.user_id = v_user_id
         and wm.status = 'active'
    ) then
      return v_inv.workspace_id;
    end if;
    raise exception 'This invitation has already been used.';
  end if;

  if v_inv.status = 'revoked' then
    raise exception 'This invitation was revoked by your partner.';
  end if;

  if v_inv.status <> 'pending' or v_inv.expires_at <= pg_catalog.now() then
    raise exception 'This invitation has expired. Ask your partner to resend it.';
  end if;

  -- Reactivate if previously left, or insert fresh partner membership
  if exists (
    select 1
      from public.workspace_members wm
     where wm.workspace_id = v_inv.workspace_id
       and wm.user_id = v_user_id
  ) then
    update public.workspace_members
       set status = 'active',
           left_at = null,
           joined_at = pg_catalog.now()
     where workspace_id = v_inv.workspace_id
       and user_id = v_user_id;
  else
    insert into public.workspace_members (workspace_id, user_id, role, status)
    values (v_inv.workspace_id, v_user_id, 'partner', 'active');
  end if;

  update public.workspace_invitations
     set status = 'accepted',
         accepted_by = v_user_id,
         accepted_at = pg_catalog.now()
   where id = v_inv.id;

  update public.profiles
     set active_workspace_id = v_inv.workspace_id,
         display_name = coalesce(v_clean_name, display_name),
         initials = case
           when v_clean_name is not null then private.compute_initials(v_clean_name)
           else initials
         end,
         timezone = coalesce(v_clean_tz, timezone),
         onboarding_completed_at = coalesce(onboarding_completed_at, pg_catalog.now())
   where id = v_user_id
   returning display_name into v_resolved_name;

  insert into public.workspace_activity_events (
    workspace_id,
    actor_id,
    event_type,
    entity_type,
    entity_id,
    summary
  ) values (
    v_inv.workspace_id,
    v_user_id,
    'member_joined',
    'workspace',
    v_inv.workspace_id,
    coalesce(nullif(v_resolved_name, ''), 'Your partner') || ' joined the shared workspace.'
  );

  return v_inv.workspace_id;
end;
$$;

revoke all on function public.accept_workspace_invitation(text, text, text) from public, anon;
grant execute on function public.accept_workspace_invitation(text, text, text) to authenticated;

-- 11. Counts-only aggregate RPC (exposes ONLY aggregate counts for co-members' counts_only items,
--     NEVER titles, descriptions, notes, or IDs)
create or replace function public.get_partner_counts_only_summary(p_workspace_id uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_caller uuid := (select auth.uid());
  v_goals_count integer := 0;
  v_commitments_completed integer := 0;
begin
  if v_caller is null or not (select private.is_workspace_member(p_workspace_id)) then
    return pg_catalog.jsonb_build_object('goalsCount', 0, 'completedCommitmentsCount', 0);
  end if;

  select pg_catalog.count(*)::integer
    into v_goals_count
    from public.goals g
   where g.workspace_id = p_workspace_id
     and g.created_by <> v_caller
     and g.visibility = 'counts_only'
     and g.status not in ('cancelled');

  select pg_catalog.count(*)::integer
    into v_commitments_completed
    from public.commitments c
   where c.workspace_id = p_workspace_id
     and c.created_by <> v_caller
     and c.visibility = 'counts_only'
     and c.status = 'completed';

  return pg_catalog.jsonb_build_object(
    'goalsCount', v_goals_count,
    'completedCommitmentsCount', v_commitments_completed
  );
end;
$$;

revoke all on function public.get_partner_counts_only_summary(uuid) from public, anon;
grant execute on function public.get_partner_counts_only_summary(uuid) to authenticated;
