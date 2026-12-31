-- Our Growth — Milestone 02: Auth, Workspaces, Profiles, and Invitations
-- Follows Supabase RLS & Postgres 17 best practices (private helper schema, indexed FKs, SECURITY INVOKER public RPCs)

-- 1. Non-exposed private schema for internal helpers and triggers
create schema if not exists private;
revoke all on schema private from public, anon;
grant usage on schema private to authenticated, service_role;

-- 2. Pure utility helpers
create or replace function private.compute_initials(p_text text)
returns text
language sql
immutable
security invoker
set search_path = ''
as $$
  select coalesce(
    nullif(
      pg_catalog.upper(
        case
          when pg_catalog.array_length(parts, 1) >= 2 then
            pg_catalog.left(parts[1], 1) || pg_catalog.left(parts[2], 1)
          when pg_catalog.array_length(parts, 1) = 1 then
            pg_catalog.left(parts[1], 2)
          else
            ''
        end
      ),
      ''
    ),
    'OG'
  )
  from (
    select pg_catalog.regexp_split_to_array(
      pg_catalog.btrim(coalesce(p_text, '')),
      '[\s&._-]+'
    ) as parts
  ) s;
$$;

revoke all on function private.compute_initials(text) from public, anon;
grant execute on function private.compute_initials(text) to authenticated, service_role;

create or replace function private.set_updated_at()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  new.updated_at := pg_catalog.now();
  return new;
end;
$$;

revoke all on function private.set_updated_at() from public, anon;

