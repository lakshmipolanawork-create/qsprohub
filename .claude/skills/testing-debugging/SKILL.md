---
name: testing-debugging
description: Use after each implementation milestone, for troubleshooting and final functional, security and mobile tests.
---
# Testing and debugging
- After each major step run npm run build and configured lint/type/test scripts; read actual errors and fix root causes.
- Test owner, staff, anon, and disabled/no-profile cases. Attempt direct disallowed API/RPC actions using real scoped tokens, not admin console. Never expose session tokens.
- Test student/course/enrolment links; sample 10000 INR minus 4000 INR = 6000 INR; retry same payment UUID, reject excess/zero/negative and concurrent overpayment.
- Verify validated demo enquiry, no public private-data access, hidden/draft content, course price snapshot, small screen, keyboard and loading/error states.
- If stuck, explain issue in plain English with exact next action. Do not claim tested without evidence.
