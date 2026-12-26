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
