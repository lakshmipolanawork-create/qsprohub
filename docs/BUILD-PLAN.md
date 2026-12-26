# Build plan — assignment first

Estimates are guide ranges, not promises. Allow approximately 4–7 hours (plus accounts, network/build errors and verification). Use the critical path; avoid polishing branding, adding pages or optional integrations until required functionality works.

| Step | Work | Estimate |
|---|---|---|
| 1 | Initialize & confirm environment | 20–35 min |
| 2 | Database and demo Auth users | 25–50 min |
| 3 | Auth, roles and dashboard layout | 35–60 min |
| 4 | Courses/students/enrolment workflow | 45–75 min |
| 5 | Manual payment & owner summary | 35–60 min |
| 6 | Public site and enquiries | 35–60 min |
| 7 | Functional/security/mobile checks | 30–60 min |
| 8 | Public repo, deploy, assignment | 30–50 min |

## Phase 1

1. **Initialize.** Read docs; check existing folder, installed Node and Next docs. Scaffold using TypeScript, App Router and Tailwind without overwriting project docs. Install Supabase packages. Configure lint/build. Create basic responsive page. Check: npm run dev loads; npm run build passes or clearly explain configuration blockers.
2. **Database.** User creates demo project, runs schema.sql, creates two Auth users, runs demo-seed.sql with replaced private UUIDs. Set .env.local. If using MCP confirm target project and use reviewed SQL only. Check: seven tables, RLS enabled, view and three RPCs; one course, three services, demo student/enrolment/payment and enquiry visible in admin dashboard. SQL must succeed on actual Supabase before proceeding.
3. **Auth and permissions.** Implement login, refresh/session, logout, protected layout and server role helper. Support no-profile and inactive user denial. Check: owner opens Owner dashboard, staff opens scoped dashboard, signed-out user redirected, staff denied owner summary even on direct request.
4. **Core data.** Course owner form/list; student add/edit/assignment; create enrolment with agreed fee snapshot; staff sees only assigned students. Check: create demo student with fictional email, enrol in published course, verify links; duplicate student/course rejected; staff cannot access unassigned student. npm run build.
5. **Fees/report.** Payment RPC with stable UUID and input validation; individual fee status and owner summary. Check sample ₹10,000 - ₹4,000 = ₹6,000; record ₹2,000 (demo) → ₹4,000 balance. Try same request ID (no duplicate), zero/negative/overbalance (reject), direct payment insert (deny); staff cannot access owner-only RPC. Build.
6. **Public site.** One responsive page with anchors and contact CTA or separate pages if easy. Use verified founder details with placeholders. Published courses/services loaded from DB. Enquiry form validates, submits using secret route/RPC; dashboard shows new, claim and follow-up statuses. Check public no private data; demo submit with example.invalid and dummy phone; confirm DB row; invalid interest denied; staff claim new enquiry. Build.
7. **QA.** Test with owner/staff/anon (and second staff identity if feasible, privately provision and deactivate after test). Check all permissions via actual Supabase sessions, RLS and RPC calls (not only UI), inactive/no-profile blocked, immutable fee, price change does not alter agreement, public enquiry no read grants, no direct profile role escalation. Test concurrent payment attempts and retry. Test small/mobile widths, keyboard focus, forms, no horizontal page overflow; ensure no sensitive log. Run npm run build, lint/type checks, relevant tests. Fix all blocking issues. Confirm no secrets in git. Record real results and unresolved issues.
8. **Deploy.** User authorizes public push and Vercel project import. Add env values privately, keep demo/noindex. Test actual live URL incognito: homepage, enquiry, role access, fee math, report. Record public GitHub and live URLs and optional demonstration. Do not call deployment done until tested.

## Scope triage
Never omit real database, two-role auth, calculations, report, responsive layout, deployment. If short on time: one home page with anchors, simple dashboard lists/forms, no charts, no CSV, no optional custom service editor. Use generic placeholders for missing business data. Test core before decorative refinements.

## Phase 2 — after assignment
1. Confirm course pricing/syllabus/founder photos/contact, real marketing copy and policies.
2. Separate live Supabase data/environment from demo, review privacy/security, choose commercial hosting.
3. Student auth, enrollment entitlements, recorded video delivery, learning materials and progress.
4. Razorpay test integration, verified webhooks/payment reconciliation, then production only with approval.
5. CMS, bookings, certificates, consent-aware analytics/Meta Pixel, SEO, automation. No implementation today.

## Completion checklist
- [ ] Real linked database tables and fictional demo data
- [ ] Secure two-role login + actual RLS tests
- [ ] Automatic fee math/status + owner report
- [ ] Public enquiry and private management
- [ ] Responsive public and dashboard screens
- [ ] Local production build passes
- [ ] Clean public GitHub repo
- [ ] Vercel URL verified on phone/incognito
- [ ] Short project description and demo walkthrough prepared
