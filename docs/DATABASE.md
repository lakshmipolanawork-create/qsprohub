# Database — Supabase PostgreSQL

The SQL below is complete for a **fresh** Supabase demo project (PostgreSQL 15+). The identical standalone files live in `supabase/schema.sql` and `supabase/demo-seed.sql` for easier copy/paste. Run the schema only once, then the seed only after two Auth users exist. Do not run in a project with an existing conflicting schema. Never run a destructive reset for convenience.

## Tables and relationships

| Table | Purpose | Relationships |
|---|---|---|
| profiles | Authorized role/name/active flag | id → auth.users.id |
| courses | Published or draft recorded course information, nullable price | referenced by enrolments and enquiries |
| services | Editable consultancy services and interest choices | referenced by enquiries |
| students | Contact and staff assignment | created_by/assigned_staff_id → profiles |
| enrollments | Course registration, immutable agreed fee | student_id → students; course_id → courses; created_by → profiles |
| payments | Immutable manual fee record | enrollment_id → enrollments; recorded_by → profiles |
| enquiries | Submitted course/service/general interests, status | optional course_id/service_id → courses/services; assigned_staff_id → profiles |

A student can enrol in different courses; each enrolment has zero or more payments. The unique student/course pair prevents duplicate enrolments. Public prices are nullable; a student's agreed fee is a snapshot in integer paise. The balance view is always derived from actual payment records. Zero-fee enrolments are fully paid. The service table is a small extra to support reliable enquiry relationships and future editing.

## Access model
- Public read only published courses/services. No anonymous reading or writing of private records; only validated server-side enquiry RPC uses the secret key. Never publish that key.
- Owner can read all business data and edit courses/student details, assign staff, update enquiries. Staff can read their assigned students/enrolments/payments, create self-assigned students and related enrolments, view unassigned or own enquiries and claim an enquiry when updating. Staff cannot view global report or edit profiles. Unassigned students are Owner-only.
- Profile role is sourced from a trusted DB table. No public registration or self-assigned owner. Auth users created by authorized dashboard operator; active=false revokes application business access immediately under RLS.
- No direct payment inserts, updates or deletes for app roles. Payment RPC checks current role, student assignment, locks enrollment, validates positive payment/remaining, and enforces duplicate request protection. Use the same UUID for retry. Manual receipt reference uniqueness (per enrollment) catches common duplicates; optional references do not guarantee detection of separate manual entries that represent the same transaction.
- Fee balance view uses security_invoker=true (Postgres 15+) and RLS; owner-only aggregate is an invoker function. Course draft titles are hidden from staff; use “Archived course” label if historical course title no longer visible.
- Public enquiry submission uses only a server-side secret RPC, basic database-backed per-email/phone/global burst control and DB constraints. Demo route requires fictional details; future commercial launch additionally needs strong abuse controls and privacy review.
- SQL must be applied and tested by the coding agent on a real test project; this planning package has not connected to your live Supabase project.

## Setup
1. Open Supabase SQL Editor on a dedicated new demo project. Paste either the first code block below or `supabase/schema.sql`. Run once.
2. Create two different users under Authentication > Users, with strong passwords you keep private and authorized confirmation. Disable public signup for this demo; do not disable email confirmation globally. Copy UUIDs.
3. Paste second code block or `supabase/demo-seed.sql` in SQL Editor. Replace only the first two test UUID values locally with actual user UUIDs (never commit actual values). Run once.
4. Test each user with login, actual scoped API queries and application, not the SQL Editor admin session which bypasses RLS.
5. If you need a second staff identity to test isolation, create an additional test Auth user then use the below SQL (replace UUID in the SQL Editor only), and assign that person a fictional student using the Owner dashboard. Deactivate after testing. Never use or share actual customer data in the demo.

