# Exact prompts to paste into your AI coding agent

Open the extracted qs-pro-hub project folder in Claude Code. Paste Prompt 1 first. Use the remaining prompts when it reaches those milestones; don't paste them all at once.

## Prompt 1 — Initialize and begin Phase 1
```
Read AGENTS.md, README.md, CLAUDE.md, every file in docs/, .env.example, both SQL files in supabase/ and all .claude/skills/ before making changes.
I am a beginner. Build only Phase 1 of QS PRO HUB, Assignment 1 Option D, in the current folder. Follow docs/BUILD-PLAN.md in order. Preserve the planning files. Inspect my installed Node, Git and Next.js setup; check the official docs for the version you use. Initialize the Next.js TypeScript App Router and Tailwind app safely, then run the build.
Prioritize real Supabase database, two secure roles, student/course/enrolment, manual fees, automatic balance, owner report, responsive public site and deploy. Do not add advanced features. No real payments.
Stop at the first manual action I must perform and give exact numbered click/copy/paste/verification instructions in simple English. Never ask me to paste secrets into the chat. Continue step by step after I confirm.
```

## Prompt 2 — Supabase setup
```
Continue Step 2. Guide me to create a new demo Supabase project and two distinct confirmed Auth users. Use supabase/schema.sql once, then supabase/demo-seed.sql with the actual private user UUIDs. If an approved MCP is available, verify the target project first; otherwise tell me exactly where to paste SQL. Never disable RLS. Tell me how to fill .env.local privately from .env.example, and check that demo data and functions exist before continuing.
```

## Prompt 3 — Core application
```
Continue Steps 3–6 using docs/PRODUCT.md and docs/TECH.md. Build secure cookie-backed authentication and role-based access. Use actual linked Supabase records, assigned staff scopes, atomic record_manual_payment RPC and enrollment_balances/owner_summary. Build the public site with editable missing-detail placeholders and enquiry RPC. Use the central brand config and optional supplied logo. Run npm run build after each major step; fix errors before continuing.
```

## Prompt 4 — Validate thoroughly
```
Follow Step 7. Test actual owner, staff and anonymous sessions; verify database permissions and denied requests directly, not only visible buttons. Test manual fee calculations, negative/overbalance payment rejection, duplicate request retry and concurrency. Verify the public enquiry form and demo data rules. Check mobile layouts and production build. Report test results and unresolved issues. Fix blocking issues; do not invent successes.
```

## Prompt 5 — Deploy and submit
```
Follow Step 8 and docs/ASSIGNMENT-SUBMISSION.md. Check git staged files for secrets and personal data. Guide me through approved public GitHub push and Vercel import, environment settings and deployment. Keep demo mode and noindex. Test both roles, calculations, report and responsive public site on the actual live URL. Give me the verified URLs and a concise truthful assignment description with remaining limitations.
```

## Future prompt (do not use today)
```
Review the Phase 2 roadmap. Ask me for complete real business details, confirmed pricing and content, and launch requirements. Plan an incremental migration for student accounts, course entitlements/video, downloads, secure Razorpay test payments and SEO/analytics. Ask approval before changes, costs or production launch. Preserve the existing codebase and data safely.
```
