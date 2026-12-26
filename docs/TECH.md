# Technical plan

## Architecture
Browser → Next.js App Router (TypeScript, Tailwind) → Supabase Auth + Postgres (RLS). Public route handles enquiries via restricted server-only RPC. Authenticated dashboard uses cookie-backed per-user clients, so Postgres enforces scope. Payments and reports use database functions/views. No external paid integration.

Proposed structure (do not generate app code until implementation):
```
app/
  layout.tsx, page.tsx, globals.css
  login/page.tsx
  dashboard/layout.tsx
  dashboard/page.tsx
  dashboard/courses/page.tsx
  dashboard/students/page.tsx
  dashboard/enrollments/page.tsx
  dashboard/enquiries/page.tsx
  api/enquiries/route.ts
components/                  # Shared responsive forms, layout
lib/
  supabase/{client,server,admin}.ts
  auth.ts                    # verified user + active DB profile checks
  validations.ts, money.ts
  brand.ts, business.ts
public/brand/logo.png         # optional supplied asset
supabase/schema.sql
supabase/demo-seed.sql
docs/
```
Use server actions or route handlers for authenticated mutations; prefer Server Components for protected reads. Choose one consistent pattern. The auth refresh proxy/middleware filename depends on installed Next.js version; follow Supabase SSR docs. Keep client components minimal.

## Environment variables
| Variable | Exposure | Use |
|---|---|---|
| NEXT_PUBLIC_SUPABASE_URL | Public | Project URL |
| NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY | Public | RLS-scoped Supabase access |
| SUPABASE_SECRET_KEY | Server only | Only public enquiry RPC; bypasses RLS, never regular dashboard |
| DEMO_MODE | Server only | true for assignment; default true if missing |
| NEXT_PUBLIC_SITE_URL | Public optional | Canonical URL after deployment |

Use `@supabase/supabase-js` and `@supabase/ssr`. Use server-only isolated admin client with no persistSession/autoRefreshToken. Do not import it into any client component or serialize it. Public publishable key is not a substitute for RLS.

## Auth / authorization
Email/password login with verified server claims (or getUser depending on installed SDK). Do not trust getSession alone to authorize. Check profile active and role. If missing/disabled: deny, sign out or display no access. Every write calls verified server auth; enforce RLS too. Staff cannot see other students' fee data; assignments are DB-enforced. Role profile operations are read-only via application; manually provision and deactivate through trusted SQL/Auth dashboard. Public auth signup disabled; user metadata never used for authority. No public passwords in repository or page.

Authenticated actions:
- Owner course add/edit/publish with validated slug/title/description and nullable actual price/duration/syllabus.
- Student insert/update (staff assigned to self, Owner can assign active staff or leave unassigned).
- Enrolment insert: choose visible student and published course, snapshot agreed fee. Immutable agreed fee, no deletes in MVP.
- Payment: call `record_manual_payment` RPC with exact fields from schema; do not insert directly, don't trust UI balance.
- Enquiry: update status/assignment only; staff claims new unassigned records to self.
- Owner calls `owner_summary` RPC; staff denied. `enrollment_balances` view obeys underlying RLS.

Public POST /api/enquiries:
- Accept bounded JSON/form payload; enforce expected origin for browser form, validate field lengths, interest IDs, required normalized email and phone, message. Honeypot, prevent duplicate click; RPC contains DB-backed basic burst limits. Do not rely on an in-memory rate limiter alone.
- In DEMO_MODE enforce fictional .invalid email and phone pattern 00000000xx (10 digits), show clear test instructions, no real personal details. Apply same validation to demo student input, no real PII. This is an educational guard, not full spam protection.
- Server-only secret client calls `submit_enquiry`; no public database select/insert grants. Return generic success or validation/429 failure, no private record data. Don't log names/messages/email/phone.
- Handle failure honestly; add production CAPTCHA/rate control/privacy review before launch.

## Money and reports
INR represented as integer paise in DB (₹100 = 10000). Parse form decimal strings with at most two places, not floating point; max agreed fee ₹1 crore, no negative. Format with Intl.NumberFormat en-IN INR. Payment request UUID stays stable through uncertain responses; only generate new ID for intentional new transaction. DB lock makes amount/remaining check atomic and duplicate reference/UUID constrained. Use `enrollment_balances` view for individual statuses and owner summary RPC for global totals (no paginated-client sum). Paid amount = sum of manual entries; outstanding = agreed - paid, clamped at zero. No real bank data, cards or transaction API.

## Deploy and future extension
See README and BUILD-PLAN. Keep authenticated pages dynamic/no shared cache. Don't fail a static build by reading live env in module top-level unnecessarily; validate at appropriate server runtime, surface missing configuration. Demo noindex; public production later has metadata, sitemap and verified canonical domain. No real payments today. Razorpay later requires server-created order based on trusted price, server-side HMAC verification of saved order ID + payment ID, amount/currency/capture verification, signed webhooks over raw body, unique gateway event/payment IDs, idempotent enrollment and reconciliation. Confirm official docs and test mode first; no production key until approved. Use separate checkout/payment records or migration, not spoof manual payments.