```sql
-- Trusted project SQL Editor only; substitute real Auth UUID from the dashboard.
insert into public.profiles(id,display_name,role)
values ('REPLACE-WITH-AUTH-USER-UUID'::uuid, 'Demo Staff B', 'staff');
-- To deactivate later (trusted admin only, no deletion):
update public.profiles set active=false where id='REPLACE-WITH-AUTH-USER-UUID'::uuid;
```
Do not paste these optional statements together: use the insert now and the update only when deactivating.

## Complete schema SQL

```sql
-- QS PRO HUB / Phase 1 / fresh Supabase project only.
-- Run as the project database administrator. Do not run over an existing schema.
-- No real customer data; no online payment functionality.
begin;

create schema if not exists private;
revoke all on schema private from public, anon, authenticated;
grant usage on schema private to authenticated;

create table public.profiles (
  id uuid primary key references auth.users(id) on delete restrict,
  display_name text not null check (char_length(btrim(display_name)) between 1 and 100),
  role text not null check (role in ('owner','staff')),
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.courses (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and char_length(slug) <= 100),
  title text not null check (char_length(btrim(title)) between 1 and 160),
  description text not null check (char_length(btrim(description)) between 1 and 4000),
  delivery_method text not null default 'recorded' check (delivery_method = 'recorded'),
  duration text check (duration is null or char_length(duration) <= 120),
  syllabus text check (syllabus is null or char_length(syllabus) <= 15000),
  price_paise bigint check (price_paise between 0 and 1000000000),
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.services (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and char_length(slug) <= 100),
  title text not null check (char_length(btrim(title)) between 1 and 160),
  description text not null check (char_length(btrim(description)) between 1 and 4000),
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.students (
  id uuid primary key default gen_random_uuid(),
  full_name text not null check (char_length(btrim(full_name)) between 1 and 120),
  email text not null check (char_length(email) <= 254 and email ~* '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$'),
  phone text check (phone is null or phone ~ '^\+?[0-9]{10,15}$'),
  assigned_staff_id uuid references public.profiles(id) on delete restrict,
  created_by uuid not null default auth.uid() references public.profiles(id) on delete restrict,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create unique index students_email_unique on public.students (lower(btrim(email)));
create index students_staff_idx on public.students(assigned_staff_id);

create table public.enrollments (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.students(id) on delete restrict,
  course_id uuid not null references public.courses(id) on delete restrict,
  agreed_fee_paise bigint not null check (agreed_fee_paise between 0 and 1000000000),
  created_by uuid not null default auth.uid() references public.profiles(id) on delete restrict,
  created_at timestamptz not null default now(),
  unique (student_id, course_id)
);
create index enrollments_course_idx on public.enrollments(course_id);

create table public.payments (
  id uuid primary key default gen_random_uuid(),
  enrollment_id uuid not null references public.enrollments(id) on delete restrict,
  amount_paise bigint not null check (amount_paise between 1 and 1000000000),
  method text not null check (method in ('cash','upi','bank_transfer','other')),
  reference text check (reference is null or char_length(reference) between 1 and 120),
  request_id uuid not null unique,
  recorded_by uuid not null references public.profiles(id) on delete restrict,
  recorded_at timestamptz not null default now()
);
create index payments_enrollment_idx on public.payments(enrollment_id);
create unique index payments_reference_unique on public.payments(enrollment_id, lower(reference)) where reference is not null;

create table public.enquiries (
  id uuid primary key default gen_random_uuid(),
  full_name text not null check (char_length(btrim(full_name)) between 1 and 120),
  email text not null check (char_length(email) <= 254 and email ~* '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$'),
  phone text not null check (phone ~ '^\+?[0-9]{10,15}$'),
  interest text not null check (interest in ('course','service','general')),
  course_id uuid references public.courses(id) on delete restrict,
  service_id uuid references public.services(id) on delete restrict,
  message text not null check (char_length(btrim(message)) between 1 and 2000),
  status text not null default 'new' check (status in ('new','contacted','follow_up','converted','closed')),
  assigned_staff_id uuid references public.profiles(id) on delete restrict,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check ((interest='course' and course_id is not null and service_id is null)
      or (interest='service' and service_id is not null and course_id is null)
      or (interest='general' and course_id is null and service_id is null))
);
create index enquiries_staff_idx on public.enquiries(assigned_staff_id, status);
create index enquiries_created_idx on public.enquiries(created_at desc);
create index enquiries_email_idx on public.enquiries(lower(email), created_at desc);
create index enquiries_phone_idx on public.enquiries(phone, created_at desc);

-- Read the role from trusted DB data, never from editable JWT user metadata.
-- SECURITY DEFINER avoids recursive profile policies; no dynamic SQL.
create function private.app_role() returns text
language sql stable security definer set search_path = ''
as $$ select p.role from public.profiles p where p.id = auth.uid() and p.active $$;
revoke all on function private.app_role() from public, anon, authenticated;
grant execute on function private.app_role() to authenticated;

create function private.touch_updated_at() returns trigger
language plpgsql set search_path = '' as $$
begin new.updated_at := now(); return new; end;
$$;
create trigger courses_touch before update on public.courses for each row execute function private.touch_updated_at();
create trigger services_touch before update on public.services for each row execute function private.touch_updated_at();
create trigger students_touch before update on public.students for each row execute function private.touch_updated_at();
create trigger enquiries_touch before update on public.enquiries for each row execute function private.touch_updated_at();

create function private.validate_staff_assignment() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if new.assigned_staff_id is not null then
    if not exists (select 1 from public.profiles p
       where p.id = new.assigned_staff_id and p.role = 'staff' and p.active) then
      raise exception 'Assign an active staff member';
    end if;
  end if;
  return new;
end;
$$;
revoke all on function private.validate_staff_assignment() from public, anon, authenticated;
create trigger students_assign before insert or update of assigned_staff_id on public.students
for each row execute function private.validate_staff_assignment();
create trigger enquiries_assign before insert or update of assigned_staff_id on public.enquiries
for each row execute function private.validate_staff_assignment();

-- Explicit grants: no browser-side payment writes, profile edits, or deletes.
alter table public.profiles enable row level security;
alter table public.courses enable row level security;
alter table public.services enable row level security;
alter table public.students enable row level security;
alter table public.enrollments enable row level security;
alter table public.payments enable row level security;
alter table public.enquiries enable row level security;
revoke all on public.profiles, public.courses, public.services, public.students,
  public.enrollments, public.payments, public.enquiries from public, anon, authenticated;

grant select on public.courses, public.services to anon, authenticated;
grant select on public.profiles, public.students, public.enrollments, public.payments, public.enquiries to authenticated;
grant insert (slug,title,description,delivery_method,duration,syllabus,price_paise,is_published),
      update (slug,title,description,delivery_method,duration,syllabus,price_paise,is_published)
      on public.courses to authenticated;
grant insert (slug,title,description,is_published),
      update (slug,title,description,is_published) on public.services to authenticated;
grant insert (full_name,email,phone,assigned_staff_id),
      update (full_name,email,phone,assigned_staff_id) on public.students to authenticated;
grant insert (student_id,course_id,agreed_fee_paise) on public.enrollments to authenticated;
grant update (status,assigned_staff_id) on public.enquiries to authenticated;

create policy profiles_read on public.profiles for select to authenticated
using (id=auth.uid() or private.app_role()='owner');

create policy courses_public on public.courses for select to anon, authenticated using (is_published);
create policy courses_owner_read on public.courses for select to authenticated using (private.app_role()='owner');
create policy courses_owner_insert on public.courses for insert to authenticated with check (private.app_role()='owner');
create policy courses_owner_update on public.courses for update to authenticated
using (private.app_role()='owner') with check (private.app_role()='owner');

create policy services_public on public.services for select to anon, authenticated using (is_published);
create policy services_owner_read on public.services for select to authenticated using (private.app_role()='owner');
create policy services_owner_insert on public.services for insert to authenticated with check (private.app_role()='owner');
create policy services_owner_update on public.services for update to authenticated
using (private.app_role()='owner') with check (private.app_role()='owner');

create policy students_read on public.students for select to authenticated
using (private.app_role()='owner' or (private.app_role()='staff' and assigned_staff_id=auth.uid()));
create policy students_insert on public.students for insert to authenticated with check (
  created_by=auth.uid() and
  (private.app_role()='owner' or (private.app_role()='staff' and assigned_staff_id=auth.uid()))
);
create policy students_update on public.students for update to authenticated
using (private.app_role()='owner' or (private.app_role()='staff' and assigned_staff_id=auth.uid()))
with check (private.app_role()='owner' or (private.app_role()='staff' and assigned_staff_id=auth.uid()));

-- Visibility inherits student assignment. Archived course titles may not be visible to
-- staff; use an owner-approved display label or show "Archived course" for such history.
create policy enrollments_read on public.enrollments for select to authenticated using (
  private.app_role() in ('owner','staff') and
  exists (select 1 from public.students s where s.id=student_id)
);
create policy enrollments_insert on public.enrollments for insert to authenticated with check (
  created_by=auth.uid() and private.app_role() in ('owner','staff')
  and exists (select 1 from public.students s where s.id=student_id)
  and exists (select 1 from public.courses c where c.id=course_id and c.is_published)
);
create policy payments_read on public.payments for select to authenticated using (
  private.app_role() in ('owner','staff') and
  exists (select 1 from public.enrollments e where e.id=enrollment_id)
);

create policy enquiries_read on public.enquiries for select to authenticated using (
  private.app_role()='owner' or
  (private.app_role()='staff' and (assigned_staff_id is null or assigned_staff_id=auth.uid()))
);
create policy enquiries_update on public.enquiries for update to authenticated
using (private.app_role()='owner' or
  (private.app_role()='staff' and (assigned_staff_id is null or assigned_staff_id=auth.uid())))
with check (private.app_role()='owner' or
  (private.app_role()='staff' and assigned_staff_id=auth.uid()));

-- Both roles see balances only for enrollments otherwise visible under RLS.
-- Postgres 15+ security_invoker is essential: never use a privileged default view.
create view public.enrollment_balances with (security_invoker = true) as
select e.id as enrollment_id, e.student_id, e.course_id, e.agreed_fee_paise,
  coalesce(sum(p.amount_paise),0)::bigint as paid_paise,
  greatest(e.agreed_fee_paise-coalesce(sum(p.amount_paise),0),0)::bigint as balance_paise,
  case when coalesce(sum(p.amount_paise),0) >= e.agreed_fee_paise then 'fully_paid'
       when coalesce(sum(p.amount_paise),0)=0 then 'unpaid'
       else 'partially_paid' end as payment_status,
  e.created_at
from public.enrollments e
left join public.payments p on p.enrollment_id=e.id
group by e.id,e.student_id,e.course_id,e.agreed_fee_paise,e.created_at;
revoke all on public.enrollment_balances from public, anon, authenticated;
grant select on public.enrollment_balances to authenticated;

-- Safe atomic payment: validate role and student scope, lock enrollment, reject
-- overpayment, and make retry of the same request UUID idempotent.
create function public.record_manual_payment(
  p_enrollment_id uuid, p_amount_paise bigint, p_method text,
  p_reference text, p_request_id uuid
) returns uuid
language plpgsql security definer set search_path = '' as $$
declare
  v_role text := private.app_role();
  v_uid uuid := auth.uid();
  v_fee bigint;
  v_paid bigint;
  v_assigned uuid;
  v_ref text := nullif(btrim(p_reference),'');
  v_existing public.payments%rowtype;
  v_id uuid;
begin
  if v_uid is null or v_role is null or v_role not in ('owner','staff') then
    raise exception 'Not authorized' using errcode='42501';
  end if;
  if p_amount_paise is null or p_amount_paise < 1 or p_amount_paise > 1000000000
     or p_request_id is null or p_method is null
     or p_method not in ('cash','upi','bank_transfer','other')
     or char_length(v_ref)>120 then
    raise exception 'Invalid payment input';
  end if;
  select e.agreed_fee_paise into v_fee from public.enrollments e
  where e.id=p_enrollment_id for update;
  if not found then raise exception 'Enrollment unavailable'; end if;
  -- Lock student during authorization to serialize against owner reassignment.
  select s.assigned_staff_id into v_assigned
    from public.students s join public.enrollments e on e.student_id=s.id
    where e.id=p_enrollment_id for update of s;
  if v_role='staff' and v_assigned is distinct from v_uid then
    raise exception 'Enrollment unavailable' using errcode='42501';
  end if;
  select * into v_existing from public.payments where request_id=p_request_id;
  if found then
    if v_existing.enrollment_id=p_enrollment_id and v_existing.recorded_by=v_uid
       and v_existing.amount_paise=p_amount_paise and v_existing.method=p_method
       and v_existing.reference is not distinct from v_ref then
      return v_existing.id;
    end if;
    raise exception 'Request ID already used';
  end if;
  select coalesce(sum(amount_paise),0)::bigint into v_paid
  from public.payments where enrollment_id=p_enrollment_id;
  if p_amount_paise>v_fee-v_paid then raise exception 'Payment exceeds remaining balance'; end if;
  insert into public.payments(enrollment_id,amount_paise,method,reference,request_id,recorded_by)
  values (p_enrollment_id,p_amount_paise,p_method,v_ref,p_request_id,v_uid) returning id into v_id;
  return v_id;
end;
$$;
revoke all on function public.record_manual_payment(uuid,bigint,text,text,uuid) from public, anon, authenticated;
grant execute on function public.record_manual_payment(uuid,bigint,text,text,uuid) to authenticated;

-- Only server secret client can submit enquiries. No direct anon insert or read.
-- A DB lock keeps the basic email/phone and global burst limits across instances.
create function public.submit_enquiry(
  p_full_name text, p_email text, p_phone text, p_interest text,
  p_course_id uuid, p_service_id uuid, p_message text
) returns uuid
language plpgsql security definer set search_path = '' as $$
declare v_id uuid; v_email text := lower(btrim(p_email)); v_phone text := btrim(p_phone);
begin
  if p_interest='course' and not exists (select 1 from public.courses where id=p_course_id and is_published)
    then raise exception 'Course unavailable'; end if;
  if p_interest='service' and not exists (select 1 from public.services where id=p_service_id and is_published)
    then raise exception 'Service unavailable'; end if;
  perform pg_advisory_xact_lock(82370401::bigint);
  if (select count(*) from public.enquiries
       where created_at>=now()-interval '1 hour' and (lower(email)=v_email or phone=v_phone))>=5
     or (select count(*) from public.enquiries where created_at>=now()-interval '1 minute')>=30
  then raise exception 'Enquiry limit reached' using errcode='P0001'; end if;
  insert into public.enquiries(full_name,email,phone,interest,course_id,service_id,message)
  values (btrim(p_full_name),v_email,v_phone,p_interest,p_course_id,p_service_id,btrim(p_message))
  returning id into v_id;
  return v_id;
end;
$$;
revoke all on function public.submit_enquiry(text,text,text,text,uuid,uuid,text) from public, anon, authenticated;
grant execute on function public.submit_enquiry(text,text,text,text,uuid,uuid,text) to service_role;

-- Owner-only aggregate: DB computes all totals, no client-side page-size bias.
create function public.owner_summary() returns jsonb
language plpgsql stable security invoker set search_path = '' as $$
begin
  if private.app_role() is distinct from 'owner' then
    raise exception 'Owner only' using errcode='42501';
  end if;
  return jsonb_build_object(
    'students',(select count(*) from public.students),
    'courses',(select count(*) from public.courses),
    'enrollments',(select count(*) from public.enrollments),
    'total_agreed_paise',(select coalesce(sum(agreed_fee_paise),0) from public.enrollment_balances),
    'total_collected_paise',(select coalesce(sum(paid_paise),0) from public.enrollment_balances),
    'total_outstanding_paise',(select coalesce(sum(balance_paise),0) from public.enrollment_balances),
    'students_with_pending_fees',(select count(distinct student_id) from public.enrollment_balances where balance_paise>0),
    'new_enquiries',(select count(*) from public.enquiries where status='new')
  );
end;
$$;
revoke all on function public.owner_summary() from public, anon, authenticated;
grant execute on function public.owner_summary() to authenticated;

-- Confirmed public content. NULL price/duration/syllabus is intentional.
insert into public.courses(slug,title,description,is_published)
values ('quantity-surveying','Quantity Surveying',
'Recorded professional training in quantity surveying for civil engineering graduates, site engineers and working professionals. Detailed syllabus, duration and pricing will be announced.',true);
insert into public.services(slug,title,description,is_published) values
('boq-preparation','BOQ Preparation','Bills of Quantities prepared for engineering and infrastructure projects.',true),
('claim-settlements','Claim Settlements','Support with preparing and settling contractual claims on engineering projects.',true),
('contractual-letters','Contractual Letters','Drafting of contractual letters and correspondence for engineering projects.',true);

commit;
```