-- 3. Core Tables
create table public.workspaces (
  id uuid primary key default gen_random_uuid(),
  name text not null check (pg_catalog.char_length(pg_catalog.btrim(name)) between 2 and 80),
  max_members integer not null default 2 check (max_members between 2 and 20),
  created_by uuid not null references auth.users(id) on delete restrict,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  display_name text not null default '',
  initials text not null default 'OG',
  avatar_url text,
  timezone text not null default 'Africa/Lagos',
  active_workspace_id uuid references public.workspaces(id) on delete set null,
  onboarding_completed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.workspace_members (
  id bigint generated always as identity primary key,
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  role text not null default 'partner' check (role in ('owner', 'partner')),
  joined_at timestamptz not null default now(),
  constraint workspace_members_workspace_user_unique unique (workspace_id, user_id)
);

create table public.workspace_invitations (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  invited_by uuid not null references public.profiles(id) on delete cascade,
  invited_email text not null check (
    invited_email = pg_catalog.lower(pg_catalog.btrim(invited_email))
    and pg_catalog.strpos(invited_email, '@') > 1
  ),
  invite_code text not null unique check (
    invite_code = pg_catalog.upper(pg_catalog.btrim(invite_code))
    and pg_catalog.char_length(invite_code) >= 6
  ),
  personal_note text check (personal_note is null or pg_catalog.char_length(personal_note) <= 500),
  status text not null default 'pending' check (status in ('pending', 'accepted', 'revoked', 'expired')),
  accepted_by uuid references public.profiles(id) on delete set null,
  accepted_at timestamptz,
  expires_at timestamptz not null default (now() + interval '7 days'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 4. Foreign Key & RLS Lookup Indexes
create index workspaces_created_by_idx on public.workspaces (created_by);
create index profiles_active_workspace_id_idx on public.profiles (active_workspace_id);
create index workspace_members_workspace_id_idx on public.workspace_members (workspace_id);
create index workspace_members_user_id_idx on public.workspace_members (user_id);
create index workspace_invitations_workspace_id_idx on public.workspace_invitations (workspace_id);
create index workspace_invitations_invited_by_idx on public.workspace_invitations (invited_by);
create index workspace_invitations_accepted_by_idx on public.workspace_invitations (accepted_by);
create index workspace_invitations_pending_email_idx
  on public.workspace_invitations (invited_email)
  where status = 'pending';

-- 5. updated_at Triggers
create trigger set_workspaces_updated_at
  before update on public.workspaces
  for each row execute function private.set_updated_at();

create trigger set_profiles_updated_at
  before update on public.profiles
  for each row execute function private.set_updated_at();

create trigger set_workspace_invitations_updated_at
  before update on public.workspace_invitations
  for each row execute function private.set_updated_at();

-- 6. Workspace Capacity Enforcement Trigger (serialized per workspace row)
create or replace function private.enforce_workspace_member_limit()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_max_members integer;
  v_current_count integer;
begin
  select w.max_members
    into v_max_members
    from public.workspaces w
   where w.id = new.workspace_id
     for update;

  if v_max_members is null then
    raise exception 'Workspace does not exist.';
  end if;

  select pg_catalog.count(*)::integer
    into v_current_count
    from public.workspace_members wm
   where wm.workspace_id = new.workspace_id;

  if v_current_count >= v_max_members then
    raise exception 'This workspace has already reached its partner limit (% members).', v_max_members;
  end if;

  return new;
end;
$$;

revoke all on function private.enforce_workspace_member_limit() from public, anon, authenticated;

create trigger enforce_workspace_member_limit_before_insert
  before insert on public.workspace_members
  for each row execute function private.enforce_workspace_member_limit();

-- 7. Automatic Profile Sync from auth.users
create or replace function private.handle_new_auth_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_raw_name text;
  v_display_name text;
  v_timezone text;
begin
  v_raw_name := pg_catalog.btrim(coalesce(new.raw_user_meta_data ->> 'display_name', ''));
  v_display_name := coalesce(
    nullif(v_raw_name, ''),
    pg_catalog.split_part(coalesce(new.email, ''), '@', 1)
  );
  v_timezone := coalesce(
    nullif(pg_catalog.btrim(coalesce(new.raw_user_meta_data ->> 'timezone', '')), ''),
    'Africa/Lagos'
  );

  insert into public.profiles (id, email, display_name, initials, timezone)
  values (
    new.id,
    pg_catalog.lower(coalesce(new.email, '')),
    v_display_name,
    private.compute_initials(v_display_name),
    v_timezone
  )
  on conflict (id) do update
    set email = excluded.email,
        updated_at = pg_catalog.now();

  return new;
end;
$$;

revoke all on function private.handle_new_auth_user() from public, anon, authenticated;

create trigger on_auth_user_created_or_email_updated
  after insert or update of email on auth.users
  for each row execute function private.handle_new_auth_user();

-- Backfill any pre-existing auth.users
insert into public.profiles (id, email, display_name, initials)
select
  u.id,
  pg_catalog.lower(coalesce(u.email, '')),
  coalesce(
    nullif(pg_catalog.btrim(coalesce(u.raw_user_meta_data ->> 'display_name', '')), ''),
    pg_catalog.split_part(coalesce(u.email, ''), '@', 1)
  ),
  private.compute_initials(
    coalesce(
      nullif(pg_catalog.btrim(coalesce(u.raw_user_meta_data ->> 'display_name', '')), ''),
      pg_catalog.split_part(coalesce(u.email, ''), '@', 1)
    )
  )
from auth.users u
on conflict (id) do nothing;

-- 8. Private Non-Recursive RLS Helpers (always check auth.uid() inside body)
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
     where wm.workspace_id = $1
       and wm.user_id = (select auth.uid())
  );
$$;

revoke all on function private.is_workspace_member(uuid) from public, anon;
grant execute on function private.is_workspace_member(uuid) to authenticated, service_role;

create or replace function private.current_user_email()
returns text
language sql
stable
security definer
set search_path = ''
as $$
  select pg_catalog.lower(u.email)
    from auth.users u
   where u.id = (select auth.uid());
$$;

revoke all on function private.current_user_email() from public, anon;
grant execute on function private.current_user_email() to authenticated, service_role;

create or replace function private.has_invitation_for_workspace(p_workspace_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
      from public.workspace_invitations wi
     where wi.workspace_id = $1
       and wi.invited_email = (select private.current_user_email())
       and wi.status in ('pending', 'accepted')
  );
$$;

revoke all on function private.has_invitation_for_workspace(uuid) from public, anon;
grant execute on function private.has_invitation_for_workspace(uuid) to authenticated, service_role;

-- 9. Explicit Least-Privilege Grants & Row Level Security
revoke all on public.workspaces from public, anon;
revoke all on public.profiles from public, anon;
revoke all on public.workspace_members from public, anon;
revoke all on public.workspace_invitations from public, anon;

grant select, insert, update on public.workspaces to authenticated;
grant select, insert, update on public.profiles to authenticated;
grant select, insert on public.workspace_members to authenticated;
grant select, insert, update on public.workspace_invitations to authenticated;
grant usage, select on sequence public.workspace_members_id_seq to authenticated, service_role;

grant all on public.workspaces to service_role;
grant all on public.profiles to service_role;
grant all on public.workspace_members to service_role;
grant all on public.workspace_invitations to service_role;

alter table public.workspaces enable row level security;
alter table public.profiles enable row level security;
alter table public.workspace_members enable row level security;
alter table public.workspace_invitations enable row level security;

-- Profiles RLS
create policy profiles_select_self_or_partner
  on public.profiles
  for select
  to authenticated
  using (
    id = (select auth.uid())
    or exists (
      select 1
        from public.workspace_members wm
       where wm.user_id = public.profiles.id
         and (select private.is_workspace_member(wm.workspace_id))
    )
  );

create policy profiles_insert_self
  on public.profiles
  for insert
  to authenticated
  with check (id = (select auth.uid()));

create policy profiles_update_self
  on public.profiles
  for update
  to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));

