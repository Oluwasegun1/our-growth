-- Consolidate UPDATE policies on public.workspace_invitations into a single permissive policy
-- Eliminates Supabase performance linter warning 0006_multiple_permissive_policies

drop policy if exists workspace_invitations_update_member_manage on public.workspace_invitations;
drop policy if exists workspace_invitations_update_invitee_accept on public.workspace_invitations;

create policy workspace_invitations_update_member_or_invitee
  on public.workspace_invitations
  for update
  to authenticated
  using (
    (select private.is_workspace_member(workspace_id))
    or (
      status = 'pending'
      and expires_at > pg_catalog.now()
      and invited_email = (select private.current_user_email())
    )
  )
  with check (
    (
      (select private.is_workspace_member(workspace_id))
      and status in ('pending', 'revoked', 'expired')
    )
    or (
      status = 'accepted'
      and accepted_by = (select auth.uid())
      and invited_email = (select private.current_user_email())
    )
  );
