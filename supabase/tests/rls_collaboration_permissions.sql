-- ============================================================================
-- Our Growth — Database Permission & Collaboration Test Suite
-- File: supabase/tests/rls_collaboration_permissions.sql
--
-- Verifies Row Level Security (RLS), hashed invitation lifecycle, 2-member cap,
-- participant membership trigger enforcement, personal vs shared isolation,
-- immutable financial ledger triggers, unilateral delete protection,
-- creator-only visibility transitions, and departure revocation.
--
-- Safe to run against any environment: executes inside an atomic subtransaction
-- that captures all 19 assertion results as JSONB and rolls back all test rows.
-- ============================================================================

create or replace function pg_temp.run_rls_collaboration_suite()
returns table(step_no int, scenario text, passed boolean)
language plpgsql
as $$
declare
  u_owner uuid := '11111111-1111-4111-8111-111111111101';
  u_partner uuid := '22222222-2222-4222-8222-222222222202';
  u_outsider uuid := '33333333-3333-4333-8333-333333333303';
  ws_id uuid := 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaa01';

  inv_revoked_id uuid;
  inv_expired_id uuid;
  inv_valid_id uuid;

  priv_goal_id uuid;
  counts_goal_id uuid;
  shared_goal_id uuid;
  shared_ms_id uuid;
  shared_act_id uuid;
  shared_proj_id uuid;
  shared_proj_item_id uuid;
  shared_sav_id uuid;
  personal_sav_id uuid;
  shared_tx_id uuid;

  v_count int;
  v_err boolean;
  v_results jsonb := '[]'::jsonb;
