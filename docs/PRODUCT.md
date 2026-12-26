# Product — QS PRO HUB

## Objective
One English-language, mobile-friendly engineering training and consultancy web app for the Enable AI Academy Option D assignment and future business. Recorded Quantity Surveying training targets civil engineering graduates, site engineers moving toward office roles, aspiring billing/planning/quantity surveyors, working professionals, and infrastructure clients.

## Public website (one page with sections is acceptable)
- Header brand and navigation, hero, course overview, services, founders, contact form, login link. Use clear anchors or separate routes only where useful.
- Course: Quantity Surveying, recorded delivery. Price, duration, syllabus and video details are unconfirmed; display “To be announced”/“Details coming soon”. CTA: Enquire. Never show a fake buy button, sample fee or placement claim publicly.
- Services: BOQ preparation, claim settlements, contractual letters. Each has an enquiry CTA; service descriptions from DB.
- About Us: Founder 1 — Senior Quantity Surveyor, approximately 15 years in highways/infrastructure. Founder 2 — Retired Senior SE, 30+ years of experience. Neutral photo placeholders, no invented names/qualifications. Put confirmed text/photo locations in one editable configuration file.
- Contact: name, email, phone, course/service/general interest, message. Store in database; show success/error. No fake WhatsApp number or contact address. Demo banner: “Educational demonstration — use fictional details only.”
- Login: email and password, two test accounts manually provisioned. Display safe error, redirect by role. Logout. No public registration.
- Basic site title, description, accessible headings. Demo deployments noindex; remove only on approved commercial release.

## Operational screens
One dashboard layout with navigation tabs/routes is sufficient. Owner overview, courses, students, enrolments/fees, enquiries. Staff sees courses, their students, enrolments/fees and available enquiries. Provide meaningful empty/error/loading states and confirmation before fee recording.

| Function | Owner | Staff |
|---|---|---|
| Read published courses/services | Yes | Yes |
| Edit/create/publish course; archive by unpublish | Yes | No |
| Manage services | DB supports owner editing; optional small owner UI | Read published |
| Add/edit students | All, assign/reassign active staff | Own assigned records; new students assigned to self |
| Enrol into published course | All students | Assigned students only |
| Record manual fees | All enrolments | Assigned-student enrolments only |
| View individual balances | All | Assigned only |
| Enquiries | All; update status/assignment | Unassigned or own; claim to self when updating |
| Business-wide totals/reports | Yes | No |
| Role changes/account creation | Trusted Supabase admin only (manual) | No |
| Delete records or edit payments | Not in MVP | No |

Owner title refers to access role; both founders are business profiles, not automatically system accounts. User can be the Owner. Staff scoped by assigned_staff_id to actually protect confidential global totals. Admin staff provisioning is manual, not public self-service.

## Key flows and statuses
1. Visitor picks course/service/general and submits valid enquiry → new → contacted → follow_up → converted or closed. Staff claims before status updates; owner can reassign. Conversion doesn't automatically create a student; manually record when appropriate.
2. Owner/staff adds student, selects published course, sets agreed INR fee explicitly. If public price is null, require amount on enrolment form (demo data only); if provided, prefill but store agreed amount independently. One enrolment per student/course for MVP.
3. Payment form selects cash, UPI, bank transfer or other, amount and optional receipt reference. Generate stable UUID once per attempt; reuse on retry. Payment is merely recorded: no money moves. Reject nonpositive and over-balance amounts. No editing/deleting after save; future correction workflow.
4. Fee status: unpaid (paid=0 and fee>0), partially_paid (0<paid<fee), fully_paid (paid>=fee, including zero fee). Balances are database-derived. Owner report shows totals, outstanding, recent enquiries and list/filter of pending balances. All report numbers from DB, demo records labeled.
5. Owner can edit course details later without changing previous enrolment fees. Brand and founder config file editable via coding agent; full CMS postponed.

## Assignment acceptance criteria
- Database has actual related course, student, enrolment and payment records (plus profiles/enquiries/services).
- Two distinct logins; owner and staff differ both in UI and data access.
- Demo ₹10,000 agreed, ₹4,000 paid → ₹6,000 outstanding; adding ₹2,000 changes outstanding to ₹4,000 and status accordingly. Owner global totals update.
- Report summarises real DB demo records; no hardcoded stats.
- At 360px wide, navigation/forms/tables remain usable without major overflow; public and dashboard.
- Deployed Vercel URL and public GitHub URL verified incognito. No secret in public repository.

## Phase 2 only (not today)
Student registration, secure recorded video hosting, actual video/PDF/Excel downloads and progress, Razorpay, certificates, bookings, CMS, notifications, SEO launch, Meta Pixel/Analytics with consent/privacy controls, WhatsApp automation, AI. Real business launch also needs verified content and pricing, policies, permission review, abuse controls, appropriate hosting plan, and separate live data.