-- Workspaces RLS
create policy workspaces_select_member_or_invitee
  on public.workspaces
  for select
  to authenticated
  using (
    created_by = (select auth.uid())
    or (select private.is_workspace_member(id))
    or (select private.has_invitation_for_workspace(id))
  );

create policy workspaces_insert_creator
  on public.workspaces
  for insert
  to authenticated
  with check (created_by = (select auth.uid()));

create policy workspaces_update_member
  on public.workspaces
  for update
  to authenticated
  using ((select private.is_workspace_member(id)))
  with check ((select private.is_workspace_member(id)));

-- Workspace Members RLS
create policy workspace_members_select_co_members
  on public.workspace_members
  for select
  to authenticated
  using (
    user_id = (select auth.uid())
    or (select private.is_workspace_member(workspace_id))
  );

create policy workspace_members_insert_founder_or_invitee
  on public.workspace_members
  for insert
  to authenticated
  with check (
    user_id = (select auth.uid())
    and (
      (
        role = 'owner'
        and exists (
          select 1
            from public.workspaces w
           where w.id = workspace_id
             and w.created_by = (select auth.uid())
        )
      )
      or (
        role = 'partner'
        and exists (
          select 1
            from public.workspace_invitations wi
           where wi.workspace_id = public.workspace_members.workspace_id
             and wi.invited_email = (select private.current_user_email())
             and wi.status = 'pending'
             and wi.expires_at > pg_catalog.now()
        )
      )
    )
  );

-- Workspace Invitations RLS
create policy workspace_invitations_select_member_or_invitee
  on public.workspace_invitations
  for select
  to authenticated
  using (
    (select private.is_workspace_member(workspace_id))
    or invited_email = (select private.current_user_email())
  );

create policy workspace_invitations_insert_member
  on public.workspace_invitations
  for insert
  to authenticated
  with check (
    invited_by = (select auth.uid())
    and (select private.is_workspace_member(workspace_id))
  );

create policy workspace_invitations_update_member_manage
  on public.workspace_invitations
  for update
  to authenticated
  using ((select private.is_workspace_member(workspace_id)))
  with check (
    (select private.is_workspace_member(workspace_id))
    and status in ('pending', 'revoked', 'expired')
  );

create policy workspace_invitations_update_invitee_accept
  on public.workspace_invitations
  for update
  to authenticated
  using (
    status = 'pending'
    and expires_at > pg_catalog.now()
    and invited_email = (select private.current_user_email())
  )
  with check (
    status = 'accepted'
    and accepted_by = (select auth.uid())
    and invited_email = (select private.current_user_email())
  );

-- 10. Transactional SECURITY INVOKER RPCs (enforce RLS while guaranteeing atomicity)
create or replace function public.complete_founder_onboarding(
  p_workspace_name text,
  p_display_name text,
  p_timezone text default 'Africa/Lagos'
)
returns uuid
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_user_id uuid := (select auth.uid());
  v_clean_workspace text := pg_catalog.btrim(coalesce(p_workspace_name, ''));
  v_clean_name text := pg_catalog.btrim(coalesce(p_display_name, ''));
  v_clean_tz text := coalesce(nullif(pg_catalog.btrim(coalesce(p_timezone, '')), ''), 'Africa/Lagos');
  v_existing_workspace_id uuid;
  v_workspace_id uuid;
