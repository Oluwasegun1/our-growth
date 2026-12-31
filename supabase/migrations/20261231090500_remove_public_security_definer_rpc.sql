-- Keep zero SECURITY DEFINER functions in exposed public schema (eliminates lint 0029)
drop function if exists public.get_partner_counts_only_summary(uuid);
