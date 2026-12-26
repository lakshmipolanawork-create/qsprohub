---
name: payments
description: Use for manual payment entry, fee balances, duplicate prevention and future approved Razorpay integration.
---
# Payments
- MVP is manual records only, no network payment or checkout. Convert INR input to integer paise precisely. Use actual agreed_fee_paise; no public invented prices.
- Call record_manual_payment RPC with authorized session, UUID and validated inputs. Reuse request UUID after timeout/retry; reject invalid/nonpositive/over-balance.
- Read status and balances from enrollment_balances; owner_summary for global totals. No direct insert/edit/delete.
- Clearly label demo transactions; never collect card or bank credentials.
- Phase 2 only after approval: create Razorpay order server-side, verify signature against stored order id, verify amount/currency/captured status, signed raw-body webhooks, idempotent event/payment IDs, test mode first. Never commit gateway secrets.
