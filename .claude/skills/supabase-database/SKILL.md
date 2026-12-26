---
name: supabase-database
description: Use when configuring Supabase, applying SQL, implementing authentication, queries, row-level security or data relationships.
---
# Supabase database
Read docs/DATABASE.md and docs/TECH.md; use schema.sql as the contract.
- Confirm new demo project identity. Run reviewed schema once and seed privately after real Auth UUIDs; never reset or drop without approval.
- Use verified SSR session, active profile and RLS. Owner global vs staff assigned-only; never trust browser role or use service key for normal data.
- Keep public publishable key separate from server-only secret RPC client. Do not expose keys or disable RLS.
- Check actual anon/staff/owner requests and permission denials. Respect one enrollment per student/course, immutable agreed fee, and no payment direct writes.
- Do not add schema tables/features unless necessary and approved. Record migrations and actual test results.