begin
  if v_user_id is null then
    raise exception 'Authentication required.';
  end if;

  if pg_catalog.char_length(v_clean_name) < 2 then
    raise exception 'Display name must be at least 2 characters.';
  end if;

  if pg_catalog.char_length(v_clean_workspace) < 2 then
    raise exception 'Workspace name must be at least 2 characters.';
  end if;

  select wm.workspace_id
    into v_existing_workspace_id
    from public.workspace_members wm
   where wm.user_id = v_user_id
   order by wm.joined_at asc
   limit 1;

  if v_existing_workspace_id is not null then
    update public.workspaces
       set name = v_clean_workspace
     where id = v_existing_workspace_id;

    update public.profiles
       set display_name = v_clean_name,
           initials = private.compute_initials(v_clean_name),
           timezone = v_clean_tz,
           active_workspace_id = v_existing_workspace_id,
           onboarding_completed_at = coalesce(onboarding_completed_at, pg_catalog.now())
     where id = v_user_id;

    return v_existing_workspace_id;
  end if;

  insert into public.workspaces (name, created_by)
  values (v_clean_workspace, v_user_id)
  returning id into v_workspace_id;

  insert into public.workspace_members (workspace_id, user_id, role)
  values (v_workspace_id, v_user_id, 'owner');

  update public.profiles
     set display_name = v_clean_name,
         initials = private.compute_initials(v_clean_name),
         timezone = v_clean_tz,
         active_workspace_id = v_workspace_id,
         onboarding_completed_at = pg_catalog.now()
   where id = v_user_id;

  return v_workspace_id;
end;
$$;

revoke all on function public.complete_founder_onboarding(text, text, text) from public, anon;
grant execute on function public.complete_founder_onboarding(text, text, text) to authenticated;

create or replace function public.accept_workspace_invitation(
  p_invite_code text,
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
  v_clean_code text := pg_catalog.upper(pg_catalog.btrim(coalesce(p_invite_code, '')));
  v_clean_name text := nullif(pg_catalog.btrim(coalesce(p_display_name, '')), '');
  v_clean_tz text := nullif(pg_catalog.btrim(coalesce(p_timezone, '')), '');
  v_inv record;
begin
  if v_user_id is null or v_user_email is null then
    raise exception 'Authentication required to accept an invitation.';
  end if;

  select wi.id, wi.workspace_id, wi.invited_email, wi.status, wi.expires_at
    into v_inv
    from public.workspace_invitations wi
   where wi.invite_code = v_clean_code
     for update;

  if v_inv.id is null then
    raise exception 'Invitation not found or does not match your account email.';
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
    ) then
      update public.profiles
         set active_workspace_id = v_inv.workspace_id,
             display_name = coalesce(v_clean_name, display_name),
             initials = case
               when v_clean_name is not null then private.compute_initials(v_clean_name)
               else initials
             end,
             timezone = coalesce(v_clean_tz, timezone),
             onboarding_completed_at = case
               when v_clean_name is not null then coalesce(onboarding_completed_at, pg_catalog.now())
               else onboarding_completed_at
             end
       where id = v_user_id;
      return v_inv.workspace_id;
    end if;
    raise exception 'This invitation has already been used.';
  end if;

  if v_inv.status <> 'pending' then
    raise exception 'This invitation is no longer active.';
  end if;

  if v_inv.expires_at <= pg_catalog.now() then
    raise exception 'This invitation has expired. Ask your partner for a fresh code.';
  end if;

  if not exists (
    select 1
      from public.workspace_members wm
     where wm.workspace_id = v_inv.workspace_id
       and wm.user_id = v_user_id
  ) then
    insert into public.workspace_members (workspace_id, user_id, role)
    values (v_inv.workspace_id, v_user_id, 'partner');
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
         onboarding_completed_at = case
           when v_clean_name is not null then coalesce(onboarding_completed_at, pg_catalog.now())
           else onboarding_completed_at
         end
   where id = v_user_id;

  return v_inv.workspace_id;
end;
$$;

revoke all on function public.accept_workspace_invitation(text, text, text) from public, anon;
grant execute on function public.accept_workspace_invitation(text, text, text) to authenticated;