## Fictional demonstration data SQL

```sql
-- DEMO ONLY. Run AFTER schema.sql and after manually creating two Auth users.
-- Replace the two placeholder UUIDs with the actual DIFFERENT auth UUIDs.
-- Keep any personal login emails/passwords outside the public repo.
begin;
do $$
declare
  v_owner uuid := '00000000-0000-0000-0000-000000000001';
  v_staff uuid := '00000000-0000-0000-0000-000000000002';
  v_course uuid;
  v_student uuid := '10000000-0000-0000-0000-000000000001';
  v_enrollment uuid := '20000000-0000-0000-0000-000000000001';
begin
  if v_owner=v_staff or not exists(select 1 from auth.users where id=v_owner)
     or not exists(select 1 from auth.users where id=v_staff) then
    raise exception 'Replace both placeholders with the real Auth UUIDs first';
  end if;
  if exists(select 1 from public.profiles where id in (v_owner,v_staff)) then
    raise exception 'Profiles already exist; do not run this one-time seed twice';
  end if;
  insert into public.profiles(id,display_name,role)
  values (v_owner,'Demo Owner','owner'),(v_staff,'Demo Staff','staff');
  select id into strict v_course from public.courses where slug='quantity-surveying';
  insert into public.students(id,full_name,email,phone,assigned_staff_id,created_by)
  values (v_student,'Demo Student A','student-a@example.invalid','0000000001',v_staff,v_owner);
  insert into public.enrollments(id,student_id,course_id,agreed_fee_paise,created_by)
  values(v_enrollment,v_student,v_course,1000000,v_owner);
  -- Privileged setup insert into empty demo table only: Rs 4,000 / Rs 10,000.
  insert into public.payments(enrollment_id,amount_paise,method,reference,request_id,recorded_by)
  values(v_enrollment,400000,'bank_transfer','DEMO-RECEIPT-001',
         '30000000-0000-0000-0000-000000000001',v_staff);
  insert into public.enquiries(full_name,email,phone,interest,course_id,message)
  values('Demo Enquirer','enquirer@example.invalid','0000000002','course',v_course,
         'Fictional assignment enquiry. Not a real business lead.');
end;
$$;
commit;
```

## Verification queries (SQL Editor admin inspection only)
```sql
select tablename, rowsecurity from pg_tables
where schemaname='public' and tablename in
('profiles','courses','services','students','enrollments','payments','enquiries')
order by tablename;
select enrollment_id, agreed_fee_paise, paid_paise, balance_paise, payment_status
from public.enrollment_balances;
```
Expected demo result before further testing: 1,000,000 paise fee, 400,000 paise paid, 600,000 paise due, partially_paid. Public course price is null. Real role verification is part of BUILD-PLAN Step 7. Never rely on privileged SQL inspection to prove user RLS works.
