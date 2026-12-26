# Enable AI Academy Assignment 1 — Option D

**Name:** QS PRO HUB — Engineering Training and Consultancy Management
**Option:** D — Your Own Idea

## Draft description (submit only after implemented and tested)
QS PRO HUB is a full-stack engineering training and consultancy platform for civil engineering graduates, site engineers and working professionals. It showcases recorded Quantity Surveying training and consultancy services and includes a secure Owner/Staff management portal. The MVP connects course, student, enrolment, manual payment and enquiry records, calculates fee balances automatically and shows an owner summary. Built with Next.js, TypeScript, Tailwind CSS and Supabase PostgreSQL/Auth/RLS, using GitHub and Vercel. Future recorded-course access and online payments are planned, not implemented in the MVP.

## Links — fill after deployment
- Live application: [PASTE VERIFIED VERCEL URL]
- Public source repository: [PASTE VERIFIED GITHUB URL]
- Optional screen recording: [PASTE URL IF AVAILABLE]

Do not include passwords/API keys or actual customer details in the public repo/submission. If evaluator needs accounts, provide temporary demo credentials only through the official private assignment channel; rotate/deactivate afterward.

## Evidence checklist

| Requirement | Evidence |
|---|---|
| Linked tables | Course → enrolment ← student; payment → enrolment; real Supabase records |
| 2 roles | Owner + Staff separate sessions, staff denied owner report |
| Automatic calculation | Demo fee - recorded amount = balance; retry doesn't duplicate |
| Report | Owner's DB-derived totals |
| Responsive | Public and dashboard 360px test |
| Live deployment | Open Vercel URL in private window |
| Public source | GitHub repository opens without login |
| Business description | Above, revise to actual implementation |

## Optional 2–3 minute recording
0:00–0:25 Open live home, explain Option D, Quantity Surveying and services.
0:25–0:50 Submit a fictional demo enquiry, then show owner login (hide passwords).
0:50–1:30 Show linked course/student/enrolment, manual fee payment, changing balance and report. Use fictional values only.
1:30–2:00 Sign out, sign in as staff, show assigned student and restricted summary.
2:00–2:30 Show responsive mobile layout and GitHub repository, explain roadmap (recorded videos and online payment later).

Record only actual working functionality. If a feature is incomplete, do not claim it.