begin
  begin
    insert into auth.users (id, aud, role, email, raw_user_meta_data, created_at, updated_at)
    values
      (u_owner, 'authenticated', 'authenticated', 'owner.test@ourgrowth.local', '{"display_name":"Segun"}'::jsonb, now(), now()),
      (u_partner, 'authenticated', 'authenticated', 'partner.test@ourgrowth.local', '{"display_name":"Bunmi"}'::jsonb, now(), now()),
      (u_outsider, 'authenticated', 'authenticated', 'outsider.test@ourgrowth.local', '{"display_name":"Outsider"}'::jsonb, now(), now());

    execute 'set local role authenticated';

    -- Impersonate Owner (Segun)
    perform set_config(
      'request.jwt.claims',
      json_build_object('sub', u_owner, 'role', 'authenticated', 'email', 'owner.test@ourgrowth.local')::text,
      true
    );

    insert into public.workspaces (id, name, created_by, max_members, status)
    values (ws_id, 'Segun & Bunmi Notebook', u_owner, 2, 'active');

    insert into public.workspace_members (workspace_id, user_id, role, status)
    values (ws_id, u_owner, 'owner', 'active');

    -- 1. Create invitation with SHA-256 hashed token
    insert into public.workspace_invitations (
      workspace_id, invited_email, invited_by, token_hash, code_hint, status, expires_at
    )
    values (
      ws_id,
      'partner.test@ourgrowth.local',
      u_owner,
      private.hash_invite_token('GROW-TEST-0001-AAAA'),
      'AAAA',
      'pending',
      now() + interval '7 days'
    )
    returning id into inv_revoked_id;

    v_results := v_results || jsonb_build_array(jsonb_build_object(
      'step_no', 1, 'scenario', 'Create hashed workspace invitation', 'passed', inv_revoked_id is not null
    ));

    -- 2. Duplicate active pending invitation to same email is prevented
    v_err := false;
    begin
      insert into public.workspace_invitations (
        workspace_id, invited_email, invited_by, token_hash, code_hint, status, expires_at
      )
      values (
        ws_id,
        'partner.test@ourgrowth.local',
        u_owner,
        private.hash_invite_token('GROW-TEST-0002-BBBB'),
        'BBBB',
        'pending',
        now() + interval '7 days'
      );
    exception when unique_violation then
      v_err := true;
    end;
    v_results := v_results || jsonb_build_array(jsonb_build_object(
      'step_no', 2, 'scenario', 'Prevent duplicate pending invitation for same email', 'passed', v_err
    ));

    -- 3. Resend invitation
    update public.workspace_invitations
    set token_hash = private.hash_invite_token('GROW-TEST-0001-RES1'),
        code_hint = 'RES1',
        resent_count = resent_count + 1,
        last_sent_at = now()
    where id = inv_revoked_id;

    select count(*) into v_count
    from public.workspace_invitations
    where id = inv_revoked_id and resent_count = 1 and code_hint = 'RES1';

    v_results := v_results || jsonb_build_array(jsonb_build_object(
      'step_no', 3, 'scenario', 'Resend invitation rotates hash and increments counter', 'passed', (v_count = 1)
    ));

    -- 4. Revoke invitation, create expired + valid invitations, and verify non-member cannot be added to participant_ids yet
    update public.workspace_invitations
    set status = 'revoked'
    where id = inv_revoked_id;

    v_err := false;
    begin
      insert into public.goals (
        workspace_id, created_by, title, category, ownership, visibility, participant_ids
      )
      values (
        ws_id, u_owner, 'Premature Shared Goal', 'academic', 'shared', 'shared', array[u_owner, u_partner]
      );
    exception when others then
      v_err := true;
    end;
    v_results := v_results || jsonb_build_array(jsonb_build_object(
      'step_no', 4, 'scenario', 'Trigger blocks adding non-member to participant_ids before invite acceptance', 'passed', v_err
    ));

    insert into public.workspace_invitations (
      workspace_id, invited_email, invited_by, token_hash, code_hint, status, expires_at
    )
    values (
      ws_id,
      'partner.test@ourgrowth.local',
      u_owner,
      private.hash_invite_token('GROW-EXP1-0000-0000'),
      '0000',
      'expired',
      now() - interval '1 hour'
    )
    returning id into inv_expired_id;

    insert into public.workspace_invitations (
      workspace_id, invited_email, invited_by, token_hash, code_hint, status, expires_at
    )
    values (
      ws_id,
      'partner.test@ourgrowth.local',
      u_owner,
      private.hash_invite_token('GROW-VALD-9999-CCCC'),
      'CCCC',
      'pending',
      now() + interval '7 days'
    )
    returning id into inv_valid_id;

    -- Owner pre-existing personal records before Partner joins (must stay private after Partner joins!)
    insert into public.goals (workspace_id, created_by, title, category, ownership, visibility)
    values (ws_id, u_owner, 'Owner Secret Journal Goal', 'personal_development', 'personal', 'private')
    returning id into priv_goal_id;

    insert into public.goals (workspace_id, created_by, title, category, ownership, visibility)
    values (ws_id, u_owner, 'Owner Counts-Only Goal', 'spiritual', 'personal', 'counts_only')
    returning id into counts_goal_id;

    insert into public.savings_goals (
      workspace_id, created_by, name, target_amount, currency, ownership, visibility, participant_ids
    )
    values (
      ws_id, u_owner, 'Owner Private Emergency Buffer', 1000000, 'NGN', 'personal', 'private', array[u_owner]
    )
    returning id into personal_sav_id;

    -- Impersonate Partner (Bunmi) BEFORE joining workspace
    perform set_config(
      'request.jwt.claims',
      json_build_object('sub', u_partner, 'role', 'authenticated', 'email', 'partner.test@ourgrowth.local')::text,
      true
    );

    update public.workspace_invitations
    set status = 'accepted', accepted_by = u_partner, accepted_at = now()
    where id = inv_revoked_id;

    select count(*) into v_count
    from public.workspace_invitations
    where id = inv_revoked_id and status = 'accepted';

    v_results := v_results || jsonb_build_array(jsonb_build_object(
      'step_no', 5, 'scenario', 'Revoked invitation cannot be accepted', 'passed', (v_count = 0)
    ));

    update public.workspace_invitations
    set status = 'accepted', accepted_by = u_partner, accepted_at = now()
    where id = inv_expired_id;

    select count(*) into v_count
    from public.workspace_invitations
    where id = inv_expired_id and status = 'accepted';

    v_results := v_results || jsonb_build_array(jsonb_build_object(
      'step_no', 6, 'scenario', 'Expired invitation cannot be accepted', 'passed', (v_count = 0)
    ));

    update public.workspace_invitations
    set status = 'accepted', accepted_by = u_partner, accepted_at = now()
    where id = inv_valid_id and expires_at > now();

    select count(*) into v_count
    from public.workspace_invitations
    where id = inv_valid_id and status = 'accepted' and accepted_by = u_partner;

    v_results := v_results || jsonb_build_array(jsonb_build_object(
      'step_no', 7, 'scenario', 'Valid invitation accepted by matching invitee', 'passed', (v_count = 1)
    ));

    -- Server action inserts active workspace_members row upon verified token hash
    execute 'reset role';
    insert into public.workspace_members (workspace_id, user_id, role, status)
    values (ws_id, u_partner, 'partner', 'active');

    v_err := false;
    begin
      insert into public.workspace_members (workspace_id, user_id, role, status)
      values (ws_id, u_outsider, 'partner', 'active');
    exception when others then
      v_err := true;
    end;
    v_results := v_results || jsonb_build_array(jsonb_build_object(
      'step_no', 8, 'scenario', 'Enforce 2-member workspace cap and prevent duplicate/extra membership', 'passed', v_err
    ));

    -- Now Owner creates shared goal, milestone, activity, project, and shared savings fund involving both active members
    execute 'set local role authenticated';
    perform set_config(
      'request.jwt.claims',
      json_build_object('sub', u_owner, 'role', 'authenticated', 'email', 'owner.test@ourgrowth.local')::text,
      true
    );

    insert into public.goals (
      workspace_id, created_by, title, category, ownership, visibility, participant_ids
    )
    values (
      ws_id, u_owner, 'Prepare for Master''s Programmes', 'academic', 'shared', 'shared', array[u_owner, u_partner]
    )
    returning id into shared_goal_id;

    insert into public.goal_milestones (
      goal_id, title, position, responsible_mode, responsible_user_id
    )
    values (
      shared_goal_id, 'Research three UK universities', 0, 'user', u_partner
    )
    returning id into shared_ms_id;

    insert into public.activities (
      workspace_id, created_by, title, activity_type, activity_date, start_time,
      visibility, participant_ids, responsible_mode, responsible_user_id
    )
    values (
      ws_id, u_owner, 'Compare accommodation options', 'university_application',
      current_date, '18:00', 'shared', array[u_owner, u_partner], 'shared', null
    )
    returning id into shared_act_id;

    insert into public.projects (
      workspace_id, created_by, name, category, visibility, participant_ids
    )
    values (
      ws_id, u_owner, 'Wedding & Future Home Plan', 'celebration', 'shared', array[u_owner, u_partner]
    )
    returning id into shared_proj_id;

    insert into public.project_items (
      project_id, workspace_id, created_by, kind, title, position, responsible_mode
    )
    values (
      shared_proj_id, ws_id, u_owner, 'milestone', 'Confirm family ceremony dates', 0, 'shared'
    )
    returning id into shared_proj_item_id;

    insert into public.savings_goals (
      workspace_id, created_by, name, target_amount, currency, ownership, visibility, participant_ids, project_id
    )
    values (
      ws_id, u_owner, 'Wedding Fund', 15000000, 'NGN', 'shared', 'shared', array[u_owner, u_partner], shared_proj_id
    )
    returning id into shared_sav_id;

    -- Switch to Partner (Bunmi) as active co-member
    perform set_config(
      'request.jwt.claims',
      json_build_object('sub', u_partner, 'role', 'authenticated', 'email', 'partner.test@ourgrowth.local')::text,
      true
    );

    -- Partner CANNOT access Owner's pre-existing private or counts_only goals or personal savings
    select count(*) into v_count
    from public.goals
    where id in (priv_goal_id, counts_goal_id);

    v_results := v_results || jsonb_build_array(jsonb_build_object(
      'step_no', 9, 'scenario', 'Partner blocked from reading private and counts-only goal rows', 'passed', (v_count = 0)
    ));

    select count(*) into v_count
    from public.savings_goals
    where id = personal_sav_id;

    v_results := v_results || jsonb_build_array(jsonb_build_object(
      'step_no', 10, 'scenario', 'Partner blocked from reading Owner personal savings goal', 'passed', (v_count = 0)
    ));

    -- Partner CAN read & update shared goal, milestone, activity, and project
    update public.goal_milestones
    set completed = true, completed_by = u_partner, completed_at = now()
    where id = shared_ms_id;

    select count(*) into v_count
    from public.goal_milestones
    where id = shared_ms_id and completed = true;

    v_results := v_results || jsonb_build_array(jsonb_build_object(
      'step_no', 11, 'scenario', 'Partner can complete assigned milestone on shared goal', 'passed', (v_count = 1)
    ));

    update public.activities
    set status = 'completed'
    where id = shared_act_id;

    select count(*) into v_count
    from public.activities
    where id = shared_act_id and status = 'completed';

    v_results := v_results || jsonb_build_array(jsonb_build_object(
      'step_no', 12, 'scenario', 'Partner can update shared activity status', 'passed', (v_count = 1)
    ));

    update public.project_items
    set completed = true, completed_at = now()
    where id = shared_proj_item_id;

    select count(*) into v_count
    from public.project_items
    where id = shared_proj_item_id and completed = true;

    v_results := v_results || jsonb_build_array(jsonb_build_object(
      'step_no', 13, 'scenario', 'Partner can access and complete shared project milestones', 'passed', (v_count = 1)
    ));

    -- Partner records contribution on shared savings goal; immutability trigger blocks tampering
    insert into public.savings_transactions (
      savings_goal_id, workspace_id, recorded_by, contributor_id,
      entry_type, amount, transaction_date, reference, description, confirmation_status
    )
    values (
      shared_sav_id, ws_id, u_partner, u_partner,
      'contribution', 500000, current_date, 'REF-001', 'Initial wedding deposit', 'pending'
    )
    returning id into shared_tx_id;

    v_results := v_results || jsonb_build_array(jsonb_build_object(
      'step_no', 14, 'scenario', 'Partner can record contribution on shared savings goal', 'passed', (shared_tx_id is not null)
    ));

    v_err := false;
    begin
      update public.savings_transactions
      set amount = 100
      where id = shared_tx_id;
    exception when others then
      v_err := true;
    end;
    v_results := v_results || jsonb_build_array(jsonb_build_object(
      'step_no', 15, 'scenario', 'Financial history trigger blocks overwriting historical amount', 'passed', v_err
    ));

    -- Partner CANNOT change visibility of a shared goal created by Owner
    v_err := false;
    begin
      update public.goals
      set visibility = 'private'
      where id = shared_goal_id;
    exception when others then
      v_err := true;
    end;
    v_results := v_results || jsonb_build_array(jsonb_build_object(
      'step_no', 16, 'scenario', 'Non-creator blocked from changing shared goal visibility', 'passed', v_err
    ));

    -- Unilateral hard-DELETE on shared goal blocked when 2 active members exist
    delete from public.goals where id = shared_goal_id;
    select count(*) into v_count from public.goals where id = shared_goal_id;
    v_results := v_results || jsonb_build_array(jsonb_build_object(
      'step_no', 17, 'scenario', 'Unilateral hard-DELETE on shared goal blocked when 2 members active', 'passed', (v_count = 1)
    ));

    -- Impersonate Outsider (User C)
    perform set_config(
      'request.jwt.claims',
      json_build_object('sub', u_outsider, 'role', 'authenticated', 'email', 'outsider.test@ourgrowth.local')::text,
      true
    );

    select
      (select count(*) from public.workspaces where id = ws_id) +
      (select count(*) from public.goals where workspace_id = ws_id) +
      (select count(*) from public.projects where workspace_id = ws_id) +
      (select count(*) from public.savings_goals where workspace_id = ws_id) +
      (select count(*) from public.activities where workspace_id = ws_id)
    into v_count;

    v_results := v_results || jsonb_build_array(jsonb_build_object(
      'step_no', 18, 'scenario', 'Outsider completely blocked from all workspace records', 'passed', (v_count = 0)
    ));

    -- Member Departure Revokes Workspace Access
    perform set_config(
      'request.jwt.claims',
      json_build_object('sub', u_partner, 'role', 'authenticated', 'email', 'partner.test@ourgrowth.local')::text,
      true
    );

    update public.workspace_members
    set status = 'left', left_at = now()
    where workspace_id = ws_id and user_id = u_partner;

    select
      (select count(*) from public.goals where workspace_id = ws_id) +
      (select count(*) from public.projects where workspace_id = ws_id) +
      (select count(*) from public.savings_goals where workspace_id = ws_id)
    into v_count;

    v_results := v_results || jsonb_build_array(jsonb_build_object(
      'step_no', 19, 'scenario', 'Departed member immediately loses access to shared records', 'passed', (v_count = 0)
    ));

    execute 'reset role';
    raise exception using errcode = 'P0099', message = 'ROLLBACK_SUITE_CLEANUP';
  exception
    when sqlstate 'P0099' then
      execute 'reset role';
  end;

  return query
  select
    (elem ->> 'step_no')::int,
    (elem ->> 'scenario')::text,
    (elem ->> 'passed')::boolean
  from jsonb_array_elements(v_results) as elem
  order by (elem ->> 'step_no')::int;
end;
$$;

select * from pg_temp.run_rls_collaboration_suite();
