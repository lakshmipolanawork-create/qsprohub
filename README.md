# QS PRO HUB — Assignment MVP

A professional engineering training and consultancy website with an Owner/Staff management dashboard. Enable AI Academy Assignment 1, Option D — Your Own Idea. This ZIP is a **planning starter**, not a built application.

## 1. What to do first (Windows)

1. Extract the ZIP. Open the extracted `qs-pro-hub` folder. You should see README.md, AGENTS.md, CLAUDE.md and the docs folder.
2. Install or check Node.js LTS (use a version supported by the installed Next.js; see the official installation guide), Git for Windows, and Claude Code. Get them from their official sites. No additional AI subscription is required merely to start; check your existing Claude account limits.
3. In File Explorer, open the project folder, click the address bar, type `cmd`, press Enter. The Command Prompt should open inside that folder.
4. Type `node -v`, `npm -v`, `git --version`, then `claude --version`. If any command is missing, install it using the official setup guide. For Claude Code follow its Windows prerequisites; sign in with your existing supported Claude subscription when prompted.
5. Type `claude` then paste the first prompt in START-PROMPT.md. Do not paste passwords or secret keys into the chat. Let Claude guide you one stage at a time. If using Codex/Cursor instead, open this folder and ask it to read AGENTS.md.

Optional: if your selected temporary logo is downloaded on your laptop, ask Claude to place a copy at `public/brand/logo.png` and use it. Otherwise use the text fallback. Do not spend time perfecting the logo today.

## 2. Accounts and costs

| Account/software | Purpose | Initial requirement |
|---|---|---|
| ChatGPT | Planning (already done) | Existing access |
| Claude Code or Codex | App implementation | Existing supported plan; verify limits |
| Node.js + Git | Build and version control | Local tools |
| Supabase | Hosted PostgreSQL + Auth | New dedicated demo project |
| GitHub | Public assignment repository | Personal account |
| Vercel | Live deployment | Educational non-commercial demonstration |

No Razorpay, video hosting, LLM API, custom domain, or paid marketing tools today. Vercel Hobby is for personal/non-commercial use; for the actual commercial business confirm a suitable plan before launch. Check current quotas, terms and any costs before subscribing. Keep the assignment demo separate from future real customer data.

## 3. Set up Supabase (after Claude initializes the project)

1. Open https://supabase.com/dashboard and sign in. Create a new project named `qs-pro-hub-demo` in your chosen organization. Save your database password privately; never paste it into GitHub.
2. Open **SQL Editor**, choose a new query, paste the entire `supabase/schema.sql` file and Run. This is for a fresh project (Postgres 15+). Alternatively Claude can use the authorized Supabase MCP read/SQL access; confirm the project first. Do not run the same script twice.
3. Open **Authentication → Users**, add two distinct demo users using email/password. Use addresses you control or the dashboard's permitted test identities, choose strong different passwords, and confirm the users with the dashboard's authorized confirmation option. Do not turn off email confirmation globally or enable public signup. Copy each user UUID (not email).
4. Open `supabase/demo-seed.sql` locally, copy its text into a new SQL Editor query, replace the first two placeholder UUID values with the actual owner and staff user UUIDs. Do not modify or commit the original template with real UUIDs. Run once. Confirm the demo rows exist.
5. In the Supabase project **Connect** dialog or project settings/API Keys, find your project URL, publishable key and server secret key. Prefer the current publishable/secret key pair; do not mix projects.
6. Ask Claude to create `.env.local` by copying `.env.example`. Open it in an editor and paste the values yourself. Keep `DEMO_MODE=true`. Never use `NEXT_PUBLIC_` for the secret key.
7. If dashboard labels differ, use the official Supabase documentation listed below or have Claude guide you from the screen.

The demo records include a fictional ₹10,000 agreed fee and ₹4,000 payment, with ₹6,000 pending. They are not real course prices. Actual course price remains unset.

## 4. Run and test

Claude will create the Next.js app in this folder without replacing the planning docs. After dependencies and environment are configured:

```sh
npm install
npm run dev
```

Open http://localhost:3000. Use the login page with the two locally created demo accounts, one at a time. See docs/BUILD-PLAN.md for checks. Stop the dev server with Ctrl+C when needed. Run `npm run build` to check the production build; Claude should also run lint/type checks and tests.

## 5. GitHub and Vercel

1. Ask Claude to check that `.env.local`, passwords, local screenshots containing data and database/export files are not staged. The template SQL and .env.example are safe.
2. Create a new **public** GitHub repository named `qs-pro-hub` on your account; do not publish credentials or real data. Sign in to GitHub through Git as necessary. Let Claude initialize and push after reviewing staged files; no force push.
3. Open https://vercel.com/new, sign in, connect GitHub, import the repository and select Next.js. Add the same environment values in the project environment-variable settings, restricting secrets to server-only; `DEMO_MODE=true`. Deploy.
4. Open the deployed URL in an incognito tab. Verify public pages, demo enquiry, both roles, calculations and owner summary. On later code changes push to GitHub and redeploy. If using an Auth redirect flow, add exact deployed URLs in Supabase Auth URL configuration; no wildcard production redirects.
5. Record the actual Vercel and GitHub links in docs/ASSIGNMENT-SUBMISSION.md. Do not submit until functional checks pass. Share test access only privately through the approved assignment channel if required; never in a public README.

## 6. Official references

- Next.js: https://nextjs.org/docs/app/getting-started/installation
- Claude Code: https://code.claude.com/docs/en/quickstart
- Supabase Auth/SSR: https://supabase.com/docs/guides/auth/server-side/creating-a-client
- Supabase keys: https://supabase.com/docs/guides/getting-started/api-keys
- Supabase RLS: https://supabase.com/docs/guides/database/postgres/row-level-security
- GitHub: https://docs.github.com/en/get-started
- Vercel Git: https://vercel.com/docs/git
- Vercel terms: https://vercel.com/legal/terms

Dashboard labels and package versions can change; Claude should check current official docs at implementation time.
